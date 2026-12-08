import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harpSealDirection,harpSealFrame,harpSealIdleFrame,drawHarpSealSprite} from '../dist/render/harp-seal-sprite.js';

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
assert.equal(drawHarpSealSprite(context,point,pup,0),false,'old painting is used before images load');
globalThis.Image=class{
  complete=true;
  naturalWidth=1774;
  naturalHeight=887;
  set src(value){this.url=value;}
};
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.match(context.draw[0].url,/harp-seal\/right\.png$/);
assert.deepEqual(context.draw.slice(1,5),[0,443.5,1774/3,443.5]);
assert.equal(context.draw[7],140,'world scale sets the sprite width');
pup.activity='roll';pup.actionTime=1.8;pup.actionDuration=3.6;
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.match(context.draw[0].url,/harp-seal\/roll\.png$/);
assert.deepEqual(context.draw.slice(1,5),[0,443.5,1774/3,443.5]);
pup.activity='follow';pup.moving=false;pup.bearing=Math.PI;
pup.expression='blink';pup.expressionAge=.2;
assert.equal(drawHarpSealSprite(context,point,pup,0),true);
assert.match(context.draw[0].url,/harp-seal\/idle\.png$/);
assert.deepEqual(context.draw.slice(1,5),[1774/4,0,1774/4,443.5]);
assert.ok(Math.abs(context.draw[7]-130)<.001);
delete globalThis.Image;
console.log('Harp seal sprite: eight directions, walking, resting, rolling, transparency and vector fallback passed.');
