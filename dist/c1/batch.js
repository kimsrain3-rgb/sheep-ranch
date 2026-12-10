import * as T from '../vendor/three/three.module.js';

// One instance per upright cutout. Use the same projection depth as the opaque houses.
// Coordinates and artwork are already in CSS pixels and sRGB, respectively.
export class Batch{
  constructor(scene,size,capacity,order,staticArt=false){
    this.size=size;this.capacity=capacity;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    this.ctx=canvas.getContext('2d');
    const tex=this.texture=new T.CanvasTexture(canvas);
    tex.flipY=false;tex.generateMipmaps=staticArt;
    tex.minFilter=staticArt?T.LinearMipmapLinearFilter:T.LinearFilter;
    const geo=this.geo=new T.InstancedBufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,1,1,0],3));
    geo.setIndex([0,2,1,2,3,1]);
    for(const [name,n] of [['rect',4],['region',4],['eyeDepth',1],['bend',1]]){
      const attr=new T.InstancedBufferAttribute(new Float32Array(capacity*n),n);
      attr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,attr);
    }
    const material=new T.ShaderMaterial({
      uniforms:{sheet:{value:tex},screenSize:{value:new T.Vector2()},atlasSize:{value:size}},
      transparent:true,depthTest:true,depthWrite:order!==1,forceSinglePass:true,
      vertexShader:`
        attribute vec4 rect,region;
        attribute float eyeDepth,bend;
        uniform vec2 screenSize;
        uniform float atlasSize;
        varying vec2 sampleUV;
        void main(){
          vec2 point=(rect.xy+rect.zw*position.xy+vec2(bend*(1.-position.y),0.))/screenSize;
          sampleUV=(region.xy+region.zw*position.xy)/atlasSize;
          vec4 clip=projectionMatrix*vec4(0.,0.,-eyeDepth,1.);
          gl_Position=vec4((point*vec2(2.,-2.)+vec2(-1.,1.))*clip.w,clip.z,clip.w);
        }`,
      fragmentShader:`uniform sampler2D sheet;varying vec2 sampleUV;
        void main(){vec4 ink=texture2D(sheet,sampleUV);if(ink.a<0.055)discard;gl_FragColor=ink;}`
    });
    const mesh=this.mesh=new T.Mesh(geo,material);
    mesh.frustumCulled=false;mesh.renderOrder=order;mesh.visible=false;
    scene.add(mesh);this.reset();
  }
  reset(clear=false){
    this.x=this.y=this.row=this.count=0;
    this.mesh.visible=false;
    if(clear)this.ctx.clearRect(0,0,this.size,this.size);
  }
  reserve(w,h,pad=2){
    if(this.x+w+2*pad>this.size){this.y+=this.row;this.x=this.row=0}
    if(w+2*pad>this.size||this.y+h+2*pad>this.size)return null;
    const cell={x:this.x+pad,y:this.y+pad,w,h};
    this.row=Math.max(this.row,h+2*pad);this.x+=w+2*pad;return cell;
  }
  add(cell,x,y,w,h,d,bend=0){
    if(this.count>=this.capacity)throw Error('그림 묶음 용량 초과');
    const a=this.geo.attributes,i=this.count++;
    a.rect.setXYZW(i,x,y,w,h);a.region.setXYZW(i,cell.x,cell.y,cell.w,cell.h);
    a.eyeDepth.setX(i,d);a.bend.setX(i,bend);
  }
  show(w,h,changed=false){
    if(!this.count)return;
    if(changed)this.texture.needsUpdate=true;
    this.mesh.material.uniforms.screenSize.value.set(w,h);
    for(const key of ['rect','region','eyeDepth','bend']){
      const a=this.geo.attributes[key];
      a.clearUpdateRanges();a.addUpdateRange(0,this.count*a.itemSize);a.needsUpdate=true;
    }
    this.geo.instanceCount=this.count;this.mesh.visible=true;
  }
  dispose(){
    this.mesh.removeFromParent();this.texture.dispose();this.mesh.material.dispose();this.geo.dispose();
    this.ctx.canvas.width=this.ctx.canvas.height=1;
  }
}
