import {hasPaintedCheek,paintedCheek} from './painted-sheep-contact.js';

// Project the same moving cheek used by the hand-painted contact animation.
// The model is 2.11 game units high, anchored at the soles.
export function mintContact(feet,point,animal,time){
  if(!feet||!point||!animal)return null;
  const side=point.x>=feet.x?1:-1;
  const scale=point.s*animal.size;
  const cheek=hasPaintedCheek(animal)&&animal.dir===-side?paintedCheek(animal,time):null;
  const stroke=Math.sin(time*3.4);
  const lambFace=animal.isLamb&&animal.dir===-side;
  const height=lambFace?1.17:animal.isLamb?1.06:.86;
  const dx=side*(point.x-feet.x)+ (cheek?side*cheek.x*scale:-.89*scale+.04*feet.s*stroke);
  const dy=feet.y-point.y-(cheek?cheek.y*scale:-height*scale+(animal.isLamb?.04:.075)*feet.s*stroke);
  const units=feet.s*2.11;
  return {x:Math.max(.13,Math.min(.51,dx/units)),y:Math.max(.09,Math.min(.55,dy/units))};
}
