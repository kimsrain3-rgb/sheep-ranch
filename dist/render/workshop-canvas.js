// Canvas-only devices use the same indexed Tripo mesh and UV atlas as WebGL.
export function drawWorkshopCanvas(ctx,building,b,crop,near,night,makeCanvas){
  const {vertices,indices}=building.workshopDepth;
  let state=building.raster;
  if(!state){
    let mesh;
    building.model.traverse(o=>{if(o.isMesh)mesh=o;});
    const atlas=mesh.material.map.image,source=makeCanvas();
    source.width=atlas.width;source.height=atlas.height;
    const dc=source.getContext('2d');dc.drawImage(atlas,0,0);
    const pixels=new Uint32Array(dc.getImageData(0,0,atlas.width,atlas.height).data.buffer);
    const uv=mesh.geometry.attributes.uv;
    state=building.raster={pixels,tw:atlas.width,th:atlas.height,canvas:makeCanvas(),
      points:vertices.map((_,i)=>({u:uv.getX(i),v:uv.getY(i)}))};
  }
  const {canvas,points,pixels,tw,th}=state;
  const ratio=Math.min(1,Math.sqrt(460000/(crop.w*crop.h)));
  const w=Math.ceil(crop.w*ratio),h=Math.ceil(crop.h*ratio);
  const key=[w,h,crop.x,crop.y,b.x,b.z,b.height,b.sy,b.cy,b.cp,b.sp,b.f,b.cx,b.screenY,near].join('/');
  if(state.key!==key){
    if(canvas.width!==w||canvas.height!==h||!state.image){
      canvas.width=w;canvas.height=h;
      state.image=canvas.getContext('2d').createImageData(w,h);
      state.depth=new Float32Array(w*h);
    }
    const depth=state.depth,out=new Uint32Array(state.image.data.buffer);
    depth.fill(0);out.fill(0);
    function project(p){
      p.inv=1/p.d;
      p.x=(b.cx-crop.x+p.side*b.f*p.inv)*ratio;
      p.y=(b.screenY-crop.y-p.up*b.f*p.inv)*ratio;
      p.s=p.u*p.inv;p.t=p.v*p.inv;return p;
    }
    for(let i=0;i<vertices.length;i++){
      const v=vertices[i],p=points[i],dx=v[0]-b.x,dz=v[1]-b.z,y=v[2]-b.height;
      const f=dx*b.sy+dz*b.cy;
      p.d=f*b.cp-y*b.sp;p.up=y*b.cp+f*b.sp;p.side=dx*b.cy-dz*b.sy;
      if(p.d>=near)project(p);
    }
    function triangle(a,l,r){
      const det=(l.y-r.y)*(a.x-r.x)+(r.x-l.x)*(a.y-r.y);
      if(det>=-1e-7)return;
      const left=Math.max(0,Math.floor(Math.min(a.x,l.x,r.x))),right=Math.min(w-1,Math.ceil(Math.max(a.x,l.x,r.x)));
      const top=Math.max(0,Math.floor(Math.min(a.y,l.y,r.y))),bottom=Math.min(h-1,Math.ceil(Math.max(a.y,l.y,r.y)));
      if(left>right||top>bottom)return;
      const ax=(l.y-r.y)/det,ay=(r.x-l.x)/det,bx=(r.y-a.y)/det,by=(a.x-r.x)/det;
      for(let y=top;y<=bottom;y++){
        let u=ax*(left+.5-r.x)+ay*(y+.5-r.y),v=bx*(left+.5-r.x)+by*(y+.5-r.y);
        for(let x=left,k=y*w+left;x<=right;x++,k++,u+=ax,v+=bx){
          const q=1-u-v;if(u<-.000001||v<-.000001||q<-.000001)continue;
          const iz=u*a.inv+v*l.inv+q*r.inv;if(iz<=depth[k])continue;
          depth[k]=iz;
          const tx=Math.min(tw-1,Math.max(0,Math.floor(tw*(a.s*u+l.s*v+r.s*q)/iz)));
          const ty=Math.min(th-1,Math.max(0,Math.floor(th*(a.t*u+l.t*v+r.t*q)/iz)));
          out[k]=pixels[ty*tw+tx];
        }
      }
    }
    for(let i=0;i<indices.length;i+=3){
      const a=points[indices[i]],l=points[indices[i+1]],r=points[indices[i+2]];
      if(a.d>=near&&l.d>=near&&r.d>=near){triangle(a,l,r);continue;}
      if(a.d<near&&l.d<near&&r.d<near)continue;
      const poly=[];let prev=r;
      for(const cur of [a,l,r]){
        if((cur.d>=near)!==(prev.d>=near)){
          const t=(near-prev.d)/(cur.d-prev.d),p={d:near};
          for(const k of ['side','up','u','v'])p[k]=prev[k]+(cur[k]-prev[k])*t;
          poly.push(project(p));
        }
        if(cur.d>=near)poly.push(cur);prev=cur;
      }
      for(let j=2;j<poly.length;j++)triangle(poly[0],poly[j-1],poly[j]);
    }
    canvas.getContext('2d').putImageData(state.image,0,0);state.key=key;
  }
  ctx.save();if(night)ctx.filter='brightness(72%)';
  ctx.drawImage(canvas,crop.x,crop.y,crop.w,crop.h);ctx.restore();
}
