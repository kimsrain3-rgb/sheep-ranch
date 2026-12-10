// Use path length, not the clamped simulation step. A cut to the forest starts a new walk.
export function walkTime(seconds,trailX){
  if(seconds<56)return Math.hypot(8,74)*Math.max(0,Math.min(1,(seconds-30)/16))/3.2;
  let s=0,x=trailX(-45);
  const stop=Math.min(-15,-45+(seconds-56)*3);
  for(let z=-45;z<stop;z+=.5){
    const next=Math.min(stop,z+.5),nx=trailX(next);
    s+=Math.hypot(next-z,nx-x);x=nx;
  }
  return s/3.2;
}
// Pull in before the orbit crosses the workshop eaves. All three modes share this rig.
export function followOrbit(second,view){
  if(second<46||second>=56)return;
  const f=Math.max(0,Math.min(1,(.24-Math.cos(view.yaw))/.78));
  view.zoom=1.65+(5-1.65)*f*f*(3-2*f);
}
export function inventoryEqual(a,b){
  return !!a&&!!b&&Object.keys(a).length>0&&Object.keys(a).length===Object.keys(b).length&&
    Object.keys(a).every(key=>Number.isInteger(a[key])&&a[key]===b[key]);
}
