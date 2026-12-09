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
