import assert from 'node:assert/strict';
import {route,duration,summary,counter,add,outside} from '../dist/compare/route.js';
import {MeadowView} from '../dist/orbit.js';
import {trailX} from '../dist/game/fir-grove.js';
const player={},view=new MeadowView();
for(const [s,x,z] of [[0,0,0],[30,0,0],[38,4,37],[46,8,74],[51,8,74],[56,trailX(-45),-45],[duration,trailX(-15),-15]]){
  route(s,player,view,trailX);
  assert.equal(player.x,x);assert.equal(player.z,z);
  if(s===51)assert.equal(view.yaw,Math.PI);
}
const row=counter();
for(const dt of [20,60,100])add(row,dt,{draw:3,tri:30});
assert.equal(summary(row).draw,3);assert.equal(summary(row).tri,30);
assert(Math.abs(summary(row).long-100/3)<1e-9);
assert.equal(summary(row).fps,3000/180);
const b=new MeadowView().basis(390,844);
assert(outside([[100,0,0],[110,0,1]],b,390,844));
assert(outside([[0,-50,0],[0,-60,1]],b,390,844));
assert(!outside([[-30,0,0],[30,0,0]],b,390,844));
assert(!outside([[0,-25,0],[0,0,0]],b,390,844));
console.log('Comparison path, crossing bounds, frame statistics OK');
