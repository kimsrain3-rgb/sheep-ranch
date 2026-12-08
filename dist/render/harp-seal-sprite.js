const DIRECTIONS=Object.freeze([
  'back','back_right','right','front_right',
  'front','front_left','left','back_left'
]);
const SHEET_COLUMNS=3,SHEET_ROWS=2,FRAME_COUNT=6;
const images=new Map();

// World bearing and camera yaw share the same convention as the former
// painted seal: zero is away from the camera, positive angles turn right.
export function harpSealDirection(bearing,yaw){
  const angle=Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw));
  const index=(Math.round(angle/(Math.PI/4))+DIRECTIONS.length)%DIRECTIONS.length;
  return DIRECTIONS[index];
}

// The existing seal stride advances by seven radians per world unit.
// Six frames per 24 stride units give roughly the reviewed 175 ms cadence
// while the seal is following at its ordinary speed.
export function harpSealFrame(stride,moving){
  return moving?Math.floor(Math.max(0,stride)/4)%FRAME_COUNT:0;
}

function loadImages(){
  if(images.size||typeof Image==='undefined')return;
  for(const direction of DIRECTIONS){
    const image=new Image();
    image.decoding='async';
    image.src=new URL(`../assets/harp-seal/${direction}.png`,import.meta.url).href;
    images.set(direction,image);
  }
}

// Returns false while the sprites are loading so the old seal illustration
// remains visible on slow connections and in canvas-only test environments.
export function drawHarpSealSprite(c,p,pup,yaw){
  if(!p||!pup)return false;
  loadImages();
  const direction=harpSealDirection(pup.bearing,yaw);
  const image=images.get(direction);
  if(!image?.complete||!image.naturalWidth)return false;
  const cellWidth=image.naturalWidth/SHEET_COLUMNS;
  const cellHeight=image.naturalHeight/SHEET_ROWS;
  const frame=harpSealFrame(pup.stride,pup.moving);
  const column=frame%SHEET_COLUMNS,row=Math.floor(frame/SHEET_COLUMNS);
  const width=1.4*p.s,height=width*cellHeight/cellWidth;
  const side=Math.abs(Math.sin(pup.bearing-yaw));
  c.save();
  c.beginPath();
  c.ellipse(p.x,p.y-.014*p.s,(.36+.26*side)*p.s,.075*p.s,0,0,Math.PI*2);
  c.fillStyle='rgba(67,108,118,.26)';
  c.fill();
  c.drawImage(image,column*cellWidth,row*cellHeight,cellWidth,cellHeight,
    p.x-width/2,p.y-height*.84,width,height);
  c.restore();
  return true;
}
