let painter, pending;
export function tripoReady(){return !!painter;}
export function ensureTripo(){
  pending ??= loadTripo();
  return pending;
}
async function loadTripo(){
  let timer;
  try{
    const load=import('./tripo-painter.js').then(m=>m.createTripoPainter());
    const timeout=new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('Mint loading timed out')),15000);
    });
    const draw=await Promise.race([load,timeout]);
    painter=draw;
    return true;
  }catch(error){
    console.warn('Mint 3D unavailable',error);
    return false;
  }finally{clearTimeout(timer);}
}
export function drawTripo(ctx,feet,pose,walking,time,pet,passenger){
  if(!feet)return false;
  if(!painter){ensureTripo();return false;}
  painter(ctx,feet,pose,walking,time,pet,passenger);
  return true;
}
export function paintTripoHand(ctx,feet,time){
  painter?.foreground(ctx,feet,time);
}
