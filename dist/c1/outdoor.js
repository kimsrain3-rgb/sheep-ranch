import {outdoorRenderer,prepareBuilding,syncBuildingCamera,buildingScreenBounds} from './buildings.js';
import {drawGroundShadow} from '../render/ground-shadow.js';
import {lab} from '../compare/lod.js';
import {Meadow} from './meadow.js';
import {Grove} from './grove.js';
import {Batch} from './batch.js';

export class Outdoor{
  constructor(grass){
    const shared=this.shared=outdoorRenderer();
    shared.initialise();
    if(!shared.renderer||shared.lost)throw Error('C-1은 WebGL이 필요합니다. Chrome에서 다시 열어 주세요.');
    const canvas=shared.renderer.domElement;
    canvas.id='graphics';
    canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;background:transparent';
    document.body.appendChild(canvas);
    this.grove=new Grove(shared.scene);
    this.meadow=new Meadow(shared.scene,grass);
    this.pages=[];
    this.cotton=new Batch(shared.scene,256,512,2,true);
    // Cotton and wildlife callbacks retain their context, so forward them to the active tile.
    this.pen=new Proxy({},{
      get:(_,key)=>{
        if(key==='drawImage'&&this.bushDepth)return (image,x,y,w,h)=>{
          if(x+w<0||x>this.w||y+h<0||y>this.h)return;
          if(!this.cottonCell){
            const cell=this.cottonCell=this.cotton.reserve(240,192,4);
            this.cotton.ctx.drawImage(image,cell.x,cell.y,cell.w,cell.h);
            this.cotton.texture.needsUpdate=true;
          }
          this.cotton.add(this.cottonCell,x,y,w,h,this.bushDepth);
        };
        const value=this.target[key];return typeof value==='function'?value.bind(this.target):value},
      set:(_,key,v)=>{this.target[key]=v;return true}
    });
    addEventListener('pagehide',e=>{
      if(e.persisted)return;
      for(const batch of [this.cotton,this.meadow.batch,...this.pages,...this.grove.batches])batch.dispose();
      shared.renderer.dispose();
    },{once:true});
  }
  start(base,basis,project,w,h,showGrove,railway){
    Object.assign(this,{base,target:base,basis,project,w,h,showGrove,railway});
    for(const page of this.pages)page.reset(page.count>0);
    this.page=0;this.cotton.reset();
    if(railway)this.shared.prepareRailway();
    if(this.shared.lost)throw Error('그래픽 연결이 끊어졌어요. 다시 열어 주세요.');
  }
  forest(layers,time,yaw,pet){this.meadow.update(this,time);this.grove.collect(this,layers,time,yaw,pet)}
  shadow(layer){drawGroundShadow(this.base,layer,this.project,this.basis,this.w,this.h)}
  tile(x,y,w,h,d,paint,max=460,destination=null){
    const x0=Math.max(0,Math.floor(x)),y0=Math.max(0,Math.floor(y));
    const width=Math.min(this.w,Math.ceil(x+w))-x0,height=Math.min(this.h,Math.ceil(y+h))-y0;
    if(width<=0||height<=0)return;
    const scale=Math.min(1,max/Math.max(width,height));
    const tw=Math.ceil(width*scale),th=Math.ceil(height*scale);
    const pageAt=i=>this.pages[i]??=new Batch(this.shared.scene,512,1024,3+i);
    let page=pageAt(this.page),cell=page.reserve(tw,th);
    if(!cell){
      page=pageAt(++this.page);cell=page.reserve(tw,th);
    }
    const ctx=this.target=page.ctx;
    ctx.save();ctx.beginPath();ctx.rect(cell.x,cell.y,tw,th);ctx.clip();
    ctx.translate(cell.x,cell.y);ctx.scale(tw/width,th/height);ctx.translate(-x0,-y0);
    try{paint(ctx)}finally{ctx.restore();this.target=this.base}
    if(destination)return page.add(cell,destination.x,destination.y,destination.w,destination.h,d);
    page.add(cell,x0,y0,width,height,d);
  }
  draw(layers,door,time,setContext,options={night:false,snow:false},ratio=1){
    const s=this.shared,{base,basis,project,w,h}=this;
    s.setLodgeDoor(door);
    const hub=project(-57.3,-45,17.8);
    if(hub&&hub.x>-8*hub.s&&hub.x<w+8*hub.s&&hub.y>-8*hub.s&&hub.y<h+8*hub.s)s.turnSails(time);
    const list=[],visible=[];
    const kinds=layers.filter(a=>a.building&&a.building!=='shed').map(a=>a.building);
    if(this.railway)kinds.push('tram-track');

    for(const kind of kinds){
      const source=s.buildings[kind];
      if(!source&&kind==='workshop')continue;
      if(!source)throw Error('모델을 준비하지 못했습니다. '+kind);
      if(source.trackVisible&&!source.trackVisible(basis,w,h))continue;
      const choice=lab.select(source,kind,prepareBuilding,s);
      if(choice.skip)continue;
      const m=choice.model,crop=buildingScreenBounds(m,project,basis,w,h);
      if(!crop)continue;
      lab.count(choice,kind);
      if(choice.flat&&crop.right-crop.left+4<w&&crop.bottom-crop.top+4<h){
        const p=project(m.origin.x,m.origin.z+m.model.userData.spec.depth/2,0);
        if(!p)continue;
        if(kind==='workshop'){
          s.drawShadow(base,m,project,basis);
          lab.paint(base,choice,kind,crop,basis,options,s,project,w,h,(image,x,y,scale)=>{
            // Copy identical texels each frame. Scale only the floating-point GPU quad.
            this.tile(0,0,image.width,image.height,p.depth,ctx=>ctx.drawImage(image,0,0),160,
              {x,y,w:image.width*scale,h:image.height*scale});
          });
          continue;
        }
        // The far image is regenerated only on quantized angle/scale changes.
        this.tile(crop.x,crop.y,crop.w,crop.h,p.depth,ctx=>
          lab.paint(ctx,choice,kind,crop,basis,options,s,project,w,h),160);
      }else{
        if(kind!=='tram-track'&&kind!=='tram-platform')s.drawShadow(base,m,project,basis);
        if(kind!=='workshop')s.appearance(m,options);
        visible.push(m.model);
      }
    }
    for(const layer of layers){
      if(layer.building&&layer.building!=='shed')continue;
      const p=layer.projected??project(layer.x,layer.z,layer.height);
      if(!p||p.depth<.8)continue;
      if(layer.groundCover){layer.draw();continue}
      if(layer.shadowRadius)this.shadow(layer);
      list.push({layer,p});
    }
    list.sort((a,b)=>b.p.depth-a.p.depth);
    for(const {layer,p} of list){
      if(layer.cotton){
        this.bushDepth=p.depth;
        try{layer.draw()}finally{this.bushDepth=0}
        continue;
      }
      const {halfWidth,above,below}=layer.building==='shed'?{halfWidth:9,above:14,below:1}:
        layer.cover??{halfWidth:2.8,above:3.4,below:1};
      const pad=3;
      this.tile(p.x-halfWidth*p.s-pad,p.y-above*p.s-pad,2*halfWidth*p.s+2*pad,
        (above+below)*p.s+2*pad,p.depth,ctx=>{
          setContext(ctx);try{layer.draw()}finally{setContext(base)}
        },layer.actor&&!layer.hero?(p.depth>65?36:p.depth>38?72:220):460);
    }
    const gl=s.renderer;
    const pw=Math.floor(w*ratio),ph=Math.floor(h*ratio);
    if(gl.domElement.width!==pw||gl.domElement.height!==ph)gl.setSize(pw,ph,false);
    gl.setViewport(0,0,pw,ph);gl.setScissorTest(false);
    s.ambient.intensity=options.night?.75:2.1;s.sun.intensity=options.night?.4:2.2;s.roomLight.intensity=0;
    syncBuildingCamera(s.camera,basis,{x:0,y:0,w,h});
    for(const m of visible)m.visible=true;
    this.meadow.batch.show(w,h);this.cotton.show(w,h);
    for(const b of this.grove.batches)b.show(w,h);
    for(const b of this.pages)b.show(w,h,true);
    try{
      gl.render(s.scene,s.camera);
      const quads=this.meadow.batch.count+this.visiblePlants+this.cotton.count+this.pages.reduce((n,b)=>n+b.count,0);
      lab.stats.tri+=Math.max(0,gl.info.render.triangles-2*quads);
      Object.assign(lab.stats,{quads,calls:gl.info.render.calls,pages:this.pages.length,plants:this.grove.total});
    }finally{
      for(const m of visible)m.visible=false;
      for(const b of [this.cotton,this.meadow.batch,...this.grove.batches,...this.pages])b.mesh.visible=false;
    }
  }
}
