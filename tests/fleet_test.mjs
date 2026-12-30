// A stand-in pilot flies every aircraft, with steering help on. Can each one win fights, and how do they differ?
// node fleet_test.mjs [aircraft 0-4] [games]
import {load} from './sim.mjs';
const names=['F-22','F-15','F-35','Su-57','B-2'],g=await load(),{e,w}=g;
for(const kind of process.argv[2]?[+process.argv[2]]:[0,1,2,3,4]){const G=+(process.argv[3]||8);let waves=0,kills=0,hurt=0,dead=0,time=0,mis=0,won=0,first=[];
 for(let s=1;s<=G;s++){e.jet_pick(w,kind);e.jet_reset(w,s*7919,1);let v=g.read(),side=0,h=v[25],m=v[26],t=0,f=0;
  for(;t<180;t+=1/60){v=g.read();if(v[0]>1.5){dead++;break}
   const lx=v[34],ly=v[35],lz=v[36],r=v[29]/57.3,hx=lx*Math.cos(r)+ly*Math.sin(r),hy=ly*Math.cos(r)-lx*Math.sin(r);
   if(lz<.3){if(!side)side=Math.sign(hx||1)}else side=0;
   let x=side||Math.max(-1,Math.min(1,hx*3.5)),y=Math.max(-1,Math.min(.8,lz<.3?.4:hy*4));if(v[45]>=0&&lz<.8){x=x<0?-1:1;y=.5}
   const gun=v[50]>0;e.jet_step(w,x,y,0,.8,8|((gun?v[33]>0:true)?1:0)|(gun&&v[14]>=1&&(t*2&1)?2:0)|(v[19]>0&&(t*2&1)?4:0),1/60);
   if(!f&&v[3]>0)f=t}
  time+=t;v=g.read();waves+=v[2]-1;kills+=v[3];hurt+=v[25]-h;if(v[2]>1)won++;if(f)first.push(f)}
 first.sort((a,b)=>a-b);
 console.log(`${names[kind].padEnd(6)} ${G} games: won at least one wave in ${won}, waves cleared ${(waves/G).toFixed(1)} a game, jets down ${(kills/G).toFixed(1)}, hits taken ${(hurt/G).toFixed(1)}, shot down ${dead}, first win after ${first.length?first[first.length>>1].toFixed(0):'-'}s`)}
