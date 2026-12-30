// A simple stand-in player, to see whether the fights play out and how hard they are.
import {load} from './sim.mjs';
const g=await load();const {e,w}=g;const res=[];
const A=+(process.argv[2]||1);for(let s=A;s<A+6;s++){e.jet_reset(w,s*7919,1);let t=0,v,mx=0,why='',st=0,minAgl=1e9,log=[];let wv=1,side=0;
 for(;t<300;t+=1/60){v=g.read();if(v[0]>1.5)break;const lx=v[34],ly=v[35],lz=v[36];
  // plays like a person: bank toward it, pull, fire when close
  const manual=s%2;let x,y;const off=Math.acos(Math.min(1,lz));
  if(manual){const turn=Math.atan2(lx,ly);x=off>.06?Math.max(-1,Math.min(1,turn*1.5)):-v[29]/60;y=Math.abs(turn)<.9||off<.06?Math.min(.75,off<.06?ly*9:off*3):.1;if(v[15]>0){x=Math.max(-1,Math.min(1,-v[29]/40));y=Math.abs(v[29])<60?1:0}}
  else{const br=v[29]/57.3;const hx=lx*Math.cos(br)+ly*Math.sin(br),hy=ly*Math.cos(br)-lx*Math.sin(br);if(lz<.3){if(!side)side=Math.sign(hx||1)}else side=0;x=side||Math.max(-1,Math.min(1,hx*3.5));y=Math.max(-1,Math.min(.8,(lz<.3?.5:hy*4)))}
  let b=(manual?0:8)|(v[33]>0?1:0)|((v[14]>=1&&(t*2|0)%2)?2:0)|((v[19]>0&&(t*2|0)%2)?4:0);
  e.jet_step(w,x,y,0,.8,b,1/60);st=Math.max(st,v[10]);minAgl=Math.min(minAgl,v[32]);if(v[2]!=wv){log.push((t).toFixed(0));wv=v[2]}}
 res.push([s%2?'full':'easy','t',t.toFixed(0),'score',v[1],'wave',v[2],'kills',v[3],'hp',v[4].toFixed(0),'stall',st.toFixed(1),'agl',minAgl.toFixed(0),'waves@',log.join(',')].join(' '))}
console.log(res.join('\n'));
