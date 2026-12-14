// This comparison lives only in the preview URL. Never write the user's outfit.
let paint;
let enabled=false;
if (typeof location!=='undefined' && new URLSearchParams(location.search).get('mint')==='tripo') {
  const button=document.createElement('button');
  button.id='mint-compare';
  button.style.cssText='position:fixed;left:12px;top:calc(94px + env(safe-area-inset-top));z-index:29;border-radius:22px;padding:9px 16px;background:#fff9ea;color:#284637;border:1px solid #45654d;font:bold 14px sans-serif;white-space:nowrap';
  button.disabled=true;
  button.textContent='민트 3D 준비 중';
  document.body.append(button);
  function toggle(){
    enabled=!enabled;
    button.textContent=enabled?'기존 모습 보기':'민트 3D 보기';
    button.setAttribute('aria-pressed',String(enabled));
  }
  import('./tripo-painter.js').then(m=>m.createTripoPainter()).then(draw=>{
    paint=draw;
    button.disabled=false;
    button.onclick=toggle;
    toggle();
  }).catch(error=>{
    button.textContent='3D 로딩 실패 · 기존 모습';
    console.warn('Tripo preview',error);
  });
}

export function previewWalk(c,p,pose,walking,time,label){
  if(!enabled||!p||!label)return false;
  paint(c,p,pose,walking,time);
  return true;
}
