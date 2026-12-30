// How much warning does the player get before enemy guns fire, and how much of the time does it sound?
import {load} from './sim.mjs';
const g=await load(),{e,w}=g,notice=[],from=+(process.argv[2]||1);let on=0,all=0,eps=0,hurt=0,held=[],hurtNoWarn=0,sw=0;
for(let s=from;s<from+5;s++){e.jet_reset(w,s*7919,1);let v=g.read(),b=v[47],h=v[25],was=-1,since=0,tg=v[44];
 for(let t=0;t<150;t+=1/60){v=g.read();if(v[0]>1.5)break;const mode=s%2,lx=v[34],ly=v[35],lz=v[36],off=Math.acos(Math.min(1,lz)),turn=Math.atan2(lx,ly);
  // Half the games fly gently ahead in a straight line now and then, as a person learning would.
  let x=0,y=0;if(!(mode&&Math.floor(t/8)%2)){const r=v[29]/57.3,hx=lx*Math.cos(r)+ly*Math.sin(r),hy=ly*Math.cos(r)-lx*Math.sin(r);x=Math.max(-1,Math.min(1,lz<.3?Math.sign(hx||1):hx*3.5));y=Math.max(-1,Math.min(.8,lz<.3?.4:hy*4))}
  e.jet_step(w,x,y,0,.8,8|(v[33]>0&&t>20?1:0)|((v[19]>0&&(t*2|0)%2)?4:0),1/60);
  all++;if(v[45]>=0){on++;if(was<0){eps++;since=t}}else if(was>=0)held.push(t-since);was=v[45];
  if(v[47]>b){b=v[47];notice.push(v[48])}if(v[25]>h){h=v[25];hurt++;if(v[45]<0)hurtNoWarn++}if(v[44]!==tg){sw++;tg=v[44]}}}
notice.sort((a,b)=>a-b);held.sort((a,b)=>a-b);const q=(a,p)=>a.length?a[Math.floor((a.length-1)*p)].toFixed(2):'-';
console.log(`bursts ${notice.length} notice min ${q(notice,0)} p10 ${q(notice,.1)} median ${q(notice,.5)} | under .5s: ${notice.filter(x=>x<.5).length} | warning on ${(100*on/all).toFixed(1)}% of ${(all/60).toFixed(0)}s, ${eps} times, held median ${q(held,.5)} max ${q(held,1)} | hits ${hurt}, unwarned ${hurtNoWarn} | lock changes ${sw}`);
