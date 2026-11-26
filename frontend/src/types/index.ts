export interface Point {
  row: number;
  col: number;
}

export interface GridCell {
  row: number;
  col: number;
  isObstacle: boolean;
  isStart: boolean;
  isGoal: boolean;
  isPath: boolean;
  isExplored: boolean;
  weight: number;
}

export type Grid = GridCell[][];

export interface PathResult {
  path: Point[];
  exploredNodes: Point[];
  executionTime: number; // in milliseconds
  nodesExplored: number;
  pathLength: number;
  pathFound: boolean;
  algorithmName: string;
  searchSteps: Point[][]; // batches of nodes explored in order
}

export interface AlgorithmAnalysis {
  algorithmName: string;
  estimatedTime: string;
  estimatedNodesExplored: string;
  searchStrategy: string;
  expectedPerformance: string;
  recommendation: string;
}

export interface SampleMap {
  id: string;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  gridData: number[][]; // 0 = walkable, 1 = obstacle
  start: Point;
  goal: Point;
  thumbnail?: string;
}

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export interface AnimationState {
  isPlaying: boolean;
  isPaused: boolean;
  speed: AnimationSpeed;
  currentStep: number;
  totalSteps: number;
}

export interface ProfileData {
  fullName: string;
  phone: string;
  email: string;
}

export interface ComparisonResult {
  astar: PathResult | null;
  lee: PathResult | null;
}

export type WorkspaceStatus = 'idle' | 'processing' | 'analyzing' | 'searching' | 'completed' | 'error';

export type InteractionMode = 'obstacle' | 'start' | 'goal' | 'erase';
