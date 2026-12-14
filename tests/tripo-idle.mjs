import assert from 'node:assert/strict';
import {Group,Bone} from '../dist/vendor/three/three.module.js';
import {visitorIdle} from '../dist/game/visitor-idle.js';
import {standingRig} from '../dist/render/tripo-idle.js';
const model=new Group();
for(const name of ['Waist','Head','L_Upperarm','R_Upperarm','L_Foot','R_Foot']){
  const bone=new Bone();bone.name=name;model.add(bone);
}
const rig=standingRig(model);
for(const t of [1,3.2,10.3]){
  rig.pose(t,visitorIdle(t).turn,1);
  assert(model.getObjectByName('Waist').position.length()>0);
  assert(model.getObjectByName('Head').quaternion.w<1);
  for(const side of ['L','R'])assert.equal(model.getObjectByName(side+'_Foot').quaternion.w,1);
  rig.restore();
  for(const bone of model.children){
    assert.equal(bone.position.length(),0);
    assert.equal(bone.quaternion.w,1);
  }
}
