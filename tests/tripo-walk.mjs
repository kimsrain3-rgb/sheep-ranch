import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3,Quaternion} from 'three';
import {previewWalk} from '../dist/render/tripo-preview.js';
assert.equal(previewWalk(null,{},'front',true,1,true),false);
const b=readFileSync(new URL('../dist/assets/mint-tripo.glb',import.meta.url));
const n=b.readUInt32LE(12);
const g=JSON.parse(b.toString('utf8',20,20+n));
assert.equal(b.readUInt32LE(8),b.length);
assert.equal(g.skins[0].joints.length,78);
const clip=g.animations.find(a=>a.name==='walk');
for(const leg of ['L_Thigh','R_Thigh']) assert(clip.channels.some(c=>g.nodes[c.target.node].name===leg&&c.target.path==='rotation'));
const hip=clip.channels.find(c=>c.target.path==='translation'&&g.nodes[c.target.node].name==='Hip');
const q=new Quaternion().fromArray(g.nodes.find(n=>n.name==='BoneRoot').rotation);
const acc=g.accessors[clip.samplers[hip.sampler].output],view=g.bufferViews[acc.bufferView];
for(let i=0;i<acc.count;i++){
  const start=28+n+view.byteOffset+(acc.byteOffset||0)+i*(view.byteStride||12);
  const point=new Vector3(...[0,4,8].map(offset=>b.readFloatLE(start+offset)));
  assert(Math.abs(point.applyQuaternion(q).x)<.0001,'walk must not add forward travel');
}
console.log('Mint preview is opt-in and both legs move without root drift.');
