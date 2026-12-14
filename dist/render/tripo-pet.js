import * as T from '../vendor/three/three.module.js';

// The mitten and dress share vertices. Fold the near sleeve into the coat
// during contact and use articulated sleeve segments for the reaching arm.
export function petRig(model){
  const waist=model.getObjectByName('Waist'),head=model.getObjectByName('Head');
  const waistRest=waist.quaternion.clone(),headRest=head.quaternion.clone();
  const arm=new T.Group();
  model.add(arm);
  const fabric=new T.MeshStandardMaterial({color:0x98b9a9,roughness:1});
  const skin=new T.MeshStandardMaterial({color:0xf1c59f,roughness:1});
  const ball=new T.SphereGeometry(1,16,12);
  function joint(radius,material){
    const mesh=new T.Mesh(ball,material);
    mesh.scale.setScalar(radius);
    arm.add(mesh);
    return mesh;
  }
  const shoulder=joint(.046,fabric), elbow=joint(.043,fabric), hand=joint(.046,skin);
  function sleeve(r1,r2){
    const mesh=new T.Mesh(new T.CylinderGeometry(r2,r1,1,16),fabric);
    arm.add(mesh);
    return mesh;
  }
  const upper=sleeve(.046,.043),lower=sleeve(.043,.041);
  const up=new T.Vector3(0,1,0),direction=new T.Vector3();
  function place(mesh,from,to){
    direction.subVectors(to,from);
    mesh.position.lerpVectors(from,to,.5);
    mesh.scale.y=direction.length();
    mesh.quaternion.setFromUnitVectors(up,direction.normalize());
  }
  function bend(bone,angle){
    const axis=new T.Vector3(0,0,1).applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
    bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,angle));
  }
  // Render just the articulated sleeve and mitten over a foreground animal.
  arm.traverse(node=>node.layers.enable(1));
  const sideUniform=model.userData.petSide;
  return {
    restore(){
      waist.quaternion.copy(waistRest);
      head.quaternion.copy(headRest);
      arm.visible=false;
      sideUniform.value=0;
    },
    reach(side,x,y){
      model.rotation.y=0;
      const lean=T.MathUtils.clamp(.22+(.45-y)*.95,.14,.54);
      bend(waist,-lean);
      bend(head,lean*.72);
      arm.visible=true;
      sideUniform.value=side;
      shoulder.position.set(.01+.16*Math.sin(lean),.308+.16*Math.cos(lean),side*.104);
      hand.position.set(x,y+.019,side*.152);
      elbow.position.lerpVectors(shoulder.position,hand.position,.48);
      elbow.position.x-=.024;
      elbow.position.y-=.047;
      elbow.position.z+=side*.027;
      place(upper,shoulder.position,elbow.position);
      place(lower,elbow.position,hand.position);
    }
  };
}
