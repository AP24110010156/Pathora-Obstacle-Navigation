/* PATHORA image importer: adaptive rectangular grid with conservative black-wall detection. */
(function(){'use strict';
const green=(r,g,b)=>g>85&&g>r*1.32&&g>b*1.16&&g-r>30;
const red=(r,g,b)=>r>120&&r>g*1.48&&r>b*1.34&&r-g>45;
function components(mask,w,h){
 const seen=new Uint8Array(mask.length),found=[];
 for(let p=0;p<mask.length;p++){
  if(!mask[p]||seen[p])continue;
  const queue=[p];seen[p]=1;let head=0,sx=0,sy=0,minX=w,maxX=0,minY=h,maxY=0;
  while(head<queue.length){const at=queue[head++],x=at%w,y=(at/w)|0;sx+=x;sy+=y;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
   for(const q of [x>0?at-1:-1,x<w-1?at+1:-1,y>0?at-w:-1,y<h-1?at+w:-1])if(q>=0&&mask[q]&&!seen[q]){seen[q]=1;queue.push(q)}
  }
  if(queue.length>=Math.max(12,Math.floor(w*h*.000035)))found.push({x:sx/queue.length,y:sy/queue.length,area:queue.length,minX,maxX,minY,maxY});
 }
 return found.sort((a,b)=>b.area-a.area);
}
function extractMap(canvas,requested=80,threshold=128,invert=false){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx||!w||!h)throw Error('Could not read uploaded image');
 if(w*h>16000000)throw Error('Image is too large. Use a PNG/JPG under 16 megapixels.');
 const bytes=ctx.getImageData(0,0,w,h).data;
 const gn=new Uint8Array(w*h),rn=new Uint8Array(w*h),wall=new Uint8Array(w*h);
 let sample=[];for(let y=0;y<h;y+=Math.max(1,Math.floor(h/80)))for(let x=0;x<w;x+=Math.max(1,Math.floor(w/80))){let i=(y*w+x)*4;sample.push((bytes[i]+bytes[i+1]+bytes[i+2])/3)}
 sample.sort((a,b)=>a-b);const bg=sample[Math.floor(sample.length/2)]??255;
 const street=bg<115&&!invert;
 // Adaptive grid: finer than the old 80x80, while preserving width:height.
 const base=Math.max(55,Math.min(128,Math.round(Math.max(80,requested)*1.45)));
 const cols=Math.max(24,Math.round(base*w/Math.max(w,h)));
 const rows=Math.max(24,Math.round(base*h/Math.max(w,h)));
 for(let p=0;p<w*h;p++){
  const i=p*4,r=bytes[i],g=bytes[i+1],b=bytes[i+2],lum=.299*r+.587*g+.114*b;
  if(bytes[i+3]<80)continue;
  if(green(r,g,b)){gn[p]=1;continue}if(red(r,g,b)){rn[p]=1;continue}
  if(street){wall[p]=(lum>bg+12&&lum<bg+112&&Math.max(r,g,b)-Math.min(r,g,b)<50)?0:1}
  else wall[p]=lum<Math.min(170,threshold)?1:0;
 }
 const greens=components(gn,w,h),reds=components(rn,w,h);
 const grid=[];
 for(let row=0;row<rows;row++){
  const line=[],y1=Math.floor(row*h/rows),y2=Math.min(h,Math.max(y1+1,Math.ceil((row+1)*h/rows)));
  for(let col=0;col<cols;col++){
   const x1=Math.floor(col*w/cols),x2=Math.min(w,Math.max(x1+1,Math.ceil((col+1)*w/cols)));
   let occupied=0,valid=0;
   for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){const p=y*w+x;if(gn[p]||rn[p])continue;valid++;occupied+=wall[p]}
   // 2% occupancy prevents solid black barriers from being erased by downsampling.
   line.push(occupied/Math.max(1,valid) >= (street?.48:.025)?1:0);
  }grid.push(line);
 }
 const point=m=>({row:Math.min(rows-1,Math.max(0,Math.floor(m.y*rows/h))),col:Math.min(cols-1,Math.max(0,Math.floor(m.x*cols/w)))});
 const isFree=p=>p&&grid[p.row]?.[p.col]===0;
 // Do not teleport markers across the maze. Only allow a one-cell snap for edge anti-aliasing.
 const snap=p=>{if(isFree(p))return p;for(const [dr,dc] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const q={row:p.row+dr,col:p.col+dc};if(isFree(q))return q}return null};
 let start=null,goal=null,note='';
 if(greens.length)start=snap(point(greens[0]));
 if(reds.length)goal=snap(point(reds[0]));
 if(!greens.length&&reds.length>=2){
  // Legacy test image has red arrows pointing into left and right entrances.
  const byX=reds.slice().sort((a,b)=>a.x-b.x);const left=byX[0],right=byX[byX.length-1];
  start=snap(point({x:Math.min(w-1,left.maxX+w*.04),y:left.y}));
  goal=snap(point({x:Math.max(0,right.minX-w*.04),y:right.y}));
  note='Detected two red entrance/exit arrows. Verify the points manually.';
 }
 if(!start||!goal||start.row===goal.row&&start.col===goal.col){
  note+=(note?' ':'')+'A marker is missing or blocked. Choose the green Start and red Goal with the canvas tools.';
 }
 // Missing terminals are allowed in the grid model; use visible placeholders only in FREE cells,
 // and report that the user must choose them before trusting a route.
 const freeNear=(r,c)=>{for(let radius=0;radius<Math.max(rows,cols);radius++)for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){const q={row:Math.min(rows-1,Math.max(0,r+dy)),col:Math.min(cols-1,Math.max(0,c+dx))};if(isFree(q))return q}throw Error('No free cells found in this image')};
 if(!start)start=freeNear(Math.floor(rows/2),1);
 if(!goal)goal=freeNear(Math.floor(rows/2),cols-2);
 if(start.row===goal.row&&start.col===goal.col)goal=freeNear(rows-1,cols-1);
 if(street)note+=' Street-map screenshots are approximate; inspect and edit roads before routing.';
 note+=` Imported adaptive grid ${cols} columns × ${rows} rows.`;
 return {grid,start,goal,note,mode:street?'street':'maze',rows,cols,detectedStart:greens.length>0,detectedGoal:reds.length>0};
}
window.PathoraImageExtract=extractMap;
})();
