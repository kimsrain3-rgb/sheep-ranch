import * as T from '../vendor/three/three.module.js';

export function makeWorkshop(){
  const group=new T.Group();
  const materials=new Map();
  function mesh(geometry,color,x,y,z){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.92}));
    const m=new T.Mesh(geometry.index?geometry.toNonIndexed():geometry,materials.get(color));
    m.position.set(x,y,z);group.add(m);return m;
  }
  const box=(x,y,z,w,h,d,color)=>mesh(new T.BoxGeometry(w,h,d),color,x,y,z);
  const timber='#724928', plank='#af8054', cream='#d7be91', dark='#473321';
  function beam(a,b,size,color=timber){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
    const m=box(...p.clone().lerp(q,.5).toArray(),size,v.length(),size,color);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  }
  box(0,.25,-2,12,.5,9,'#827665');
  box(0,.57,-2,12.2,.2,9.3,plank);
  box(0,.15,3,4,.3,1.4,'#9d8e78');
  box(0,2.65,-6,11.5,4,.26,cream);
  for(const x of [-5.65,5.65])box(x,2.65,-3.5,.28,4,5,cream);
  for(const x of [-5.6,5.6,-2.1,2.1])box(x,2.7,1.9,.35,4.3,.36,timber);
  for(const x of [-4.05,4.05])box(x,2.6,-.65,3.2,3.92,.22,cream);
  for(const x of [-4.05,4.05]){
    box(x,2.75,-.44,1.8,1.75,.16,dark);
    box(x,2.75,-.32,1.52,1.48,.1,'#9aaca2');
    box(x,2.75,-.2,.11,1.6,.1,timber);box(x,2.75,-.2,1.65,.12,.1,timber);
    box(x,1.81,-.34,2,.17,.45,plank);
  }
  box(0,4.7,1.9,11.9,.32,.36,timber);
  const tile=['#905e46','#a77954','#91664c','#ad805b','#805942'];
  for(const side of [-1,1]){
    const a=[0,7.95,2.1],b=[side*6.65,4.48,2.1];beam(a,b,.37);
    beam([side*5.45,4.7,1.9],[side*3.65,6.2,1.9],.25);
    for(let row=0;row<7;row++)for(let col=0;col<10;col++){
      const x=side*(row+.49)*.95,z=2.35-(col+.5)*.96;
      const m=box(x,8-Math.abs(x)*.52,z,1.13,.16,.96,tile[(row*7+col*3+row*col)%tile.length]);
      m.rotation.z=-side*Math.atan(.52);
    }
  }
  box(0,6.26,1.89,.28,3.1,.28,timber);
  box(3.4,7.28,-4.5,.9,2.8,.95,'#988978');box(3.4,8.71,-4.5,1.15,.22,1.15,'#75695f');
  for(const y of [1.15,2.1,3.08])box(-.1,y,-4.7,7,.14,1,plank);
  const colors=['#d7b68a','#899c85','#bd8b80','#edddba'];
  function yarn(x,y,z,r,i){const m=mesh(new T.SphereGeometry(r,10,7),colors[i%4],x,y,z);m.scale.y=.86;}
  for(let r=0;r<3;r++)for(let j=0;j<8;j++)yarn(-2.9+j*.8,1.46+r*.97,-4.5,.35,j+r);
  for(let j=0;j<2;j++){box(-4.6+j*.85,1.01,1.55,.85,.7,.85,plank);yarn(-4.6+j*.85,1.52,1.55,.47,j+1);}
  const wx=3.1,wy=2.55,wz=2.55,rad=1.1;
  mesh(new T.TorusGeometry(rad,.10,8,36),'#aa7342',wx,wy,wz);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;beam([wx,wy,wz],[wx+rad*Math.cos(a),wy+rad*Math.sin(a),wz],.07,plank);}
  for(const side of [-1,1])beam([wx+side*.8,.67,wz],[wx,wy,wz],.14);
  box(wx, .76,wz,2.15,.15,.48,timber);
  for(const x of [-5.45,1.95]){box(x,3.9,2.22,.36,.53,.35,'#e4ac56');box(x,4.21,2.22,.48,.12,.46,dark);}
  group.userData={kind:'workshop',spec:{width:13,depth:9},palette:{glass:new T.MeshStandardMaterial()}};
  return group;
}
