// Sample foreground gameplay only. Renderer timings measure synchronous CPU work.
export function frameMeter(mobile, panel){
  let prev,elapsed=0,count=0,slow=0,low=0,high=0,total=0,level=0;
  const caps=[1.75,1.45,1.2,1];
  let costs={},history=[];
  function reset(){prev=undefined;elapsed=count=slow=low=high=0;costs={}}
  function measure(key,draw){
    const start=performance.now();
    draw();
    costs[key]=(costs[key]||0)+performance.now()-start;
  }
  function sample(now,dpr){
    const delta=now-prev;
    prev=now;
    if(!(delta>0)||delta>1500){reset();prev=now;return false}
    elapsed+=delta;count++;
    if(delta>60)slow++;
    if(elapsed<1000)return false;
    const fps=count*1000/elapsed;
    total+=elapsed;
    if(panel){
      const seconds=Math.round(total/1000);
      if(history.length<6&&total>=(history.length+1)*5000)history.push(Math.round(fps));
      const ms=k=>((costs[k]||0)/count).toFixed(1);
      const measured=['building','rail','tree','actor','land','outdoor'].reduce((sum,key)=>sum+(costs[key]||0),0);
      const other=(Math.max(0,(costs.render||0)-measured)/count).toFixed(1);
      panel.textContent=`${seconds}초  ${fps.toFixed(1)} FPS  배율 ${dpr.toFixed(2)}\n60ms 초과 ${slow}/${count}회 · 평균 CPU(ms)\n갱신 ${ms('update')}  그리기 ${ms('render')}\n${costs.outdoor!==undefined?`C-1 야외 통합 ${ms('outdoor')}  배경 ${ms('land')}\n가림 판정 ${ms('building')}  `:`야외 ┃ 건물 ${ms('building')}  숲·나무 ${ms('tree')}\n동물·인물 ${ms('actor')}  배경 ${ms('land')}\n기찻길 ${ms('rail')}  `}기타 그리기 ${other}\n시작 5초 간격 FPS  ${history.join(' / ')}`;
    }
    low=fps<27?low+1:0;
    high=fps>48?high+1:0;
    elapsed=count=slow=0;costs={};
    if(!mobile)return false;
    const next=low>=2?Math.min(3,level+1):high>=8?Math.max(0,level-1):level;
    if(next===level)return false;
    level=next;low=high=0;
    return true;
  }
  return {sample,reset,measure:panel?measure:null,get cap(){return caps[level]}};
}
