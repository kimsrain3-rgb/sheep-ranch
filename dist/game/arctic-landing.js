import {BarnInteriorView} from './barn-camera.js';
import {TRAM_BOARDING_WALK,TRAM_STOP,tramBoardingPose} from './tram-station.js';

// The dock meets the ice along its full landward edge. Walking stays on the
// union of those two surfaces, even when tapping diagonally across a corner.
export const DOCK={left:-4.6,right:4.6,front:1.29,back:3.85};
export const ICE={left:-14,right:14,front:3.7,back:22};
export const FLOOR=.144;
export const APPROACH_START=13;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function onSurface(x,z,r){return x>=r.left&&x<=r.right&&z>=r.front&&z<=r.back;}
export function createArcticLanding(random=Math.random){
  return {phase:'approach',x:-2.55,z:.8,height:.797,clock:0,step:0,yaw:2.90,pitch:.18,
    headingX:0,headingZ:1,walking:false,goal:null,view:new BarnInteriorView(),
    seal:{x:-.85,z:4.75,bearing:-2.1,stride:0,moving:false,activity:'waiting',
      stillTime:0,circleTime:0,circlePause:0,circleDirection:1,circlePose:0,
      actionTime:0,actionDuration:0,decision:5+random()*3,rollAge:0,target:null,
      lag:1.35+random()*.6,side:(random()-.5)*1.5,speed:.9+random()*.25,
      expression:'neutral',expressionAge:0,expressionDuration:0,
      expressionDelay:1.2+random()*2.2,wasMoving:false,random}};
}
export function arcticCamera(s,w,h){
  const v=s.view,free=s.phase==='walk'||s.phase==='toTram';
  v.yaw=free?s.yaw:2.90;v.pitch=free?s.pitch:.16;
  let distance=free?5.8:9;
  const x=free?s.x:-.9,z=free?s.z:.8;
  // Keep the camera on the passenger side when orbiting beside the tram.
  if(free&&Math.cos(v.yaw)>.01){
    const wall=(z-1.35)/Math.cos(v.yaw);
    if(wall<distance&&Math.abs(x-Math.sin(v.yaw)*Math.max(0,wall))<4.2){
      distance=Math.max(.85,wall);
    }
  }
  v.target.x=TRAM_STOP.x+x-Math.sin(v.yaw)*distance;
  v.target.z=TRAM_STOP.z+z-Math.cos(v.yaw)*distance;
  v.eyeHeight=(free?1.25:1.48)+distance*Math.tan(v.pitch);
  v.orbitFocal=Math.min(h*.80,w*(free?1.13:.98));
  return v;
}
export function walkOnIce(s,x,z){
  if(s.phase!=='walk'||!(onSurface(x,z,ICE)||onSurface(x,z,DOCK)))return;
  s.goal={x,z};
}
export function returnToArcticTram(s){
  if(s.phase!=='walk')return;
  const door={x:TRAM_STOP.entrance.x-TRAM_STOP.x,z:TRAM_STOP.entrance.z-TRAM_STOP.z};
  // Cross from ice to dock through their overlap, including from either
  // distant end of the shore. Both legs stay on a walkable surface.
  s.returnPath=[door];
  if(!onSurface(s.x,s.z,DOCK))s.returnPath.unshift({x:door.x,z:(ICE.front+DOCK.back)/2});
  s.goal=s.returnPath.shift();
  s.phase='toTram';
  s.yaw=2.90;
}
export function stepArctic(s,dt){
  s.clock+=dt;
  stepSeal(s,dt);
  stepSealExpression(s.seal,dt);
  s.walking=false;
  if(s.phase==='disembark'){
    s.step=Math.min(2,s.step+dt);
    const exit=tramBoardingPose(TRAM_STOP.entrance,Math.max(0,TRAM_BOARDING_WALK-s.step));
    s.x=exit.x-TRAM_STOP.x;s.z=exit.z-TRAM_STOP.z;s.height=exit.height;
    if(s.step>TRAM_BOARDING_WALK)s.z+=(s.step-TRAM_BOARDING_WALK)*2.65;
    s.walking=s.step<2;
    if(!s.walking){s.phase='walk';s.height=FLOOR;}
  }else if(s.phase==='board'){
    s.step=Math.min(TRAM_BOARDING_WALK,s.step+dt);
    const pose=tramBoardingPose(TRAM_STOP.entrance,s.step);
    s.x=pose.x-TRAM_STOP.x;s.z=pose.z-TRAM_STOP.z;s.height=pose.height;
    s.walking=pose.walking;
    if(!s.walking)s.phase='inside';
  }else if((s.phase==='walk'||s.phase==='toTram')&&s.goal){
    const dx=s.goal.x-s.x,dz=s.goal.z-s.z,len=Math.hypot(dx,dz);
    if(len<.02){
      s.x=s.goal.x;s.z=s.goal.z;s.goal=s.returnPath?.shift()??null;
      if(s.phase==='toTram'&&!s.goal){
        s.phase='board';s.step=0;s.headingX=0;s.headingZ=-1;
      }
      return;
    }
    const travel=Math.min(dt*2.8,len);
    s.headingX=dx/len;s.headingZ=dz/len;
    const x=s.x+travel*s.headingX,z=s.z+travel*s.headingZ;
    if(onSurface(x,z,DOCK)||onSurface(x,z,ICE)){s.x=x;s.z=z;s.walking=true;}
    else s.goal=null;
  }
}
const sealBounds={left:ICE.left+.45,right:ICE.right-.45,front:ICE.front+.55,back:ICE.back-.55};
function moveSeal(pup,tx,tz,dt,speed,stop=.16,visitor=null){
  const dx=tx-pup.x,dz=tz-pup.z,d=Math.hypot(dx,dz);
  if(d<=stop)return;
  const travel=Math.min(d-stop,dt*speed);
  const x=clamp(pup.x+dx/d*travel,sealBounds.left,sealBounds.right);
  const z=clamp(pup.z+dz/d*travel,sealBounds.front,sealBounds.back);
  if(visitor){
    const before=Math.hypot(pup.x-visitor.x,pup.z-visitor.z);
    const after=Math.hypot(x-visitor.x,z-visitor.z);
    if(after<1.25&&after<before)return;
  }
  const moved=Math.hypot(x-pup.x,z-pup.z);
  if(moved<.0001)return;
  const angle=Math.atan2(x-pup.x,z-pup.z)-pup.bearing;
  pup.bearing+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*3.5);
  pup.x=x;pup.z=z;pup.stride+=moved*5.2;pup.moving=true;
}
function resumeSeal(pup){
  pup.activity='follow';pup.target=null;pup.actionTime=0;
  pup.lag=1.35+pup.random()*.6;
  pup.side=(pup.random()-.5)*1.5;
  pup.speed=.9+pup.random()*.25;
}
function startSealPlay(pup,s,distance){
  const choice=pup.random();
  pup.decision=5+pup.random()*5;
  pup.actionTime=0;
  const room=pup.x>ICE.left+1.5&&pup.x<ICE.right-1.5&&
    pup.z>ICE.front+1.5&&pup.z<ICE.back-1.5;
  if(room&&distance>1.8&&(choice<.28||pup.rollAge>20)){
    pup.activity='roll';pup.actionDuration=3.6;pup.rollAge=0;return;
  }
  if(choice<.82||distance<1.8){
    pup.activity='scamper';pup.actionDuration=3.5+pup.random()*2;
    const away=Math.atan2(pup.x-s.x,pup.z-s.z);
    const ahead=Math.atan2(s.headingX,s.headingZ);
    const angle=distance<3.2?
      (pup.random()<.45?ahead:away)+(pup.random()-.5)*1.5:
      pup.random()*Math.PI*2;
    const radius=.9+pup.random()*1.25;
    let x=clamp(pup.x+Math.sin(angle)*radius,sealBounds.left,sealBounds.right);
    let z=clamp(pup.z+Math.cos(angle)*radius,sealBounds.front,sealBounds.back);
    if(Math.hypot(x-pup.x,z-pup.z)<.5){
      x=clamp(pup.x-Math.sin(angle)*radius,sealBounds.left,sealBounds.right);
      z=clamp(pup.z-Math.cos(angle)*radius,sealBounds.front,sealBounds.back);
    }
    pup.target={x,z};return;
  }
  pup.activity='sniff';pup.actionDuration=2.5+pup.random()*1.8;
}
function stepSealExpression(pup,dt){
  if(pup.activity==='roll'||pup.moving){
    if(!pup.wasMoving)pup.expressionDelay=1.2+pup.random()*2.4;
    pup.expression='neutral';pup.expressionAge=0;pup.wasMoving=pup.moving;
    return;
  }
  pup.wasMoving=false;
  if(pup.expression!=='neutral'){
    pup.expressionAge+=dt;
    if(pup.expressionAge>=pup.expressionDuration){
      pup.expression='neutral';pup.expressionAge=0;
      pup.expressionDelay=1.8+pup.random()*3;
    }
  }else if((pup.expressionDelay-=dt)<=0){
    pup.expression=pup.random()<.55?'blink':'tilt';
    pup.expressionAge=0;
    pup.expressionDuration=pup.expression==='blink'?.42:1.15;
  }
}
// Trace the safe portion of a circle; reverse direction at the ice edge.
function circleVisitor(pup,s,dt){
  const dx=pup.x-s.x,dz=pup.z-s.z;
  const angle=Math.atan2(dx,dz), radius=Math.max(2.35,sealBounds.front-s.z+1);
  if(pup.circlePause>0){
    pup.actionTime+=dt;
    pup.circlePause-=dt;
    if(pup.circlePause>0)return;
  }
  pup.activity='scamper';
  for(let attempt=0;attempt<2;attempt++){
    const next=angle+pup.circleDirection*.38;
    const x=s.x+radius*Math.sin(next),z=s.z+radius*Math.cos(next);
    if(!onSurface(x,z,sealBounds)){
      pup.circleDirection*=-1;
      continue;
    }
    moveSeal(pup,x,z,dt,.8,.02,s);
    if(pup.moving)break;
    pup.circleDirection*=-1;
  }
  // From outside the arc, approach its nearest reachable point on safe ice.
  if(!pup.moving){
    let nearest=Infinity,target=null;
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      const x=s.x+radius*Math.sin(a),z=s.z+radius*Math.cos(a);
      const gap=Math.hypot(x-pup.x,z-pup.z);
      if(onSurface(x,z,sealBounds)&&gap<nearest){
        nearest=gap;target={x,z};
      }
    }
    if(target)moveSeal(pup,target.x,target.z,dt,.8,.01,s);
  }
  if(pup.moving)pup.circleTime+=dt;
  if(pup.circleTime>=3.2&&Math.hypot(dx,dz)<radius+1){
    pup.circleTime=0;pup.actionTime=0;
    pup.activity=pup.circlePose===1?'roll':'sniff';
    pup.actionDuration=pup.activity==='roll'?3.6:1.4;
    pup.circlePause=pup.actionDuration;
    if(pup.activity==='sniff'){
      pup.expression=pup.circlePose===0?'blink':'tilt';
      pup.expressionAge=0;pup.expressionDuration=pup.circlePose===0?.42:1.15;
      pup.moving=false;
    }
    pup.circlePose=(pup.circlePose+1)%3;
  }
}
// The pup alternates between following its visitor and short activities on safe ice.
function stepSeal(s,dt){
  const pup=s.seal;
  pup.moving=false;
  if(s.phase==='walk'&&!s.walking&&!s.goal){
    pup.stillTime+=dt;
    if(pup.stillTime>=5){circleVisitor(pup,s,dt);return;}
  }else{
    if(pup.stillTime>=5)resumeSeal(pup);
    pup.stillTime=0;pup.circlePause=0;pup.circleTime=0;
  }
  if(!['disembark','walk','toTram'].includes(s.phase))return;
  if(pup.activity==='waiting')resumeSeal(pup);
  const distance=Math.hypot(s.x-pup.x,s.z-pup.z);
  pup.rollAge+=dt;
  if(s.phase==='toTram'&&pup.activity!=='follow')resumeSeal(pup);
  if(pup.activity==='roll'){
    pup.actionTime+=dt;
    if(pup.actionTime<pup.actionDuration)return;
    resumeSeal(pup);
  }else if(pup.activity==='sniff'){
    pup.actionTime+=dt;
    const angle=Math.atan2(s.x-pup.x,s.z-pup.z)-pup.bearing;
    pup.bearing+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*1.2);
    if(distance<5.5&&pup.actionTime<pup.actionDuration)return;
    resumeSeal(pup);
  }else if(pup.activity==='scamper'){
    pup.actionTime+=dt;
    if(distance>6||pup.actionTime>=pup.actionDuration)resumeSeal(pup);
    else{
      moveSeal(pup,pup.target.x,pup.target.z,dt,.68+pup.speed*.12,.16,s);
      if(pup.moving)return;
      pup.activity='sniff';pup.actionTime=0;pup.actionDuration=2.2+pup.random()*1.6;
      return;
    }
  }
  pup.decision-=dt;
  if(s.phase==='walk'&&pup.decision<=0&&distance<4.5){
    startSealPlay(pup,s,distance);
    return;
  }
  // A moving spot behind and slightly beside the visitor feels less rigid than
  // stopping at one exact radius. The shore bounds still keep the pup dry.
  const tx=clamp(s.x-s.headingX*pup.lag+s.headingZ*pup.side,sealBounds.left,sealBounds.right);
  const tz=clamp(s.z-s.headingZ*pup.lag-s.headingX*pup.side,sealBounds.front,sealBounds.back);
  moveSeal(pup,tx,tz,dt,pup.speed+Math.min(.5,Math.max(0,distance-4)*.08),.19,s);
}
export function turnOnIce(s,dx,dy){
  if(s.phase!=='walk')return;
  s.yaw-=dx*.010;s.pitch=clamp(s.pitch+dy*.003,.09,.52);
}
export function tapOnIce(s,px,py,w,h){
  const v=arcticCamera(s,w,h),b=v.basis(w,h);
  // Intersect the actual walking plane, using the ground ray at this pixel.
  const ground=v.ground(px,py,w,h);
  if(!ground)return;
  const ratio=(b.height-FLOOR)/b.height;
  walkOnIce(s,b.x+(ground.x-b.x)*ratio-TRAM_STOP.x,b.z+(ground.z-b.z)*ratio-TRAM_STOP.z);
}
