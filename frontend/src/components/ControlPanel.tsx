import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Trash2,
  Cpu,
  Compass,
  Columns,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AnimationSpeed, InteractionMode, WorkspaceStatus } from '../types';

interface ControlPanelProps {
  gridSize: number;
  onGridSizeChange: (size: number) => void;
  interactionMode: InteractionMode;
  onSetInteractionMode: (mode: InteractionMode) => void;
  workspaceStatus: WorkspaceStatus;
  disableAnimation: boolean;
  onToggleDisableAnimation: (disable: boolean) => void;
  animationState: {
    isPlaying: boolean;
    isPaused: boolean;
    speed: AnimationSpeed;
    currentStep: number;
    totalSteps: number;
  };
  onPlayPause: () => void;
  onRestart: () => void;
  onSetSpeed: (speed: AnimationSpeed) => void;
  onRunAStar: () => void;
  onRunLee: () => void;
  onRunBoth: () => void;
  onClearResults: () => void;
  onResetGrid: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  gridSize,
  onGridSizeChange,
  interactionMode,
  onSetInteractionMode,
  workspaceStatus,
  disableAnimation,
  onToggleDisableAnimation,
  animationState,
  onPlayPause,
  onRestart,
  onSetSpeed,
  onRunAStar,
  onRunLee,
  onRunBoth,
  onClearResults,
  onResetGrid,
}) => {
  const isSearching = workspaceStatus === 'searching';

  return (
    <div className="glass-card rounded-2xl p-5 border border-purple-500/20 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-2.5 pb-2 border-b border-purple-500/15">
        <div className="p-2 rounded-lg bg-purple-600/20 text-purple-400 border border-purple-500/30">
          <Cpu className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Execution Console
          </h3>
          <p className="text-[11px] text-zinc-400">
            Path computation & animation engine
          </p>
        </div>
      </div>

      {/* Primary Pathfinding Launchers */}
      <div className="space-y-2.5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-300">
          Run Algorithm
        </label>
        <div className="grid grid-cols-1 gap-2">
          {/* Run A* */}
          <button
            onClick={onRunAStar}
            disabled={isSearching}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 shadow-lg shadow-purple-600/20 transition flex items-center justify-between disabled:opacity-50"
          >
            <div className="flex items-center space-x-2">
              <Compass className="w-4 h-4 text-purple-300" />
              <span>Run A* Search</span>
            </div>
            <span className="text-[10px] font-mono opacity-80 uppercase tracking-widest bg-black/25 px-2 py-0.5 rounded">
              Heuristic
            </span>
          </button>

          {/* Run Lee's */}
          <button
            onClick={onRunLee}
            disabled={isSearching}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 border border-pink-400/30 shadow-lg shadow-pink-600/20 transition flex items-center justify-between disabled:opacity-50"
          >
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-pink-300" />
              <span>Run Lee's (BFS)</span>
            </div>
            <span className="text-[10px] font-mono opacity-80 uppercase tracking-widest bg-black/25 px-2 py-0.5 rounded">
              Wavefront
            </span>
          </button>

          {/* Run Both for Comparison */}
          <button
            onClick={onRunBoth}
            disabled={isSearching}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-600 via-purple-600 to-violet-600 hover:from-pink-500 hover:to-violet-500 border border-purple-400/40 shadow-lg shadow-purple-600/25 transition flex items-center justify-between disabled:opacity-50"
          >
            <div className="flex items-center space-x-2">
              <Columns className="w-4 h-4 text-white" />
              <span>Benchmark Both</span>
            </div>
            <span className="text-[10px] font-mono opacity-90 uppercase tracking-widest bg-black/30 px-2 py-0.5 rounded">
              Compare
            </span>
          </button>
        </div>
      </div>

      {/* Animation Controls */}
      <div className="space-y-3 pt-2 border-t border-purple-500/15">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
            Wave Animation
          </label>
          <label className="flex items-center space-x-2 text-[11px] text-zinc-400 cursor-pointer">
            <input
              type="checkbox"
              checked={disableAnimation}
              onChange={(e) => onToggleDisableAnimation(e.target.checked)}
              className="accent-purple-500 rounded cursor-pointer"
            />
            <span>Instant</span>
          </label>
        </div>

        {/* Play/Pause & Speed Buttons */}
        {!disableAnimation && (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <button
                onClick={onPlayPause}
                disabled={!animationState.isPlaying && animationState.currentStep === 0}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-zinc-200 border border-purple-500/20 transition flex items-center justify-center space-x-1.5 disabled:opacity-40"
              >
                {animationState.isPaused ? (
                  <>
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <button
                onClick={onRestart}
                disabled={animationState.totalSteps === 0}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-zinc-200 border border-purple-500/20 transition flex items-center space-x-1 disabled:opacity-40"
                title="Restart playback"
              >
                <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
              </button>
            </div>

            {/* Speed Selector */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-purple-950/25 rounded-xl border border-purple-500/15">
              {(['slow', 'normal', 'fast'] as AnimationSpeed[]).map((spd) => (
                <button
                  key={spd}
                  onClick={() => onSetSpeed(spd)}
                  className={`py-1 text-[11px] font-semibold rounded-lg capitalize transition ${
                    animationState.speed === spd
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>

            {/* Animation Step Progress Bar */}
            {animationState.totalSteps > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                  <span>Progress</span>
                  <span>
                    {animationState.currentStep} / {animationState.totalSteps}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-purple-950/50 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-100"
                    style={{
                      width: `${Math.min(
                        100,
                        (animationState.currentStep / Math.max(1, animationState.totalSteps)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid Dimension Slider */}
      <div className="space-y-2 pt-2 border-t border-purple-500/15">
        <div className="flex justify-between text-xs text-zinc-300">
          <span className="font-semibold">Grid Rows (uploaded width auto):</span>
          <span className="font-mono text-purple-400 font-bold">
            {gridSize} rows
          </span>
        </div>
        <input
          type="range"
          min="10"
          max="60"
          step="5"
          value={gridSize}
          onChange={(e) => onGridSizeChange(Number(e.target.value))}
          className="w-full accent-purple-500 cursor-pointer h-1.5 bg-purple-950/60 rounded-lg appearance-none"
        />
        <div className="flex justify-between text-[10px] text-zinc-500">
          <span>10×10</span>
          <span>35×35</span>
          <span>60×60</span>
        </div>
      </div>

      {/* Reset & Clear Buttons */}
      <div className="pt-2 border-t border-purple-500/15 grid grid-cols-2 gap-2">
        <button
          onClick={onClearResults}
          className="py-2 px-3 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-purple-500/20 transition flex items-center justify-center space-x-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
          <span>Clear Path</span>
        </button>

        <button
          onClick={onResetGrid}
          className="py-2 px-3 rounded-xl text-xs font-semibold text-rose-300 hover:text-rose-100 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition flex items-center justify-center space-x-1.5"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose-400" />
          <span>Reset Grid</span>
        </button>
      </div>
    </div>
  );
};
