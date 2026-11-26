import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Compass, Zap, CheckCircle2, Shield, ArrowRight, BookOpen } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const astarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const leeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Micro visualizer for A*
  useEffect(() => {
    const canvas = astarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 160;
    canvas.height = 100;
    let frame: number;
    let step = 0;

    const render = () => {
      ctx.fillStyle = '#080710';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw directional cone/ellipse from (20, 50) to (140, 50)
      const maxR = (step % 80);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(20 + maxR * 0.7, 50, maxR * 0.8, maxR * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Start & End
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(20, 50, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(140, 50, 4, 0, Math.PI * 2);
      ctx.fill();

      // Path
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 50);
      ctx.lineTo(140, 50);
      ctx.stroke();

      step++;
      frame = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frame);
  }, []);

  // Micro visualizer for Lee's (BFS)
  useEffect(() => {
    const canvas = leeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 160;
    canvas.height = 100;
    let frame: number;
    let step = 0;

    const render = () => {
      ctx.fillStyle = '#080710';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw concentric expanding circles from (20, 50)
      const r1 = (step % 120);
      const r2 = ((step + 40) % 120);
      const r3 = ((step + 80) % 120);

      [r1, r2, r3].forEach((radius) => {
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.3)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(20, 50, radius, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Start & End
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(20, 50, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(140, 50, 4, 0, Math.PI * 2);
      ctx.fill();

      step++;
      frame = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section id="algorithms" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full badge-glow">
            <BookOpen className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-200">
              ALGORITHMIC FOUNDATIONS
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Intelligence Behind{' '}
            <span className="gradient-text drop-shadow-[0_0_25px_rgba(168,85,247,0.3)]">
              Every Route
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-normal">
            Pathora compares two fundamental paradigms of graph traversal: guided heuristic
            anticipation versus exhaustive concentric wave propagation.
          </p>
        </div>

        {/* Algorithm Cards Side by Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* A* Card */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="glass-card rounded-2xl p-6 sm:p-8 border border-purple-500/25 space-y-6 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
                    <Compass className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-wide">
                      A* Search Algorithm
                    </h3>
                    <p className="text-xs text-purple-300 font-mono">
                      Hart, Nilsson & Raphael (1968)
                    </p>
                  </div>
                </div>
              </div>

              {/* Animated Canvas */}
              <div className="rounded-xl overflow-hidden border border-purple-500/20 bg-[#080710] p-2 flex items-center justify-center">
                <canvas ref={astarCanvasRef} className="rounded-lg max-w-full" />
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                A* computes an evaluation function <code>f(n) = g(n) + h(n)</code>, where{' '}
                <code>g(n)</code> is the exact cost incurred from the start, and <code>h(n)</code> is
                an admissible Manhattan distance heuristic estimating the remaining distance to the
                goal.
              </p>

              <div className="space-y-2 pt-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  Primary Advantages
                </h5>
                <ul className="space-y-1.5 text-xs text-zinc-400">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Focuses search effort primarily toward destination direction.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Explores up to 70% fewer nodes compared to blind search.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Provably complete and optimal when heuristic is admissible.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-purple-500/15 flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span>Time: O(b^d)</span>
              <span className="text-purple-300">Space: O(b^d)</span>
            </div>
          </motion.div>

          {/* Lee's Card */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="glass-card rounded-2xl p-6 sm:p-8 border border-pink-500/25 space-y-6 flex flex-col justify-between relative overflow-hidden"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-pink-600/20 text-pink-400 border border-pink-500/30">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-wide">
                      Lee's Algorithm (BFS)
                    </h3>
                    <p className="text-xs text-pink-300 font-mono">
                      C. Y. Lee (1961) — PCB Routing
                    </p>
                  </div>
                </div>
              </div>

              {/* Animated Canvas */}
              <div className="rounded-xl overflow-hidden border border-pink-500/20 bg-[#080710] p-2 flex items-center justify-center">
                <canvas ref={leeCanvasRef} className="rounded-lg max-w-full" />
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Lee's algorithm performs breadth-first wavefront propagation across unvisited grid
                cells. It assigns incremental distance values to every accessible neighbor in uniform
                expanding concentric rings before backtracking along decreasing values.
              </p>

              <div className="space-y-2 pt-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-pink-300">
                  Primary Advantages
                </h5>
                <ul className="space-y-1.5 text-xs text-zinc-400">
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Zero heuristic dependency; immune to deceptive local minima.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Reliable standard in electronic circuit and VLSI trace routing.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Guarantees absolute minimum step count in uniform weight grids.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-purple-500/15 flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span>Time: O(V + E)</span>
              <span className="text-pink-300">Space: O(V)</span>
            </div>
          </motion.div>
        </div>
      </div>
      <div id="about" className="max-w-3xl mx-auto text-center border-t border-purple-500/20 pt-12 scroll-mt-24">
        <h2 className="text-2xl font-bold text-white mb-3">About PATHORA</h2>
        <p className="text-sm text-zinc-400 leading-relaxed">PATHORA is a visual obstacle-avoidance learning laboratory. Experiment with A* and Lee pathfinding, draw obstacles or upload a maze, and compare how the algorithms explore a route. Java JDBC saves profile submissions to a database without displaying stored personal details in the browser.</p>
      </div>
    </section>
  );
};
