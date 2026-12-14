// Use bind coordinates so the colour mask stays fixed as Mint moves.
export function finishMint(model){
  model.userData.petSide={value:0};
  model.userData.blink={value:0};
  model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.blink=model.userData.blink;
      shader.uniforms.petSide=model.userData.petSide;
      shader.vertexShader='uniform float petSide; varying vec3 mintRest;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\n mintRest=position;')
        .replace('#include <skinning_vertex>',`#include <skinning_vertex>
          if(position.z*petSide>0. && position.y>.24 && position.y<.535){
            float edge=.145-(position.y-.26)*.34;
            transformed.z=petSide*min(abs(transformed.z),edge);
          }`);
      shader.fragmentShader='uniform float blink,petSide; varying vec3 mintRest;\n'+shader.fragmentShader.replace(
        '#include <map_fragment>',`#include <map_fragment>
        vec3 p=mintRest, col=diffuseColor.rgb;
        float side=abs(p.z);
        if(p.y>.535){
          float face=smoothstep(.115,.16,p.x)*(1.-smoothstep(.155,.19,side))
              *(1.-smoothstep(.71,.757,p.y));
          float hair=(1.-face*smoothstep(.27,.40,col.g))*smoothstep(.535,.56,p.y);
          if(face>.5 && col.r<.12)hair=0.;
          vec3 chestnut=vec3(.252,.144,.103);
          diffuseColor.rgb=mix(col,chestnut+clamp(col-vec3(.27,.16,.12),vec3(-.13),vec3(.14))*.18,hair);
        }
        if(blink>0. && p.x>.175 && abs(side-.096)<.034 && abs(p.y-.681)<.032){
          vec2 e=vec2(side-(p.z>0.?.094:.098),p.y-.681);
          float closing=1.-smoothstep(.002,.006,abs(e.y)-.022*(1.-blink)-.001);
          if(blink>.91)closing=0.;
          float ink=1.-smoothstep(.014,.018,length(vec2(e.x,4.*(e.y+.002-.003*pow(e.x/.016,2.)))));
          vec3 base=mix(vec3(.948,.729,.56),col,smoothstep(.55,.81,col.r));
          diffuseColor.rgb=mix(mix(base,col,closing),vec3(.067,.029,.01),ink*blink);
        }
        if(p.z*petSide>.09 && p.y>.258 && p.y<.50)diffuseColor.rgb=vec3(.315,.46,.39);
        else if(p.y>.272 && p.y<.529 && side>.065 && abs(p.x)<.126){
          float band=(1.-smoothstep(.0,.055,col.g-col.r))*(1.-smoothstep(.31,.48,col.r));
          diffuseColor.rgb=mix(col,vec3(.336,.496,.411),band);
        }`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          if(mintRest.z*petSide>.09 && mintRest.y>.258 && mintRest.y<.50)
            normal=normalize(vec3(mintRest.x*5.,.20,1.));`);
    };
  });
}
