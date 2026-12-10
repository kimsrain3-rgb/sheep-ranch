import {duration,stages} from './route.js';
const $=id=>document.getElementById(id),game=$('game'),bar=document.querySelector('progress');
const fmt=n=>n.toFixed(1),int=n=>Math.round(n).toLocaleString('ko-KR');
const modes={A:'기존',B:'거리별'};
let mode='A',order=['A','B'],results={},running=false,ready=false,timeout;
const send=data=>game.contentWindow.postMessage(data,location.origin);
function load(m){
  mode=m;ready=false;
  $('run').disabled=!running;
  $('clock').textContent=m+' · '+modes[m];
  $('stats').textContent='같은 목장과 공방을 준비하고 있어요…';
  game.src='scene.html?mode='+mode+(running?'&auto=1':'')+'&visit='+Date.now();
  clearTimeout(timeout);
  timeout=setTimeout(()=>fail('준비 시간이 길어졌어요. 연결을 확인하고 다시 시도하세요.'),60000);
}
function select(m){
  mode=m;
  for(const key of ['A','B'])$(key.toLowerCase()).setAttribute('aria-pressed',String(key===m));
  if(ready)send({mode});
  $('clock').textContent=m+' · '+modes[m];$('stats').textContent='측정 중…';
}
function seek(){
  const at=Number($('route').value);
  $('place').textContent=!at?'목장':at<16?'공방 접근':at<26?'360° 회전':'숲길';
  if(ready)send({seek:at});
}
$('route').oninput=seek;
$('a').onclick=()=>select('A');$('b').onclick=()=>select('B');
function layout(auto){
  running=auto;
  $('scrub').hidden=$('controls').querySelector('.buttons').hidden=auto;
  bar.hidden=!auto;bar.value=0;
  $('run').textContent=auto?'측정 중단':'자동 비교 시작 · 약 2분 12초';
  $('hint').textContent=auto?'화면을 켠 채 그대로 두세요. 두 번째 장면도 자동으로 시작해요.':'슬라이더로 이동한 뒤 A와 B를 눌러 비교하세요.';
}
function start(){
  results={};layout(true);load(order[0]);
}
function manual(){layout(false);select(mode);load(mode)}
$('run').onclick=()=>running?manual():start();
function fail(message){
  clearTimeout(timeout);layout(false);ready=false;game.src='about:blank';
  $('stats').textContent=message;$('clock').textContent='측정 중단';
  $('run').disabled=false;$('run').textContent='다시 준비하기';
  $('run').onclick=()=>{manual();$('run').onclick=()=>running?manual():start()};
}
function report(){
  const {A,B}=results;
  const pair=(a,b)=>'<td>'+a+'</td><td>'+b+'</td>';
  $('score').innerHTML=[A,B].map(r=>'<div>'+r.mode+' '+modes[r.mode]+'<b>'+fmt(r.moving.fps)+'</b></div>').join('');
  const rows=stages.map((name,i)=>[name+' FPS',fmt(A.rows[i].fps),fmt(B.rows[i].fps)]);
  for(const [name,key,format] of [['이동 중 60ms 초과','long',n=>fmt(n)+'%'],['이동 그리기 (ms)','draw',fmt],['이동 중 3D 삼각형¹','tri',int]]){
    rows.push([name,format(A.moving[key]),format(B.moving[key])]);
  }
  $('table').innerHTML='<table><tr><th>구간별 평균</th><th>A 기존</th><th>B 거리별</th></tr>'+rows.map(([name,a,b])=>'<tr><td>'+name+'</td>'+pair(a,b)+'</tr>').join('')+'</table>';
  const pass=B.moving.fps>=30&&B.moving.long<5;
  $('note').textContent='B 이동 목표 '+(pass?'달성':'미달')+' · 30 FPS 이상, 긴 프레임 5% 미만\n'+
    order.join(' → ')+' 순서 · '+A.engine+' / '+B.engine+' · '+innerWidth+'×'+innerHeight+' · 배율 1\n¹ 건물·철도 원본 및 간소화 모델의 프레임당 제출량. 그림 재사용 시 0개. 공방 준비 후부터 측정합니다.';
  $('report').showModal();
}
$('again').onclick=()=>{order.reverse();$('report').close();start()};
$('close').onclick=()=>{$('report').close();manual()};
$('report').oncancel=e=>{e.preventDefault();$('close').click()};
addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==game.contentWindow)return;
  const d=e.data;
  if(d.error)return fail(d.error);
  if(d.ready){
    clearTimeout(timeout);ready=true;$('run').disabled=false;
    if(!running){select(mode);seek()}
  }
  if(d.mode!==mode)return;
  if(d.live){
    $('clock').textContent=mode+' · '+(running?stages[d.stage]+' '+Math.floor(d.elapsed)+' / '+duration+'초':modes[mode]);
    $('stats').textContent=fmt(d.fps)+' FPS　그리기 '+fmt(d.draw)+' ms　긴 프레임 '+fmt(d.long)+'%\n원본 '+d.full+' · 단순 '+d.low+' · 그림 '+d.flat+'　삼각형 '+int(d.tri)+'\n'+d.engine+' · 맑은 낮 · 배율 1';
    if(running)bar.value=Object.keys(results).length*duration+d.elapsed;
  }
  if(d.done&&running){
    if(d.rows.some(row=>!row.frames))return fail('측정하지 못한 구간이 있어요. 다시 시도해 주세요.');
    results[mode]=d;
    if(!results[order[1]])load(order[1]);
    else{running=false;bar.value=132;report()}
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)fail('화면을 벗어나 비교를 멈췄어요. 다시 준비해 주세요.')});
let width=innerWidth,height=innerHeight;
addEventListener('resize',()=>{
  if(running&&(width!==innerWidth||height!==innerHeight))fail('화면 크기가 달라져 비교를 멈췄어요.');
  width=innerWidth;height=innerHeight;
});
manual();
