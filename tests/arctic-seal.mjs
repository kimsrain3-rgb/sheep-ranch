import assert from 'node:assert/strict';
import {createArcticLanding,stepArctic,walkOnIce,returnToArcticTram,ICE} from '../dist/game/arctic-landing.js';
import {seededRandom} from '../dist/game/config.js';

const shore=createArcticLanding(seededRandom(7251)),pup=shore.seal;
const activities=new Set(),expressions=new Set(),gaps=[];
const seconds=n=>{for(let i=0;i<Math.round(n*30);i++){
  const before=[pup.x,pup.z],wasScampering=pup.activity==='scamper';
  stepArctic(shore,1/30);
  assert.ok(pup.x>=ICE.left+.45&&pup.x<=ICE.right-.45);
  assert.ok(pup.z>=ICE.front+.55&&pup.z<=ICE.back-.55);
  assert.ok(Number.isFinite(pup.x)&&Number.isFinite(pup.z)&&Number.isFinite(pup.bearing));
  const speed=Math.hypot(pup.x-before[0],pup.z-before[1])*30;
  assert.ok(speed<1.66,'seal crawls more slowly than the visitor walks');
  if(wasScampering&&pup.activity==='scamper')assert.ok(speed<.84,'solo play stays unhurried');
  if(shore.phase==='walk'){
    activities.add(pup.activity);
    expressions.add(pup.expression);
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
  seconds(12);
  assert.ok(Math.hypot(shore.x-pup.x,shore.z-pup.z)<6,'pup eventually rejoins its visitor');
}
seconds(35);
assert.ok(activities.has('follow')&&activities.has('scamper')&&activities.has('sniff'));
assert.ok(activities.has('roll'),'pup sometimes rolls in the snow');
assert.ok(expressions.has('blink')&&expressions.has('tilt'),'resting seal blinks and tilts its head');
assert.ok(Math.max(...gaps)-Math.min(...gaps)>1,'following distance is not fixed');
returnToArcticTram(shore);seconds(12);
assert.equal(shore.phase,'inside');
assert.equal(shore.seal,pup);
assert.ok(pup.z>=ICE.front+.55);
const next=createArcticLanding();
assert.notEqual(next.seal,pup);
assert.deepEqual([next.seal.x,next.seal.z],start);
console.log('Harp seal waits, follows at varied distances, explores, sniffs, rolls, stays ashore on return, and resets per visit.');

for(const [x,z] of [[0,12],[ICE.left,ICE.back],[ICE.right,ICE.front],[0,1.3]]){
  const scene=createArcticLanding(seededRandom(14));
  Object.assign(scene,{phase:'walk',x,z});
  const seal=scene.seal;
  Object.assign(seal,{activity:'sniff',actionDuration:60,x:Math.min(13.5,x+1.9),z:Math.max(4.3,Math.min(21.4,z))});
  let still=0,longest=0;
  const poses=new Set();
  for(let frame=0;frame<1800;frame++){
    stepArctic(scene,1/30);
    if(frame<152)continue;
    poses.add(seal.activity);
    still=seal.moving?0:still+1/30;
    longest=Math.max(longest,still);
    assert.ok(onIce(seal));
  }
  assert.ok(longest<5,'extended idle at '+[x,z]+': '+longest);
  assert.ok(['scamper','sniff','roll'].every(p=>poses.has(p)));
  walkOnIce(scene,0,12);
  stepArctic(scene,1/30);
  assert.equal(seal.stillTime,0);
}
function onIce(seal){
  return seal.x>=ICE.left+.45&&seal.x<=ICE.right-.45&&seal.z>=ICE.front+.55&&seal.z<=ICE.back-.55;
}
