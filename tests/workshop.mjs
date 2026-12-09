import assert from 'node:assert/strict';
import {FarmRoomVisit} from '../dist/game/farm-room.js';
import {keepDry} from '../dist/game/config.js';
import {createFarmRoomModel} from '../dist/render/building-models.js';

const room=createFarmRoomModel('workshop');
assert(room.userData.parts.some(part=>part.name==='spinning wheel'));
for(const [x,z] of [[8,74],[-1,85],[17,85],[8,94]]){
  const player={x,z},visit=new FarmRoomVisit();
  function walk(){
    for(let i=0;i<1500;i++){
      const dx=player.tx-player.x,dz=player.tz-player.z,len=Math.hypot(dx,dz);
      if(len>.08){
        player.x+=dx/len*.06;
        player.z+=dz/len*.06;
        if(!visit.inside)keepDry(player);
      }
      const transition=visit.tick(player);
      if(transition||!visit.route.length)return transition;
    }
    assert.fail('Workshop walk stalled');
  }
  visit.request('workshop',player);
  assert.equal(walk(),'entered');
  visit.walkTo({x:-5,z:10},player);
  walk();
  assert(player.x< -2&&player.z>7);
  visit.requestExit(player);
  assert.equal(walk(),'exited');
  assert.equal(player.z,80.3);
}
console.log('Workshop approach on four sides, indoor movement and return passed.');

// A loading frame must not instantiate the legacy shed. Both indoor and outdoor
// rendering must sample the exact same loaded scene, including after rotation.
const {BuildingRenderer,workshopEye}=await import('../dist/render/buildings-three.js');
const {BarnInteriorView}=await import('../dist/game/barn-camera.js');
const {MeadowView}=await import('../dist/orbit.js');
const T=await import('../dist/vendor/three/three.module.js');
const renderer=new BuildingRenderer();
const outside=new MeadowView(),inside=new BarnInteriorView();
outside.target={x:8,z:74};
const project=(x,z,y=0)=>outside.project(x,z,y,800,600);
assert.equal(renderer.draw({},'workshop',project,outside,800,600),null);
assert.equal(renderer.buildings.workshop,undefined);
const scene=new T.Group();
scene.add(new T.Mesh(new T.BoxGeometry(.76,.67,1),new T.MeshBasicMaterial()));
const loaded=renderer.installWorkshop(scene);
assert.equal(loaded.model.children[0],scene);
const calls=[];
renderer.drawWorkshop=(ctx,basis,crop,w,h,opts,indoor)=>calls.push([renderer.buildings.workshop.model,indoor]);
renderer.draw({save(){},restore(){}},'workshop',project,outside,800,600,{shadow:false});
renderer.drawInterior({},'workshop',inside,800,600);
assert.deepEqual(calls.map(c=>c[1]),[false,true]);
assert.equal(calls[0][0],calls[1][0]);
assert.equal(renderer.rooms.has('workshop'),false);
const eye=workshopEye(inside.basis(800,600));
assert(eye.height>1.15&&eye.height<3.9&&eye.z>82&&eye.z<87);
console.log('No temporary workshop and a single shared exterior/interior model passed.');

import {followRoomVisitor,roomVisitorProjection} from '../dist/game/room-follow.js';
for(const [w,h] of [[1671,851],[390,844]]){
  const visitor={x:0,z:1};
  inside.zoom=1.4;
  followRoomVisitor(inside,visitor,'workshop',1,w,h);
  const sprite=roomVisitorProjection(inside,visitor,w,h);
  assert(sprite.s>=Math.min(h*.23,w*.30)&&sprite.y-2.32*sprite.s>0);
  assert(workshopEye(inside.basis(w,h)).height>2.3);
}
