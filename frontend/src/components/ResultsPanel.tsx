import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Compass,
  Download,
  RotateCcw,
  FileText,
  Sparkles,
} from 'lucide-react';
import { PathResult } from '../types';

interface ResultsPanelProps {
  result: PathResult | null;
  onRunAgain: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  result,
  onRunAgain,
}) => {
  if (!result) return null;

  const handleExportJSON = () => {
    const exportData = {
      project: 'PATHORA Visual Pathfinding',
      timestamp: new Date().toISOString(),
      algorithm: result.algorithmName,
      executionTimeMs: result.executionTime,
      nodesExplored: result.nodesExplored,
      pathLength: result.pathLength,
      pathFound: result.pathFound,
      pathCoordinates: result.path,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathora-${result.algorithmName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-result.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    let csv = 'Step,Row,Col\n';
    result.path.forEach((p, idx) => {
      csv += `${idx},${p.row},${p.col}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathora-coordinates.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card rounded-2xl p-6 border border-purple-500/25 shadow-2xl relative overflow-hidden space-y-5"
    >
      {/* Background ambient gradient glow */}
      <div
        className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px] pointer-events-none -z-10 ${
          result.pathFound ? 'bg-emerald-500/10' : 'bg-rose-500/10'
        }`}
      />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-500/15">
        <div className="flex items-center space-x-3">
          <div
            className={`p-3 rounded-2xl ${
              result.pathFound
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}
          >
            {result.pathFound ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <XCircle className="w-6 h-6" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white tracking-wide">
              {result.pathFound ? 'PATH DISCOVERED' : 'NO PATH FOUND'}
            </h3>
            <p className="text-xs text-zinc-400">
              Evaluated via{' '}
              <strong className="text-purple-300">{result.algorithmName}</strong>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRunAgain}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-200 glass-card hover:bg-white/10 border border-purple-500/20 transition flex items-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
            <span>Run Again</span>
          </button>


          {/* Export Dropdown / Buttons */}
          <div className="flex items-center space-x-1">
            <button
              onClick={handleExportJSON}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/30 transition flex items-center space-x-1.5"
              title="Download Results as JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-pink-600/30 hover:bg-pink-600/50 border border-pink-400/30 transition flex items-center space-x-1.5"
              title="Download Coordinates as CSV"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/15">
          <span className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1">
            Execution Time
          </span>
          <span className="text-xl font-black font-mono text-purple-300">
            {result.executionTime}{' '}
            <span className="text-xs font-normal text-zinc-400">ms</span>
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/15">
          <span className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1">
            Optimal Path Steps
          </span>
          <span className="text-xl font-black font-mono text-emerald-400">
            {result.pathLength}{' '}
            <span className="text-xs font-normal text-zinc-400">cells</span>
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/15">
          <span className="text-[11px] text-zinc-400 uppercase tracking-wider block mb-1">
            Nodes Explored
          </span>
          <span className="text-xl font-black font-mono text-pink-300">
            {result.nodesExplored}{' '}
            <span className="text-xs font-normal text-zinc-400">cells</span>
          </span>
        </div>


      </div>
    </motion.div>
  );
};
