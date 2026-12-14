import {grassPatchArt} from './fir-grove.js?v=fox-color-75';
import {generator} from '../game/fir-grove.js?v=fox-walk-1';

const bend=z=>-3.8-6.2*Math.sin((z-46)/40*Math.PI)+.11*(z-46);
const grassPatches=[];
const random=generator(86179);
for(let row=0;row<7;row++){
  const start=48+row*.78,end=79.5-row*.28+1.1*Math.sin(row);
  for(const side of [-1,1]){
    for(let z=start+random();z<end;z+=.55+random()*1.25){
      const x=bend(z)+row*2.18+.55+side*(.34+random()*.47);
      grassPatches.push({x,z,width:.7+random()*.95,variant:Math.floor(random()*8)});
    }
  }
}

const bush=typeof Image==='undefined'?null:Object.assign(new Image(),{crossOrigin:'anonymous'});
if(bush)bush.src=new URL('./cotton-bush.png',import.meta.url).href;
export function addCottonField(layers,c,project,path){

  function strip(first,last,edges,color){
    const sides=[[],[]];
    for(let z=first;z<=last;z+=.5){
      edges(z).forEach((x,i)=>{const p=project(x,z);if(p)sides[i].push([p.x,p.y]);});
    }
    path(sides[0].concat(sides[1].reverse()),color);
  }
  strip(44,87,z=>[bend(z)-3.7,bend(z)-.45],'#c4ac80');
  for(let row=0;row<7;row++){
    const start=48+row*.78,end=79.5-row*.28+1.1*Math.sin(row);
    const center=z=>bend(z)+row*2.18+.55;
    strip(start,end,z=>[center(z)-.81,center(z)+.81],'#987d52');
    for(let z=start+.45,i=0;z<end;z+=1.58,i++){
      const x=center(z)+.18*Math.sin(i*2.1+row),h=1.42+.32*Math.sin(i*5.1+row);
      layers.push({x,z,draw:()=>{const p=project(x,z);if(p&&bush?.naturalWidth)c.drawImage(bush,p.x-p.s*h*.69,p.y-p.s*h,p.s*h*1.38,p.s*h);}});
    }
  }
  for(const patch of grassPatches){
    const p=project(patch.x,patch.z);
    if(!p)continue;
    const width=p.s*patch.width,height=width*.36;
    if(width<2||p.x+width<0||p.x-width>c.canvas.width||p.y+height<0||p.y-height>c.canvas.height)continue;
    layers.push({x:patch.x,z:patch.z,projected:p,groundCover:true,draw:()=>{
      c.drawImage(grassPatchArt(patch.variant),p.x-width/2,p.y-height*.72,width,height);
    }});
  }
  for(let z=49;z<78;z+=3.7){
    const x=bend(z)-.25;
    layers.push({x,z,draw:()=>{const p=project(x,z),top=project(x,z,1.05),next=project(bend(z+3.7)-.25,z+3.7,.67);if(!p||!top||!next)return;c.strokeStyle='#806348';c.lineWidth=Math.max(1,p.s*.11);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(top.x,top.y);c.stroke();c.lineWidth=Math.max(.7,p.s*.045);c.beginPath();c.moveTo(p.x,p.y-p.s*.67);c.quadraticCurveTo((p.x+next.x)/2,(p.y-p.s*.67+next.y)/2+p.s*.19,next.x,next.y);c.stroke();}});
  }
}
