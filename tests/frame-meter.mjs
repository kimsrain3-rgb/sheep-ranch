import assert from 'node:assert/strict';
import {frameMeter} from '../dist/game/frame-meter.js';
const panel={},mobile=frameMeter(true,panel),desktop=frameMeter(false,null);
let now=0;
function run(frames,ms){
  while(frames--){now+=ms;for(const meter of [mobile,desktop])meter.sample(now,2)}
}
run(21,50);
assert.equal(mobile.cap,1.75);
run(20,50);
assert.equal(mobile.cap,1.45);
run(100,70);
assert.equal(mobile.cap,1);
assert.equal(desktop.cap,1.75);
assert.equal(desktop.measure,null);
assert.match(panel.textContent,/FPS/);
mobile.reset();
run(505,16);
assert.equal(mobile.cap,1.2);
run(1,5000);
assert.equal(mobile.cap,1.2);

const gpuPanel={},integrated=frameMeter(true,gpuPanel);
integrated.sample(10,1);
integrated.measure('outdoor',()=>{});
integrated.sample(1015,1);
assert.match(gpuPanel.textContent,/C-1 야외 통합/);
assert.doesNotMatch(gpuPanel.textContent,/기찻길 0.0/);
