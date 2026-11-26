@echo off
setlocal
cd /d "%~dp0"
title PATHORA - Java Algorithms and JDBC
where javac >nul 2>&1
if errorlevel 1 (
  echo ERROR: Java JDK 17 or newer is required.
  pause
  exit /b 1
)
if exist "frontend\JAVA_BUILD_REQUIRED" (
  echo Building the Java-connected frontend for the first time...
  where npm >nul 2>&1
  if errorlevel 1 (
    echo ERROR: Node.js and npm are needed once to rebuild the frontend.
    echo Install Node.js LTS, then run this file again.
    pause
    exit /b 1
  )
  pushd frontend
  call npm ci --no-audit --no-fund
  if errorlevel 1 (
    popd
    echo ERROR: npm dependency installation failed.
    pause
    exit /b 1
  )
  call npm run build
  if errorlevel 1 (
    popd
    echo ERROR: Frontend build failed.
    pause
    exit /b 1
  )
  popd
  del "frontend\JAVA_BUILD_REQUIRED"
)
if not exist "backend\java\build\classes" mkdir "backend\java\build\classes"
javac --release 17 -encoding UTF-8 -d "backend\java\build\classes" backend\java\src\pathora\*.java
if errorlevel 1 (
  echo ERROR: Java compilation failed.
  pause
  exit /b 1
)
if defined PATHORA_MYSQL_URL (
  echo Database: MySQL via JDBC
) else (
  echo Database: SQLite via JDBC
)
echo PATHORA: http://127.0.0.1:8765
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://127.0.0.1:8765"
java -cp "backend\java\build\classes;backend\java\lib\*" pathora.PathoraServer
pause
