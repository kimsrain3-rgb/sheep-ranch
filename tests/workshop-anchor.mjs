import assert from 'node:assert/strict';
globalThis.location={search:'?mode=B'};
globalThis.addEventListener=()=>{};
globalThis.document={addEventListener};
const {lab}=await import('../dist/compare/lod.js');
const model={origin:{x:8,z:81},corners:[[2,81,8],[14,81,0],[2,90,0],[14,90,8]]};
const basis={height:5,sy:0,cy:1,cp:1,sp:0,f:450,cx:244,screenY:334};
for(let i=0;i<=600;i++){
  const t=1-Math.abs(i-300)/300;
  lab.begin({...basis,x:8*t,z:-20+88*t},null,488,668);
  const choice=lab.select(model,'workshop',null,null,{sharedGPU:true});
  assert.equal(choice.model,model);
  assert(!choice.skip&&!choice.flat&&!choice.low);
}
lab.begin({...basis,x:8,z:100},null,488,668);
assert(lab.select(model,'workshop',null,null,{sharedGPU:true}).skip);
console.log('One continuous 3D workshop on approach and retreat, culled behind camera.');
