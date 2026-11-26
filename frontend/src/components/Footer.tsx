import React from 'react';
import { ArrowUp } from 'lucide-react';
import { PathoraLogo } from './PathoraLogo';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-purple-500/20 bg-[#080710] pt-12 pb-8 overflow-hidden">
      {/* Decorative gradient line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex items-center space-x-3">
            <PathoraLogo className="w-8 h-8 rounded-lg" />
            <div>
              <span className="text-base font-extrabold text-white tracking-wider">
                PATHORA
              </span>
              <span className="text-[10px] text-zinc-400 block -mt-1">
                Visual Pathfinding & Obstacle Avoidance System
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400 font-medium">
            <button
              onClick={() => scrollTo('home')}
              className="hover:text-purple-300 transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => scrollTo('workspace')}
              className="hover:text-purple-300 transition-colors"
            >
              Workspace
            </button>
            <button
              onClick={() => scrollTo('gallery')}
              className="hover:text-purple-300 transition-colors"
            >
              Benchmark Gallery
            </button>
            <button
              onClick={() => scrollTo('about')}
              className="hover:text-purple-300 transition-colors"
            >
              About Algorithms
            </button>
          </div>

          {/* Back to top */}
          <button
            onClick={scrollToTop}
            className="p-2.5 rounded-xl glass-card text-zinc-400 hover:text-white hover:border-purple-400/50 transition flex items-center space-x-2 text-xs"
            aria-label="Back to top"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom copyright line */}
        <div className="pt-6 border-t border-purple-500/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} PATHORA. Autonomous Navigation System.</p>
          <p>Team PATHORA</p>
        </div>
      </div>
    </footer>
  );
};
