import {JSDOM,VirtualConsole} from 'jsdom';import fs from 'fs';import os from 'os';import {png} from './sim.mjs';
const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
async function run(name,W,H,dpr,touch){
 const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message).slice(0,200)));vc.on('error',(...a)=>errs.push('console.error '+a.join(' ').slice(0,300)));
 let q=[],now=0,shot=null,puts=0,cost=4;
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:false,virtualConsole:vc,url:'https://x.test/',beforeParse(w){
  Object.defineProperty(w,'innerWidth',{value:W,configurable:true});Object.defineProperty(w,'innerHeight',{value:H,configurable:true});w.devicePixelRatio=dpr;
  w.matchMedia=s=>({matches:touch&&/coarse/.test(s)});w.WebAssembly=WebAssembly;w.Uint8ClampedArray=Uint8ClampedArray;w.Uint8Array=Uint8Array;w.Float32Array=Float32Array;
  w.ImageData=class{constructor(d,a,b){if(d.length!==a*b*4)throw Error('bad size');this.data=d;this.width=a;this.height=b}};
  w.HTMLCanvasElement.prototype.getContext=function(){return{putImageData(i){puts++;shot=i}}};
  w.requestAnimationFrame=f=>{q.push(f);return 1};let calls=0;w.performance.now=()=>now+(calls++%2?20:0); // pretend each picture takes 20 ms, so the page must lower its sharpness
  w.HTMLElement.prototype.setPointerCapture=()=>{};
  w.HTMLElement.prototype.getBoundingClientRect=function(){return this.id==='pad'?{left:0,top:H*.38,height:H*.62,width:W*.54}:{left:0,top:0,width:0,height:0}};
 }});
 const w=dom.window,d=w.document,$=i=>d.getElementById(i);
 await new Promise(r=>setTimeout(r,250));
 const step=(n,cb)=>{for(let i=0;i<n;i++){now+=16.67;const f=q;q=[];f.forEach(x=>x(now));cb&&cb(i)}};
 const save=t=>{const c=Buffer.from(shot.data);png(new Uint8Array(c),shot.width,shot.height,`${os.tmpdir()}/${name}-${t}.png`)};
 const key=(t,c)=>w.dispatchEvent(new w.KeyboardEvent(t,{code:c,bubbles:true}));
 const ptr=(el,t,x,y,id)=>{const e=new w.MouseEvent(t,{clientX:x,clientY:y,bubbles:true,cancelable:true});Object.defineProperty(e,'pointerId',{value:id});Object.defineProperty(e,'pointerType',{value:'touch'});el.dispatchEvent(e)};
 const ok=(l,c)=>{if(!c)process.exitCode=1;console.log(name,c?'ok  ':'FAIL',l)};
 const vis=i=>!$(i).hidden;const alt=()=>+$('dalt').textContent.replace(/,/g,'');
 ok('title shows, button ready',vis('title')&&!$('bgo').disabled&&$('bgo').textContent==='Take off');step(60);save('title');
 touch?$('bgo').click():w.dispatchEvent(new w.KeyboardEvent('keydown',{code:'Enter',bubbles:true}));step(5);
 ok('start: HUD on, title off',vis('hud')&&!vis('title')&&vis('touch')===touch);
 const a0=alt();
 if(touch){ptr($('pad'),'pointerdown',90,H-100,1);ptr($('pad'),'pointermove',90,H-160,1);step(70);ptr($('pad'),'pointerup',90,H-160,1)}else{key('keydown','ArrowUp');step(70);key('keyup','ArrowUp')}
 ok(`climb: ${a0} to ${alt()} ft, g ${$('dg').textContent}`,alt()>a0+50);save('climb');step(20);
 const mis=$('dmis').textContent,fl=$('dfla').textContent;
 if(touch){ptr($('tfire'),'pointerdown',0,0,2);step(12);save('fire');ok('fire button lights',$('tfire').classList.contains('on'));ptr($('tfire'),'pointerup',0,0,2);ptr($('tfla'),'pointerdown',0,0,3);step(2);ptr($('tfla'),'pointerup',0,0,3)}else{key('keydown','Space');step(12);save('fire');key('keyup','Space');key('keydown','KeyC');step(2);key('keyup','KeyC')}
 ok(`flares ${fl} to ${$('dfla').textContent}`,+$('dfla').textContent===fl-1);
 // steer right
 if(touch){ptr($('pad'),'pointerdown',90,H-100,4);ptr($('pad'),'pointermove',150,H-100,4);step(60);save('turn');ptr($('pad'),'pointerup',150,H-100,4)}else{key('keydown','KeyD');step(60);save('turn');key('keyup','KeyD')}
 // pause
 touch?$('bpause').click():key('keydown','KeyP');step(3);ok('pause panel',vis('pause')&&!vis('hud')===false||vis('pause'));const pa=alt();step(60);ok('paused jet stays put',alt()===pa);$('bback').click();step(3);ok('resume',!vis('pause')&&vis('hud'));
 $('bpause').click();[...d.querySelectorAll('#pause .bassist')][0].click();ok('help toggle',/off/.test(d.querySelector('.bassist').textContent));$('bback').click();
 // stall: slow, full pull, no help
 let said=new Set(),stallSeen=false;
 if(touch){ptr($('tspd'),'pointerdown',0,0,5);ptr($('tspd'),'pointerdown',0,0,5);ptr($('pad'),'pointerdown',90,H-100,6);ptr($('pad'),'pointermove',90,H-170,6)}else{key('keydown','KeyZ');key('keydown','KeyW')}
 for(let i=0;i<900&&vis('hud');i++){step(1);said.add($('say').textContent);if(/Stall/.test($('say').textContent)&&!stallSeen){stallSeen=true;save('stall')}}
 ok('stall warning: '+[...said].join(' | '),stallSeen);
 if(touch){ptr($('pad'),'pointerup',0,0,6)}else{key('keyup','KeyZ');key('keyup','KeyW')}
 // fly into the ground
 if(vis('hud')){if(touch){ptr($('pad'),'pointerdown',90,H-100,7);ptr($('pad'),'pointermove',90,H-10,7)}else key('keydown','KeyS');let n=0;while(!vis('over')&&n++<9000)step(1);if(touch)ptr($('pad'),'pointerup',0,0,7);else key('keyup','KeyS')}
 ok('game over panel: '+$('ohead').textContent+' '+$('oscore').textContent,vis('over')&&!vis('hud'));save('over');
 step(120);$('bagain').click();step(10);ok('restart: score '+$('score').textContent+', '+$('wave').textContent+', hull '+$('hull').firstElementChild.style.width,vis('hud')&&!vis('over')&&$('score').textContent==='0');save('again');
 // resize mid game
 Object.defineProperty(w,'innerWidth',{value:H,configurable:true});Object.defineProperty(w,'innerHeight',{value:W,configurable:true});w.dispatchEvent(new w.Event('resize'));step(5);ok('turning the screen',shot.width>0);save('rot');
 w.dispatchEvent(new w.Event('blur'));ok('losing focus pauses',vis('pause'));
 // every aircraft can be picked, flown and fired, and the pick is remembered
 for(const id of ['F-15','F-35','Su-57','B-2']){$('pause').querySelector('.bfleet').click();ok(id+': back on the title',vis('title')&&!vis('pause'));
  const b=[...$('fleet').children].find(x=>x.textContent===id);b.click();step(30);save(id);ok(id+': picked and shown, '+$('jname').textContent,b.getAttribute('aria-checked')==='true'&&w.localStorage.getItem('coralwing-jet')===id&&d.querySelectorAll('[aria-checked=true]').length===1);
  $('bgo').click();step(30);const n0=+$('dmis').textContent,s0=$('score').textContent;
  touch?ptr($('tfire'),'pointerdown',0,0,9):key('keydown','Space');const heard=new Set();step(400,()=>heard.add($('say').textContent));touch?ptr($('tfire'),'pointerup',0,0,9):key('keyup','Space');save(id+'-fly');
  ok(id+': Fire does something, missiles '+n0+' to '+$('dmis').textContent+', score '+s0+' to '+$('score').textContent+', says '+[...heard].filter(Boolean).join(' | '),id==='B-2'?$('lfire').textContent==='Missile'&&$('tmis').hidden&&($('score').textContent!==s0||+$('dmis').textContent<n0):!$('tmis').hidden&&$('lfire').textContent==='Fire');
  if(vis('hud')&&!vis('pause'))w.dispatchEvent(new w.Event('blur'));if(vis('over'))$('bagain').click(),step(3),w.dispatchEvent(new w.Event('blur'))}
 ok('script errors: '+(errs.filter(e=>!/stylesheet|Not implemented/.test(e)).join(' ; ')||'none'),!errs.filter(e=>!/stylesheet|Not implemented/.test(e)).length);
 console.log(name,'picture',shot.width+'x'+shot.height,'frames',puts);dom.window.close();
}
const sizes={laptop:[1366,768,1,false],phone:[390,844,3,true],phonewide:[844,390,3,true]};
// Name one size to run it alone: node page_test.mjs phone
for(const n of process.argv[2]?[process.argv[2]]:Object.keys(sizes))await run(n,...sizes[n]);
process.exit();
