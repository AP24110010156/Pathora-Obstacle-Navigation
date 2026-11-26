# PATHORA — Obstacle Navigation Visualizer

PATHORA is an interactive pathfinding and obstacle-avoidance visualization system. It allows users to create obstacle grids, upload map images, and compare how **A\*** and **Lee’s Algorithm (BFS)** find an optimal route between a starting point and a destination.

The project combines a modern React interface with a Java backend. The pathfinding algorithms execute on the Java server, while JDBC provides persistent profile storage using SQLite or MySQL.

## Features

- Create and edit interactive obstacle grids
- Draw barriers directly on the visualization canvas
- Reposition the starting point and destination
- Generate mazes and explore predefined sample maps
- Upload PNG, JPG, WEBP, or SVG map images
- Convert uploaded images into obstacle grids
- Visualize A* search behavior
- Visualize Lee’s Algorithm using BFS wave propagation
- Compare algorithm performance
- View path length, explored nodes, search steps, and execution time
- Export pathfinding results as JSON
- Store user profiles using JDBC
- Use SQLite by default or configure MySQL
- Run the application locally through a Java HTTP server

## Technology Stack

### Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React

### Backend

- Java 17
- Java `HttpServer`
- Java Collections Framework
- JDBC

### Database

- SQLite — default database
- MySQL — optional database

### Algorithms

- A* Search with Manhattan-distance heuristic
- Lee’s Algorithm using Breadth-First Search

## Project Structure

```text
Pathora-Obstacle-Navigation/
├── backend/
│   └── java/
│       ├── src/
│       │   └── pathora/
│       │       ├── PathoraServer.java
│       │       ├── Pathfinding.java
│       │       ├── Profile.java
│       │       ├── ProfileRepository.java
│       │       ├── SqliteProfileRepository.java
│       │       └── MysqlProfileRepository.java
│       ├── tests/
│       └── lib/
├── database/
│   ├── data/
│   └── schema/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── algorithms/
│   │   ├── api/
│   │   ├── components/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.ts
├── run.bat
└── README.md
```

## Prerequisites

Before running PATHORA, install the following software:

- [Java JDK 17 or newer](https://adoptium.net/)
- [Node.js LTS](https://nodejs.org/)
- npm, which is included with Node.js
- Git

The application also requires a SQLite JDBC driver inside:

```text
backend/java/lib/
```

The project is configured to work with:

```text
sqlite-jdbc-3.54.1.0.jar
slf4j-api-2.0.17.jar
slf4j-nop-2.0.17.jar
```

If you want to use MySQL, place a compatible MySQL Connector/J file in the same directory.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/AP24110010156/Pathora-Obstacle-Navigation.git
cd Pathora-Obstacle-Navigation
```

### 2. Install the frontend dependencies

```bash
cd frontend
npm install
```

For a clean installation based on `package-lock.json`, you can use:

```bash
npm ci
```

### 3. Build the frontend

```bash
npm run build
```

### 4. Return to the project directory

```bash
cd ..
```

### 5. Add the JDBC libraries

Place the required SQLite JDBC and SLF4J JAR files inside:

```text
backend/java/lib/
```

## Running the Application on Windows

Run the included launcher from PowerShell or Command Prompt:

```powershell
.\run.bat
```

The launcher will:

1. Check whether Java is installed
2. Compile the Java backend
3. Connect to the configured database
4. Start the Java HTTP server
5. Open the application in the default browser

The application will be available at:

[http://127.0.0.1:8765](http://127.0.0.1:8765)

Press `Ctrl+C` in the server terminal to stop the application.

## Frontend Development Mode

First, start the Java backend using:

```powershell
.\run.bat
```

Then open a second terminal and run:

```bash
cd frontend
npm ci
npm run dev
```

The Vite development server will be available at:

[http://localhost:5173](http://localhost:5173)

Vite automatically proxies `/api` requests to the Java backend at:

```text
http://127.0.0.1:8765
```

## Database Configuration

### SQLite

SQLite is used automatically when MySQL environment variables are not provided.

The local SQLite database is created at:

```text
database/data/profiles.db
```

The database stores profile information and continues to exist after restarting the application.

### MySQL

To use MySQL instead of SQLite:

1. Create a MySQL database named `pathora`.
2. Place MySQL Connector/J in `backend/java/lib/`.
3. Configure the required environment variables.
4. Start the application.

Example using Windows PowerShell:

```powershell
$env:PATHORA_MYSQL_URL = "jdbc:mysql://localhost:3306/pathora"
$env:PATHORA_MYSQL_USER = "root"
$env:PATHORA_MYSQL_PASSWORD = "your-password"

.\run.bat
```

The Java repository creates the required `profiles` table when it connects successfully.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Check the Java server status |
| `POST` | `/api/pathfinding/astar` | Execute the A* algorithm |
| `POST` | `/api/pathfinding/lee` | Execute Lee’s BFS algorithm |
| `POST` | `/api/pathfinding/benchmark` | Benchmark both algorithms |
| `GET` | `/api/profiles` | Retrieve saved profiles |
| `POST` | `/api/profiles` | Create a profile |
| `GET` | `/api/profiles/{id}` | Retrieve a profile |
| `PUT` | `/api/profiles/{id}` | Update a profile |
| `DELETE` | `/api/profiles/{id}` | Delete a profile |

## Pathfinding Algorithms

### A* Search

A* calculates the priority of each node using:

```text
f(n) = g(n) + h(n)
```

Where:

- `g(n)` is the distance traveled from the starting point
- `h(n)` is the estimated distance to the destination
- `f(n)` is the estimated total path cost

PATHORA uses Manhattan distance as its heuristic. This helps A* focus its search toward the destination and often reduces the number of explored cells.

### Lee’s Algorithm

Lee’s Algorithm uses Breadth-First Search to expand across the grid in uniform layers.

It guarantees a shortest path on an unweighted grid when a valid path exists. However, because it searches uniformly in every available direction, it may explore more cells than A*.

### Movement Rules

Both algorithms:

- Use four-directional movement
- Move up, down, left, or right
- Do not move diagonally
- Avoid cells marked as obstacles
- Return the discovered route and execution statistics

## Algorithm Comparison

PATHORA can execute both algorithms independently on the same obstacle grid.

The comparison includes:

- Whether a path was found
- Path length
- Number of explored nodes
- Number of search steps
- Execution time
- Search efficiency

The faster algorithm may vary depending on the grid structure and the device running the application.

## Image-Based Map Processing

PATHORA supports map images in the following formats:

- PNG
- JPG or JPEG
- WEBP
- SVG

Uploaded maps are analyzed and converted into a rectangular obstacle grid. Users can then run A* or Lee’s Algorithm on the generated grid.

For the best results, use an image with:

- Clearly visible obstacles
- Strong contrast between open and blocked areas
- Clearly marked starting and destination points
- Minimal visual noise

## Privacy and Local Storage

- The Java server binds only to `127.0.0.1`.
- The application is accessible only from the local computer by default.
- Profile information is stored in the configured local database.
- Database files and uploaded profile data are excluded from Git.
- JDBC libraries and compiled Java files are also excluded from Git.

## Build Files Excluded from Git

The following generated or local files are intentionally excluded:

```text
frontend/node_modules/
frontend/dist/
backend/java/build/
backend/java/lib/*.jar
database/data/
```

This keeps the repository smaller and prevents personal database information from being committed.

## Future Improvements

Possible improvements include:

- Support for weighted grids
- Diagonal movement
- Additional pathfinding algorithms
- Dijkstra’s algorithm
- Bidirectional search
- Dynamic obstacle simulation
- Mobile interface improvements
- Authentication and multiple user accounts
- Docker-based deployment
- Automated testing and continuous integration

## Contributing

Contributions are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Make and test your changes.
4. Commit your changes:

   ```bash
   git commit -m "Add your feature description"
   ```

5. Push the branch:

   ```bash
   git push origin feature/your-feature-name
   ```

6. Open a pull request.

## Repository

GitHub repository:

[Pathora-Obstacle-Navigation](https://github.com/AP24110010156/Pathora-Obstacle-Navigation)

## License

A license has not yet been added to this repository. Add an appropriate open-source license before redistributing or reusing the project outside its intended context.

---

Developed as an educational visualization system for understanding pathfinding, obstacle navigation, Java algorithms, and JDBC database integration.
