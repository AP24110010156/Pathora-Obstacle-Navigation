import { SampleMap, Point } from '../types';

/**
 * Generates a traditional maze using randomized Depth-First Search with backtracking
 */
function generateMazeDFS(rows: number, cols: number, seed: number = 42): number[][] {
  // Initialize grid filled with walls (1)
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(1));

  // Simple pseudo-random number generator for deterministic generation
  let currentSeed = seed;
  const pseudoRandom = () => {
    currentSeed = (currentSeed * 9301 + 49297) % 233280;
    return currentSeed / 233280;
  };

  const stack: [number, number][] = [];
  const startR = 1;
  const startC = 1;
  grid[startR][startC] = 0;
  stack.push([startR, startC]);

  const directions = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  while (stack.length > 0) {
    const [currR, currC] = stack[stack.length - 1];

    // Shuffle directions
    const shuffledDirs = [...directions].sort(() => pseudoRandom() - 0.5);
    let carved = false;

    for (const [dr, dc] of shuffledDirs) {
      const nextR = currR + dr;
      const nextC = currC + dc;

      if (nextR > 0 && nextR < rows - 1 && nextC > 0 && nextC < cols - 1) {
        if (grid[nextR][nextC] === 1) {
          // Carve through wall
          grid[currR + dr / 2][currC + dc / 2] = 0;
          grid[nextR][nextC] = 0;
          stack.push([nextR, nextC]);
          carved = true;
          break;
        }
      }
    }

    if (!carved) {
      stack.pop();
    }
  }

  // Ensure border walls
  for (let r = 0; r < rows; r++) {
    grid[r][0] = 1;
    grid[r][cols - 1] = 1;
  }
  for (let c = 0; c < cols; c++) {
    grid[0][c] = 1;
    grid[rows - 1][c] = 1;
  }

  return grid;
}

/**
 * 1. Classic Maze (30x30)
 */
function createClassicMaze(): SampleMap {
  const rows = 30;
  const cols = 30;
  const gridData = generateMazeDFS(rows, cols, 1337);
  const start: Point = { row: 1, col: 1 };
  const goal: Point = { row: 27, col: 27 };

  // Guarantee start and goal are open
  gridData[start.row][start.col] = 0;
  gridData[start.row + 1][start.col] = 0;
  gridData[goal.row][goal.col] = 0;
  gridData[goal.row - 1][goal.col] = 0;

  return {
    id: 'classic-maze',
    name: 'Classic Maze',
    difficulty: 'Medium',
    description: 'Traditional 30×30 labyrinth with recursive corridors and isolated dead ends.',
    gridData,
    start,
    goal,
  };
}

/**
 * 2. Newspaper Maze Puzzle (25x25) - Concentric rings with gaps
 */
function createNewspaperPuzzle(): SampleMap {
  const rows = 25;
  const cols = 25;
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  // Build concentric rectangular loops with selective openings
  for (let ring = 2; ring < 11; ring += 2) {
    const minR = ring;
    const maxR = rows - 1 - ring;
    const minC = ring;
    const maxC = cols - 1 - ring;

    for (let c = minC; c <= maxC; c++) {
      grid[minR][c] = 1;
      grid[maxR][c] = 1;
    }
    for (let r = minR; r <= maxR; r++) {
      grid[r][minC] = 1;
      grid[r][maxC] = 1;
    }

    // Carve 2 openings in each ring
    const gap1 = minC + ((ring * 3) % (maxC - minC - 1)) + 1;
    const gap2 = minR + ((ring * 2) % (maxR - minR - 1)) + 1;
    grid[minR][gap1] = 0;
    grid[gap2][maxC] = 0;
  }

  // Outer boundary
  for (let r = 0; r < rows; r++) {
    grid[r][0] = 1;
    grid[r][cols - 1] = 1;
  }
  for (let c = 0; c < cols; c++) {
    grid[0][c] = 1;
    grid[rows - 1][c] = 1;
  }

  const start: Point = { row: 1, col: 1 };
  const goal: Point = { row: 12, col: 12 }; // Center target
  grid[start.row][start.col] = 0;
  grid[goal.row][goal.col] = 0;

  return {
    id: 'newspaper-puzzle',
    name: 'Newspaper Maze Puzzle',
    difficulty: 'Hard',
    description: 'Concentric winding rings mimicking sunday newspaper mazes, routing inward to center.',
    gridData: grid,
    start,
    goal,
  };
}

/**
 * 3. Duck-to-Lake Puzzle (20x20)
 */
function createDuckToLake(): SampleMap {
  const rows = 20;
  const cols = 20;
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  // Boundaries
  for (let r = 0; r < rows; r++) {
    grid[r][0] = 1;
    grid[r][cols - 1] = 1;
  }
  for (let c = 0; c < cols; c++) {
    grid[0][c] = 1;
    grid[rows - 1][c] = 1;
  }

  // Reeds & pond obstacles
  const obstacles: [number, number][] = [
    // Top reeds
    [3, 3], [3, 4], [3, 5], [4, 5], [5, 5], [6, 5],
    [5, 2], [6, 2], [7, 2], [8, 2],
    // Central island
    [8, 7], [8, 8], [8, 9], [8, 10], [9, 10], [10, 10], [11, 10], [12, 10],
    [10, 7], [11, 7], [12, 7],
    // Right thicket
    [4, 12], [4, 13], [4, 14], [4, 15], [5, 12], [6, 12], [7, 12],
    [9, 14], [10, 14], [11, 14], [12, 14], [13, 14],
    // Bottom barriers
    [14, 3], [14, 4], [14, 5], [14, 6], [15, 6], [16, 6],
    [15, 11], [15, 12], [16, 12], [17, 12],
  ];

  obstacles.forEach(([r, c]) => {
    if (r < rows && c < cols) grid[r][c] = 1;
  });

  const start: Point = { row: 2, col: 2 }; // Duck start nest
  const goal: Point = { row: 17, col: 17 }; // Lake haven

  return {
    id: 'duck-to-lake',
    name: 'Duck-to-Lake Puzzle',
    difficulty: 'Easy',
    description: 'Help the duck navigate around thick reeds, rocks, and mud banks to reach the calm lake.',
    gridData: grid,
    start,
    goal,
  };
}

/**
 * 4. Complex Obstacle Maze (40x40)
 */
function createComplexObstacleMaze(): SampleMap {
  const rows = 40;
  const cols = 40;
  const grid = generateMazeDFS(rows, cols, 9876);

  // Add selective plazas / chambers
  for (let r = 10; r <= 15; r++) {
    for (let c = 10; c <= 15; c++) {
      grid[r][c] = 0;
    }
  }
  for (let r = 24; r <= 30; r++) {
    for (let c = 24; c <= 30; c++) {
      grid[r][c] = 0;
    }
  }

  // Add strategic diagonal barrier walls inside plazas
  for (let i = 0; i < 4; i++) {
    grid[11 + i][11 + i] = 1;
    grid[25 + i][28 - i] = 1;
  }

  const start: Point = { row: 1, col: 1 };
  const goal: Point = { row: 38, col: 38 };

  grid[start.row][start.col] = 0;
  grid[start.row][start.col + 1] = 0;
  grid[goal.row][goal.col] = 0;
  grid[goal.row][goal.col - 1] = 0;

  return {
    id: 'complex-obstacle-maze',
    name: 'Complex Obstacle Maze',
    difficulty: 'Hard',
    description: 'Expansive 40×40 hybrid maze with open arenas, narrow bottlenecks, and multi-path branches.',
    gridData: grid,
    start,
    goal,
  };
}

/**
 * 5. Floor Plan Navigation (35x25) - Architectural office floor plan
 */
function createFloorPlan(): SampleMap {
  const rows = 35;
  const cols = 25;
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  // Outer boundary walls
  for (let r = 0; r < rows; r++) {
    grid[r][0] = 1;
    grid[r][cols - 1] = 1;
  }
  for (let c = 0; c < cols; c++) {
    grid[0][c] = 1;
    grid[rows - 1][c] = 1;
  }

  // Main central corridor at col 12
  // Horizontal dividing walls for rooms
  const horizontalWalls = [7, 14, 21, 28];
  horizontalWalls.forEach((r) => {
    for (let c = 1; c < cols - 1; c++) {
      grid[r][c] = 1;
    }
    // Room door on west wing
    grid[r][5] = 0;
    // Room door on east wing
    grid[r][19] = 0;
    // Corridor walkway
    grid[r][12] = 0;
  });

  // Vertical dividing walls (west wing divider, east wing divider)
  for (let r = 1; r < rows - 1; r++) {
    // West corridor wall
    if (r % 7 !== 3) {
      grid[r][9] = 1;
    }
    // East corridor wall
    if (r % 7 !== 4) {
      grid[r][15] = 1;
    }
  }

  // Furnishings / interior cubicle obstacles
  for (let r = 2; r <= 5; r++) {
    grid[r][2] = 1;
    grid[r][3] = 1;
  }
  for (let r = 9; r <= 12; r++) {
    grid[r][21] = 1;
    grid[r][22] = 1;
  }
  for (let r = 23; r <= 26; r++) {
    grid[r][3] = 1;
    grid[r][4] = 1;
  }

  const start: Point = { row: 1, col: 12 }; // Building entrance in central corridor
  const goal: Point = { row: 31, col: 21 }; // Executive Corner Office

  grid[start.row][start.col] = 0;
  grid[goal.row][goal.col] = 0;

  return {
    id: 'floor-plan',
    name: 'Floor Plan Navigation',
    difficulty: 'Medium',
    description: 'Realistic architectural office layout with hallway corridors, offices, and designated doors.',
    gridData: grid,
    start,
    goal,
  };
}

/**
 * 6. High-Density Grid (50x50)
 */
function createHighDensityGrid(): SampleMap {
  const rows = 50;
  const cols = 50;
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  // Outer boundary
  for (let r = 0; r < rows; r++) {
    grid[r][0] = 1;
    grid[r][cols - 1] = 1;
  }
  for (let c = 0; c < cols; c++) {
    grid[0][c] = 1;
    grid[rows - 1][c] = 1;
  }

  // Procedural obstacle cluster distribution
  for (let r = 2; r < rows - 2; r++) {
    for (let c = 2; c < cols - 2; c++) {
      // Periodic geometric blocks with gaps
      const blockR = Math.floor(r / 5);
      const blockC = Math.floor(c / 5);

      if ((blockR + blockC) % 2 === 1) {
        if ((r % 5 === 1 || r % 5 === 2) && (c % 5 === 1 || c % 5 === 2 || c % 5 === 3)) {
          grid[r][c] = 1;
        }
      } else {
        if (r % 7 === 0 && c % 4 !== 0) {
          grid[r][c] = 1;
        }
      }
    }
  }

  const start: Point = { row: 2, col: 2 };
  const goal: Point = { row: 47, col: 47 };

  // Guarantee corridor at start and goal
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (start.row + dr > 0 && start.row + dr < rows - 1 && start.col + dc > 0 && start.col + dc < cols - 1) {
        grid[start.row + dr][start.col + dc] = 0;
      }
      if (goal.row + dr > 0 && goal.row + dr < rows - 1 && goal.col + dc > 0 && goal.col + dc < cols - 1) {
        grid[goal.row + dr][goal.col + dc] = 0;
      }
    }
  }

  return {
    id: 'high-density-grid',
    name: 'High-Density Grid',
    difficulty: 'Hard',
    description: 'Challenging 50×50 dense matrix filled with obstacle clusters, evaluating scalability.',
    gridData: grid,
    start,
    goal,
  };
}

export const SAMPLE_MAPS: SampleMap[] = [
  createClassicMaze(),
  createNewspaperPuzzle(),
  createDuckToLake(),
  createComplexObstacleMaze(),
  createFloorPlan(),
  createHighDensityGrid(),
];
