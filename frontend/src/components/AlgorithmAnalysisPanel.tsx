import React from 'react';
import { Compass, Zap, Activity } from 'lucide-react';
import { PathResult } from '../types';
import { GridAnalysisResult } from '../algorithms/analysis';

interface AlgorithmAnalysisPanelProps {
  analysis: GridAnalysisResult;
  astarResult: PathResult | null;
  leeResult: PathResult | null;
  isSearching: boolean;
}

export const AlgorithmAnalysisPanel: React.FC<AlgorithmAnalysisPanelProps> = ({
  analysis,
  astarResult,
  leeResult,
  isSearching,
}) => {
  const hasAstarRun = astarResult !== null;
  const hasLeeRun = leeResult !== null;

  return (
    <div className="glass-card rounded-2xl p-5 border border-purple-500/20 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-purple-500/15">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-lg bg-pink-500/15 text-pink-400 border border-pink-500/25">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Telemetry & Predictive Analysis
            </h3>
            <p className="text-[11px] text-zinc-400">
              Heuristic estimates vs. real-time execution metrics
            </p>
          </div>
        </div>
      </div>

      {/* Grid Stats Bar */}
      <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-xl bg-purple-950/25 border border-purple-500/20 text-xs">
        <div>
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Obstacles</span>
          <span className="font-mono text-white font-bold">
            {analysis.stats.obstacleDensity}% ({analysis.stats.obstacleCells})
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Walkable</span>
          <span className="font-mono text-emerald-400 font-bold">
            {analysis.stats.walkableCells}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Distance</span>
          <span className="font-mono text-pink-400 font-bold">
            {analysis.stats.manhattanDistance}
          </span>
        </div>
      </div>

      {/* A* Card */}
      <div className="p-4 rounded-xl glass-card border border-purple-500/30 space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Compass className="w-4 h-4 text-purple-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              A* Algorithm
            </h4>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
              hasAstarRun
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            }`}
          >
            {hasAstarRun ? 'ACTUAL' : 'ESTIMATE'}
          </span>
        </div>

        {hasAstarRun ? (
          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-2 rounded-lg bg-black/30 border border-purple-500/15">
              <span className="text-[10px] text-zinc-400 block">Execution Time</span>
              <span className="text-base font-bold font-mono text-purple-300">
                {astarResult.executionTime} ms
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/30 border border-purple-500/15">
              <span className="text-[10px] text-zinc-400 block">Nodes Explored</span>
              <span className="text-base font-bold font-mono text-purple-300">
                {astarResult.nodesExplored}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/30 border border-purple-500/15">
              <span className="text-[10px] text-zinc-400 block">Path Steps</span>
              <span className="text-base font-bold font-mono text-emerald-400">
                {astarResult.pathLength}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/30 border border-purple-500/15">
              <span className="text-[10px] text-zinc-400 block">Status</span>
              <span
                className={`text-xs font-bold font-mono ${
                  astarResult.pathFound ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {astarResult.pathFound ? 'Path Solved' : 'Blocked'}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-zinc-300">
              <span className="text-zinc-400">Expected Time:</span>
              <span className="font-mono text-purple-300 font-semibold">
                {analysis.astar.estimatedTime}
              </span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span className="text-zinc-400">Est. Explored Nodes:</span>
              <span className="font-mono text-purple-300 font-semibold">
                {analysis.astar.estimatedNodesExplored}
              </span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span className="text-zinc-400">Efficiency Forecast:</span>
              <span className="text-emerald-400 font-semibold">
                {analysis.astar.expectedPerformance}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Lee's Card */}
      <div className="p-4 rounded-xl glass-card border border-pink-500/30 space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-pink-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Lee's Algorithm (BFS)
            </h4>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
              hasLeeRun
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
            }`}
          >
            {hasLeeRun ? 'ACTUAL' : 'ESTIMATE'}
          </span>
        </div>

        {hasLeeRun ? (
          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-2 rounded-lg bg-black/30 border border-pink-500/15">
              <span className="text-[10px] text-zinc-400 block">Execution Time</span>
              <span className="text-base font-bold font-mono text-pink-300">
                {leeResult.executionTime} ms
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/30 border border-pink-500/15">
              <span className="text-[10px] text-zinc-400 block">Nodes Explored</span>
              <span className="text-base font-bold font-mono text-pink-300">
                {leeResult.nodesExplored}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/30 border border-pink-500/15">
              <span className="text-[10px] text-zinc-400 block">Path Steps</span>
              <span className="text-base font-bold font-mono text-emerald-400">
                {leeResult.pathLength}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/30 border border-pink-500/15">
              <span className="text-[10px] text-zinc-400 block">Status</span>
              <span
                className={`text-xs font-bold font-mono ${
                  leeResult.pathFound ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {leeResult.pathFound ? 'Path Solved' : 'Blocked'}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-zinc-300">
              <span className="text-zinc-400">Expected Time:</span>
              <span className="font-mono text-pink-300 font-semibold">
                {analysis.lee.estimatedTime}
              </span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span className="text-zinc-400">Est. Explored Nodes:</span>
              <span className="font-mono text-pink-300 font-semibold">
                {analysis.lee.estimatedNodesExplored}
              </span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span className="text-zinc-400">Search Strategy:</span>
              <span className="text-zinc-300 font-semibold">
                {analysis.lee.expectedPerformance}
              </span>
            </div>
          </div>
        )}
      </div>


    </div>
  );
};
