// How long does the last enemy of a wave last? Three stand-in pilots fly every aircraft with steering help on:
// a quick one, and one that sees things 0.13 s late and moves the stick like a thumb,
// and a hasty one that uses up its missiles early and aims loosely.
// node last_test.mjs [aircraft 0-4] [games] [wasm]
import {load} from './sim.mjs';
const names=['F-22','F-15','F-35','Su-57','B-2'],g=process.argv[4]?await load(process.argv[4]):await load(),{e,w}=g,light=[],heavy=[];
const KI=+(process.env.KI||5);const med=(a,q=.5)=>a.length?a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*q))]:0;
for(const kind of process.argv[2]&&process.argv[2]!=='all'?[+process.argv[2]]:[0,1,2,3,4]){const G=+(process.argv[3]||12);
 for(const style of ['quick','thumb','hasty']){const thumb=style==='thumb',hasty=style==='hasty';let last=[],waves=0,hurt=0,down=0;
 for(let s=1;s<=G;s++){e.jet_pick(w,kind);e.jet_reset(w,s*7919,1);let v=g.read(),side=0,t=0,kx=0,ky=0,ix=0,iy=0,hist=[],alone=v[18]===1?0:-1,mAt=-9,fAt=-9,gAt=-9,lk=0,h=v[25],p=v;
  for(;t<180;t+=1/60){v=g.read();if(v[0]>1.5){down++;break}
   if(v[18]===1&&alone<0)alone=t;if(v[18]===0&&p[18]===1&&alone>=0){last.push(t-alone);alone=-1}if(v[18]===0)alone=-1;p=v;
   hist.push(v);if(hist.length>9)hist.shift();const u=thumb?hist[Math.max(0,hist.length-8)]:v;
   const lx=u[34],ly=u[35],lz=u[36],r=u[29]/57.3,hx=lx*Math.cos(r)+ly*Math.sin(r),hy=ly*Math.cos(r)-lx*Math.sin(r),gn=thumb?2.8:3.5;
   if(lz<.3){if(!side)side=Math.sign(hx||1)}else side=0;
   let x=side||Math.max(-1,Math.min(1,hx*gn)),y=Math.max(-1,Math.min(.8,lz<.3?.4:hy*gn*1.15));// Like a person, keep pulling harder while the cross stays short of the circle.
   if(lz>.85&&!hasty){ix=Math.max(-.6,Math.min(.6,ix+hx*KI/60));iy=Math.max(-.6,Math.min(.6,iy+hy*KI/60));x=Math.max(-1,Math.min(1,x+ix));y=Math.max(-1,Math.min(1,y+iy))}else ix=iy=0;
   if(u[45]>=0&&lz<.8){x=x<0?-1:1;y=.5}
   if(thumb){kx+=(x-kx)*.2;ky+=(y-ky)*.2;x=kx;y=ky}
   const gun=v[50]>0;if(u[33]>0)gAt=t;if(!(u[14]>=1))lk=t;if(u[14]>=1&&t-mAt>(hasty?.5:4.5)&&(!thumb||u[20]>900||t-lk>2))mAt=t;if(u[19]>0&&t-fAt>1.5)fAt=t+(thumb?.45:0);
   e.jet_step(w,x,y,0,thumb&&lz>.5&&u[20]>1400?1:.8,8|((gun?t-gAt<(hasty?.01:.18):true)?1:0)|(gun&&t-mAt<.1?2:0)|(t>=fAt&&t-fAt<.1?4:0),1/60)}
  if(alone>=0&&v[0]<1.5){last.push(t-alone)}waves+=v[2]-1;hurt+=v[25]-h}
 (kind===4?heavy:light).push(...last);console.log(`${names[kind].padEnd(6)} ${style}  last enemy lasts ${med(last).toFixed(0).padStart(3)}s in the middle case, ${med(last,.9).toFixed(0).padStart(3)}s for the slowest tenth, over 40s ${(100*last.filter(x=>x>40).length/last.length).toFixed(0).padStart(3)}% | waves ${(waves/G).toFixed(1)} hits taken ${(hurt/G).toFixed(1)} shot down ${down}/${G}`)}}
for(const [n,a] of [['fighters',light],['B-2',heavy]])if(a.length)console.log(`${n.padEnd(8)} ${a.length} last enemies: middle ${med(a).toFixed(1)}s, slowest tenth ${med(a,.9).toFixed(1)}s, over 40s ${(100*a.filter(x=>x>40).length/a.length).toFixed(1)}%`);
