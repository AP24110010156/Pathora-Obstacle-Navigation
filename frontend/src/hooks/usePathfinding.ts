import { useState, useCallback, useEffect, useRef } from 'react';
import {
  Point,
  PathResult,
  ComparisonResult,
  WorkspaceStatus,
  SampleMap,
  InteractionMode,
} from '../types';
import { runAStarAlgorithm, runLeeAlgorithm, benchmarkAlgorithms } from '../api/pathfinding';
import { analyzeGrid, GridAnalysisResult } from '../algorithms/analysis';
import { useAnimation } from './useAnimation';
import { extractMap } from '../utils/imageProcessor';
import { SAMPLE_MAPS } from '../data/sampleMaps';

export function usePathfinding() {
  // Invalidates responses from a previous grid or algorithm run.
  const requestEpoch = useRef(0);
  const [gridSize, setGridSize] = useState<number>(30);
  const [gridData, setGridData] = useState<number[][]>(() => {
    // Default to Classic Maze
    return SAMPLE_MAPS[0].gridData.map((row) => [...row]);
  });
  const [startPoint, setStartPoint] = useState<Point>({ row: 1, col: 1 });
  const [goalPoint, setGoalPoint] = useState<Point>({ row: 27, col: 27 });

  const [interactionMode, setInteractionMode] = useState<InteractionMode>('obstacle');
  const [workspaceStatus, setWorkspaceStatus] = useState<WorkspaceStatus>('idle');
  const [activeAlgorithm, setActiveAlgorithm] = useState<'astar' | 'lee' | 'both'>('astar');
  const [disableAnimation, setDisableAnimation] = useState<boolean>(false);

  // Results
  const [currentResult, setCurrentResult] = useState<PathResult | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult>({
    astar: null,
    lee: null,
  });
  // The comparison matrix is strictly opt-in via Benchmark Both.
  const [benchmarkVisible, setBenchmarkVisible] = useState(false);

  // Visual points currently rendered on canvas during animation
  const [visualExplored, setVisualExplored] = useState<Point[]>([]);
  const [visualPath, setVisualPath] = useState<Point[]>([]);

  // Predictive Analysis
  const [analysis, setAnalysis] = useState<GridAnalysisResult>(() =>
    analyzeGrid(SAMPLE_MAPS[0].gridData, { row: 1, col: 1 }, { row: 27, col: 27 })
  );

  // Update analysis whenever grid, start or goal changes
  const updateAnalysis = useCallback(
    (grid: number[][], start: Point, goal: Point) => {
      const res = analyzeGrid(grid, start, goal);
      setAnalysis(res);
    },
    []
  );

  const handleUpdateRender = useCallback((explored: Point[], path: Point[]) => {
    setVisualExplored(explored);
    setVisualPath(path);
  }, []);

  const handleAnimationComplete = useCallback(() => {
    setWorkspaceStatus('completed');
  }, []);

  const animationControls = useAnimation({
    onUpdateRender: handleUpdateRender,
    onComplete: handleAnimationComplete,
  });

  const { startAnimation, completeInstantly, cleanupAnimation } = animationControls;

  // Clear pathfinding results while keeping grid intact
  const clearResults = useCallback(() => {
    ++requestEpoch.current;
    cleanupAnimation();
    setCurrentResult(null);
    setComparisonResult({ astar: null, lee: null });
    setBenchmarkVisible(false);
    setVisualExplored([]);
    setVisualPath([]);
    setWorkspaceStatus('idle');
  }, [cleanupAnimation]);

  // Reset grid entirely to an empty grid
  const resetGrid = useCallback(
    (newSize: number = gridSize) => {
      ++requestEpoch.current;
      cleanupAnimation();
      setGridSize(newSize);
      const emptyGrid: number[][] = Array.from({ length: newSize }, () =>
        Array(newSize).fill(0)
      );
      const newStart: Point = { row: 1, col: 1 };
      const newGoal: Point = { row: newSize - 2, col: newSize - 2 };

      setGridData(emptyGrid);
      setStartPoint(newStart);
      setGoalPoint(newGoal);
      setCurrentResult(null);
      setVisualExplored([]);
      setVisualPath([]);
      setComparisonResult({ astar: null, lee: null });
      setBenchmarkVisible(false);
      setWorkspaceStatus('idle');
      updateAnalysis(emptyGrid, newStart, newGoal);
    },
    [gridSize, cleanupAnimation, updateAnalysis]
  );

  // Load a sample map
  const loadSampleMap = useCallback(
    (map: SampleMap) => {
      ++requestEpoch.current;
      cleanupAnimation();
      const clonedGrid = map.gridData.map((row) => [...row]);
      setGridSize(clonedGrid.length);
      setGridData(clonedGrid);
      setStartPoint({ ...map.start });
      setGoalPoint({ ...map.goal });
      setCurrentResult(null);
      setVisualExplored([]);
      setVisualPath([]);
      setComparisonResult({ astar: null, lee: null });
      setBenchmarkVisible(false);
      setWorkspaceStatus('idle');
      updateAnalysis(clonedGrid, map.start, map.goal);
    },
    [cleanupAnimation, updateAnalysis]
  );

  // Generate grid from uploaded image
  const generateGridFromImage = useCallback(
    (
      canvas: HTMLCanvasElement,
      size: number,
      threshold: number = 128,
      invert: boolean = false
    ) => {
      ++requestEpoch.current;
      cleanupAnimation();
      setWorkspaceStatus('processing');
      try {
        const extracted = extractMap(canvas, size, threshold, invert);
        const processed = extracted.grid;
        const newStart = extracted.start;
        const newGoal = extracted.goal;
        console.info('PATHORA image analysis:', extracted.note);

        setGridSize(processed.length);
        setGridData(processed);
        setStartPoint(newStart);
        setGoalPoint(newGoal);
        setCurrentResult(null);
        setComparisonResult({ astar: null, lee: null });
        setBenchmarkVisible(false);
        setVisualExplored([]);
        setVisualPath([]);
        setWorkspaceStatus('idle');
        updateAnalysis(processed, newStart, newGoal);
      } catch (err) {
        console.error('Image processing error:', err);
        setWorkspaceStatus('error');
      }
    },
    [cleanupAnimation, updateAnalysis]
  );

  // Toggle or draw obstacle; invalidate measurements before changing the grid.
  const toggleObstacle = useCallback(
    (row: number, col: number, forceValue?: number) => {
      if (
        (row === startPoint.row && col === startPoint.col) ||
        (row === goalPoint.row && col === goalPoint.col) ||
        !gridData[row] || col < 0 || col >= gridData[row].length
      ) return;

      const currentValue = gridData[row][col];
      const newValue = forceValue !== undefined ? forceValue : currentValue === 1 ? 0 : 1;
      if (currentValue === newValue) return;

      ++requestEpoch.current;
      cleanupAnimation();
      setCurrentResult(null);
      setComparisonResult({ astar: null, lee: null });
      setBenchmarkVisible(false);
      setVisualExplored([]);
      setVisualPath([]);
      setWorkspaceStatus('idle');
      setGridData((prev) => {
        const next = prev.map((r) => [...r]);
        next[row][col] = newValue;
        updateAnalysis(next, startPoint, goalPoint);
        return next;
      });
    },
    [startPoint, goalPoint, gridData, updateAnalysis, cleanupAnimation]
  );

  // Set start point
  const handleSetStartPoint = useCallback(
    (point: Point) => {
      if (point.row === goalPoint.row && point.col === goalPoint.col || gridData[point.row]?.[point.col] !== 0) return;
      setGridData((prev) => {
        const next = prev.map((r) => [...r]);
        if (next[point.row]?.[point.col] !== 0) return prev;
        updateAnalysis(next, point, goalPoint);
        return next;
      });
      ++requestEpoch.current;
      cleanupAnimation();
      setCurrentResult(null);
      setComparisonResult({ astar: null, lee: null });
      setBenchmarkVisible(false);
      setVisualExplored([]);
      setVisualPath([]);
      setWorkspaceStatus('idle');
      setStartPoint(point);
    },
    [goalPoint, gridData, updateAnalysis, cleanupAnimation]
  );

  // Set goal point
  const handleSetGoalPoint = useCallback(
    (point: Point) => {
      if (point.row === startPoint.row && point.col === startPoint.col || gridData[point.row]?.[point.col] !== 0) return;
      setGridData((prev) => {
        const next = prev.map((r) => [...r]);
        if (next[point.row]?.[point.col] !== 0) return prev;
        updateAnalysis(next, startPoint, point);
        return next;
      });
      ++requestEpoch.current;
      cleanupAnimation();
      setCurrentResult(null);
      setComparisonResult({ astar: null, lee: null });
      setBenchmarkVisible(false);
      setVisualExplored([]);
      setVisualPath([]);
      setWorkspaceStatus('idle');
      setGoalPoint(point);
    },
    [startPoint, gridData, updateAnalysis, cleanupAnimation]
  );

  // Run A*
  const runAStar = useCallback(async () => {
    const epoch = ++requestEpoch.current;
    cleanupAnimation();
    setWorkspaceStatus('searching');
    setActiveAlgorithm('astar');

    let result: PathResult;
    try { result = await runAStarAlgorithm(gridData, startPoint, goalPoint); }
    catch (error) { if (epoch === requestEpoch.current) { console.error(error); setWorkspaceStatus('error'); } return; }
    if (epoch !== requestEpoch.current) return;
    setCurrentResult(result);
    setBenchmarkVisible(false);
    setComparisonResult({ astar: result, lee: null });

    if (disableAnimation) {
      setVisualExplored(result.exploredNodes);
      setVisualPath(result.path);
      setWorkspaceStatus('completed');
    } else {
      startAnimation(result);
    }
  }, [cleanupAnimation, gridData, startPoint, goalPoint, disableAnimation, startAnimation]);

  // Run Lee's
  const runLee = useCallback(async () => {
    const epoch = ++requestEpoch.current;
    cleanupAnimation();
    setWorkspaceStatus('searching');
    setActiveAlgorithm('lee');

    let result: PathResult;
    try { result = await runLeeAlgorithm(gridData, startPoint, goalPoint); }
    catch (error) { if (epoch === requestEpoch.current) { console.error(error); setWorkspaceStatus('error'); } return; }
    if (epoch !== requestEpoch.current) return;
    setCurrentResult(result);
    setBenchmarkVisible(false);
    setComparisonResult({ astar: null, lee: result });

    if (disableAnimation) {
      setVisualExplored(result.exploredNodes);
      setVisualPath(result.path);
      setWorkspaceStatus('completed');
    } else {
      startAnimation(result);
    }
  }, [cleanupAnimation, gridData, startPoint, goalPoint, disableAnimation, startAnimation]);

  // Java benchmarks the same grid with warm-up + five measured trials per algorithm.
  const runBoth = useCallback(async () => {
    const epoch = ++requestEpoch.current;
    cleanupAnimation();
    setWorkspaceStatus('searching');
    setActiveAlgorithm('both');
    setVisualExplored([]);
    setVisualPath([]);
    try {
      const results = await benchmarkAlgorithms(gridData, startPoint, goalPoint);
      if (epoch !== requestEpoch.current) return;
      setComparisonResult(results);
      setCurrentResult(null);
      setBenchmarkVisible(true);
      setWorkspaceStatus('completed');
    } catch (error) {
      if (epoch === requestEpoch.current) { console.error(error); setWorkspaceStatus('error'); }
    }
  }, [cleanupAnimation, gridData, startPoint, goalPoint]);

  return {
    gridSize,
    setGridSize,
    gridData,
    setGridData,
    startPoint,
    setStartPoint: handleSetStartPoint,
    goalPoint,
    setGoalPoint: handleSetGoalPoint,
    interactionMode,
    setInteractionMode,
    workspaceStatus,
    activeAlgorithm,
    currentResult,
    comparisonResult,
    benchmarkVisible,
    visualExplored,
    visualPath,
    analysis,
    disableAnimation,
    setDisableAnimation,
    runAStar,
    runLee,
    runBoth,
    clearResults,
    resetGrid,
    loadSampleMap,
    generateGridFromImage,
    toggleObstacle,
    animationControls,
  };
}
