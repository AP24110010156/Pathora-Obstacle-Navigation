import { Point, PathResult, ComparisonResult } from '../types';

/** HTTP adapter only. The A* and Lee algorithms execute in Java (Pathfinding.java). */
async function request<T>(endpoint: 'astar' | 'lee' | 'benchmark', grid: number[][],
                          start: Point, goal: Point): Promise<T> {
  const input = new URLSearchParams({
    grid: grid.map(row => row.map(cell => cell === 1 ? '1' : '0').join('')).join('/'),
    startRow: String(start.row), startCol: String(start.col),
    goalRow: String(goal.row), goalCol: String(goal.col),
  });
  const response = await fetch(`/api/pathfinding/${endpoint}`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: input.toString(),
  });
  if (!response.ok) {
    let error = `Java pathfinding failed (HTTP ${response.status})`;
    try { const detail = await response.json(); if (detail.error) error = detail.error; } catch { /* ignore */ }
    throw new Error(error);
  }
  return response.json() as Promise<T>;
}

export const runAStarAlgorithm = (grid: number[][], start: Point, goal: Point) =>
  request<PathResult>('astar', grid, start, goal);
export const runLeeAlgorithm = (grid: number[][], start: Point, goal: Point) =>
  request<PathResult>('lee', grid, start, goal);
export const benchmarkAlgorithms = (grid: number[][], start: Point, goal: Point) =>
  request<ComparisonResult>('benchmark', grid, start, goal);
