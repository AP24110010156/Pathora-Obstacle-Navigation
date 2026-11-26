import React from 'react';
import { Clock, Compass, Zap, BarChart2, Info } from 'lucide-react';
import { PathResult } from '../types';

interface AlgorithmComparisonProps {
  // Only actual measurements from Benchmark Both are accepted here.
  astarResult: PathResult;
  leeResult: PathResult;
}

type Leader = 'A*' | 'Lee' | 'Tie';

const lowerWins = (astar: number, lee: number): Leader =>
  astar < lee ? 'A*' : lee < astar ? 'Lee' : 'Tie';

const leaderText = (leader: Leader) => leader === 'Tie' ? 'Tie' : `${leader} is lower`;

export const AlgorithmComparison: React.FC<AlgorithmComparisonProps> = ({
  astarResult,
  leeResult,
}) => {
  const bothFound = astarResult.pathFound && leeResult.pathFound;
  const sameOutcome = astarResult.pathFound === leeResult.pathFound;
  const timeLeader = lowerWins(astarResult.executionTime, leeResult.executionTime);
  const nodeLeader = lowerWins(astarResult.nodesExplored, leeResult.nodesExplored);
  const pathLeader = lowerWins(astarResult.pathLength, leeResult.pathLength);
  const fastestLabel = !sameOutcome ? 'Not comparable (different outcomes)' :
    timeLeader === 'Tie' ? 'Tie — same measured time' : `${timeLeader} is faster`;

  const maxNodes = Math.max(1, astarResult.nodesExplored, leeResult.nodesExplored);
  const astarBarWidth = Math.round((astarResult.nodesExplored / maxNodes) * 100);
  const leeBarWidth = Math.round((leeResult.nodesExplored / maxNodes) * 100);
  const timeColorA = sameOutcome && timeLeader === 'A*' ? 'text-emerald-400 font-bold' : '';
  const timeColorL = sameOutcome && timeLeader === 'Lee' ? 'text-emerald-400 font-bold' : '';

  return (
    <div className="glass-card rounded-2xl p-6 border border-purple-500/20 shadow-2xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-purple-500/15">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              Comparative Benchmark Matrix
            </h3>
            <p className="text-xs text-zinc-400">
              Same grid · independent A* and Lee execution · median of 5 timed runs each
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
          Measured Results
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-purple-500/15 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <th className="py-3 px-4">Metric</th>
              <th className="py-3 px-4 text-purple-300">
                <span className="inline-flex items-center gap-1.5"><Compass className="w-3.5 h-3.5" /> A* Search</span>
              </th>
              <th className="py-3 px-4 text-pink-300">
                <span className="inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Lee's (BFS)</span>
              </th>
              <th className="py-3 px-4 text-zinc-400 hidden sm:table-cell">Result</th>
            </tr>
          </thead>
          <tbody className="text-xs font-mono divide-y divide-purple-500/10">
            <tr className="hover:bg-purple-950/20 transition-colors">
              <td className="py-3.5 px-4 font-sans text-zinc-300 font-medium">Execution Time (median)</td>
              <td className={`py-3.5 px-4 text-purple-200 ${timeColorA}`}>{astarResult.executionTime} ms</td>
              <td className={`py-3.5 px-4 text-pink-200 ${timeColorL}`}>{leeResult.executionTime} ms</td>
              <td className="py-3.5 px-4 text-emerald-400 font-sans text-[11px] hidden sm:table-cell">{fastestLabel}</td>
            </tr>
            <tr className="hover:bg-purple-950/20 transition-colors">
              <td className="py-3.5 px-4 font-sans text-zinc-300 font-medium">Nodes Explored</td>
              <td className={`py-3.5 px-4 text-purple-200 ${nodeLeader === 'A*' ? 'text-emerald-400 font-bold' : ''}`}>
                {astarResult.nodesExplored.toLocaleString()} cells
              </td>
              <td className={`py-3.5 px-4 text-pink-200 ${nodeLeader === 'Lee' ? 'text-emerald-400 font-bold' : ''}`}>
                {leeResult.nodesExplored.toLocaleString()} cells
              </td>
              <td className="py-3.5 px-4 text-emerald-400 font-sans text-[11px] hidden sm:table-cell">{leaderText(nodeLeader)}</td>
            </tr>
            <tr className="hover:bg-purple-950/20 transition-colors">
              <td className="py-3.5 px-4 font-sans text-zinc-300 font-medium">Solution Steps</td>
              <td className="py-3.5 px-4 text-purple-200">{astarResult.pathFound ? `${astarResult.pathLength} steps` : 'No route'}</td>
              <td className="py-3.5 px-4 text-pink-200">{leeResult.pathFound ? `${leeResult.pathLength} steps` : 'No route'}</td>
              <td className="py-3.5 px-4 text-zinc-400 font-sans text-[11px] hidden sm:table-cell">
                {bothFound ? leaderText(pathLeader) : 'Only solved routes have a length'}
              </td>
            </tr>
            <tr className="hover:bg-purple-950/20 transition-colors">
              <td className="py-3.5 px-4 font-sans text-zinc-300 font-medium">Path Found</td>
              <td className={astarResult.pathFound ? 'py-3.5 px-4 text-emerald-400' : 'py-3.5 px-4 text-rose-400'}>
                {astarResult.pathFound ? 'Yes' : 'No'}
              </td>
              <td className={leeResult.pathFound ? 'py-3.5 px-4 text-emerald-400' : 'py-3.5 px-4 text-rose-400'}>
                {leeResult.pathFound ? 'Yes' : 'No'}
              </td>
              <td className="py-3.5 px-4 text-zinc-400 font-sans text-[11px] hidden sm:table-cell">
                {bothFound ? 'Both found a route' : sameOutcome ? 'Both blocked' : 'Different outcomes — verify map'}
              </td>
            </tr>
            <tr className="hover:bg-purple-950/20 transition-colors">
              <td className="py-3.5 px-4 font-sans text-zinc-300 font-medium">Grid-Graph Time Complexity</td>
              <td className="py-3.5 px-4 text-purple-200">O((V + E) log V)</td>
              <td className="py-3.5 px-4 text-pink-200">O(V + E)</td>
              <td className="py-3.5 px-4 text-zinc-400 font-sans text-[11px] hidden sm:table-cell">Asymptotic bounds, not measured speed</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-4 pt-2 border-t border-purple-500/15">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Exploration Footprint Comparison (Lower is Better)
        </h4>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-purple-300 flex items-center gap-1.5 font-sans"><Compass className="w-3.5 h-3.5" /> A* Search:</span>
            <span className="text-purple-200 font-bold">{astarResult.nodesExplored} nodes</span>
          </div>
          <div className="w-full h-3 bg-purple-950/50 rounded-full overflow-hidden p-0.5 border border-purple-500/20">
            <div className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full transition-all duration-500" style={{ width: `${astarBarWidth}%` }} />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-pink-300 flex items-center gap-1.5 font-sans"><Zap className="w-3.5 h-3.5" /> Lee's BFS:</span>
            <span className="text-pink-200 font-bold">{leeResult.nodesExplored} nodes</span>
          </div>
          <div className="w-full h-3 bg-purple-950/50 rounded-full overflow-hidden p-0.5 border border-purple-500/20">
            <div className="h-full bg-gradient-to-r from-pink-600 to-rose-500 rounded-full transition-all duration-500" style={{ width: `${leeBarWidth}%` }} />
          </div>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/15 flex items-start space-x-3 text-xs text-zinc-400 leading-relaxed">
        <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
        <span>
          <strong>Performance note:</strong> Both methods search the same 4-direction, unweighted grid.
          A* uses a Manhattan-distance heuristic, while Lee uses BFS wave expansion.
          The faster measured algorithm depends on the grid and device; ties are possible.
        </span>
      </div>
    </div>
  );
};
