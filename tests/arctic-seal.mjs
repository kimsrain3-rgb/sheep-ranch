import assert from 'node:assert/strict';
import {createArcticLanding,stepArctic,walkOnIce,returnToArcticTram,ICE} from '../dist/game/arctic-landing.js';
import {seededRandom} from '../dist/game/config.js';

const shore=createArcticLanding(seededRandom(7251)),pup=shore.seal;
const activities=new Set(),gaps=[];
const seconds=n=>{for(let i=0;i<Math.round(n*30);i++){
  stepArctic(shore,1/30);
  assert.ok(pup.x>=ICE.left+.45&&pup.x<=ICE.right-.45);
  assert.ok(pup.z>=ICE.front+.55&&pup.z<=ICE.back-.55);
  assert.ok(Number.isFinite(pup.x)&&Number.isFinite(pup.z)&&Number.isFinite(pup.bearing));
  if(shore.phase==='walk'){
    activities.add(pup.activity);
    gaps.push(Math.hypot(shore.x-pup.x,shore.z-pup.z));
  }
}};
const start=[pup.x,pup.z];
seconds(3);
assert.deepEqual([pup.x,pup.z],start);
shore.phase='disembark';
seconds(2.2);
assert.equal(shore.phase,'walk');
for(const [x,z] of [[8,13],[-10,17]]){
  walkOnIce(shore,x,z);seconds(9);
  assert.ok(Math.hypot(shore.x-x,shore.z-z)<.03);
  assert.ok(Math.hypot(shore.x-pup.x,shore.z-pup.z)<6,'pup stays near its visitor');
  seconds(12);
}
seconds(35);
assert.ok(activities.has('follow')&&activities.has('scamper')&&activities.has('sniff'));
assert.ok(activities.has('roll'),'pup sometimes rolls in the snow');
assert.ok(Math.max(...gaps)-Math.min(...gaps)>1,'following distance is not fixed');
returnToArcticTram(shore);seconds(12);
assert.equal(shore.phase,'inside');
assert.equal(shore.seal,pup);
assert.ok(pup.z>=ICE.front+.55);
const next=createArcticLanding();
assert.notEqual(next.seal,pup);
assert.deepEqual([next.seal.x,next.seal.z],start);
console.log('Harp seal waits, follows at varied distances, explores, sniffs, rolls, stays ashore on return, and resets per visit.');
