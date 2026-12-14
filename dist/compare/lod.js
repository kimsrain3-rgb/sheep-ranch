import {builder,BUILDING_SPECS} from '../render/building-models.js?v=entry-motion-1';
import {duration,end,counter,add,summary,outside} from './route.js';

const query=new URLSearchParams(location.search);
const send=data=>parent.postMessage(data,location.origin);
const reduced=new WeakMap(),last=new WeakMap(),pictures=new WeakMap(),trackBoxes=new WeakMap();
const houses=new Set(['barn','coop','workshop','lodge']);
function simple(original,kind,prepare,renderer){
  if(reduced.has(original))return reduced.get(original);
  const b=builder(kind),p=b.palette;
  const {width:w,depth:d,eave:h,ridge:r}=BUILDING_SPECS[kind];
  const wood=kind==='workshop'||kind==='barn';
  b.box('walls',0,h/2,d/2,w,h,d,wood?p.wood:p.trim);
  b.gable('gable',w,d,h,r,wood?p.wood:p.trim);
  const half=w/2+.45,rise=r-h;
  for(const sign of [-1,1]){
    b.box('roof',sign*half/2,(r+h)/2,d/2,Math.hypot(half,rise),.22,d+.9,p.roof,[0,0,-sign*Math.atan2(rise,half)]);
    b.box('window',sign*w*.31,h*.54,-.06,w*.14,h*.28,.14,p.glass);
    for(const z of [.24,.72])b.box('side',sign*w*.5,h*.53,z*d,.14,h*.29,d*.14,p.glass);
  }
  for(const sign of [-1,1]){
    for(const at of [-.45,-.21,.21,.45])b.box('plank',w*at,h/2,sign===1?-.03:d+.03,.08,h,.08,p.wood);
    for(const y of [.15,h-.08])b.box('trim',sign*w/2,y,d/2,.14,.14,d,p.wood);
    b.box('window frame',sign*w*.31,h*.54,-.05,w*.17,h*.34,.1,p.frame);
    b.box('window bar',sign*w*.31,h*.54,-.14,.07,h*.28,.03,p.frame);
    b.beam('fascia',[0,r+.05,-.49],[sign*half,h,-.49],.16,p.wood);
  }
  b.box('entrance',0,1.4,-.08,w*.24,2.8,.18,wood?p.dark:p.door);
  const model=prepare(b.finish(),original.origin);
  model.model.visible=false;renderer.scene.add(model.model);
  const entry={model,proxy:{kind,polygons:model.faces.map(f=>f.points)}};
  reduced.set(original,entry);return entry;
}
function trackOffscreen(m,b,w,h){
  if(!trackBoxes.has(m)){
    const groups=new Map();
    for(const face of m.faces){
      const [x,z]=face.points[0],key=Math.floor(x/6)+','+Math.floor(z/6);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(...face.points);
    }
    trackBoxes.set(m,Array.from(groups.values(),points=>{
      let corners=[[]];
      for(let i=0;i<3;i++){
        const values=points.map(p=>p[i]);
        corners=corners.flatMap(a=>[Math.min(...values),Math.max(...values)].map(v=>[...a,v]));
      }
      return corners;
    }));
  }
  return trackBoxes.get(m).every(box=>outside(box,b,w,h));
}
let prev,first,sample,bucket=counter(),rows=end.map(counter),moving=counter(),all=counter(),next=0;
function resetClock(){prev=sample=undefined;bucket=counter()}
export const lab={
  ready:false,seek:0,auto:query.has('auto'),mode:query.get('mode')==='B'?'B':'A',
  init(ok){
    if(!ok){send({error:'공방 로딩 실패 · 다시 열어 주세요'});return}
    this.ready=true;send({ready:true});
  },
  tick(now){
    first??=now;
    const elapsed=(now-first)/1000;
    if(sample&&prev!==undefined){
      const dt=now-prev;
      add(bucket,dt,sample);
      if(this.auto){
        add(rows[next],dt,sample);add(all,dt,sample);
        if(next>0)add(moving,dt,sample);
        if(elapsed>=end[next])next++;
        if(elapsed>=duration||next>=end.length){
          this.ready=false;
          send({done:true,mode:this.mode,rows:rows.map(summary),moving:summary(moving),all:summary(all),engine:sample.engine});
          return duration;
        }
      }
      if(bucket.ms>=700){
        send({live:true,...sample,...summary(bucket),elapsed,stage:next,mode:this.mode});
        bucket=counter();
      }
    }
    prev=now;return elapsed;
  },
  finish(draw,engine){
    sample={draw,engine:this.engine??(engine==='three-webgl'?'WebGL':'Canvas'),...this.stats};
  },
  begin(b,project,w,h){
    this.b=b;this.w=w;this.h=h;this.choices=new Map();
    this.stats={tri:0,full:0,low:0,flat:0};
  },
  select(m,kind,prepare,renderer){
    if(!this.choices||this.mode==='A')return {model:m};
    if(this.choices.has(m))return this.choices.get(m);
    const {b,w,h}=this;
    const choice={model:m};
    this.choices.set(m,choice);
    if(outside(m.corners,b,w,h)||(kind==='tram-track'&&trackOffscreen(m,b,w,h))){
      choice.skip=true;return choice;
    }
    if(!houses.has(kind))return choice;
    const {width,depth}=BUILDING_SPECS[kind];
    const x=m.origin.x,z=m.origin.z+depth/2;
    const distance=Math.hypot(x-b.x,z-b.z);
    // Account for zoom, screen width and camera offset. Hysteresis prevents flicker.
    const coverage=Math.max(width,depth)*b.f/Math.max(1,distance)/w;
    const old=last.get(m);
    const level=kind==='workshop'?(distance<(old==='full'?47:43)||coverage>.34?'full':'flat'):
      distance<32||coverage>(old==='full'?.31:.35)?'full':
      distance>(old==='flat'?62:68)&&coverage<(old==='flat'?.23:.20)?'flat':'low';
    last.set(m,level);
    if(level==='full')return choice;
    const info=simple(m,kind,prepare,renderer);
    choice.proxy=info.proxy;
    if(level==='low'){choice.low=true;choice.model=info.model}
    else{
      choice.flat=true;
      choice.angle=Math.round(Math.atan2(x-b.x,z-b.z)*8/Math.PI);
    }
    return choice;
  },
  count(choice,kind){
    if(kind!=='tram-track'&&kind!=='tram-platform'&&kind!=='tram')this.stats[choice.flat?'flat':choice.low?'low':'full']++;
  },
  paint(c,choice,kind,crop,basis,options,renderer,project,w,h,submitWorkshop){
    const m=choice.model;
    // Keep just one real snapshot per building. Use unclipped bounds at screen edges.
    const points=m.corners.map(p=>project(...p)).filter(Boolean);
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    const x=Math.floor(Math.min(...xs))-1,y=Math.floor(Math.min(...ys))-1;
    const width=Math.ceil(Math.max(...xs))-x+1,height=Math.ceil(Math.max(...ys))-y+1;
    if(width<=0||height<=0||width>w||height>h)return null;
    // Pixel rounding belongs only to the source canvas. Keep the doorway fixed
    // in world space while the saved view is reused at different distances.
    const foot=submitWorkshop&&project(m.origin.x,m.origin.z,0);
    const span=Math.max(...xs)-Math.min(...xs);
    const key=[!!foot,choice.angle,Math.round(basis.sp*8),Math.floor(Math.log2(foot?span:width)*1.5),options.night,options.snow].join('/');
    let item=pictures.get(m);
    if(item?.key!==key||(foot&&(item.canvas.width>w||item.canvas.height>h))){
      const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const ctx=canvas.getContext('2d'),rect={x,y,w:width,h:height};
      ctx.translate(-x,-y);
      if(kind==='workshop')renderer.drawWorkshop(ctx,basis,rect,w,h,options,false);
      else{
        renderer.initialise();renderer.appearance(m,options);renderer.roomLight.intensity=0;
        if(renderer.renderer&&!renderer.lost){
          try{renderer.drawWebGL(ctx,m,'photo-'+kind,basis,rect,w,h,options)}
          catch{renderer.lost=true;renderer.caches.clear();renderer.drawSoftware(ctx,m,project,basis,options)}
        }
        else renderer.drawSoftware(ctx,m,project,basis,options);
      }
      item={key,canvas,span,dx:foot&&foot.x-x,dy:foot&&foot.y-y};pictures.set(m,item);
    }
    if(foot&&item.span>0){
      const scale=span/item.span;
      return submitWorkshop(item.canvas,foot.x-item.dx*scale,foot.y-item.dy*scale,scale);
    }
    renderer.drawShadow(c,m,project,basis);
    c.drawImage(item.canvas,x,y,width,height);
    return {x:x+width/2,y:y+height,w:width,h:height};
  }
};
addEventListener('message',e=>{
  if(e.source!==parent||e.origin!==location.origin||lab.auto)return;
  if(Number.isFinite(e.data?.seek))lab.seek=e.data.seek;
  if(['A','B'].includes(e.data?.mode)){lab.mode=e.data.mode;resetClock()}
});
document.addEventListener('visibilitychange',resetClock);
addEventListener('error',e=>send({error:e.message||'화면 처리 오류'}));
