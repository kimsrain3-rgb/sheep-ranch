import assert from 'node:assert/strict';

globalThis.Image = class {
  naturalWidth=1280;
  naturalHeight=1392;
  complete=true;
  set src(value){
    this.url=value;
  }
  get src(){return this.url;}
};
const {drawVisitor,visitorPose}=await import('../dist/visitor.js');
const {mintWalkFrame}=await import('../dist/render/mint-visitor.js');
const {currentAppearance,applyAppearance}=await import('../dist/game/visitor-appearance.js');
const storage=new Map();
globalThis.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};
assert.equal(currentAppearance().id,'mint');
applyAppearance({id:'mint',hat:true,bag:true});
const ctx=new Proxy({}, {get:(obj,key)=>obj[key]??(()=>{})});
const draws=[],rotations=[],scales=[];
ctx.drawImage=(img,...rect)=>draws.push([new URL(img.src).pathname.split('/').pop(),...rect]);
ctx.rotate=angle=>rotations.push(angle);
ctx.scale=(x,y)=>scales.push([x,y]);
function render(options){
  draws.length=0;rotations.length=0;scales.length=0;
  drawVisitor(ctx,{x:100,y:200,s:40},{...options,label:false});
  return draws.filter(call=>call[0]==='mint-avatar.webp');
}
for(let index=0;index<8;index++){
  const yaw=index*Math.PI/4;
  const pose=visitorPose(0,-1,yaw);
  const idle=render({pose});
  assert.deepEqual(idle.map(row=>row.slice(1,3)),[[index*160,5*232]]);
  assert.equal(draws.filter(d=>d[0]==='mint-items.webp').length,2);
  const idleScale=scales.slice(0,2);
  const layers=render({pose,time:.21,walking:true});
  assert.equal(layers.length,pose==='right'||pose==='back-right'||pose==='back-left'||pose==='left'?4:5,
    'walking uses the original head, two boots and painted sleeves');
  assert.ok(layers.some(row=>row[1]===index*160 && row[2]===0),
    'walking keeps the same directional painted head');
  assert.deepEqual(scales.slice(0,2),idleScale,
    'walking and stopping share the same size and ground pivot');
  assert.equal(draws.filter(d=>d[0]?.endsWith('.png')&&d[0]!=='mint-petting-sleeves.png').length,0,
    'walking does not show the differently colored generated sheet');
  assert.equal(draws.filter(d=>d[0]==='mint-items.webp').length,2,'hat and bag remain visible');
}
assert.equal(mintWalkFrame(0),0);
assert.equal(mintWalkFrame(1/1.15),0,'the six-frame walk loops at the original gait speed');
assert.equal(mintWalkFrame(2/(1.15*6)),2);
const gaitPoses=new Set();
for(let frame=0;frame<6;frame++){
  render({pose:'front-right',time:(frame+.1)/(1.15*6),walking:true});
  gaitPoses.add(rotations.map(n=>n.toFixed(4)).join(','));
}
assert.equal(gaitPoses.size,6,'six gait poses have distinct limb and body angles');
assert.ok(render({pose:'front',walking:true,petting:true,lambSize:1}).length>=3,
  'petting keeps the original layered arms and legs');
const glance=render({pose:'front',time:3.2});
assert.equal(glance.length,2,'head moves separately from planted feet');
const blink=render({pose:'front',time:2.6});
assert.equal(blink.length,4,'cover both open eyes before drawing the two closed lids');
const seatedOpen=render({pose:'front',seated:true,seatedIdleTime:0});
const seatedBlink=render({pose:'front',seated:true,seatedIdleTime:1.15});
assert.deepEqual(seatedBlink.slice(0,2),seatedOpen.slice(0,2),'passenger legs stay seated');
assert.ok(seatedBlink.length>seatedOpen.length,'passenger eyelids are drawn');
for(const seated of [false,true]){
  const calls=render({pose:'front',time:10.2,seated,seatedIdleTime:10.2});
  const row=(seated?0:5)*232;
  assert.ok(calls.some(d=>d[1]===7*160&&d[2]===row&&d[4]===103),'left head ends at its own neckline');
  assert.ok(calls.some(d=>d[1]===0&&d[2]===row+111),'front body begins at the collar');
}
const rearGlance=render({pose:'back',time:3.2});
assert.equal(rearGlance[0][1],4*160);
assert.equal(rearGlance[1][1],6*160,'the back-facing visitor turns far enough to show a profile');
for(const action of [{seated:true},{milking:true},{petting:true,lambSize:.33}])assert.ok(render({pose:'right',...action}).length>=3);
// The pet overlay must use the hand painted into the cuff, including when
// kneeling. Its long axis points toward the wool and stays below the face.
const {drawInteraction}=await import('../dist/render/interactions.js');
for(const size of [.33,1.1])for(const side of [-1,1]){
  const feet={x:200,y:240,s:80};
  const animal={x:side,z:0,size};
  const target={...feet,x:feet.x+side*(.45+1.05*size)*feet.s};
  for(const time of [0,.46,1.38]){
    let axis;
    draws.length=0;
    ctx.transform=(a,b,c,d)=>{axis={x:c,y:d};};
    drawInteraction(ctx,{active:{kind:'pet',phase:'playing',animal}},feet,()=>target,time,feet);
    assert.equal(draws.length,1);
    assert.equal(draws[0][0],'mint-petting-sleeves.png');
    assert.equal(draws[0][1],side>0?0:64);
    assert.ok(axis.x*side>0 && axis.y>0);
  }
}
// Map the actual painted palm back onto the rotating face artwork.
for(const fifth of [false,true])for(const dir of [-1,1])for(const size of [.8,1.18]){
  const feet={x:200,y:260,s:64};
  const ap={x:feet.x-dir*(.42+.8*size)*feet.s,y:feet.y-4,s:62};
  const sheep={x:1,z:0,size,dir,phase:1.2,headPosture:{angle:-.14},state:'pet',careContact:true,
    thirdSheepAppearance:!fifth,fifthSheepAppearance:fifth};
  for(const t of [.05,.45,.9,1.4]){
    let shoulder,axis,stretch;
    ctx.translate=(x,y)=>{shoulder={x,y};};
    ctx.transform=(a,b,c,d)=>{axis={x:c,y:d};};
    ctx.scale=(sx,sy)=>{stretch=sy;};
    drawInteraction(ctx,{active:{kind:'pet',phase:'playing',animal:sheep}},feet,()=>ap,t,feet);
    const scale=ap.s*size;
    const palmX=(shoulder.x+axis.x*47*stretch-ap.x)/scale*dir;
    const palmY=(shoulder.y+axis.y*47*stretch-ap.y)/scale;
    const x=palmX-(-1.1+2.2*405/654+.08),y=palmY-(-1.52+1.5*95/446+.02);
    const nod=-.14+Math.sin(t*1.1+1.2)*.045;
    const artX=405+(x*Math.cos(nod)+y*Math.sin(nod))*654/2.2;
    const artY=95+(-x*Math.sin(nod)+y*Math.cos(nod))*446/1.5;
    assert.ok(Math.abs(artX-(fifth?510:550))<4 && Math.abs(artY-(fifth?162:184))<12,
      'palm stays on the near cheek throughout the stroke');
  }
}
applyAppearance({id:'mint',hat:false,bag:true});
render({pose:'back'});
assert.equal(draws.filter(d=>d[0]==='mint-items.webp').length,1);
const restored=(await import('../dist/game/visitor-appearance.js?reload-mint')).currentAppearance();
assert.deepEqual([restored.id,restored.hat,restored.bag],['mint',false,true]);
const {drawTramRide}=await import('../dist/render/tram-ride.js');
globalThis.window={devicePixelRatio:1};
ctx.createLinearGradient=()=>({addColorStop(){}});
let hip;
ctx.transform=(sx,b,c,sy,x,y)=>{hip={x,y,sx,sy};};
const surface=()=>({clientWidth:390,clientHeight:844,dataset:{},getContext:()=>ctx});
drawTramRide(surface(),surface(),'북극',.1,.36,.02);
assert.ok(hip.x-.66*hip.sx>0 && hip.x+.66*hip.sx<390,'portrait cabin frames the bob on the bench');
console.log('Eight camera-relative painted views, six-frame walking, care poses and saved accessories passed.');
