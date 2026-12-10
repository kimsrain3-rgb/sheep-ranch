import {duration,stages} from '../compare/route.js';
import {inventoryEqual} from './motion.js';
const $=id=>document.getElementById(id),bar=document.querySelector('progress');
const fmt=n=>n.toFixed(1),int=n=>Math.round(n).toLocaleString('ko-KR');
const types={A:'기존',B:'거리별',C:'통합'},keys=Object.keys(types),order=[...keys];
const buttons=[...document.querySelectorAll('[data-mode]')];
let current='C',running=false,ready=false,failed=false,frame,inventory,timer,results={},size;
function remove(){
  clearTimeout(timer);frame?.remove();frame=null;ready=false;
}
function fail(message){
  remove();running=false;failed=true;bar.hidden=true;
  $('manual').hidden=false;$('clock').textContent='측정 중단';$('stats').textContent=message;
  $('run').disabled=false;$('run').textContent='다시 준비하기';$('hint').textContent='세 모드를 같은 화면 크기로 실행해 주세요.';
}
function load(mode){
  remove();failed=false;current=mode;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  bar.hidden=!running;$('manual').hidden=running;$('run').disabled=!running;
  $('run').textContent=running?'측정 중단':'자동 비교 시작 · 3분 18초';
  $('hint').textContent=running?'세 모드를 자동으로 비교하고 있어요. 화면을 켜 두세요.':'위치를 고르고 세 가지 화면을 비교해 보세요.';
  $('clock').textContent=mode+' '+types[mode];$('stats').textContent='같은 목장과 공방을 준비하고 있어요…';
  frame=document.createElement('iframe');frame.title='바람목장 '+types[mode]+' 장면';frame.tabIndex=-1;
  frame.src='scene.html?mode='+(mode==='C'?'B':mode)+'&variant='+mode+(running?'&auto=1':'');
  $('stage').appendChild(frame);
  timer=setTimeout(()=>fail('준비 시간이 길어졌어요. 연결을 확인해 주세요.'),60000);
}
function begin(){
  results={};inventory=null;running=true;bar.value=0;bar.max=duration*3;
  size=[innerWidth,innerHeight];load(order[0]);
}
function seek(){
  const at=Number($('route').value);
  $('place').textContent=!at?'목장':at<16?'공방 접근':at<26?'360° 회전':'숲길';
  if(ready&&!running)frame.contentWindow.postMessage({seek:at},location.origin);
}
for(const b of buttons)b.onclick=()=>load(b.dataset.mode);
$('route').oninput=seek;
$('run').onclick=()=>{if(running||failed){running=false;load(current)}else begin()};
function report(){
  const c=results.C.moving;
  $('order').textContent=order.join(' → ');
  $('score').replaceChildren();$('rows').replaceChildren();
  for(const k of keys){
    const el=document.createElement('div'),score=document.createElement('b');
    score.textContent=fmt(results[k].moving.fps);el.append(k+' '+types[k],score);$('score').append(el);
  }
  function row(name,get){
    const tr=$('rows').insertRow();tr.insertCell().textContent=name;
    for(const k of keys)tr.insertCell().textContent=get(results[k]);
  }
  stages.forEach((name,i)=>row(name+' FPS',r=>fmt(r.rows[i].fps)));
  row('이동 60ms 초과',r=>fmt(r.moving.long)+'%');
  row('그리기 (ms)',r=>fmt(r.moving.draw));
  row('건물·철도 삼각형',r=>int(r.moving.tri));
  row('준비 시간 (초)',r=>fmt(r.loadMs/1000));
  const goal=c.fps>=30&&c.long<5;
  $('note').textContent='C 이동 목표 '+(goal?'달성':'미달')+' · 30 FPS 이상, 긴 프레임 5% 미만\n'+
    '양 '+inventory.sheep+' · 닭 '+inventory.chickens+' · 개 '+inventory.dogs+' · 숲 나무 '+(inventory.firs+inventory.birches)+' · 수량 일치\n'+
    keys.map(k=>results[k].engine).join(' / ')+' · '+size.join('×')+' · 배율 1\n준비 시간은 불러오기와 초기화를 포함해요. FPS는 준비 후부터 측정해요.';
  $('report').showModal();
}
$('again').onclick=()=>{order.reverse();$('report').close();begin()};
$('close').onclick=()=>{$('report').close();load('C')};
$('report').oncancel=e=>{e.preventDefault();$('close').click()};
let loadMs;
addEventListener('message',event=>{
  if(!frame||event.source!==frame.contentWindow||event.origin!==location.origin)return;
  const d=event.data;
  if(d.error)return fail(d.error);
  if(d.inventory){
    if(inventory&&!inventoryEqual(inventory,d.inventory))return fail('모드마다 목장 수량이 달라 측정을 중단했어요.');
    inventory=d.inventory;loadMs=d.loadMs;return;
  }
  if(d.ready){
    if(!inventory||!Number.isFinite(loadMs))return fail('목장 수량을 읽지 못했어요.');
    ready=true;clearTimeout(timer);$('run').disabled=false;seek();
    return;
  }
  if(!ready)return;
  if(d.live){
    $('clock').textContent=current+' '+(running?stages[d.stage]+' '+Math.floor(d.elapsed)+'/66초':types[current]);
    $('stats').textContent=fmt(d.fps)+' FPS　그리기 '+fmt(d.draw)+' ms　긴 프레임 '+fmt(d.long)+'%\n'+
      '양 '+inventory.sheep+' · 닭 '+inventory.chickens+' · 숲 나무 '+(inventory.firs+inventory.birches)+'　'+d.engine+' ×1'+
      (current==='C'?'\nGPU 그림 '+int(d.quads)+'개 · 장면 그리기 '+d.calls+'회':'');
    if(running)bar.value=duration*Object.keys(results).length+d.elapsed;
  }
  if(d.done&&running){
    if(d.rows.length!==stages.length||d.rows.some(r=>!r.frames||!(r.fps>0))||!(d.all.frames/d.all.fps>=duration-.01))return fail('측정하지 못한 구간이 있어요.');
    results[current]={...d,loadMs};
    const i=Object.keys(results).length;
    if(i<3)load(order[i]);
    else{running=false;bar.value=bar.max;$('clock').textContent='비교 완료';report()}
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)fail('화면을 벗어나 비교를 멈췄어요.')});
addEventListener('resize',()=>{if(running&&(size[0]!==innerWidth||size[1]!==innerHeight))fail('화면 크기가 달라져 비교를 멈췄어요.')});
load('C');
