import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Move,
  MousePointer,
  MapPin,
  Flag,
  Eraser,
  PenTool,
  RotateCcw,
} from 'lucide-react';
import { Point, InteractionMode } from '../types';

interface PathfindingCanvasProps {
  gridData: number[][];
  startPoint: Point;
  goalPoint: Point;
  exploredNodes: Point[];
  pathNodes: Point[];
  interactionMode: InteractionMode;
  onSetInteractionMode: (mode: InteractionMode) => void;
  onToggleObstacle: (row: number, col: number, forceValue?: number) => void;
  onSetStart: (point: Point) => void;
  onSetGoal: (point: Point) => void;
}

export const PathfindingCanvas: React.FC<PathfindingCanvasProps> = ({
  gridData,
  startPoint,
  goalPoint,
  exploredNodes,
  pathNodes,
  interactionMode,
  onSetInteractionMode,
  onToggleObstacle,
  onSetStart,
  onSetGoal,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Transform states: zoom and pan
  const [scale, setScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [isPanMode, setIsPanMode] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Mouse interaction state (click-and-drag drawing)
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawValue, setDrawValue] = useState<number>(1); // 1 for wall, 0 for erase
  const [hoveredCell, setHoveredCell] = useState<Point | null>(null);

  const rows = gridData.length;
  const cols = rows > 0 ? gridData[0].length : 0;

  // Compute base cell size to fit container neatly
  const getBaseCellSize = useCallback(() => {
    if (!containerRef.current || rows === 0 || cols === 0) return 24;
    const { clientWidth, clientHeight } = containerRef.current;
    const maxW = clientWidth - 32;
    const maxH = Math.max(450, clientHeight - 32);
    const sizeX = maxW / cols;
    const sizeY = maxH / rows;
    return Math.max(2, Math.min(sizeX, sizeY));
  }, [rows, cols]);

  const [baseCellSize, setBaseCellSize] = useState<number>(24);

  // Recalculate base cell size on resize or grid change
  useEffect(() => {
    const handleResize = () => {
      setBaseCellSize(getBaseCellSize());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [getBaseCellSize]);

  // Reset view (center and reset zoom)
  const handleResetView = useCallback(() => {
    setScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, []);

  // Quick lookup sets for fast O(1) rendering of explored and path cells
  const exploredSetRef = useRef<Set<string>>(new Set());
  const pathSetRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const set = new Set<string>();
    for (let i = 0; i < exploredNodes.length; i++) {
      set.add(`${exploredNodes[i].row},${exploredNodes[i].col}`);
    }
    exploredSetRef.current = set;
  }, [exploredNodes]);

  useEffect(() => {
    const set = new Set<string>();
    for (let i = 0; i < pathNodes.length; i++) {
      set.add(`${pathNodes[i].row},${pathNodes[i].col}`);
    }
    pathSetRef.current = set;
  }, [pathNodes]);

  // Main canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = baseCellSize * scale;
    const gridWidth = cols * cellSize;
    const gridHeight = rows * cellSize;

    // Canvas internal buffer size matches container display size
    const container = containerRef.current;
    const canvasW = container ? container.clientWidth : gridWidth;
    const canvasH = container ? Math.max(480, container.clientHeight) : gridHeight;

    canvas.width = canvasW;
    canvas.height = canvasH;

    // Clear background
    ctx.fillStyle = '#080710';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Save context for pan/zoom translation
    ctx.save();

    // Center grid in canvas if canvas is larger than grid
    const initialCenterX = Math.max(16, (canvasW - gridWidth) / 2);
    const initialCenterY = Math.max(16, (canvasH - gridHeight) / 2);
    ctx.translate(initialCenterX + panOffset.x, initialCenterY + panOffset.y);

    const exploredSet = exploredSetRef.current;
    const pathSet = pathSetRef.current;

    // 1. Draw Grid Cells
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cellSize;
        const y = r * cellSize;
        const key = `${r},${c}`;

        const isObstacle = gridData[r][c] === 1;
        const isStart = r === startPoint.row && c === startPoint.col;
        const isGoal = r === goalPoint.row && c === goalPoint.col;
        const isPath = pathSet.has(key);
        const isExplored = exploredSet.has(key);

        // Background of cell
        if (isStart) {
          ctx.fillStyle = '#34D399'; // Emerald Start
        } else if (isGoal) {
          ctx.fillStyle = '#F43F5E'; // Crimson Goal
        } else if (isPath) {
          ctx.fillStyle = '#EC4899'; // Neon Pink Path
        } else if (isExplored) {
          ctx.fillStyle = 'rgba(139, 92, 246, 0.45)'; // Violet Explored
        } else if (isObstacle) {
          ctx.fillStyle = '#211B38'; // Dark obstacle wall
        } else {
          ctx.fillStyle = '#100D1C'; // Walkable surface
        }

        ctx.fillRect(x, y, cellSize, cellSize);

        // Highlight cell border / grid line
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.12)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);
      }
    }

    // 2. Draw Glow and Connecting Line for Path
    if (pathNodes.length > 1) {
      ctx.beginPath();
      for (let i = 0; i < pathNodes.length; i++) {
        const px = pathNodes[i].col * cellSize + cellSize / 2;
        const py = pathNodes[i].row * cellSize + cellSize / 2;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = Math.max(2, cellSize * 0.35);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = '#EC4899';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset
    }

    // 3. Highlight Start and Goal Icons/Markers
    // Start node emerald pulse
    const startX = startPoint.col * cellSize + cellSize / 2;
    const startY = startPoint.row * cellSize + cellSize / 2;
    ctx.shadowColor = '#34D399';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(startX, startY, Math.max(3, cellSize * 0.25), 0, Math.PI * 2);
    ctx.fill();

    // Goal node crimson pulse
    const goalX = goalPoint.col * cellSize + cellSize / 2;
    const goalY = goalPoint.row * cellSize + cellSize / 2;
    ctx.shadowColor = '#F43F5E';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(goalX, goalY, Math.max(3, cellSize * 0.25), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 4. Hovered cell indicator
    if (hoveredCell && hoveredCell.row >= 0 && hoveredCell.row < rows && hoveredCell.col >= 0 && hoveredCell.col < cols) {
      const hx = hoveredCell.col * cellSize;
      const hy = hoveredCell.row * cellSize;
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx + 1, hy + 1, cellSize - 2, cellSize - 2);
    }

    ctx.restore();
  }, [
    gridData,
    rows,
    cols,
    startPoint,
    goalPoint,
    pathNodes,
    baseCellSize,
    scale,
    panOffset,
    hoveredCell,
  ]);

  // Coordinate conversion: screen canvas (x, y) to grid (row, col)
  const getGridCoordFromMouse = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas || rows === 0 || cols === 0) return null;
      const rect = canvas.getBoundingClientRect();

      const cellSize = baseCellSize * scale;
      const gridWidth = cols * cellSize;
      const gridHeight = rows * cellSize;

      const initialCenterX = Math.max(16, (canvas.width - gridWidth) / 2);
      const initialCenterY = Math.max(16, (canvas.height - gridHeight) / 2);

      const mouseX = e.clientX - rect.left - (initialCenterX + panOffset.x);
      const mouseY = e.clientY - rect.top - (initialCenterY + panOffset.y);

      const col = Math.floor(mouseX / cellSize);
      const row = Math.floor(mouseY / cellSize);

      if (row >= 0 && row < rows && col >= 0 && col < cols) {
        return { row, col };
      }
      return null;
    },
    [rows, cols, baseCellSize, scale, panOffset]
  );

  // Mouse Wheel Zoom
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
    setScale((prev) => Math.min(3.5, Math.max(0.5, prev * zoomFactor)));
  };

  // Mouse Down handler
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // If middle button or Pan mode is active, handle panning
    if (e.button === 1 || isPanMode || e.altKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      return;
    }

    if (e.button !== 0) return; // Only primary left-click below

    const cell = getGridCoordFromMouse(e);
    if (!cell) return;

    // Check modifiers:
    // Shift + Click => Set Start
    if (e.shiftKey) {
      onSetStart(cell);
      return;
    }
    // Ctrl + Click => Set Goal
    if (e.ctrlKey || e.metaKey) {
      onSetGoal(cell);
      return;
    }

    // According to interaction mode
    if (interactionMode === 'start') {
      onSetStart(cell);
    } else if (interactionMode === 'goal') {
      onSetGoal(cell);
    } else if (interactionMode === 'erase') {
      setIsDrawing(true);
      setDrawValue(0);
      onToggleObstacle(cell.row, cell.col, 0);
    } else {
      // 'obstacle' mode
      setIsDrawing(true);
      const currentVal = gridData[cell.row][cell.col];
      const targetVal = currentVal === 1 ? 0 : 1;
      setDrawValue(targetVal);
      onToggleObstacle(cell.row, cell.col, targetVal);
    }
  };

  // Mouse Move handler
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
      return;
    }

    const cell = getGridCoordFromMouse(e);
    setHoveredCell(cell);

    if (isDrawing && cell) {
      onToggleObstacle(cell.row, cell.col, drawValue);
    }
  };

  // Mouse Up / Leave
  const handleMouseUp = () => {
    setIsDrawing(false);
    setIsPanning(false);
  };

  const handleMouseLeave = () => {
    setIsDrawing(false);
    setIsPanning(false);
    setHoveredCell(null);
  };

  const getCursorStyle = () => {
    if (isPanMode || isPanning) return 'cursor-grab active:cursor-grabbing';
    if (interactionMode === 'start') return 'cursor-crosshair';
    if (interactionMode === 'goal') return 'cursor-crosshair';
    if (interactionMode === 'erase') return 'cursor-cell';
    return 'cursor-crosshair';
  };

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center rounded-2xl border border-purple-500/20 bg-[#080710] shadow-2xl overflow-hidden min-h-[480px] w-full"
    >
      {/* Top Floating Toolbar (Modes & Coordinates) */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Interaction Mode Buttons */}
        <div className="flex items-center space-x-1 p-1 rounded-xl glass-card pointer-events-auto border border-purple-500/20 shadow-lg">
          <button
            onClick={() => onSetInteractionMode('obstacle')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              interactionMode === 'obstacle' && !isPanMode
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
            title="Draw or toggle walls"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wall</span>
          </button>

          <button
            onClick={() => onSetInteractionMode('erase')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              interactionMode === 'erase' && !isPanMode
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
            title="Clear obstacles"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Erase</span>
          </button>

          <button
            onClick={() => onSetInteractionMode('start')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              interactionMode === 'start' && !isPanMode
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-emerald-400 hover:bg-white/5'
            }`}
            title="Set start position"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start</span>
          </button>

          <button
            onClick={() => onSetInteractionMode('goal')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              interactionMode === 'goal' && !isPanMode
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-rose-400 hover:bg-white/5'
            }`}
            title="Set goal position"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Goal</span>
          </button>

          <div className="w-[1px] h-4 bg-purple-500/20 mx-1" />

          <button
            onClick={() => setIsPanMode(!isPanMode)}
            className={`p-1.5 rounded-lg text-xs transition ${
              isPanMode
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
            title="Toggle Pan & Move Mode"
          >
            <Move className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Coordinate & Zoom HUD */}
        <div className="flex items-center space-x-2 p-1.5 rounded-xl glass-card pointer-events-auto border border-purple-500/20 text-[11px] font-mono text-zinc-300">
          {hoveredCell ? (
            <span className="text-purple-300">
              R:{hoveredCell.row} C:{hoveredCell.col}
            </span>
          ) : (
            <span className="text-zinc-500">{rows}×{cols}</span>
          )}
          <span className="text-zinc-600">|</span>
          <span>{Math.round(scale * 100)}%</span>
        </div>
      </div>

      {/* Main HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={`w-full h-full block select-none ${getCursorStyle()}`}
      />

      {/* Bottom Floating Zoom & Reset Controls */}
      <div className="absolute bottom-3 right-3 z-20 flex items-center space-x-1.5 p-1 rounded-xl glass-card border border-purple-500/20 shadow-lg">
        <button
          onClick={() => setScale((prev) => Math.min(3.5, prev * 1.2))}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => setScale((prev) => Math.max(0.5, prev * 0.83))}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetView}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Left Legend */}
      <div className="absolute bottom-3 left-3 z-20 hidden sm:flex items-center space-x-3 px-3 py-1.5 rounded-xl glass-card border border-purple-500/20 text-[10px] text-zinc-400 font-medium">
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#34D399]" />
          <span>Start</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#F43F5E]" />
          <span>Goal</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#211B38] border border-purple-500/30" />
          <span>Obstacle</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#8B5CF6]/60" />
          <span>Explored</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#EC4899]" />
          <span>Path</span>
        </div>
      </div>
    </div>
  );
};
