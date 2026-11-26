import React, { useState } from 'react';
import { BackgroundParticles } from './components/BackgroundParticles';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WorkspaceSection } from './components/WorkspaceSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { ProfilePopup } from './components/ProfilePopup';
import { useProfile } from './hooks/useProfile';

export const App: React.FC = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { profile, saveProfile, clearProfile, showSavedIndicator } = useProfile();

  const handleExploreClick = () => {
    const el = document.getElementById('workspace');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSampleClick = () => {
    const el = document.getElementById('gallery');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#080710] text-[#F8FAFC] selection:bg-purple-600 selection:text-white">
      {/* Background Interactive Particle Network */}
      <BackgroundParticles />

      {/* Main Navigation Bar */}
      <Navbar onOpenProfile={() => setIsProfileOpen(true)} />

      {/* Hero Section */}
      <HeroSection
        onExploreClick={handleExploreClick}
        onSampleClick={handleSampleClick}
      />

      {/* Workspace Section (Canvas + Controls + Telemetry + Comparison + Gallery) */}
      <WorkspaceSection />

      {/* Algorithmic Foundation & About Section */}
      <AboutSection />

      {/* Footer */}
      <Footer />

      {/* Profile Modal Popup */}
      <ProfilePopup
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={profile}
        onSave={saveProfile}
        onClear={clearProfile}
        showSavedIndicator={showSavedIndicator}
      />
    </div>
  );
};

export default App;
