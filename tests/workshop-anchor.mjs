import assert from 'node:assert/strict';
globalThis.location={search:''};
globalThis.addEventListener=()=>{};
globalThis.document={addEventListener,createElement:()=>({getContext:()=>({translate(){}})})};
const {lab}=await import('../dist/compare/lod.js');
const model={origin:{x:8,z:81},corners:[[2,81,8],[14,81,0]]};
let foot,offset,photos=0,frames=0;
const renderer={drawWorkshop(ctx,b,rect){
  photos++;
  offset=[foot.x-rect.x,foot.y-rect.y];
}};
for(let i=0;i<=600;i++){
  const t=1-Math.abs(i-300)/300;
  const zoom=4+6*t;
  const project=(x,z,y)=>({x:210-30*t+(x-8)*zoom,y:240+14*t-y*zoom});
  foot=project(8,81,0);
  lab.paint(null,{model,angle:0},'workshop',{}, {sp:.23},{},renderer,project,360,593,
    (image,x,y,scale)=>{
      assert(Math.abs(x+offset[0]*scale-foot.x)<1e-6);
      assert(Math.abs(y+offset[1]*scale-foot.y)<1e-6);
      frames++;
    });
}
assert.equal(frames,601);
assert(photos>1&&photos<10);
console.log('Workshop door anchored through approach and retreat',frames,photos);
