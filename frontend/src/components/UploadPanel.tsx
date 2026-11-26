import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Sliders, RefreshCw, X, Check, AlertCircle } from 'lucide-react';
import { loadImageToCanvas } from '../utils/imageProcessor';

interface UploadPanelProps {
  onProcessImage: (
    canvas: HTMLCanvasElement,
    gridSize: number,
    threshold: number,
    invert: boolean
  ) => void;
  isProcessing?: boolean;
}

export const UploadPanel: React.FC<UploadPanelProps> = ({
  onProcessImage,
  isProcessing = false,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [gridSize, setGridSize] = useState<number>(80);
  const [threshold, setThreshold] = useState<number>(128);
  const [invert, setInvert] = useState<boolean>(false);
  const [loadedCanvas, setLoadedCanvas] = useState<HTMLCanvasElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    // Validate type
    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Unsupported format. Please upload a PNG, JPG, or WEBP image.');
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);

    try {
      const canvas = await loadImageToCanvas(file);
      setLoadedCanvas(canvas);
      setImageDimensions({ width: canvas.width, height: canvas.height });
      setImagePreview(canvas.toDataURL());
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to process image data.');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setImageDimensions(null);
    setLoadedCanvas(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProcess = () => {
    if (!loadedCanvas) return;
    onProcessImage(loadedCanvas, gridSize, threshold, invert);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-purple-500/20 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-lg bg-pink-500/15 text-pink-400 border border-pink-500/25">
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Upload Blueprint / Maze
            </h3>
            <p className="text-[11px] text-zinc-400">
              Detect colored endpoints and thin walls in uploaded maps
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Drag & Drop Area */}
      {!imagePreview ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center space-y-3 ${
            dragActive
              ? 'border-pink-500 bg-pink-500/10 scale-[1.01]'
              : 'border-purple-500/30 hover:border-purple-400/60 bg-purple-950/10 hover:bg-purple-950/20'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-zinc-200">
              Click to browse or drag & drop blueprint
            </p>
            <p className="text-[10px] text-zinc-400">
              Black walls = obstacles · green = start · red = goal
            </p>
          </div>
        </div>
      ) : (
        /* Image Preview & Info */
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-purple-500/30 bg-[#080710] p-2 flex items-center justify-center max-h-48">
            <img
              src={imagePreview}
              alt="Uploaded blueprint preview"
              className="max-h-44 w-auto object-contain rounded-lg shadow-md"
            />
            <button
              onClick={handleClear}
              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white transition-colors"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Metadata badges */}
          {selectedFile && imageDimensions && (
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-purple-950/20 p-2.5 rounded-xl border border-purple-500/20">
              <div>
                <span className="text-zinc-500 block">Name</span>
                <span className="font-mono text-zinc-200 truncate block" title={selectedFile.name}>
                  {selectedFile.name}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Dimensions</span>
                <span className="font-mono text-purple-300 block">
                  {imageDimensions.width}×{imageDimensions.height}px
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Size</span>
                <span className="font-mono text-pink-300 block">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
            </div>
          )}

          {/* Controls: Grid Size, Threshold, Invert */}
          <div className="space-y-3 pt-1 text-xs">
            {/* Grid Size */}
            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>Grid Detail (Auto Aspect):</span>
                <span className="font-mono text-purple-400 font-bold">Auto · {gridSize} detail</span>
              </div>
              <input
                type="range"
                min="15"
                max="80"
                step="5"
                value={gridSize}
                onChange={(e) => setGridSize(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer h-1.5 bg-purple-950/60 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
                <span>15×15 (Fast)</span>
                <span>50×50 (Standard)</span>
                <span>80 detail (High-res)</span>
              </div>
            </div>

            {/* Threshold */}
            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>Obstacle Luminance Threshold:</span>
                <span className="font-mono text-pink-400 font-bold">{threshold}</span>
              </div>
              <input
                type="range"
                min="20"
                max="240"
                step="2"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer h-1.5 bg-purple-950/60 rounded-lg appearance-none"
              />
            </div>

            {/* Invert toggle */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-purple-950/20 border border-purple-500/15">
              <span className="text-zinc-300 text-xs">Invert Obstacles (Dark / Light)</span>
              <button
                type="button"
                onClick={() => setInvert(!invert)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${
                  invert ? 'bg-pink-600' : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-300 ${
                    invert ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Process Image Button */}
          <button
            onClick={handleProcess}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 border border-purple-400/30 shadow-lg shadow-purple-600/25 transition flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Digitizing Grid...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Convert to Pathfinding Grid</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
