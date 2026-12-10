import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {walkTime,inventoryEqual,followOrbit} from '../dist/c1/motion.js';
import {route} from '../dist/compare/route.js';
import {trailX,birches,firs} from '../dist/game/fir-grove.js';
import {Grove} from '../dist/c1/grove.js';
import {Batch} from '../dist/c1/batch.js';
import {MeadowView} from '../dist/orbit.js';
const base=new URL('../dist/',import.meta.url);
const read=f=>readFile(new URL(f,base),'utf8');
const source=await read('app.js'),comparison=await read('c1/scene.js');
for(const token of ['const flock=new Flock','const interaction=new Interactions','const grass=makeVegetation','const meadowTrees=trees']){
  const find=s=>s.split('\n').find(l=>l.startsWith(token))?.trim();
  assert(find(source));assert.equal(find(comparison),find(source));
}
assert(comparison.includes('time:player.walking?walkClock:t'));
assert.equal(walkTime(0,trailX),0);
assert.equal(walkTime(56,trailX),0);
for(const fps of [4,12,30,60]){
  for(const [a,b] of [[30,46],[56,66]]){
    let distance=0,old;
    for(let i=0;i<=(b-a)*fps;i++){
      const t=a+i/fps,p={};
      route(t,p,{},trailX);
      if(old)distance+=Math.hypot(p.x-old.x,p.z-old.z);
      old=p;
      assert(Math.abs(walkTime(t,trailX)*3.2-distance)<.005);
    }
  }
}
for(const t of [46,48,49,50,51,52,54,55.9]){
  const view=new MeadowView(),player={};
  route(t,player,view,trailX);followOrbit(t,view);Object.assign(view.target,player);
  assert(view.zoom>=1.65&&view.zoom<=5);
  if(t===51)assert(view.basis(360,643).z<=80);
}
const counts={sheep:57,chickens:10,trees:birches.length+firs.length};
assert(inventoryEqual(counts,{...counts}));
assert(!inventoryEqual(counts,{...counts,sheep:56}));
assert(!inventoryEqual(counts,{}));
const pack={size:16,x:0,y:0,row:0,reserve:Batch.prototype.reserve};
assert.deepEqual(pack.reserve(4,4),{x:2,y:2,w:4,h:4});
assert.equal(pack.reserve(4,4).x,10);
assert.equal(pack.reserve(12,4).y,10);
assert.equal(pack.reserve(1,1),null);
const fake={batches:[],tiles:new Map()},view=new MeadowView();
const batch={add(){throw Error('Offscreen tile was submitted')}};
fake.tiles.set('behind',{corners:[[-1,-100,0],[1,-99,10]],items:[{pieces:[{batch}]}]});
Grove.prototype.collect.call(fake,{basis:view.basis(360,643),w:360,h:643,project(){throw Error('Offscreen projection')}},[],0,0);
console.log('C-1 roster, distance-driven gait at 4–60 FPS, texture packing and offscreen cell rejection passed.');
