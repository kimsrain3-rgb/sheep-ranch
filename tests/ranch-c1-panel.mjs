// The iframe's rAF clock is authoritative. A parent message can arrive late.
import assert from 'node:assert/strict';
const handlers={},elements=new Map();
const element=()=>({
  dataset:{},setAttribute(){},contentWindow:{postMessage(){}},remove(){},append(){},appendChild(){},
  replaceChildren(){},insertRow(){return {insertCell(){return {}}}},
  showModal(){this.open=true},close(){this.open=false}
});
function find(id){
  if(!elements.has(id))elements.set(id,element());
  return elements.get(id);
}
let child;
Object.assign(globalThis,{
  innerWidth:360,innerHeight:643,location:{origin:'https://example.test'},
  addEventListener:(key,fn)=>{handlers[key]=fn},
  document:{
    getElementById:find,querySelector:find,querySelectorAll:()=>[],
    addEventListener:(key,fn)=>{handlers[key]=fn},
    createElement:tag=>tag==='iframe'?(child=element()):element()
  }
});
await import('../dist/c1/panel.js');
function send(data){handlers.message({origin:location.origin,source:child.contentWindow,data})}
function ready(sheep=57){
  send({inventory:{sheep,birches:194,firs:105,chickens:10,dogs:2},loadMs:455});
  send({ready:true});
}
const r={frames:660,fps:10,draw:11,tri:300,long:60};
const done={done:true,all:r,rows:[r,r,r,r],moving:r,engine:'WebGL'};
ready();find('run').onclick();
for(const mode of ['A','B','C']){
  assert(child.src.includes('variant='+mode+'&auto=1'));
  ready();send(done);
}
assert.equal(find('report').open,true);
find('again').onclick();assert(child.src.includes('variant=C&auto=1'));
ready();send(done);send({inventory:{sheep:55},loadMs:500});
assert.equal(find('clock').textContent,'측정 중단');
find('run').onclick();ready();find('run').onclick();ready();
send({...done,all:{...r,frames:50}});
assert.equal(find('clock').textContent,'측정 중단');
console.log('C-1 results, reverse order, incomplete runs and mismatched populations checked.');
