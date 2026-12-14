import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3,Quaternion,Group} from '../dist/vendor/three/three.module.js';
import {resolveAppearance,applyAppearance,currentAppearance} from '../dist/game/visitor-appearance.js';
assert.equal(currentAppearance().model,'tripo');
assert.equal(resolveAppearance({id:'straw',model:'tripo'}).model,undefined);
assert.equal(resolveAppearance({id:'mint',model:'3d'}).model,'tripo');
const saved=new Map();
globalThis.localStorage={setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)};
assert.ok(applyAppearance({id:'mint',model:'tripo',hat:true,bag:true}));
const restored=(await import('../dist/game/visitor-appearance.js?reload')).currentAppearance();
assert.deepEqual([restored.model,restored.hat,restored.bag],['tripo',true,true]);
assert.ok(applyAppearance({id:'mint',model:'2d'}));
assert.equal(currentAppearance().model,undefined);
assert.equal((await import('../dist/game/visitor-appearance.js?reload2D')).currentAppearance().model,undefined);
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
console.log('Mint 3D is the default and both legs move without root drift.');
globalThis.location={search:'?mint=tripo'};
const preview=await import('../dist/game/visitor-appearance.js?preview');
assert.equal(preview.currentAppearance().model,'tripo');
assert.notEqual(preview.appearanceKey,"wind-sheep-meadow.visitor-look.v1");
preview.applyAppearance({id:'mint',model:'2d'});
assert.equal((await import('../dist/game/visitor-appearance.js?previewReload')).currentAppearance().model,undefined);

const {mintContact}=await import('../dist/game/mint-contact.js');
const {paintedCheek}=await import('../dist/game/painted-sheep-contact.js');
for(const side of [-1,1]){
  for(const size of [.33,.8,1]){
    const feet={x:200,y:200,s:100};
    const animal={size,dir:-side,thirdSheepAppearance:true,isLamb:size<.5};
    const point={...feet,x:feet.x+side*100*(size*1.05+.45)};
    const a=mintContact(feet,point,animal,0),b=mintContact(feet,point,animal,.45);
    assert(a.x>0&&a.x<.52&&a.y>0&&a.y<.56);
    assert.notEqual(a.y,b.y);
    if(!animal.isLamb){
      const cheek=paintedCheek(animal,0);
      assert(Math.abs(a.x*211*side+feet.x-point.x-cheek.x*100*size)<.001);
      assert(Math.abs(feet.y-a.y*211-point.y-cheek.y*100*size)<.001);
    }
  }
}
assert.equal(mintContact(null,null,null,0),null);

const {trainSeat}=await import('../dist/render/tripo-seat.js');
const nodes=g.nodes.map(({name,rotation,translation})=>{
  const obj=new Group();obj.name=name;
  if(rotation)obj.quaternion.fromArray(rotation);
  if(translation)obj.position.fromArray(translation);
  return obj;
});
g.nodes.forEach(({children},i)=>children?.forEach(j=>nodes[i].add(nodes[j])));
const model=new Group();
for(const i of g.scenes[0].nodes)model.add(nodes[i]);
const pos=name=>model.getObjectByName(name).getWorldPosition(new Vector3());
const feet=pos('R_Foot'),seat=trainSeat(model);
for(const turn of [-1,0,1]){
  seat.sit(turn);
  for(const side of ['L','R']){
    const knee=pos(side+'_Calf');
    assert(knee.x>pos(side+'_Thigh').x,'knees point forward');
    assert(pos(side+'_Foot').y<knee.y,'boots hang below knees');
  }
  seat.restore();
  assert(feet.distanceTo(pos('R_Foot'))<1e-6,'standing pose returns on exit');
}
