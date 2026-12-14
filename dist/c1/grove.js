import {addBirchLayers,addForestLayers} from '../render/fir-grove.js?v=fox-color-75';
import {addGardenLayers} from '../render/pond-garden.js?v=solid-rocks-1';
import {wildlifeAt,birches,firs} from '../game/fir-grove.js?v=fox-walk-1';
import {outside} from '../compare/route.js';
import {Batch} from './batch.js';

// Register every plant using the game's own seeded artwork and placement rules.
// Record drawImage rectangles in local units once, including the three birch slices.
export class Grove{
  constructor(scene){
    this.tiles=new Map();this.batches=[];
    const shapes=[],sources=new Map();
    const project=()=>({x:500,y:500,s:10,depth:1});
    let unit;
    const capture={drawImage(image,...args){
      const [u,v,w,h,x,y,width,height]=args.length===4?[0,0,image.width,image.height,...args]:args;
      if(!sources.has(image))sources.set(image,{image});
      unit.pieces.push({source:sources.get(image),u,v,w,h,x:(x-500)/10,y:(y-500)/10,width:width/10,height:height/10});
    }};
    const register=(layers,zone)=>{
      for(const layer of layers){
        if(layer.wildlife)continue;
        unit={x:layer.x,z:layer.z,zone,pieces:[],radius:layer.shadowRadius||0,ground:!!layer.groundCover};
        layer.draw();shapes.push(unit);
        const ix=Math.floor(unit.x/16),iz=Math.floor(unit.z/16),key=[zone,ix,iz].join('/');
        if(!this.tiles.has(key)){
          const corners=[];
          for(const x of [ix*16-10,ix*16+26])for(const z of [iz*16-10,iz*16+26])
            for(const y of [-4,39])corners.push([x,z,y]);
          this.tiles.set(key,{zone,corners,items:[]});
        }
        this.tiles.get(key).items.push(unit);
      }
    };
    let items=[];
    addBirchLayers(items,capture,project,1000,1000);register(items,'birch');
    items=[];addForestLayers(items,capture,project,1000,1000,0,0);register(items,'fir');
    items=[];addGardenLayers(capture,project,items,1000,1000);register(items,'garden');
    if(shapes.filter(s=>s.radius).length!==birches.length+firs.length)throw Error('나무 수량을 확인해 주세요.');
    this.total=shapes.length;
    for(const source of [...sources.values()].sort((a,b)=>b.image.height-a.image.height)){
      const {image}=source;
      let batch=this.batches.at(-1),cell=batch?.reserve(image.width,image.height,6);
      if(!cell){
        batch=new Batch(scene,2048,shapes.length*3,2,true);this.batches.push(batch);
        cell=batch.reserve(image.width,image.height,6);
      }
      batch.ctx.drawImage(image,cell.x,cell.y);source.cell=cell;source.batch=batch;
    }
    for(const item of shapes)for(const p of item.pieces){
      const {cell,batch}=p.source;
      p.cell={x:cell.x+p.u,y:cell.y+p.v,w:p.w,h:p.h};p.batch=batch;
      delete p.source;
    }
    for(const b of this.batches)b.texture.needsUpdate=true;
  }
  collect(frame,layers,time,yaw,pet){
    const {basis,project,w,h,showGrove,pen}=frame;
    for(const batch of this.batches)batch.reset();
    const visible=[];
    for(const tile of this.tiles.values()){
      if((tile.zone==='fir'&&!showGrove)||outside(tile.corners,basis,w,h))continue;
      for(const plant of tile.items){
        const p=project(plant.x,plant.z,plant.zone==='garden'?.03:0);
        if(!p||(!plant.radius&&!plant.ground&&plant.zone!=='garden'&&p.s<3))continue;
        let shown=false;
        for(const q of plant.pieces){
          const x=p.x+q.x*p.s,y=p.y+q.y*p.s,width=q.width*p.s,height=q.height*p.s;
          if(x+width<0||x>w||y+height<0||y>h)continue;
          visible.push({q,x,y,width,height,d:p.depth,ground:plant.ground});shown=true;
        }
        if(shown&&plant.radius)frame.shadow({x:plant.x,z:plant.z,projected:p,shadowRadius:plant.radius});
      }
    }
    visible.sort((a,b)=>Number(b.ground)-Number(a.ground)||b.d-a.d);
    for(const {q,x,y,width,height,d} of visible)q.batch.add(q.cell,x,y,width,height,d);
    if(showGrove){
      // Keep wildlife on the original movement/pose path; static art was registered above.
      const moving=new Set(wildlifeAt(time).map(a=>a.x));
      addForestLayers(layers,pen,(x,z,y)=>moving.has(x)?project(x,z,y):null,w,h,time,yaw,pet);
    }
    frame.visiblePlants=visible.length;
  }
}
