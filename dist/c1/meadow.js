import {Batch} from './batch.js';
import {outside} from '../compare/route.js';

// Same seeded stems and petals as drawVegetation. Reuse four tiny shapes and
// shear the stem on the GPU so its upper edge follows the moving flower.
export class Meadow{
  constructor(scene,grass){
    this.tiles=new Map();
    for(const item of grass){
      const ix=Math.floor(item.x/12),iz=Math.floor(item.z/12),key=ix+','+iz;
      if(!this.tiles.has(key)){
        const corners=[];
        for(const x of [12*ix-2,12*ix+14])for(const z of [12*iz-2,12*iz+14])
          for(const y of [-1,7])corners.push([x,z,y]);
        this.tiles.set(key,{corners,items:[]});
      }
      this.tiles.get(key).items.push(item);
    }
    const batch=this.batch=new Batch(scene,128,2*grass.length,1,true);
    const ctx=batch.ctx;
    this.stems=['#789c5377','#638347'].map(color=>{
      const cell=batch.reserve(12,48,4);
      ctx.fillStyle=color;ctx.fillRect(cell.x,cell.y,cell.w,cell.h);return cell;
    });
    this.flowers=['#f1ead1','#ddc778','#d0b7c5'].map(color=>{
      const cell=batch.reserve(32,32,4);
      ctx.fillStyle=color;
      for(let j=0;j<5;j++){
        ctx.beginPath();ctx.ellipse(cell.x+16+Math.cos(j*1.257)*9,cell.y+16+Math.sin(j*1.257)*9,5.85,5.85,0,0,Math.PI*2);ctx.fill();
      }
      return cell;
    });
    batch.texture.needsUpdate=true;
  }
  update({basis,project,w,h},time){
    const batch=this.batch;batch.reset();
    for(const tile of this.tiles.values()){
      if(outside(tile.corners,basis,w,h))continue;
      for(const g of tile.items){
        const p=project(g.x,g.z);
        if(!p||p.s<2||p.x< -10||p.x>w+10||p.y<0||p.y>h+20)continue;
        const height=g.h*p.s,wind=Math.sin(time*1.4+g.p)*height*.25;
        const width=Math.max(.75,p.s*.018);
        batch.add(this.stems[Number(g.flower)],p.x-width/2,p.y-height,width,height,p.depth,wind);
        if(g.flower&&p.s>6){
          const r=Math.min(3.6,Math.max(1.1,p.s*.055))*16/9;
          batch.add(this.flowers[g.color],p.x+wind-r,p.y-height-r,2*r,2*r,p.depth);
        }
      }
    }
  }
}
