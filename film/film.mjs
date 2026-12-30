// An autopilot flies the real page (coral-wing.html) in the F-15 through its touch controls, and can film the flight.
// node film.mjs seed                     fly without filming, and print what happened
// node film.mjs seed fight.mp4 [seconds] film it, with the game's own sound. Needs ffmpeg and the fonts.
// The autopilot reads the numbers the game gives the page, 0.13 seconds late, and moves the stick like a thumb.
import {JSDOM,VirtualConsole} from 'jsdom';import fs from 'fs';import {spawn,execFileSync} from 'child_process';import {painter,S} from './paint.mjs';
const seed=+process.argv[2]||1,out=process.argv[3],LIM=+(process.argv[4]||100),W=390,H=844,log=[];
const html=fs.readFileSync(new URL('../coral-wing.html',import.meta.url),'utf8');
let q=[],now=0,shot=null,timers=[],calls=0,E=null,WP,OUT,pt=null,AC=null,seedv=seed*2654435761>>>0;
let noisy=0;const rnd=()=>{if(noisy>0){noisy--;return Math.random()}seedv=seedv+0x6D2B79F5|0;let t=Math.imul(seedv^seedv>>>15,1|seedv);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let Off=null;if(out)Off=(await import('node-web-audio-api')).OfflineAudioContext;
const errs=[],vc=new VirtualConsole();vc.on('error',(...a)=>errs.push(a.join(' ')));vc.on('jsdomError',e=>/stylesheet|Not impl/.test(e.message)||errs.push(e.message));
const dom=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://x.test/',beforeParse(w){
 Object.defineProperty(w,'innerWidth',{value:W});Object.defineProperty(w,'innerHeight',{value:H});w.devicePixelRatio=3;w.matchMedia=s=>({matches:/coarse/.test(s)});w.Math.random=rnd;
 w.WebAssembly={instantiate:async(b,i)=>{const r=await WebAssembly.instantiate(b,i);E={...r.instance.exports};const jr=E.jet_read;E.jet_read=(a,o,n)=>{WP=a;OUT=o;return jr(a,o,n)};return{instance:{exports:E}}}};
 w.Uint8ClampedArray=Uint8ClampedArray;w.Uint8Array=Uint8Array;w.Float32Array=Float32Array;w.ImageData=class{constructor(d,a,b){this.data=d;this.width=a;this.height=b}};
 w.HTMLCanvasElement.prototype.getContext=()=>({putImageData(i){shot=out?{data:new Uint8ClampedArray(i.data),width:i.width,height:i.height}:i}});w.requestAnimationFrame=f=>{q.push(f);return 1};w.performance.now=()=>now+(calls++%2?(out?4:20):0);
 w.HTMLElement.prototype.setPointerCapture=()=>{};
 w.HTMLElement.prototype.getBoundingClientRect=function(){return this.id==='pad'?{left:0,top:H*.38,height:H*.62,width:W*.54}:{left:0,top:pt?pt.titleTop():300,width:0,height:0}};
 if(out)w.AudioContext=function(){const c=new Off(1,44100*(LIM+20),44100);AC=c;return new Proxy(c,{get:(t,k)=>k==='currentTime'?now/1000:k==='createBuffer'?(...a)=>{noisy=44100;return t.createBuffer(...a)}:typeof t[k]==='function'?t[k].bind(t):t[k]})};
}});
let TT=0;const en=(k,v)=>+((TT>+(process.env.T2||1e9)&&process.env[k+'2'])||process.env[k]||v);let DL,TY,GN,KN;const knobs=()=>{DL=en('DL',8);TY=en('TY',.4);GN=en('GN',2.8);KN=en('KN',.2)};knobs();
const w=dom.window,d=w.document,$=i=>d.getElementById(i);await new Promise(r=>setTimeout(r,300));
w.setTimeout=(f,ms)=>{timers.push([now+ms,f])};
pt=painter(W,H,d);const V=()=>new Float32Array(E.memory.buffer,OUT,56).slice();
const ptr=(el,t,x,y,id)=>{const e=new w.MouseEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true});Object.defineProperty(e,'pointerId',{value:id});Object.defineProperty(e,'pointerType',{value:'touch'});el.dispatchEvent(e)};
let ff=null,vid=out&&out.replace('.mp4','.v.mp4');
if(out){ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',`${W*S}x${H*S}`,'-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf',process.env.CRF||'23','-pix_fmt','yuv420p','-profile:v','high','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-r','60',vid],{stdio:['pipe','inherit','inherit']})}
let tap=null,n=0;
const step=async()=>{now+=1000/60;n++;for(const t of timers.filter(t=>t[0]<=now))t[1]();timers=timers.filter(t=>t[0]>now);const f=q;q=[];f.forEach(x=>x(now));
 if(out){let tp=null;if(tap){const a=(now-tap[2])/450;if(a<1)tp=[tap[0],tap[1],a];else tap=null}
  const cv=pt.frame(shot,tp);const b=Buffer.from(cv.data());if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))}};
// Title: look, pick the F-15, look, take off
for(let i=0;i<120;i++)await step();
const f15=[...$('fleet').children].find(b=>b.textContent==='F-15');if(f15._at)tap=[...f15._at,now];f15.click();for(let i=0;i<200;i++)await step();
if($('bgo')._at)tap=[...$('bgo')._at,now];for(let i=0;i<6;i++)await step();$('bgo').click();
const t0=now;let gunAt=-9999,lockAt=0,tapS=0,tapE=0,kx=0,ky=0,held={},hist=[],p=V(),coming=0,mAt=0,fAt=0,side=0,stats={gun:0,mis:0,fl:0,warnG:0,warnM:0,hurt:0},says=new Set(),mk=0,gk=0,endAt=0;
const press=(id,on,k)=>{if(!!held[id]!==on){held[id]=on;ptr($(id),on?'pointerdown':'pointerup',0,0,k)}};
const bx=92,by=H-96;ptr($('pad'),'pointerdown',bx,by,1);
while(true){await step();const v=V(),t=(now-t0)/1000;TT=t;knobs();if(v[0]>=2){if(!endAt){endAt=now+3500;log.push([t.toFixed(1),'down']);press('tfire',false,2);press('tmis',false,3);press('tfla',false,4)}}
 if(endAt&&now>endAt)break;if(v[0]>=2)continue;
 for(const[i,k]of[[22,'gun'],[26,'mis'],[27,'fl'],[25,'hurt']])if(v[i]>p[i]){stats[k]+=v[i]-p[i];if(i!==22)log.push([t.toFixed(1),k,v[4]|0])}
 if(v[3]>p[3])log.push([t.toFixed(1),'kill '+(v[3]|0),now-mAt<4500&&now-gunAt>600?'missile':'gun']);if(v[2]>p[2])log.push([t.toFixed(1),'wave '+(v[2]|0)]);
 if(v[45]>=0&&!(p[45]>=0)){stats.warnG++;log.push([t.toFixed(1),'guns on me'])}if(v[19]>0&&!(p[19]>0)){stats.warnM++;coming=now;log.push([t.toFixed(1),'missile at me'])}
 says.add($('say').textContent);
 hist.push(v);const u=hist[Math.max(0,hist.length-DL)];if(hist.length>20)hist.shift(); // sees the screen about 0.15 s late, like a person
 const lx=u[34],ly=u[35],lz=u[36],r=u[29]/57.3,hx=lx*Math.cos(r)+ly*Math.sin(r),hy=ly*Math.cos(r)-lx*Math.sin(r);
 if(lz<.3){if(!side)side=Math.sign(hx||1)}else side=0;
 let x=side||Math.max(-1,Math.min(1,hx*GN)),y=Math.max(-1,Math.min(.8,lz<.3?TY:hy*GN*1.15));if(u[45]>=0&&lz<.8){x=x<0?-1:1;y=.5}
 const inv=a=>Math.abs(a)<.02?0:Math.sign(a)*(Math.pow(Math.abs(a),1/1.2)*.92+.08)*46,k=KN;kx+=(inv(x)-kx)*k;ky+=(inv(y)-ky)*k;ptr($('pad'),'pointermove',bx+kx,by-ky,1);
 if(u[33]>0)gunAt=now;press('tfire',now-gunAt<180,2);
 if(!(u[14]>=1))lockAt=now;if(u[14]>=1&&u[12]>0&&u[20]>300&&(u[20]>en('MR',900)||now-lockAt>en('LK',2000))&&now-gunAt>300&&now-mAt>4500){mAt=now}press('tmis',now-mAt<140,3);
 if(coming&&now-coming>450&&u[19]>0&&u[13]>0&&now-fAt>1500){fAt=now}press('tfla',now-fAt<140,4);
 // Burner to catch a far one, cruise to turn. The speed button steps Cruise, Burner, Slow.
 {const g=['Cruise','Burner','Slow'].indexOf($('tspd').textContent),want=en('BR',1)&&u[20]>(g===1?900:1400)&&lz>.5?1:0;if(tapS&&now-tapS>90){press('tspd',false,5);tapS=0;tapE=now}else if(!tapS&&g!==want&&now-tapE>110){press('tspd',true,5);tapS=now}}
 if(process.env.TR&&n%60===0)console.log(t.toFixed(0),'gap',v[20]|0,'fwd',lz.toFixed(2),'x',x.toFixed(1),'y',y.toFixed(1),'spd',v[5]|0,'alt',v[6]|0,'left',v[18],$('tspd').textContent);
 p=v;
 if(!endAt&&t>en('EN',60)&&v[18]===0&&hist[0][18]>0){endAt=now+2600;log.push([t.toFixed(1),'cleared wave '+(v[2]|0)])}
 if(!endAt&&t>LIM){endAt=now+50;log.push(['time up'])}}

const v=V();console.log(JSON.stringify({seed,sec:+((now-t0)/1000).toFixed(1),score:v[1],wave:v[2],kills:v[3],hp:v[4],...stats,errs}));console.log(log.map(l=>l.join(' ')).join(' | '));console.log([...says].join(' / '));console.log('picture',shot.width,shot.height);
if(out){ff.stdin.end();await new Promise(r=>ff.on('close',r));const a=await AC.startRendering(),D=a.getChannelData(0).subarray(0,Math.round(n/60*44100));let pk=0;const b=Buffer.alloc(D.length*4);D.forEach((x,i)=>{pk=Math.max(pk,Math.abs(x));b.writeFloatLE(Math.max(-1,Math.min(1,x)),i*4)});fs.writeFileSync(out+'.f32',b);
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',vid,'-f','f32le','-ar','44100','-ac','1','-i',out+'.f32','-c:v','copy','-c:a','aac','-b:a','128k','-ac','2','-movflags','+faststart','-shortest',out]);console.log('sound peak',pk.toFixed(2),'frames',n,'bytes',fs.statSync(out).size)}
process.exit();
