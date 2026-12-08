const DIRECTIONS=Object.freeze([
  'back','back_right','right','front_right',
  'front','front_left','left','back_left'
]);
const SHEET_COLUMNS=3,SHEET_ROWS=2,FRAME_COUNT=6;
const images=new Map();
// Measured from each sheet's alpha bounding box (alpha > 96). Widths make the
// neutral pose's silhouette footprint the same for every direction and action; bottoms
// keep the flippers on the projected ice instead of jumping between frames.
const DRAW_METRICS=Object.freeze({
  back:{width:1.534,bottom:[377,373,365,340,348,364]},
  back_right:{width:1.230,bottom:[400,401,403,371,367,369]},
  right:{width:1.431,bottom:[359,362,366,339,341,338]},
  front_right:{width:1.441,bottom:[357,356,356,344,345,346]},
  front:{width:1.385,bottom:[386,388,385,384,384,383]},
  front_left:{width:1.394,bottom:[363,362,364,350,355,354]},
  left:{width:1.442,bottom:[359,362,363,348,358,358]},
  back_left:{width:1.293,bottom:[397,397,402,367,368,369]},
  idle:{width:.983,bottom:[401,401,402,401,365,362,345,364]},
  roll:{width:1.324,bottom:[366,364,357,356,362,362]}
});

// World bearing and camera yaw share the same convention as the former
// painted seal: zero is away from the camera, positive angles turn right.
export function harpSealDirection(bearing,yaw){
  const angle=Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw));
  const index=(Math.round(angle/(Math.PI/4))+DIRECTIONS.length)%DIRECTIONS.length;
  return DIRECTIONS[index];
}

// A complete crawl uses six poses. Hold each pose across enough ground travel
// for the flippers to read as slow hauling on snow instead of swimming.
export function harpSealFrame(stride,moving){
  return moving?Math.floor(Math.max(0,stride)/4)%FRAME_COUNT:0;
}
export function harpSealIdleFrame(pup,direction){
  const age=pup.expressionAge||0;
  if(direction!=='front'){
    if(pup.expression==='tilt')return age<.2?4:age<.8?5:7;
    return 4;
  }
  if(pup.expression==='blink')return age<.1||age>.32?0:1;
  if(pup.expression==='tilt')return age<.2?0:age<.85?2:3;
  return 0;
}

function loadImages(){
  if(images.size||typeof Image==='undefined')return;
  for(const direction of [...DIRECTIONS,'idle','roll']){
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
  const rolling=pup.activity==='roll';
  const resting=!pup.moving&&pup.activity!=='roll'&&
    ['front','front_right','front_left'].includes(direction);
  const special=rolling?'roll':resting?'idle':null;
  const ready=image=>image?.complete&&image.naturalWidth;
  const image=ready(images.get(special))?images.get(special):images.get(direction);
  if(!image?.complete||!image.naturalWidth)return false;
  const usingRoll=image===images.get('roll')&&rolling;
  const usingIdle=image===images.get('idle')&&resting;
  const columns=usingIdle?4:SHEET_COLUMNS;
  const cellWidth=image.naturalWidth/columns;
  const cellHeight=image.naturalHeight/SHEET_ROWS;
  const progress=Math.min(.999,(pup.actionTime||0)/(pup.actionDuration||1));
  const frame=usingRoll?Math.floor(progress*FRAME_COUNT):usingIdle?
    harpSealIdleFrame(pup,direction):
    harpSealFrame(pup.stride,pup.moving);
  const column=frame%columns,row=Math.floor(frame/columns);
  const metrics=DRAW_METRICS[usingRoll?'roll':usingIdle?'idle':direction];
  const width=metrics.width*p.s,height=width*cellHeight/cellWidth;
  const top=p.y-height*metrics.bottom[frame]/cellHeight;
  const flipped=(usingIdle&&direction==='front_left')||
    (usingRoll&&Math.sin(pup.bearing-yaw)>0);
  const side=Math.abs(Math.sin(pup.bearing-yaw));
  c.save();
  c.beginPath();
  c.ellipse(p.x,p.y-.014*p.s,(.36+.26*side)*p.s,.075*p.s,0,0,Math.PI*2);
  c.fillStyle='rgba(67,108,118,.26)';
  c.fill();
  if(flipped){
    c.translate(p.x,p.y);c.scale(-1,1);
    c.drawImage(image,column*cellWidth,row*cellHeight,cellWidth,cellHeight,
      -width/2,top-p.y,width,height);
  }else c.drawImage(image,column*cellWidth,row*cellHeight,cellWidth,cellHeight,
    p.x-width/2,top,width,height);
  c.restore();
  return true;
}
