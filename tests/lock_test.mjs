// With several enemies up, is the locked one the nearest enemy ahead? Reads the jets straight from the game's memory.
import {load} from './sim.mjs';
const g=await load(),{e,w}=g;e.jet_reset(w,77,1);e.jet_step(w,0,0,0,.8,8,1/60);
const F=()=>new Float32Array(e.memory.buffer,w,e.jet_size()>>2),I=()=>new Int32Array(e.memory.buffer,w,e.jet_size()>>2),N=40;
let v=g.read(),at=-1;for(let i=0,f=F();i<f.length-26;i++)if(f[i+1]===v[6]&&f[i+23]===v[5]&&v[6]>100){at=i;break}
if(at<0)throw Error('jets not found');
let worst=0,good=0,all=0,box=0,edge=0,none=0,ch=0,quick=0,last=0,tg=-1;
for(let s=1;s<=6;s++){e.jet_reset(w,s*611,1);for(let k=0;k<6;k++){const i=I();for(let j=1;j<6;j++)i[at+j*N+26]=0;for(let q=0;q<170;q++)e.jet_step(w,0,0,0,.8,8,1/60)}
 last=-9;tg=-1;let wait=0;
 for(let t=0;t<40;t+=1/60){F()[at+19]=100;v=g.read();if(v[0]>1.5)break;e.jet_step(w,Math.sin(t/3),Math.sin(t/5)*.4,0,.8,8|4*(t*2&1),1/60);v=g.read();const f=F(),i=I(),p=[0,1,2].map(k=>f[at+k]),n=[6,7,8].map(k=>f[at+k]);let b=1e9,who=-1;
  for(let j=1;j<6;j++)if(i[at+j*N+26]){const d=[0,1,2].map(k=>f[at+j*N+k]-p[k]),L=Math.hypot(...d);if((d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/L>.5&&L<b){b=L;who=j}}
  if(v[44]!==tg){ch++;if(t-last<.35&&tg>0&&last>0&&i[at+tg*N+26])quick++;last=t;tg=v[44]}
  if(who<0)continue;all++;const j=v[44],d=[0,1,2].map(k=>f[at+j*N+k]-p[k]),L=Math.hypot(...d),ahead=(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/L>.35;
  if(j===who||(ahead&&L*.72<=b)){good++;wait=0}else{wait+=1/60;worst=Math.max(worst,wait)}}}
console.log(`nearest enemy ahead locked, or the held one still close: ${(100*good/all).toFixed(1)}% of ${(all/60).toFixed(0)}s with an enemy ahead | lock changes ${ch}, under .35s apart ${quick} | longest wait for a better target ${worst.toFixed(2)}s`);
if(quick||worst>.5)process.exitCode=1;
