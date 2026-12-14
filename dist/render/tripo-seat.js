import * as T from '../vendor/three/three.module.js';

// Mint faces +X. Rotate in the model's reference axes, independent of the
// authored joint orientations. Keep the ankle upright below each knee.
export function trainSeat(model){
  const joints=[];
  model.rotation.y=0;
  function rotate(name,angle,axis=new T.Vector3(0,0,1)){
    const bone=model.getObjectByName(name);
    const rest=bone.quaternion.clone();
    axis.applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
    bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,angle));
    joints.push({bone,rest,seated:bone.quaternion.clone()});
  }
  for(const side of ['L','R']){
    rotate(side+'_Thigh',1.26);
    rotate(side+'_Calf',-1.64);
    rotate(side+'_Foot',.30);
    rotate(side+'_Upperarm',.31,new T.Vector3(side==='L'?.58:-.58,0,1).normalize());
    rotate(side+'_Forearm',.75);
  }
  rotate('Head',0);
  const head=joints.at(-1);
  const up=new T.Vector3(0,1,0).applyQuaternion(head.bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
  let active=true;
  function restore(){if(!active)return;active=false;for(const j of joints)j.bone.quaternion.copy(j.rest);}
  restore();
  return {restore,sit(turn){
    active=true;
    for(const j of joints)j.bone.quaternion.copy(j.seated);
    head.bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(up,turn*.26));
  }};
}
