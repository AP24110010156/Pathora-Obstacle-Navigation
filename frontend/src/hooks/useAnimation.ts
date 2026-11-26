import { useState, useRef, useCallback, useEffect } from 'react';
import { AnimationState, AnimationSpeed, Point, PathResult } from '../types';

const SPEED_INTERVALS: Record<AnimationSpeed, number> = {
  slow: 45,    // 45ms per step
  normal: 12,  // 12ms per step
  fast: 2,     // 2ms per step
};

interface UseAnimationProps {
  onUpdateRender?: (explored: Point[], path: Point[]) => void;
  onComplete?: () => void;
}

export function useAnimation({ onUpdateRender, onComplete }: UseAnimationProps = {}) {
  const [animationState, setAnimationState] = useState<AnimationState>({
    isPlaying: false,
    isPaused: false,
    speed: 'normal',
    currentStep: 0,
    totalSteps: 0,
  });

  const stateRef = useRef(animationState);
  stateRef.current = animationState;

  const currentResultRef = useRef<PathResult | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const lastStepTimeRef = useRef<number>(0);
  const exploredAccumulatorRef = useRef<Point[]>([]);
  const pathAccumulatorRef = useRef<Point[]>([]);
  const stepIndexRef = useRef<number>(0);
  const pathIndexRef = useRef<number>(0);

  const cleanupAnimation = useCallback(() => {
    if (animationFrameIdRef.current !== null) {
      cancelAnimationFrame(animationFrameIdRef.current);
      animationFrameIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cleanupAnimation();
  }, [cleanupAnimation]);

  const tick = useCallback((timestamp: number) => {
    if (!stateRef.current.isPlaying || stateRef.current.isPaused) {
      return;
    }

    const interval = SPEED_INTERVALS[stateRef.current.speed];
    const elapsed = timestamp - lastStepTimeRef.current;

    if (elapsed >= interval) {
      lastStepTimeRef.current = timestamp;

      const result = currentResultRef.current;
      if (!result) {
        cleanupAnimation();
        return;
      }

      const totalExplorationSteps = result.searchSteps.length;
      const totalPathSteps = result.path.length;

      // Phase 1: Exploration animation
      if (stepIndexRef.current < totalExplorationSteps) {
        const batch = result.searchSteps[stepIndexRef.current];
        exploredAccumulatorRef.current = [...exploredAccumulatorRef.current, ...batch];
        stepIndexRef.current += 1;

        setAnimationState((prev) => ({
          ...prev,
          currentStep: stepIndexRef.current,
        }));

        if (onUpdateRender) {
          onUpdateRender(exploredAccumulatorRef.current, []);
        }
      }
      // Phase 2: Shortest Path animation
      else if (pathIndexRef.current < totalPathSteps) {
        const nextPoint = result.path[pathIndexRef.current];
        pathAccumulatorRef.current = [...pathAccumulatorRef.current, nextPoint];
        pathIndexRef.current += 1;

        setAnimationState((prev) => ({
          ...prev,
          currentStep: totalExplorationSteps + pathIndexRef.current,
        }));

        if (onUpdateRender) {
          onUpdateRender(exploredAccumulatorRef.current, pathAccumulatorRef.current);
        }
      }
      // Finished
      else {
        setAnimationState((prev) => ({
          ...prev,
          isPlaying: false,
          isPaused: false,
          currentStep: prev.totalSteps,
        }));
        cleanupAnimation();
        if (onComplete) {
          onComplete();
        }
        return;
      }
    }

    animationFrameIdRef.current = requestAnimationFrame(tick);
  }, [cleanupAnimation, onUpdateRender, onComplete]);

  const startAnimation = useCallback((result: PathResult) => {
    cleanupAnimation();
    currentResultRef.current = result;
    exploredAccumulatorRef.current = [];
    pathAccumulatorRef.current = [];
    stepIndexRef.current = 0;
    pathIndexRef.current = 0;
    lastStepTimeRef.current = performance.now();

    const totalSteps = result.searchSteps.length + (result.pathFound ? result.path.length : 0);

    setAnimationState((prev) => ({
      ...prev,
      isPlaying: true,
      isPaused: false,
      currentStep: 0,
      totalSteps,
    }));

    animationFrameIdRef.current = requestAnimationFrame(tick);
  }, [cleanupAnimation, tick]);

  const pause = useCallback(() => {
    setAnimationState((prev) => ({ ...prev, isPaused: true }));
    cleanupAnimation();
  }, [cleanupAnimation]);

  const resume = useCallback(() => {
    if (!stateRef.current.isPlaying || !stateRef.current.isPaused) return;
    setAnimationState((prev) => ({ ...prev, isPaused: false }));
    lastStepTimeRef.current = performance.now();
    animationFrameIdRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const restart = useCallback(() => {
    if (currentResultRef.current) {
      startAnimation(currentResultRef.current);
    }
  }, [startAnimation]);

  const setSpeed = useCallback((speed: AnimationSpeed) => {
    setAnimationState((prev) => ({ ...prev, speed }));
  }, []);

  const completeInstantly = useCallback(() => {
    cleanupAnimation();
    if (currentResultRef.current) {
      const result = currentResultRef.current;
      const allExplored = result.exploredNodes;
      const allPath = result.path;
      exploredAccumulatorRef.current = allExplored;
      pathAccumulatorRef.current = allPath;
      const totalSteps = result.searchSteps.length + (result.pathFound ? result.path.length : 0);

      setAnimationState((prev) => ({
        ...prev,
        isPlaying: false,
        isPaused: false,
        currentStep: totalSteps,
        totalSteps,
      }));

      if (onUpdateRender) {
        onUpdateRender(allExplored, allPath);
      }
      if (onComplete) {
        onComplete();
      }
    }
  }, [cleanupAnimation, onUpdateRender, onComplete]);

  return {
    animationState,
    startAnimation,
    pause,
    resume,
    restart,
    setSpeed,
    completeInstantly,
    cleanupAnimation,
  };
}
