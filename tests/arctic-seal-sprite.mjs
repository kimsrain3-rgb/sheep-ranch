import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harpSealDirection,harpSealFrame,drawHarpSealSprite} from '../dist/render/harp-seal-sprite.js';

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
assert.equal(harpSealDirection(-Math.PI/4,0),'back_left');
assert.equal(harpSealDirection(Math.PI,0),'front');
for(let frame=0;frame<6;frame++)assert.equal(harpSealFrame(frame*4,true),frame);
assert.equal(harpSealFrame(24,true),0,'sixth frame wraps to first');
assert.equal(harpSealFrame(17,false),0,'stopped seal rests on first frame');

const context={save(){},beginPath(){},ellipse(){},fill(){},restore(){},drawImage(...args){this.draw=args;}};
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
delete globalThis.Image;
console.log('Harp seal sprite: eight directions, six-frame loop, transparent sheets, and vector fallback passed.');
