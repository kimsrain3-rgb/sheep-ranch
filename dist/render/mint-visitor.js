import {WALK_CYCLES_PER_SECOND} from '../game/gait.js';

import {hasPaintedCheek,paintedCheek} from '../game/painted-sheep-contact.js';

const directions = ['front','front-right','right','back-right','back','back-left','left','front-left'];
// Pixel pivots in each 160 x 232 cutout: shoulder, then grip.
const sleeves = [
  [[60,112,46,157],[109,110,120,157]], [[68,110,55,156],[107,112,120,156]],
  [[74,111,86,158]], [[94,111,113,156]], [[59,111,46,157],[110,110,123,157]],
  [[66,110,46,156]], [[83,110,76,157]], [[99,110,97,157],[54,113,40,152]]
];
function loadArt(file, version = 'ink-2') {
  if (typeof Image === 'undefined') return null;
  const img = Object.assign(new Image(),{crossOrigin:'anonymous'});
  img.src = new URL(file + '?v=' + version, import.meta.url).href;
  return img;
}
const art = loadArt('mint-avatar.webp');
const items = loadArt('mint-items.webp');
const petSleeves = loadArt('mint-petting-sleeves.png', 'hand-edge-1');
const frontIdleArt=loadArt('../assets/mint-idle/front-redraw.png','front-redraw-1');
const paintedEyes=[[[59,81],[110,81]],[[86,81],[122,79]],[[123,74]],[],[],[],[[40,70]],[[43,74],[79,76]]];
const pixelScale=.0091;
const crouchDrop=62;
const WALK_CELLS=3,WALK_FRAMES=6,WALK_CELL=512;
const WALKING_FRAMES={front:[0,1,3,4],other:[1,2,3,4]};
const walkHeight={front:458,front_right:461,right:469,back_right:458,back:456};
const frontIdleScale=232*pixelScale/1060;
const walkArt=new Map();
const walkMetrics={
  front:{center:[286.5,255,225,286,254.5,224.5],bottom:[475,475,474,479,480,479]},
  front_right:{center:[254,223.5,220,255,224,222],bottom:[491,489,491,487,492,491]},
  right:{center:[243.5,243.5,244,247,243.5,244],bottom:[493,489,495,493,493,492]},
  back_right:{center:[250,237.5,228,252.5,237.5,229.5],bottom:[487,486,488,485,489,489]},
  back:{center:[258.5,258,257.5,258.5,258.5,258.5],bottom:[476,483,483,486,482,480]}
};
const walkSource={front:'front',front_right:'front_right',right:'right',back_right:'back_right',back:'back',back_left:'back_right',left:'right',front_left:'front_right'};

export function mintWalkFrame(time,pose='front'){
  const frames=pose==='front'?WALKING_FRAMES.front:WALKING_FRAMES.other;
  return frames[Math.floor(Math.max(0,time)*WALK_CYCLES_PER_SECOND*frames.length)%frames.length];
}
export function drawMintAccessories(c,p,{pose,appearance,label,time=0,walking=false}){
  if(!appearance.hat&&!appearance.bag&&!label)return;
  const view=directions.indexOf(pose),side=Math.sin(view*Math.PI/4);
  c.save();c.translate(p.x,p.y);c.scale(p.s*pixelScale,p.s*pixelScale);c.translate(-80,-224);
  if(appearance.hat&&items?.naturalWidth){
    c.save();if(side>0){c.translate(160,0);c.scale(-1,1);}
    c.drawImage(items,0,0,237,155,6,-42,148,91);c.restore();
  }
  if(appearance.bag&&items?.naturalWidth){
    const armSet=sleeves[view],index=armSet.length===1||view===7?0:1;
    const [x,y,hx,hy]=armSet[index];
    const wave=walking?Math.sin(time*Math.PI*2*WALK_CYCLES_PER_SECOND):0;
    c.save();c.translate(x,y);c.rotate((index===0?1:-1)*wave*(side*.37+.045));c.translate(-x,-y);
    c.drawImage(items,0,160,90,81,hx-15,hy-3,32,29);c.restore();
  }
  if(label){
    const y=appearance.hat?-65:-23;
    c.fillStyle='#344a38c9';c.beginPath();c.roundRect(56,y,48,24,5);c.fill();
    c.fillStyle='#fff8e6';c.textAlign='center';c.font='17px sans-serif';c.fillText('나',80,y+18);
  }
  c.restore();
}
function drawMintWalk(c,p,{pose,time,appearance,label,frameOverride,idle}){
  const key=pose.replaceAll('-','_'),source=walkSource[key],metrics=walkMetrics[source];
  if(!metrics||typeof Image==='undefined')return false;
  let image=walkArt.get(source);
  if(!image){
    image=loadArt(`../assets/mint-walk/${source}-redraw.png`,'walk-redraw-all-1');
    walkArt.set(source,image);
  }
  if(!image?.complete||image.naturalWidth!==WALK_CELL*WALK_CELLS)return false;
  const frame=frameOverride??mintWalkFrame(time,source),unit=232*pixelScale/walkHeight[source]*p.s;
  const center=Array.isArray(metrics.center)?metrics.center[frame]:metrics.center;
  c.save();
  c.fillStyle='#2e482d30';c.beginPath();c.ellipse(p.x,p.y+.025*p.s,.46*p.s,.11*p.s,0,0,Math.PI*2);c.fill();
  c.save();
  if(frameOverride!==undefined&&idle?.turn){c.translate(p.x,p.y);c.rotate(idle.turn*.02);c.translate(-p.x,-p.y);}
  if(source!==key){c.translate(2*p.x,0);c.scale(-1,1);}
  c.drawImage(image,(frame%WALK_CELLS)*WALK_CELL,Math.floor(frame/WALK_CELLS)*WALK_CELL,
    WALK_CELL,WALK_CELL,p.x-center*unit,p.y-metrics.bottom[frame]*unit,WALK_CELL*unit,WALK_CELL*unit);
  if(frameOverride!==undefined&&idle?.blink>.65){
    const eyes={front_right:[[289,171],[354,171]],right:[[333,167]]}[source]||[];
    for(const [ex,ey] of eyes){
      const x=p.x+(ex-center)*unit,y=p.y+(ey-metrics.bottom[frame])*unit;
      c.save();
      c.beginPath();c.ellipse(x,y,13*unit,18*unit,0,0,Math.PI*2);c.clip();
      c.drawImage(image,ex-13,ey+31,26,36,x-13*unit,y-18*unit,26*unit,36*unit);
      c.restore();
      c.save();
      c.strokeStyle='#614637';c.lineWidth=2.5*unit;c.lineCap='round';
      c.beginPath();c.moveTo(x-5*unit,y);c.quadraticCurveTo(x,y+3*unit,x+5*unit,y);c.stroke();
      c.restore();
    }
  }
  c.restore();
  drawMintAccessories(c,p,{pose,appearance,label,time,walking:frameOverride===undefined});
  c.restore();
  return true;
}
function drawMintFrontIdle(c,p,{appearance,label,idle}){
  if(!frontIdleArt?.complete||frontIdleArt.naturalWidth!==1024)return false;
  const unit=frontIdleScale*p.s;
  c.save();
  c.fillStyle='#2e482d30';c.beginPath();c.ellipse(p.x,p.y+.025*p.s,.46*p.s,.11*p.s,0,0,Math.PI*2);c.fill();
  c.translate(p.x,p.y);
  if(idle?.turn){c.rotate(idle.turn*.018);}
  c.drawImage(frontIdleArt,-513.5*unit,-1259*unit,1024*unit,1536*unit);
  if(idle?.blink>.65){
    const y=(540-1259)*unit;
    for(const x of [410,614]){
      const px=(x-513.5)*unit;
      c.save();
      c.beginPath();c.ellipse(px,y,20*unit,24*unit,0,0,Math.PI*2);c.clip();
      c.drawImage(frontIdleArt,x-20,566,40,48,px-20*unit,y-24*unit,40*unit,48*unit);
      c.restore();
      c.save();
      c.strokeStyle='#634537';c.lineWidth=3*unit;c.lineCap='round';
      c.beginPath();c.moveTo(px-12*unit,y);c.quadraticCurveTo(px,y+6*unit,px+12*unit,y);c.stroke();
      c.restore();
    }
  }
  c.restore();
  drawMintAccessories(c,p,{pose:'front',appearance,label});
  return true;
}

// Transform the painted shoulder and the torso around the same point at the hip.
// The first profile cel supplies both the body and the moving sleeve.
// Keep the feet planted and share the waist pivot with the contact pass.
const profile=loadArt('../assets/mint-walk/right-redraw.png','walk-redraw-all-1');
walkArt.set('right',profile);
function petGeometry(feet,side,small){
  const unit=232*pixelScale*feet.s/walkHeight.right;
  const angle=small?.39:.18;
  const waistY=feet.y-(small?42:113)*unit;
  return {unit,angle,waistY,
    shoulderX:feet.x+side*103*Math.sin(angle)*unit,
    shoulderY:waistY-103*Math.cos(angle)*unit};
}

function drawPetBody(c,p,pose,small,appearance,label){
  const side=pose==='left'?-1:1;
  const {unit,angle,waistY}=petGeometry(p,side,small);
  c.save();
  c.fillStyle='#2e482d30';c.beginPath();c.ellipse(p.x,p.y,.46*p.s,.11*p.s,0,0,Math.PI*2);c.fill();
  c.translate(p.x,p.y);
  c.scale(side*unit,unit);
  // Fold the boots back behind the skirt when crouching.
  if(small){
    c.translate(-30,-65);c.rotate(1.24);
    c.drawImage(profile,199,398,124,97,-62,-49,124,97);
  }else{
    c.drawImage(profile,201,394,100,102,-42.5,-99,100,102);
  }
  c.restore();
  c.save();
  c.translate(p.x,waistY);c.scale(side*unit,unit);c.rotate(angle);
  c.translate(-243.5,-380);
  c.drawImage(profile,0,0,512,399,0,0,512,399);
  // Continue the dress texture under the lifted arm, keeping its collar and buttons.
  c.save();
  c.beginPath();c.moveTo(224,263);c.lineTo(267,269);c.lineTo(279,379);
  c.lineTo(214,382);c.lineTo(213,316);c.closePath();c.clip();
  c.drawImage(profile,277,326,25,55,211,262,69,121);
  c.restore();
  c.translate(243.5,493);
  c.scale(1/(unit*side),1/unit);
  drawMintAccessories(c,{x:0,y:0,s:p.s},{pose,appearance:{...appearance,bag:false},label});
  c.restore();
}

function drawProfileSleeve(ctx,feet,animalPoint,animal,time,side){
  const {unit,shoulderX,shoulderY}=petGeometry(feet,side,animal.size<.5);
  const scale=animalPoint.s*animal.size;
  const cheek=hasPaintedCheek(animal)&&animal.dir===-side?paintedCheek(animal,time):null;
  const stroke=Math.sin(time*3.4);
  const dx=animalPoint.x-shoulderX+(cheek?scale*cheek.x:side*(stroke*.04*feet.s-scale*.89));
  const dy=cheek?animalPoint.y+scale*cheek.y-shoulderY:
    Math.max(.16*feet.s,animalPoint.y-scale*.86-shoulderY)+stroke*.075*feet.s;
  const length=Math.max(.001,Math.hypot(dx,dy));
  ctx.save();ctx.translate(shoulderX,shoulderY);
  ctx.transform(dy/length*unit,-dx/length*unit,dx/length*unit,dy/length*unit,0,0);
  // Stretch the fabric only. Keep the palm round and centered on the cheek.
  const reach=length/unit;

  ctx.beginPath();ctx.moveTo(-24,0);ctx.quadraticCurveTo(-2,-26,20,-2);
  ctx.lineTo(27,reach-17);ctx.lineTo(26,reach-12);
  ctx.bezierCurveTo(33,reach+32,-34,reach+34,-25,reach-9);
  ctx.lineTo(-30,reach-13);ctx.closePath();ctx.clip();
  ctx.drawImage(profile,214,254,60,79,-30,-22,60,Math.max(1,reach-1));
  ctx.drawImage(profile,218,332,60,49,-30,reach-23,60,49);
  ctx.restore();
  return true;
}

function petTorso(side,small) {
  const tilt=side*(small?.20:.10);
  const sx=small?.96:1, sy=small?.85:1;
  const a=sx*Math.cos(tilt), b=sy*Math.sin(tilt), c=-sx*Math.sin(tilt), d=sy*Math.cos(tilt);
  const pivot=small?155:172;
  return [a,b,c,d,80+side*4-a*80-c*pivot,pivot-b*80-d*pivot];
}

// In the sleeve sheet the painted shoulder is (32,8) and palm is (32,55).
// Use one continuous piece of artwork for the sleeve, cuff and hand.
export function drawMintPetSleeve(ctx,feet,animalPoint,animal,time) {
  if(profile?.naturalWidth===1536)return drawProfileSleeve(ctx,feet,animalPoint,animal,time,animalPoint.x>=feet.x?1:-1);
  if(!mintArtReady())return false;
  const side=animalPoint.x>=feet.x?1:-1, view=side>0?2:6;
  const small=animal.size<.5;
  const [sx,sy,hx,hy]=sleeves[view][0];
  const [a,b,c,d,e,f]=petTorso(side,small);
  const shoulderX=feet.x+(a*sx+c*sy+e-80)*pixelScale*feet.s;
  const shoulderY=feet.y+(b*sx+d*sy+f+(small?crouchDrop:0)-224)*pixelScale*feet.s;
  const stroke=Math.sin(time*3.4);
  const animalScale=animalPoint.s*animal.size;
  const cheek=hasPaintedCheek(animal) && animal.dir===-side ? paintedCheek(animal,time) : null;
  const dx=cheek ? animalPoint.x+animalScale*cheek.x-shoulderX : animalPoint.x-side*animalScale*.89+side*stroke*.04*feet.s-shoulderX;
  // Stroke the near flank below the chin even when the sheep is taller.
  const dy=cheek ? animalPoint.y+animalScale*cheek.y-shoulderY : Math.max(.16*feet.s,animalPoint.y-animalScale*.86-shoulderY)+stroke*.075*feet.s;
  const distance=Math.max(.001,Math.hypot(dx,dy));
  const pixels=pixelScale*feet.s, span=hy-sy;
  const reach=cheek ? distance/pixels : Math.min(distance/pixels,span*1.22);
  ctx.save();
  ctx.translate(shoulderX,shoulderY);
  ctx.transform(dy/distance*pixels,-dx/distance*pixels,dx/distance*pixels,dy/distance*pixels,0,0);
  ctx.scale(1,reach/span);
  if(petSleeves?.naturalWidth){
    ctx.drawImage(petSleeves,side>0?0:64,0,64,72,-32,-8,64,72);
  }else{
    // The original sleeve is available while the small bent-pose sheet loads.
    ctx.transform(1,0,-(hx-sx)/span,1,0,0);
    ctx.drawImage(art,view*160+54,3*232+102,55,66,54-sx,102-sy,55,66);
  }
  ctx.restore();
  return true;
}
export function mintArtReady() { return !!art?.naturalWidth; }
export function onMintArtLoaded(redraw) {
  for (const img of [art,items,frontIdleArt,profile]) {
    if (img && !img.complete) img.addEventListener('load',redraw,{once:true});
  }
}
export function drawMintVisitor(c,p,{pose,walking,time,seated,feeding,reaching,petting,milking,lambSize,appearance,label,idle}) {
  if (!p) return false;
  if(petting&&profile?.naturalWidth===1536){
    drawPetBody(c,p,pose,lambSize<.5,appearance,label);
    return true;
  }
  if(walking&&!seated&&!feeding&&!reaching&&!petting&&!milking&&
    drawMintWalk(c,p,{pose,time,appearance,label}))return true;
  if(!walking&&!seated&&!feeding&&!reaching&&!petting&&!milking&&pose!=='front'&&
    drawMintWalk(c,p,{pose,time,appearance,label,frameOverride:0,idle}))return true;
  if (!mintArtReady()) return false;
  const view = Math.max(0,directions.indexOf(pose));
  const side = Math.sin(view*Math.PI/4);
  // Both states use the same painted source, pivot and scale. Six gait poses
  // come from its separate boots and sleeves rather than a differently toned sheet.
  const gaitPhase=Math.floor(Math.max(0,time)*WALK_CYCLES_PER_SECOND*WALK_FRAMES)%WALK_FRAMES*Math.PI*2/WALK_FRAMES;
  const wave = walking ? Math.sin(gaitPhase) : 0;
  const rock = walking ? Math.cos(gaitPhase) : 0;
  const kneeling = milking || (petting && lambSize<.5);
  const compact = kneeling || seated;
  const holdingStill = !walking && !compact && !petting && !feeding && !reaching;
  if(holdingStill&&pose==='front'&&drawMintFrontIdle(c,p,{appearance,label,idle}))return true;
  const armSet = sleeves[view];
  const handIndex = armSet.length===1 || view===7 ? 0 : 1;
  const layer = row => c.drawImage(art,view*160,row*232,160,232,0,0,160,232);
  function drawBag(x,y) {
    if (appearance.bag && items?.naturalWidth) c.drawImage(items,0,160,90,81,x-15,y-3,32,29);
  }
  function drawHat() {
    if (!appearance.hat || !items?.naturalWidth) return;
    c.save();
    if (side>0) {c.translate(160,0);c.scale(-1,1);}
    c.drawImage(items,0,0,237,155,6,-42,148,91);
    c.restore();
  }
  c.save();
  c.translate(p.x,p.y); c.scale(p.s,p.s);
  c.fillStyle='#2e482d30'; c.beginPath(); c.ellipse(0,.025,.46,.11,0,0,Math.PI*2); c.fill();
  c.scale(pixelScale,pixelScale); c.translate(-80,-224);
  const drop = kneeling ? crouchDrop : seated ? 29 : -Math.abs(wave)*2.5;
  function drawIdleTorso(row){
    if(!idle || (!idle.turn && !idle.blink)){
      layer(row);drawHat();
    }else{
      const sy=row*232;
      const amount=Math.abs(idle.turn);
      // The rear portrait has no eyes. Show the painted profile when looking
      // over a shoulder, keeping the feet and lower body in the walking direction.
      const steps=amount>.68&&view===4?2:amount>.32?1:0;
      const headView=(view+Math.sign(idle.turn)*steps+8)%8;
      // The painted front-left chin meets its collar eight pixels higher
      // and eleven pixels farther left than the front portrait.
      const frontLeft=view===0 && headView===7;
      const neck=frontLeft?111:108;
      const sourceNeck=frontLeft?103:neck;
      const sx=headView*160;
      c.drawImage(art,view*160,sy+neck,160,232-neck,0,neck,160,232-neck);
      c.save();
      if(frontLeft)c.translate(11,neck-sourceNeck);
      const shear=-(idle?.turn||0)*.065;
      c.transform(1,0,shear,1,-shear*sourceNeck,0);
      c.drawImage(art,sx,sy,160,sourceNeck,0,0,160,sourceNeck);
      if(idle?.blink>.01){
        for(const [x,y] of paintedEyes[headView]){
          // Use the neighbouring paper colour, then compress the original ink eye.
          c.drawImage(art,sx+x-3,sy+y+5,7,2,x-3,y-5,7,10);
          if(idle.blink>.65){
            c.strokeStyle='#614637';c.lineWidth=2.6;c.lineCap='round';
            c.beginPath();c.moveTo(x-3.7,y);c.quadraticCurveTo(x,y+2.5,x+3.7,y);c.stroke();
            continue;
          }
          const height=10*(1-.87*idle.blink);
          c.drawImage(art,sx+x-3,sy+y-5,7,10,x-3,y-height/2,7,height);
        }
      }
      drawHat();c.restore();
    }
  }
  if (holdingStill) {
    drawIdleTorso(5);
    const [,,x,y] = armSet[handIndex];
    drawBag(x,y);
  } else {
    const nearFoot=view<4?1:0;
    for (const foot of [1-nearFoot,nearFoot]) {
      const stride = foot ? wave : -wave;
      const pivotX = foot ? 92 : 67;
      c.save(); c.translate(pivotX,173+drop);
      if (compact) {
        c.translate(side*(foot?5:12),0);
        c.scale(1,kneeling?.40:.67); c.rotate(-side*(foot?.45:.72));
      } else {
        c.translate(side*rock*2,-Math.max(0,stride)*5 + stride*Math.cos(view*Math.PI/4)*2);
        c.rotate(-side*stride*.35);
      }
      c.translate(-pivotX,-173); layer(1+foot); c.restore();
    }
    c.save(); c.translate(0,drop);
    function drawArm(index){
      const [x,y,handX,handY]=armSet[index];
      const activeHand=index===handIndex;
      if (activeHand && petting) return;
      c.save(); c.translate(x,y);
      const swing = (index===0 ? 1 : -1)*wave*(side*.37+.045);
      const reach = activeHand && (feeding||reaching||milking);
      c.rotate(reach ? -(side<0?-1:1)*1.05 : swing);
      c.translate(-x,-y); layer(3+index);
      if (activeHand) {
        if (feeding) {
          c.strokeStyle='#c5a34d'; c.lineWidth=2;
          for(let i=0;i<8;i++){c.beginPath();c.moveTo(handX,handY);c.lineTo(handX-19+i*4,handY-28-i%3*4);c.stroke();}
        } else if (!milking) drawBag(handX,handY);
      }
      c.restore();
    }
    if(armSet.length>1)drawArm(1-handIndex);
    if (petting) c.transform(...petTorso(side,kneeling));
    else if (kneeling) {c.translate(80,155);c.scale(.96,.85);c.rotate(side*.12);c.translate(-80,-155);}
    c.translate(80,172); c.rotate(-wave*.014+rock*.008); c.translate(-80,-172);
    drawIdleTorso(0);
    drawArm(handIndex);
    c.restore();
  }
  if (label) {
    const y=drop+(appearance.hat?-65:-23);
    c.fillStyle='#344a38c9'; c.beginPath();c.roundRect(56,y,48,24,5);c.fill();
    c.fillStyle='#fff8e6'; c.textAlign='center';c.font='17px sans-serif';c.fillText('나',80,y+18);
  }
  c.restore();
  return true;
}
