export const stages=['입장 30초','공방 접근','360° 회전','숲길'];
export const end=[30,46,56,66];
export const duration=end.at(-1);
export function route(seconds,player,view,trailX){
  const progress=Math.min(1,Math.max(0,(seconds-30)/16));
  let x=8*progress,z=74*progress,yaw=0;
  if(seconds>=56){
    z=-45+3*(seconds-56);x=trailX(z);
  }else if(seconds>=46)yaw=2*Math.PI*(seconds-46)/10;
  Object.assign(player,{x,z,tx:x,tz:z,walking:seconds>=56||(seconds>=30&&seconds<46),headingX:0,headingZ:1});
  Object.assign(view,{yaw,pitch:seconds>=56?.12:.23,zoom:1.65});
}
export function counter(){return {ms:0,frames:0,long:0,draw:0,tri:0}}
export function add(row,dt,sample){
  row.ms+=dt;row.frames++;row.long+=Number(dt>60);row.draw+=sample.draw;row.tri+=sample.tri;
}
export function summary(row){
  const n=row.frames||1;
  return {fps:row.frames*1000/(row.ms||1),long:row.long*100/n,draw:row.draw/n,tri:Math.round(row.tri/n),frames:row.frames};
}
// Test each plane independently, including boxes crossing the near plane.
export function outside(corners,b,w,h){
  let mask=31;
  for(const [x,z,y] of corners){
    const dx=x-b.x,dz=z-b.z,forward=dx*b.sy+dz*b.cy,up=y-b.height;
    const d=forward*b.cp-up*b.sp,u=(dx*b.cy-dz*b.sy)*b.f+b.cx*d,v=b.screenY*d-(up*b.cp+forward*b.sp)*b.f;
    mask&=(d<.8?1:0)|(u< -3*d?2:0)|(u>(w+3)*d?4:0)|(v< -3*d?8:0)|(v>(h+3)*d?16:0);
    if(!mask)return false;
  }
  return !!mask;
}
