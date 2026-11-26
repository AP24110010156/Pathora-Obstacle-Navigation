import React, { useState, useEffect } from 'react';
import { User, Menu, X, Compass, Cpu, Info, Grid as GridIcon } from 'lucide-react';
import { PathoraLogo } from './PathoraLogo';

interface NavbarProps {
  onOpenProfile: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenProfile }) => {
  const [activeSection, setActiveSection] = useState<'home' | 'workspace' | 'algorithms' | 'about'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Choose the last section whose top has entered the viewing area.
      // Algorithms and About may have adjacent/overlapping scroll regions.
      const sections = ['home', 'workspace', 'algorithms', 'about'];
      const scrollPos = window.scrollY + Math.min(180, window.innerHeight * 0.32);
      let active: typeof activeSection = 'home';
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el && el.getBoundingClientRect().top + window.scrollY <= scrollPos) {
          active = section as typeof activeSection;
        }
      }
      setActiveSection(active);

    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'workspace', label: 'Workspace', icon: GridIcon },
    { id: 'algorithms', label: 'Algorithms', icon: Cpu },
    { id: 'about', label: 'About', icon: Info },
  ];

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    setActiveSection(id as typeof activeSection);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#080710]/85 backdrop-blur-xl border-b border-purple-500/15 py-3 shadow-lg shadow-black/40'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <button
            onClick={() => scrollTo('home')}
            className="flex items-center space-x-3 group focus:outline-none text-left"
          >
            <div className="w-11 h-11 rounded-xl overflow-hidden shadow-lg shadow-purple-500/25 transition-transform duration-300 group-hover:scale-105">
              <PathoraLogo className="w-full h-full scale-[1.35]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text text-transparent">
                PATHORA
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-purple-400/80 -mt-1">
                Visual Pathfinding
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1.5 p-1 rounded-full glass-card border border-purple-500/20 px-3">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600/80 to-pink-600/80 text-white shadow-md shadow-purple-500/20'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Action: User Profile */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenProfile}
              aria-label="User Profile"
              className="p-2 sm:px-3.5 sm:py-2 rounded-xl glass-card hover:border-purple-400/50 hover:bg-purple-600/10 text-zinc-300 hover:text-white transition flex items-center space-x-2 shadow-sm group"
            >
              <User className="w-4 h-4 text-purple-400 group-hover:text-pink-400 transition-colors" />
              <span className="hidden sm:inline text-xs font-semibold">
                Profile
              </span>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl glass-card text-zinc-400 hover:text-white"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#100D1C]/95 backdrop-blur-2xl border-b border-purple-500/20 px-4 pt-3 pb-5 mt-2 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
};
