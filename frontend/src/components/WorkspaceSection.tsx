import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sliders,
  Upload,
  Cpu,
  Layers,
  Sparkles,
  BarChart2,
  CheckCircle2,
  AlertCircle,
  Play,
} from 'lucide-react';
import { usePathfinding } from '../hooks/usePathfinding';
import { PathfindingCanvas } from './PathfindingCanvas';
import { ControlPanel } from './ControlPanel';
import { UploadPanel } from './UploadPanel';
import { AlgorithmAnalysisPanel } from './AlgorithmAnalysisPanel';
import { AlgorithmComparison } from './AlgorithmComparison';
import { ResultsPanel } from './ResultsPanel';
import { SampleMapGallery } from './SampleMapGallery';
import { SampleMap, AnimationSpeed } from '../types';

export const WorkspaceSection: React.FC = () => {
  const {
    gridSize,
    setGridSize,
    gridData,
    startPoint,
    setStartPoint,
    goalPoint,
    setGoalPoint,
    interactionMode,
    setInteractionMode,
    workspaceStatus,
    currentResult,
    comparisonResult,
    benchmarkVisible,
    visualExplored,
    visualPath,
    analysis,
    disableAnimation,
    setDisableAnimation,
    runAStar,
    runLee,
    runBoth,
    clearResults,
    resetGrid,
    loadSampleMap,
    generateGridFromImage,
    toggleObstacle,
    animationControls,
  } = usePathfinding();

  const [activeTab, setActiveTab] = useState<'controls' | 'upload'>('controls');
  const [selectedMapId, setSelectedMapId] = useState<string>('classic-maze');

  const handleSelectMap = (map: SampleMap) => {
    setSelectedMapId(map.id);
    loadSampleMap(map);
  };

  const getStatusBadge = () => {
    switch (workspaceStatus) {
      case 'searching':
        return {
          label: 'SEARCHING CORRIDOR',
          color: 'text-pink-400 bg-pink-500/10 border-pink-500/30',
          dot: 'bg-pink-400 animate-ping',
        };
      case 'processing':
        return {
          label: 'DIGITIZING BLUEPRINT',
          color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
          dot: 'bg-amber-400 animate-pulse',
        };
      case 'completed':
        return {
          label: benchmarkVisible
            ? 'BOTH ALGORITHMS EVALUATED'
            : (currentResult?.pathFound ? 'SOLUTION CONVERGED' : 'NO ROUTE FOUND'),
          color: benchmarkVisible || currentResult?.pathFound
            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
            : 'text-rose-400 bg-rose-500/10 border-rose-500/30',
          dot: benchmarkVisible || currentResult?.pathFound ? 'bg-emerald-400' : 'bg-rose-400',
        };
      case 'error':
        return {
          label: 'ENGINE EXCEPTION',
          color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
          dot: 'bg-rose-400',
        };
      case 'idle':
      default:
        return null;
    }
  };

  const status = getStatusBadge();

  const handlePlayPause = () => {
    if (animationControls.animationState.isPaused) {
      animationControls.resume();
    } else {
      animationControls.pause();
    }
  };



  return (
    <section id="workspace" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-purple-500/15">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full badge-glow">
              <Cpu className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">
                INTERACTIVE SIMULATION
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Pathfinding Workspace
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Draw obstacles, move terminals, ingest blueprints, and observe algorithmic wave propagation.
            </p>
          </div>

          {/* Engine Status Badge */}
          {status && (
            <div className="flex items-center space-x-2">
              <div
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold tracking-wider ${status.color}`}
              >
                <span className={`w-2 h-2 rounded-full ${status.dot}`} />
                <span>{status.label}</span>
              </div>
            </div>
          )}
        </div>

        {/* 3-Column Studio Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (3 cols): Sidebar Tabs & Controls */}
          <div className="lg:col-span-3 space-y-4">
            {/* Tab Selector */}
            <div className="grid grid-cols-2 p-1 rounded-xl glass-card border border-purple-500/20">
              <button
                onClick={() => setActiveTab('controls')}
                className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-2 ${
                  activeTab === 'controls'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Controls</span>
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-2 ${
                  activeTab === 'upload'
                    ? 'bg-pink-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Map</span>
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'controls' ? (
              <ControlPanel
                gridSize={gridSize}
                onGridSizeChange={(newSize) => resetGrid(newSize)}
                interactionMode={interactionMode}
                onSetInteractionMode={setInteractionMode}
                workspaceStatus={workspaceStatus}
                disableAnimation={disableAnimation}
                onToggleDisableAnimation={setDisableAnimation}
                animationState={animationControls.animationState}
                onPlayPause={handlePlayPause}
                onRestart={animationControls.restart}
                onSetSpeed={animationControls.setSpeed}
                onRunAStar={runAStar}
                onRunLee={runLee}
                onRunBoth={runBoth}
                onClearResults={clearResults}
                onResetGrid={() => resetGrid(gridSize)}
              />
            ) : (
              <UploadPanel
                onProcessImage={(canvas, size, thresh, invert) => {
                  generateGridFromImage(canvas, size, thresh, invert);
                  setActiveTab('controls');
                }}
                isProcessing={workspaceStatus === 'processing'}
              />
            )}
          </div>

          {/* Center Column (6 cols): The Canvas & Results */}
          <div className="lg:col-span-6 space-y-4">
            <PathfindingCanvas
              gridData={gridData}
              startPoint={startPoint}
              goalPoint={goalPoint}
              exploredNodes={visualExplored}
              pathNodes={visualPath}
              interactionMode={interactionMode}
              onSetInteractionMode={setInteractionMode}
              onToggleObstacle={toggleObstacle}
              onSetStart={setStartPoint}
              onSetGoal={setGoalPoint}
            />

            {/* Individual runs show only their own path/results. */}
            {currentResult && (
              <ResultsPanel
                result={currentResult}
                onRunAgain={currentResult.algorithmName.startsWith('Lee') ? runLee : runAStar}
              />
            )}

            {/* The benchmark reports both results, never an A*-only result card. */}
            {benchmarkVisible && comparisonResult.astar && comparisonResult.lee && (
              <div className="glass-card rounded-2xl p-5 border border-purple-500/25 space-y-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Both Algorithms Evaluated</h3>
                <p className="text-xs text-zinc-400">A* and Lee were executed independently on the same grid. The measured results are compared below. Run an individual algorithm to animate its route.</p>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10">
                    <span className="block text-purple-300 font-bold mb-1">A* Search</span>
                    <span className="text-zinc-200">{comparisonResult.astar.pathFound ? `${comparisonResult.astar.pathLength} steps` : 'No route'}</span>
                    <span className="block text-zinc-400">{comparisonResult.astar.executionTime} ms median</span>
                  </div>
                  <div className="p-3 rounded-xl border border-pink-500/30 bg-pink-500/10">
                    <span className="block text-pink-300 font-bold mb-1">Lee's BFS</span>
                    <span className="text-zinc-200">{comparisonResult.lee.pathFound ? `${comparisonResult.lee.pathLength} steps` : 'No route'}</span>
                    <span className="block text-zinc-400">{comparisonResult.lee.executionTime} ms median</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column (3 cols): Telemetry & Predictions */}
          <div className="lg:col-span-3">
            <AlgorithmAnalysisPanel
              analysis={analysis}
              astarResult={comparisonResult.astar}
              leeResult={comparisonResult.lee}
              isSearching={workspaceStatus === 'searching'}
            />
          </div>
        </div>

        {/* Only Benchmark Both reveals measured head-to-head results. */}
        {benchmarkVisible && comparisonResult.astar && comparisonResult.lee && (
          <div id="comparison-matrix" className="pt-6">
            <AlgorithmComparison
              astarResult={comparisonResult.astar}
              leeResult={comparisonResult.lee}
            />
          </div>
        )}

        {/* Benchmark Gallery Section */}
        <div id="gallery" className="pt-6">
          <SampleMapGallery
            selectedMapId={selectedMapId}
            onSelectMap={handleSelectMap}
          />
        </div>
      </div>
    </section>
  );
};
