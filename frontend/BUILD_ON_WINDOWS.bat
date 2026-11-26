@echo off
cd /d "%~dp0"
call npm ci --no-audit --no-fund
if errorlevel 1 exit /b 1
call npm run build
if errorlevel 1 exit /b 1
if exist JAVA_BUILD_REQUIRED del JAVA_BUILD_REQUIRED
