import {standingRig} from './tripo-idle.js';
import {trainSeat} from './tripo-seat.js';
import {visitorIdle} from '../game/visitor-idle.js';
import {petRig} from './tripo-pet.js';
import {finishMint} from './tripo-finish.js';
import * as T from '../vendor/three/three.module.js';
import {GLTFLoader} from '../vendor/three/loaders/GLTFLoader.js';
import {WALK_CYCLES_PER_SECOND} from '../game/gait.js';

const headings=['front','front-right','right','back-right','back','back-left','left','front-left'];
export async function createTripoPainter(){
  const {scene:model,animations}=await new GLTFLoader().loadAsync(new URL('../assets/mint-tripo.glb',import.meta.url).href);
  finishMint(model);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-.44,.44,1.06,-.06,.1,10);
  camera.position.set(0,.5,4);
  camera.lookAt(0,0,0);
  const sun=new T.DirectionalLight(0xfff5ee,1.35);
  sun.position.set(-3,6,5);
  scene.add(model,sun,new T.HemisphereLight(0xfffaff,0xefe2ce,2.1));
  const gpu=new T.WebGLRenderer({alpha:true,antialias:true});
  gpu.setSize(264,336,false);
  const frame=document.createElement('canvas');
  frame.width=264;frame.height=336;
  const ink=frame.getContext('2d');
  const sleeve=frame.cloneNode(false),front=sleeve.getContext('2d');
  scene.traverse(node=>{if(node.isLight)node.layers.enable(1)});
  const mixer=new T.AnimationMixer(model);
  const walk=mixer.clipAction(T.AnimationClip.findByName(animations,'walk'));
  const seat=trainSeat(model);
  const rig=petRig(model);
  const standing=standingRig(model);
  let last,idleStart;
  const height=2.11;
  let palm;
  function paint(ctx,p,pose,walking,time,pet,passenger=false){
    // Two full strides in the Tripo clip. The GLB has forward travel removed.
    const sample=walking?Math.floor((time*WALK_CYCLES_PER_SECOND/2%1)*48):-1;
    const still=!walking&&!pet&&!passenger;
    if(!still)idleStart=undefined;
    else if(idleStart===undefined||time<idleStart)idleStart=time;
    // Reuse the painted frame between idle samples, even on 120 Hz phones.
    const tick=still?Math.floor((time-idleStart)*12):-1;
    const idle=visitorIdle(still?tick/12:time);
    const blink=Math.round(idle.blink*8)/8;
    const turn=passenger?Math.round(idle.turn*20)/20:0;
    const key=[pose,sample,tick,blink,passenger,turn,pet?.x,pet?.y].join(':');
    if(key!==last){
      model.userData.blink.value=blink;
      standing.restore();
      rig.restore();
      seat.restore();
      if(walking){
        walk.play();
        mixer.setTime(walk.getClip().duration*sample/48);
      }else{
        walk.stop();
        mixer.update(0);
      }
      if(still)standing.pose(tick/12,idle.turn,Math.min(1,tick/6));
      if(passenger)seat.sit(turn);
      if(pet)rig.reach(pose==='right'?1:-1,pet.x,pet.y);
      model.rotation.y=(headings.indexOf(pose)-2)*Math.PI/4;
      const shift=pet?(pose==='right'?.16:-.16):0;
      if(camera.left!==shift-.44){
        camera.left=shift-.44;
        camera.right=shift+.44;
        camera.updateProjectionMatrix();
      }
      gpu.render(scene,camera);
      ink.clearRect(0,0,264,336);
      ink.drawImage(gpu.domElement,0,0);
      if(pet){
        camera.layers.set(1);
        try{
          gpu.render(scene,camera);
          front.clearRect(0,0,sleeve.width,sleeve.height);
          front.drawImage(gpu.domElement,0,0);
        }finally{camera.layers.set(0)}
      }
      last=key;
    }
    ctx.save();
    ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);
    if(!passenger){ctx.fillStyle='#2e482d30';ctx.beginPath();ctx.ellipse(0,.025,.46,.11,0,0,Math.PI*2);ctx.fill();}
    palm=pet?{time,left:camera.left}:null;
    ctx.drawImage(frame,camera.left*height,-1.06*height,.88*height,1.12*height);
    ctx.restore();
  }
  // Composite the complete sleeve, using the same projection as the body.
  paint.foreground=(ctx,p,time)=>{
    if(!palm||palm.time!==time)return;
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.scale(p.s*height,p.s*height);
    ctx.drawImage(sleeve,palm.left,-1.06,.88,1.12);
    ctx.restore();
  };
  return paint;
}
