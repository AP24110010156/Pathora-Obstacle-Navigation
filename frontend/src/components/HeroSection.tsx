import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';

interface HeroSectionProps {
  onExploreClick: () => void;
  onSampleClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreClick,
  onSampleClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Small 15x15 preview grid
    const size = 15;
    const cellSize = 22;
    canvas.width = size * cellSize;
    canvas.height = size * cellSize;

    // Maze definition (0 = open, 1 = obstacle)
    const maze = [
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      [0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0],
      [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0],
      [0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
      [0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0],
      [0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0],
      [1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0],
      [0, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0],
    ];

    // Precomputed path solution from (0,0) to (14,14)
    const demoPath: [number, number][] = [
      [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4],
      [5, 4], [6, 4], [6, 5], [6, 6], [7, 6], [8, 6], [9, 6], [9, 7], [9, 8],
      [10, 8], [11, 8], [12, 8], [13, 8], [13, 9], [13, 10], [12, 10], [11, 10],
      [10, 10], [9, 10], [8, 10], [7, 10], [7, 9], [6, 8], [5, 8], [4, 8],
      [3, 8], [2, 8], [2, 9], [2, 10], [3, 10], [4, 10], [4, 11], [4, 12],
      [5, 12], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [11, 12], [12, 12],
      [13, 12], [13, 13], [13, 14], [14, 14],
    ];

    let animFrame: number;
    let step = 0;
    let pauseCounter = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw background and maze
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const x = c * cellSize;
          const y = r * cellSize;

          if (maze[r][c] === 1) {
            // Obstacle wall
            ctx.fillStyle = '#211B38';
            ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
          } else {
            // Walkable empty cell
            ctx.fillStyle = '#0F0C1D';
            ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
          }

          // Subtle grid line
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cellSize, cellSize);
        }
      }

      // Draw explored cells wavefront (simulated radial expansion)
      const currentProgress = Math.min(demoPath.length, Math.floor(step / 2));
      for (let i = 0; i < currentProgress; i++) {
        const [pr, pc] = demoPath[i];
        const px = pc * cellSize;
        const py = pr * cellSize;

        // Explored glow
        ctx.fillStyle = 'rgba(139, 92, 246, 0.28)';
        ctx.fillRect(px + 1, py + 1, cellSize - 2, cellSize - 2);
      }

      // Draw active path trail
      if (currentProgress > 0) {
        ctx.beginPath();
        for (let i = 0; i < currentProgress; i++) {
          const [pr, pc] = demoPath[i];
          const px = pc * cellSize + cellSize / 2;
          const py = pr * cellSize + cellSize / 2;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#EC4899';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#EC4899';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // Draw Start point (green glow)
      const startX = 0 * cellSize + cellSize / 2;
      const startY = 0 * cellSize + cellSize / 2;
      ctx.shadowColor = '#34D399';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(startX, startY, cellSize / 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw Goal point (red glow)
      const goalX = (size - 1) * cellSize + cellSize / 2;
      const goalY = (size - 1) * cellSize + cellSize / 2;
      ctx.shadowColor = '#F43F5E';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(goalX, goalY, cellSize / 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw current cursor head
      if (currentProgress > 0 && currentProgress < demoPath.length) {
        const [headR, headC] = demoPath[currentProgress - 1];
        const hx = headC * cellSize + cellSize / 2;
        const hy = headR * cellSize + cellSize / 2;
        ctx.shadowColor = '#EC4899';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(hx, hy, cellSize / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (currentProgress >= demoPath.length) {
        pauseCounter++;
        if (pauseCounter > 75) {
          step = 0;
          pauseCounter = 0;
        }
      } else {
        step++;
      }

      animFrame = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animFrame);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[90vh] pt-28 pb-16 flex items-center justify-center overflow-hidden"
    >
      {/* Decorative ambient gradient blooms */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-600/15 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Text Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            {/* Badge & Tagline */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-[11px] font-mono text-pink-300">
                <span>"Upload. Analyze. Discover the Path."</span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-white">
              Every Obstacle Has a{' '}
              <span className="gradient-text drop-shadow-[0_0_35px_rgba(236,72,153,0.35)]">
                Way Through.
              </span>
            </h1>

            {/* Project Title */}
            <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/20 max-w-2xl mx-auto lg:mx-0">
              <p className="text-[11px] uppercase font-bold tracking-wider text-purple-300/90 mb-1">
                PATHORA
              </p>
              <p className="text-xs sm:text-sm font-semibold text-zinc-100">
                Image-Based Intelligent Pathfinding and Obstacle Avoidance System Using A* and Lee's Algorithms
              </p>
            </div>

            {/* Supporting Description */}
            <p className="text-sm sm:text-base text-zinc-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Transform visual mazes, puzzles, and obstacle maps into intelligent navigation problems.
              Analyze, visualize, and discover optimal routes using advanced pathfinding algorithms in real-time.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onExploreClick}
                className="px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-xl shadow-purple-600/25 border border-purple-400/30 transition-all duration-300 hover:scale-[1.02] flex items-center space-x-2.5 group"
              >
                <span>Explore Pathfinding</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onSampleClick}
                className="px-6 py-3.5 rounded-xl text-sm font-semibold text-zinc-200 glass-card hover:bg-white/5 border border-purple-500/30 hover:border-purple-400/60 transition-all duration-200 flex items-center space-x-2"
              >
                <Layers className="w-4 h-4 text-purple-400" />
                <span>Try a Sample Maze</span>
              </button>
            </div>

            {/* Algorithmic complexity, not an unmeasured FPS or optimality percentage */}
            <div className="pt-6 grid grid-cols-2 gap-4 border-t border-purple-500/15 max-w-lg mx-auto lg:mx-0">
              <div>
                <p className="text-2xl font-bold text-purple-300 tracking-tight">O(b^d)</p>
                <p className="text-xs text-zinc-400">A* worst-case tree search</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-pink-400 tracking-tight">O(V + E)</p>
                <p className="text-xs text-zinc-400">Lee's BFS time complexity</p>
              </div>
            </div>
          </motion.div>

          {/* Right Visualizer Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative group">
              {/* Outer decorative glow container */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 rounded-2xl blur-lg opacity-40 group-hover:opacity-70 transition duration-1000 group-hover:duration-200" />

              <div className="relative glass-card rounded-2xl p-4 sm:p-5 border border-purple-500/30 shadow-2xl bg-[#100D1C]/90">
                {/* Visualizer header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-purple-500/15 text-xs text-zinc-400">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="font-mono text-purple-300">LIVE ENGINE DEMO</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px]">
                    <span className="flex items-center text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1" /> Start
                    </span>
                    <span className="flex items-center text-rose-400">
                      <span className="w-2 h-2 rounded-full bg-rose-400 mr-1" /> Goal
                    </span>
                  </div>
                </div>

                {/* Canvas */}
                <div className="flex items-center justify-center p-2 rounded-xl bg-[#080710] border border-purple-500/20 shadow-inner">
                  <canvas
                    ref={canvasRef}
                    className="rounded-lg shadow-md max-w-full h-auto"
                  />
                </div>

                {/* Visualizer footer */}
                <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                  <span>A* Search Wavefront</span>
                  <span className="text-pink-400">Heuristic: Manhattan</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
