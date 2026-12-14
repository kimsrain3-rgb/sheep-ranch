import {Quaternion,Vector3} from '../vendor/three/three.module.js';

// The bind pose faces +X. Move only the upper body, leaving both feet planted.
export function standingRig(model){
  function joint(name){
    const bone=model.getObjectByName(name),parent=bone.parent;
    const inverse=parent.getWorldQuaternion(new Quaternion()).invert();
    const up=new Vector3(0,1,0).applyQuaternion(inverse);
    const rise=up.clone().divide(parent.getWorldScale(new Vector3()));
    const rest=bone.quaternion.clone(),position=bone.position.clone();
    const pitch=new Vector3(0,0,1).applyQuaternion(inverse);
    const roll=new Vector3(1,0,0).applyQuaternion(inverse);
    const q=new Quaternion();
    return (yaw=0,nod=0,tilt=0,lift=0)=>{
      bone.position.copy(position).addScaledVector(rise,lift);
      bone.quaternion.copy(rest).premultiply(q.setFromAxisAngle(roll,tilt))
        .premultiply(q.setFromAxisAngle(pitch,nod)).premultiply(q.setFromAxisAngle(up,yaw));
    };
  }
  const waist=joint('Waist'),head=joint('Head'),left=joint('L_Upperarm'),right=joint('R_Upperarm');
  let active=false;
  return {
    restore(){
      if(!active)return;
      waist();head();left();right();active=false;
    },
    pose(t,turn,weight){
      active=true;
      const breath=Math.sin(t*1.76+.18*Math.sin(.83*t))*weight;
      const sway=Math.sin(.91*t)*weight;
      const look=turn*weight;
      waist(.055*look,.016*breath,.035*sway,.006*breath);
      head(.34*look,.027*breath-.085*Math.abs(look),-.019*sway+.055*look);
      left(0,.045*breath+.065*sway,.022*breath);
      right(0,.04*breath-.065*sway,-.022*breath);
    }
  };
}
