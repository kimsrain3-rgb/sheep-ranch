import * as T from '../vendor/three/three.module.js';
import {GLTFLoader} from '../vendor/three/loaders/GLTFLoader.js';
import {WALK_CYCLES_PER_SECOND} from '../game/gait.js';

const headings=['front','front-right','right','back-right','back','back-left','left','front-left'];
export async function createTripoPainter(){
  const {scene:model,animations}=await new GLTFLoader().loadAsync(new URL('../assets/mint-tripo.glb',import.meta.url).href);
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
  const mixer=new T.AnimationMixer(model);
  const walk=mixer.clipAction(T.AnimationClip.findByName(animations,'walk'));
  let last;
  return (ctx,p,pose,walking,time)=>{
    // Two full strides in the Tripo clip. The GLB has forward travel removed.
    const sample=walking?Math.floor((time*WALK_CYCLES_PER_SECOND/2%1)*48):-1;
    const key=pose+sample;
    if(key!==last){
      if(walking){
        walk.play();
        mixer.setTime(walk.getClip().duration*sample/48);
      }else{
        walk.stop();
        mixer.update(0);
      }
      model.rotation.y=(headings.indexOf(pose)-2)*Math.PI/4;
      gpu.render(scene,camera);
      ink.clearRect(0,0,264,336);
      ink.drawImage(gpu.domElement,0,0);
      last=key;
    }
    ctx.save();
    ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);
    ctx.fillStyle='#2e482d30';ctx.beginPath();ctx.ellipse(0,.025,.46,.11,0,0,Math.PI*2);ctx.fill();
    const height=2.11;
    ctx.drawImage(frame,-.44*height,-1.06*height,.88*height,1.12*height);
    ctx.fillStyle='#344a38c9';ctx.beginPath();ctx.roundRect(-.22,-2.39,.44,.22,.05);ctx.fill();
    ctx.fillStyle='#fff8e6';ctx.font='.16px sans-serif';ctx.textAlign='center';ctx.fillText('나',0,-2.23);
    ctx.restore();
  };
}
