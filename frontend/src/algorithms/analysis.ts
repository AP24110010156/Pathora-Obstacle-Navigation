import { Point, AlgorithmAnalysis } from '../types';

export interface GridAnalysisResult {
  astar: AlgorithmAnalysis;
  lee: AlgorithmAnalysis;
  stats: {
    totalCells: number;
    walkableCells: number;
    obstacleCells: number;
    obstacleDensity: number; // percentage
    manhattanDistance: number;
    directLineObstacleRatio: number;
  };
}

/**
 * Analyzes the grid configuration and returns predictive estimates and recommendations
 * for both A* and Lee's Algorithm.
 */
export function analyzeGrid(
  grid: number[][],
  start: Point,
  goal: Point
): GridAnalysisResult {
  const rows = grid.length;
  const cols = rows > 0 ? grid[0].length : 0;
  const totalCells = rows * cols;

  if (totalCells === 0) {
    return {
      astar: {
        algorithmName: 'A* Search',
        estimatedTime: '< 1 ms',
        estimatedNodesExplored: '0',
        searchStrategy: 'Heuristic-guided directed search',
        expectedPerformance: 'Optimal',
        recommendation: 'Empty grid',
      },
      lee: {
        algorithmName: "Lee's Algorithm",
        estimatedTime: '< 1 ms',
        estimatedNodesExplored: '0',
        searchStrategy: 'Uniform wavefront BFS expansion',
        expectedPerformance: 'Optimal',
        recommendation: 'Empty grid',
      },
      stats: {
        totalCells: 0,
        walkableCells: 0,
        obstacleCells: 0,
        obstacleDensity: 0,
        manhattanDistance: 0,
        directLineObstacleRatio: 0,
      },
    };
  }

  let obstacleCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) obstacleCount++;
    }
  }

  const walkableCells = totalCells - obstacleCount;
  const obstacleDensity = Math.round((obstacleCount / totalCells) * 100);
  const manhattanDist = Math.abs(start.row - goal.row) + Math.abs(start.col - goal.col);

  // Sample along Bresenham or direct line between start and goal to check line-of-sight blockage
  let directLineObstacles = 0;
  let lineSamples = 0;
  const sampleSteps = Math.max(10, Math.floor(manhattanDist));
  for (let i = 0; i <= sampleSteps; i++) {
    const t = i / sampleSteps;
    const r = Math.min(rows - 1, Math.max(0, Math.round(start.row + t * (goal.row - start.row))));
    const c = Math.min(cols - 1, Math.max(0, Math.round(start.col + t * (goal.col - start.col))));
    lineSamples++;
    if (grid[r][c] === 1) {
      directLineObstacles++;
    }
  }
  const directLineRatio = Math.round((directLineObstacles / lineSamples) * 100);

  // Predict nodes explored
  // A* explores an elliptical beam towards goal, roughly 25% - 60% of walkable cells, modulated by obstacles
  const astarFactor = Math.min(0.65, Math.max(0.2, (manhattanDist / (rows + cols)) * 0.7 + (directLineRatio / 300)));
  const estimatedAstarNodes = Math.max(
    manhattanDist,
    Math.min(walkableCells, Math.round(walkableCells * astarFactor))
  );

  // Lee's BFS expands circular waves until reaching goal, typically 45% - 85% of walkable area
  const leeRadius = manhattanDist / 1.4;
  const areaRatio = Math.min(0.9, Math.max(0.4, (Math.PI * Math.pow(leeRadius, 2)) / totalCells));
  const estimatedLeeNodes = Math.max(
    manhattanDist,
    Math.min(walkableCells, Math.round(walkableCells * areaRatio))
  );

  // Estimated execution time (ms) based on cell count and JS operations
  const astarTimeEstimate = Math.max(0.5, (estimatedAstarNodes * 0.003)).toFixed(1);
  const leeTimeEstimate = Math.max(0.5, (estimatedLeeNodes * 0.004)).toFixed(1);

  // Recommendation logic
  let astarRec = 'Strongly Recommended: A* will navigate directly toward the destination with minimal branching.';
  let leeRec = 'Acceptable: Guarantees shortest path but will inspect wider areas.';

  if (obstacleDensity > 55) {
    astarRec = 'Recommended: Even in dense mazes, the Manhattan heuristic prevents expanding in counter-directions.';
    leeRec = 'Alternative: If maze has many deep local minima, Lee can verify minimum step count reliably.';
  } else if (directLineRatio > 60) {
    astarRec = 'Cautious: Direct path is blocked; A* will back-track around barriers before continuing forward.';
    leeRec = 'Competitive: High barrier density may cause uniform wavefronts to find detour corridors.';
  }

  return {
    astar: {
      algorithmName: 'A* Search',
      estimatedTime: `~${astarTimeEstimate} ms`,
      estimatedNodesExplored: `~${estimatedAstarNodes.toLocaleString()} cells`,
      searchStrategy: 'Informed Heuristic Search (f = g + h)',
      expectedPerformance: `${Math.round((1 - estimatedAstarNodes / Math.max(1, estimatedLeeNodes)) * 100)}% fewer nodes explored than BFS`,
      recommendation: astarRec,
    },
    lee: {
      algorithmName: "Lee's Algorithm",
      estimatedTime: `~${leeTimeEstimate} ms`,
      estimatedNodesExplored: `~${estimatedLeeNodes.toLocaleString()} cells`,
      searchStrategy: 'Uninformed Breadth-First Wave Propagation',
      expectedPerformance: 'Exhaustive shortest-path discovery',
      recommendation: leeRec,
    },
    stats: {
      totalCells,
      walkableCells,
      obstacleCells: obstacleCount,
      obstacleDensity,
      manhattanDistance: manhattanDist,
      directLineObstacleRatio: directLineRatio,
    },
  };
}
