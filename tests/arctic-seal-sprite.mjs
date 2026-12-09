import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preloadHarpSeal,harpSealDirection,harpSealFrame,harpSealIdleFrame,drawHarpSealSprite} from '../dist/render/harp-seal-sprite.js';

const directions=['back','back_right','right','front_right','front','front_left','left','back_left'];
for(let i=0;i<directions.length;i++){
  const bearing=i*Math.PI/4;
  assert.equal(harpSealDirection(bearing,0),directions[i]);
  assert.equal(harpSealDirection(bearing+.63,.63),directions[i],`camera rotation at ${directions[i]}`);
  const data=readFileSync(new URL(`../dist/assets/harp-seal/${directions[i]}.png`,import.meta.url));
  assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[1774,887]);
  assert.equal(data[25],6,'transparent RGBA sprite sheet');
}
for(const name of ['idle','roll']){
  const data=readFileSync(new URL(`../dist/assets/harp-seal/${name}.png`,import.meta.url));
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20),data[25]],[1774,887,6]);
}
assert.equal(harpSealDirection(-Math.PI/4,0),'back_left');
assert.equal(harpSealDirection(Math.PI,0),'front');
for(let frame=0;frame<6;frame++)assert.equal(harpSealFrame(frame*4,true),frame);
assert.equal(harpSealFrame(24,true),0,'sixth frame wraps to first');
assert.equal(harpSealFrame(17,false),0,'stopped seal rests on first frame');
assert.equal(harpSealIdleFrame({expression:'blink',expressionAge:.2},'front'),1);
assert.equal(harpSealIdleFrame({expression:'tilt',expressionAge:.5},'front'),2);
assert.equal(harpSealIdleFrame({expression:'tilt',expressionAge:.5},'front_right'),5);

const context={save(){},beginPath(){},ellipse(){},fill(){},restore(){},translate(){},scale(){},drawImage(...args){this.draw=args;}};
const point={x:210,y:280,s:100},pup={bearing:Math.PI/2,stride:12,moving:true};
assert.equal(drawHarpSealSprite(context,point,pup,0),false,'no sprite drawn before images load');
let requests=0;
globalThis.Image=class{
  complete=true;
  naturalWidth=1774;
  naturalHeight=887;
  set src(value){requests++;this.url=value;}
};
preloadHarpSeal();preloadHarpSeal();assert.equal(requests,10,'load each seal sheet once');
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.match(context.draw[0].url,/harp-seal\/right\.png$/);
assert.deepEqual(context.draw.slice(1,5),[0,443.5,1774/3,443.5]);
assert.equal(context.draw[7],143.1,'side view uses its measured body scale');
assert.ok(Math.abs(context.draw[6]+339/443.5*context.draw[8]-point.y)<.001);
pup.activity='roll';pup.actionTime=1.8;pup.actionDuration=3.6;
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.match(context.draw[0].url,/harp-seal\/roll\.png$/);
assert.deepEqual(context.draw.slice(1,5),[0,443.5,1774/3,443.5]);
pup.activity='follow';pup.moving=false;pup.bearing=Math.PI;
pup.expression='blink';pup.expressionAge=.2;
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.match(context.draw[0].url,/harp-seal\/idle\.png$/);
assert.deepEqual(context.draw.slice(1,5),[1774/4,0,1774/4,443.5]);
assert.ok(Math.abs(context.draw[7]-98.3)<.001);
assert.ok(Math.abs(context.draw[6]+401/443.5*context.draw[8]-point.y)<.001);
const neutralAreas=[80290,124839,92220,90948,98456,97236,90768,112980];
const neutralBottoms=[377,400,359,357,386,363,359,397];
for(let i=0;i<directions.length;i++){
  pup.activity='follow';pup.moving=true;pup.bearing=i*Math.PI/4;pup.stride=0;
  assert.equal(drawHarpSealSprite(context,point,pup,0),true);
  const inkArea=neutralAreas[i]*(context.draw[7]/context.draw[3])**2;
  assert.ok(Math.abs(inkArea-5400)<15,`${directions[i]} keeps the same visible body area`);
  assert.ok(Math.abs(context.draw[6]+neutralBottoms[i]/443.5*context.draw[8]-point.y)<.001,
    `${directions[i]} stays grounded`);
}
pup.activity='follow';pup.moving=false;pup.bearing=Math.PI;pup.expression='neutral';
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.ok(Math.abs(109820*(context.draw[7]/context.draw[3])**2-5400)<15,
  'front resting pose matches the walking body size');
pup.activity='roll';pup.bearing=0;pup.actionTime=0;pup.actionDuration=3.6;
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.ok(Math.abs(107744*(context.draw[7]/context.draw[3])**2-5400)<15,
  'rolling pose matches the walking body size');
delete globalThis.Image;
console.log('Harp seal sprite: eight directions, walking, resting, rolling, transparency and loading guard passed.');
