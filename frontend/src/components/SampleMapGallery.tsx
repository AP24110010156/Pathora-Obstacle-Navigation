import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Layers, Check, Zap, Target } from 'lucide-react';
import { SampleMap } from '../types';
import { SAMPLE_MAPS } from '../data/sampleMaps';

interface SampleMapGalleryProps {
  selectedMapId?: string;
  onSelectMap: (map: SampleMap) => void;
}

const MapThumbnail: React.FC<{ map: SampleMap }> = ({ map }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rows = map.gridData.length;
    const cols = map.gridData[0].length;
    const width = (canvas.width = 160);
    const height = (canvas.height = 120);

    const cellW = width / cols;
    const cellH = height / rows;

    // Fill background
    ctx.fillStyle = '#0F0C1D';
    ctx.fillRect(0, 0, width, height);

    // Draw obstacles
    ctx.fillStyle = '#2A2247';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (map.gridData[r][c] === 1) {
          ctx.fillRect(c * cellW, r * cellH, Math.ceil(cellW), Math.ceil(cellH));
        }
      }
    }

    // Draw Start point
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.arc(
      map.start.col * cellW + cellW / 2,
      map.start.row * cellH + cellH / 2,
      Math.max(3, cellW * 0.9),
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Goal point
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(
      map.goal.col * cellW + cellW / 2,
      map.goal.row * cellH + cellH / 2,
      Math.max(3, cellW * 0.9),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }, [map]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-28 object-cover rounded-lg border border-purple-500/20 shadow-inner bg-[#080710]"
    />
  );
};

export const SampleMapGallery: React.FC<SampleMapGalleryProps> = ({
  selectedMapId,
  onSelectMap,
}) => {
  const getDifficultyColor = (difficulty: 'Easy' | 'Medium' | 'Hard') => {
    switch (difficulty) {
      case 'Easy':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'Medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Hard':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/25">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Sample Map Gallery
            </h3>
            <p className="text-[11px] text-zinc-400">
              Benchmark mazes & realistic navigation floor plans
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SAMPLE_MAPS.map((map) => {
          const isSelected = selectedMapId === map.id;
          return (
            <motion.div
              key={map.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              onClick={() => onSelectMap(map)}
              className={`glass-card rounded-xl p-4 border cursor-pointer transition-all duration-300 relative flex flex-col justify-between ${
                isSelected
                  ? 'border-pink-500 bg-purple-950/40 shadow-lg shadow-pink-500/20'
                  : 'border-purple-500/20 hover:border-purple-400/50 bg-[#141024]/70'
              }`}
            >
              {/* Selected indicator check badge */}
              {isSelected && (
                <div className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center space-x-1 shadow-md">
                  <Check className="w-3 h-3" />
                  <span>ACTIVE</span>
                </div>
              )}

              {/* Thumbnail */}
              <div className="mb-3 relative">
                <MapThumbnail map={map} />
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 font-mono text-[9px] text-zinc-300 border border-purple-500/30">
                  {map.gridData.length}×{map.gridData[0].length}
                </span>
              </div>

              {/* Title & Difficulty */}
              <div className="space-y-1.5 mb-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white group-hover:text-purple-300">
                    {map.name}
                  </h4>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getDifficultyColor(
                      map.difficulty
                    )}`}
                  >
                    {map.difficulty}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {map.description}
                </p>
              </div>

              {/* Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMap(map);
                }}
                className={`w-full py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center space-x-1.5 ${
                  isSelected
                    ? 'bg-pink-600/30 text-pink-300 border border-pink-500/40'
                    : 'bg-white/5 hover:bg-white/10 text-zinc-200 border border-purple-500/20'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-purple-400" />
                <span>{isSelected ? 'Loaded in Workspace' : 'Load Benchmark'}</span>
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
