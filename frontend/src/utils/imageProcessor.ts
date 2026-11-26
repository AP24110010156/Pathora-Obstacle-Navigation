/** Image-to-grid extraction: preserve thin walls and detect colored terminals. */
export interface ImageProcessingOptions { gridSize: number; threshold?: number; invert?: boolean; cleanupNoise?: boolean }
export interface GridPoint { row: number; col: number }
export interface ExtractedMap { grid: number[][]; start: GridPoint; goal: GridPoint; note: string; mode: 'maze'|'street' }

export function loadImageToCanvas(file: File): Promise<HTMLCanvasElement> {
  return new Promise((resolve,reject)=>{
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = ()=>{ const canvas=document.createElement('canvas'); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight; const ctx=canvas.getContext('2d'); if(!ctx){URL.revokeObjectURL(url);reject(Error('Canvas unavailable'));return;} ctx.drawImage(img,0,0); URL.revokeObjectURL(url); resolve(canvas); };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Invalid image'));}; img.src=url;
  });
}
/** Delegates to the same tested importer that the shipped (prebuilt) UI runs. */
export function extractMap(canvas:HTMLCanvasElement,size:number,threshold=128,invert=false):ExtractedMap {
  const importer=(window as unknown as {PathoraImageExtract?:(c:HTMLCanvasElement,s:number,t:number,i:boolean)=>ExtractedMap}).PathoraImageExtract;
  if (!importer) throw new Error('Missing image-extraction.js in public assets');
  return importer(canvas,size,threshold,invert);
}
export function canvasToGridWithThreshold(canvas:HTMLCanvasElement,size:number,threshold=128,invert=false):number[][] {
  return extractMap(canvas,size,threshold,invert).grid;
}
export function imageToGrid(canvas:HTMLCanvasElement,size:number):number[][] {return extractMap(canvas,size).grid;}
