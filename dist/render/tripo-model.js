let painter, pending;
export function tripoReady(){return !!painter;}
export function ensureTripo(){
  pending ??= loadTripo();
  return pending;
}
async function loadTripo(){
  // Painting already falls back to 2D while loading. Accept a late model
  // without blocking entry or overriding a different outfit chosen meanwhile.
  try{
    const {createTripoPainter}=await import('./tripo-painter.js');
    painter=await createTripoPainter();
    return true;
  }catch(error){
    console.warn('Mint 3D unavailable',error);
    return false;
  }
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
