// Build the isolated Pages preview. No production HTML, modules or saves are edited.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
const root=new URL('../dist/',import.meta.url), out=new URL('compare/',root);
await mkdir(out,{recursive:true});
const read=file=>readFile(new URL(file,root),'utf8').then(s=>s.replaceAll('\r\n','\n'));
const emit=(file,source)=>writeFile(new URL(file,out),source.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
function edit(src,changes){
  for(const [before,after] of changes){
    if(src.split(before).length!==2)throw Error('Review comparison hook: '+before);
    src=src.replace(before,()=>after);
  }
  return src;
}
const shell=(await read('index.html')).replace(/<script>[\s\S]*?<\/script>/,'<base href="../"><meta name="robots" content="noindex">');
await emit('scene.html',edit(shell,[
  ['src="app.js?v=mobile-buffer-1"','src="compare/scene.js"'],
  ['</head>',`<style>body>*:not(#world){display:none!important}#world{touch-action:none}</style>
  <script>
    // A disposable save area keeps the benchmark separate from the player's game.
    const memory=new Map();
    Object.defineProperty(window,'localStorage',{value:{
      getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)
    }});
  </script></head>`]
]));
const app=(await read('app.js')).replaceAll("from './","from '../");
await emit('scene.js',edit(app,[
  ["from '../render/buildings-three.js?v=mobile-buffer-1'","from './buildings.js'"],
  ["import { MeadowAudio } from '../game/audio.js?v=chicken-calls-3x';",
   "import {lab} from './lod.js'; import {route} from './route.js'; class MeadowAudio{start(){return false} chickenNearby(){} baa(){}}"],
  ['new MeadowWeather()','new MeadowWeather({storage:null})'],
  ['new MeadowTime()','new MeadowTime({storage:null})'],
  ['dpr=Math.min(devicePixelRatio||1,meter.cap);','dpr=1;'],
  ['function drawOutdoorScenery(interiorKind,showVisitor=true){',`function drawOutdoorScenery(interiorKind,showVisitor=true){
    lab.begin(view.basis(W,H),project,W,H);`],
  ['function frame(now){',`function frame(now){
    if(!lab.ready||document.hidden){requestAnimationFrame(frame);return;}`],
  [`    if(timed){timed('update',()=>update(dt));timed('render',render)}
    else {update(dt);render()}`,`    update(dt);
    const elapsed=lab.tick(now);
    route(lab.auto?elapsed:30+lab.seek,player,view,trailX);
    if(!lab.auto)player.walking=false;
    const before=performance.now();
    render();
    lab.finish(performance.now()-before,canvas.dataset.buildings);`],
  ["if(skipIntro)start();\nelse $('welcome').showModal?.();","start();"],
  ['void startMeadowSound();',`warmWorkshop().then(model=>lab.init(!!model));`],

  ["if(typeof document.querySelectorAll==='function')chat=setupShepherdChat({","if(false)chat=setupShepherdChat({"],
  ['function update(dt){','function update(dt){if(lab.auto)keys.clear();']
]));
const buildings=(await read('render/buildings-three.js')).replaceAll("from './","from '../render/");
await emit('buildings.js',"import {lab} from './lod.js';\n"+edit(buildings,[
  ["    this.renderer.setPixelRatio(1);","    lab.engine='WebGL';this.renderer.setPixelRatio(1);"],
  ['this.renderer.render(this.scene,this.camera);','this.renderer.render(this.scene,this.camera);if(lab.stats)lab.stats.tri+=this.renderer.info.render.triangles;'],
  ['const visible=[];', 'lab.engine="Canvas";if(lab.stats)lab.stats.tri+=building.faces.length;const visible=[];'],
  ['    drawWorkshopCanvas(c,building,eye,','    lab.engine="Canvas";if(lab.stats)lab.stats.tri+=building.workshopDepth.indices.length/3;drawWorkshopCanvas(c,building,eye,'],
  ['const building=this.buildings[kind];if(!building)return null;',`const original=this.buildings[kind];if(!original)return null;
    const choice=lab.select(original,kind,prepareBuilding,this);
    if(choice.skip)return null;
    const building=choice.model;`],
  ["    if(kind==='workshop'){",`    lab.count(choice,kind);
    if(choice.flat)return lab.paint(c,choice,kind,crop,basis,options,this,project,W,H);
    if(kind==='workshop'&&building===original){`],
  ["this.drawWebGL(c,building,kind,basis,crop,W,H,options);mode=", "this.drawWebGL(c,building,choice.low?'low-'+kind:kind,basis,crop,W,H,options);mode="],
  ["    if(building.workshopDepth)return building.workshopDepth;",`    const choice=lab.select(building,building.model.userData.kind,prepareBuilding,shared);
    if(choice.skip)return {kind:null,polygons:[]};
    if(choice.proxy)return choice.proxy;
    if(building.workshopDepth)return building.workshopDepth;`]
]));
