// Draws the page's own text and buttons, read from the live page each frame, over the game's picture.
import {createCanvas,GlobalFonts,ImageData as ID,Path2D} from '@napi-rs/canvas';
for(const [i,n] of [[1,'B5'],[2,'B6'],[3,'C6'],[4,'C7']])GlobalFonts.registerFromPath(new URL(`fonts/${i}.ttf`,import.meta.url).pathname,n);
export const S=2;
export function painter(W,H,d,R){
 const cv=createCanvas(W*S,H*S),c=cv.getContext('2d');let gc=null,gx=null;const $=i=>d.getElementById(i);
 const PALE='#fff6ec',DEEP='#08222f',CORAL='#d43a2b',MINT='#c9f5df';
 const font=(f,s)=>{c.font=`${s}px ${f}`};
 // y is the top of the line box, lh its height, as in CSS
 const T=(t,x,y,f,s,lh,{col=PALE,al='left',sh=false}={})=>{font(f,s);c.textAlign=al;c.textBaseline='alphabetic';
  const [a,b]=f[0]==='B'?[1,.2]:[1,.2],base=y+lh/2+(a-b)*s/2;
  if(sh){c.save();c.fillStyle=col;c.shadowColor='#06202d70';c.shadowBlur=10*S;c.fillText(t,x,base);c.shadowColor='#06202dd0';c.shadowBlur=3*S;c.shadowOffsetY=1*S;c.fillText(t,x,base);c.restore()}
  c.fillStyle=col;c.fillText(t,x,base)};
 const mw=(t,f,s)=>{font(f,s);return c.measureText(t).width};
 const rr=(x,y,w,h,r,fill,line,lw=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(line){c.beginPath();c.roundRect(x+lw/2,y+lw/2,w-lw,h-lw,r-lw/2);c.lineWidth=lw;c.strokeStyle=line;c.stroke()}};
 const wrap=(t,f,s,w)=>{const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(l&&mw(n,f,s)>w){o.push(l);l=q}else l=n}o.push(l);return o};
 const px=Math.max(W*.05,18),IW=W-2*px;
 function title(draw){ // returns the top of the panel's content
  const line=wrap($('jline').textContent,'B5',16,IW),intro=wrap($('intro').textContent,'B5',15,Math.min(IW,58*8.1));
  const btn=[...d.querySelectorAll('#title .row button')].map(b=>({t:b.textContent,go:b.id==='bgo'}));let rows=[[]],x=0;
  for(const b of btn){b.w=b.go?mw(b.t,'C7',25)+68:mw(b.t,'B6',16)+40;b.h=b.go?58:52;if(x&&x+12+b.w>IW){rows.push([]);x=0}if(x)x+=12;b.x=x;x+=b.w;rows.at(-1).push(b)}
  const rh=rows.map(r=>Math.max(...r.map(b=>b.h))),lh=Math.max(43.2,line.length*21.6);
  const tot=39.9+10+85+12+31+lh+10+61.6+16+rh.reduce((a,b)=>a+b)+12*(rows.length-1)+12+intro.length*21.75;
  let y=H-Math.min(54,Math.max(20,H*.05))-tot;const top=y;if(!draw)return{top,btn,rows};
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(.24,'#0c354600');g.addColorStop(.58,'#0c3546d9');g.addColorStop(1,'#08222ff5');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.shadowColor='#06202d99';c.shadowBlur=18*S;c.shadowOffsetY=2*S;T('Coral Wing',px,y,'C7',42,39.9);c.restore();y+=49.9;
  const bw=(IW-24)/5;[...$('fleet').children].forEach((b,i)=>{const X=px+i*(bw+6),on=b.getAttribute('aria-checked')==='true';b._at=[X+bw/2,y+42];
   rr(X,y,bw,85,10,on?PALE:'#08222f99',on?PALE:'#fff6ec40');const vb=b.querySelector('svg').getAttribute('viewBox').split(' ').map(Number),k=Math.min((bw-8)/vb[2],44/vb[3]);
   c.save();c.translate(X+bw/2-(vb[0]+vb[2]/2)*k,y+10+22-(vb[1]+vb[3]/2)*k);c.scale(k,k);c.beginPath();b.querySelector('polygon').getAttribute('points').split(' ').forEach((p,n)=>{const[a,q]=p.split(',').map(Number);n?c.lineTo(a,q):c.moveTo(a,q)});c.closePath();c.fillStyle=on?CORAL:'#fff6ecb0';c.fill();c.restore();
   T(b.textContent,X+bw/2,y+57,'C7',19,19,{al:'center',col:on?DEEP:PALE})});y+=97;
  T($('jname').textContent,px,y,'C7',27,27);y+=31;line.forEach((l,i)=>T(l,px,y+i*21.6,'B5',16,21.6));y+=lh+10;
  [...$('bars').children].forEach((b,i)=>{const cw=(IW-20)/2,X=px+(i%2)*(cw+20),Y=y+(i>>1)*34.8;T(b.firstChild.textContent,X,Y,'B5',14,16.8);rr(X,Y+19.8,cw,7,4,'#fff6ec30');c.save();c.beginPath();c.roundRect(X,Y+19.8,cw,7,4);c.clip();c.fillStyle=MINT;c.fillRect(X,Y+19.8,cw*parseFloat(b.querySelector('b').style.width)/100,7);c.restore()});y+=77.6;
  rows.forEach((r,i)=>{for(const b of r){const Y=y+(rh[i]-b.h)/2,X=px+b.x;if(b.go){rr(X,Y,b.w,b.h,29,CORAL);$('bgo')._at=[X+b.w/2,Y+b.h/2];T(b.t,X+b.w/2,Y,'C7',25,b.h,{al:'center'})}else{rr(X,Y,b.w,b.h,26,null,'#fff6ec80');T(b.t,X+b.w/2,Y,'B6',16,b.h,{al:'center'})}}y+=rh[i]+12});
  intro.forEach((l,i)=>T(l,px,y+i*21.75,'B5',15,21.75));return{top}}
 function veil(id,stops){const o=+$(id).style.opacity||0;if(o<=0)return;c.save();c.globalAlpha=o;c.translate(W/2,H/2);c.scale(W/Math.SQRT2,H/Math.SQRT2);const g=c.createRadialGradient(0,0,0,0,0,1);stops.forEach(([a,b])=>g.addColorStop(a,b));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 function hud(){
  T($('score').textContent,16,12,'C7',44,44,{sh:true});T($('wave').textContent,16,58,'B5',17,24.65,{sh:true});
  const hy=90.65,hp=$('hull').firstElementChild.style;rr(16,hy,132,9,5,'#08222f90');c.save();c.beginPath();c.roundRect(16,hy,132,9,5);c.clip();c.fillStyle=hp.background||MINT;c.fillRect(16,hy,132*(parseFloat(hp.width)||0)/100,9);c.restore();
  const tag=$('tag');if(!tag.hidden){const m=/translate\(([-\d.]+)px,\s*([-\d.]+)px/.exec(tag.style.transform);const a=$('tagalt').textContent,b=$('tagrel').textContent,w=Math.max(mw(a,'C7',18),mw(b,'C6',15))+18,h=7+21.6+18,x=+m[1],y=+m[2]-h/2;rr(x-w/2,y,w,h,6,'#08222fd0');T(a,x,y+3,'C7',18,21.6,{al:'center'});T(b,x,y+24.6,'C6',15,18,{al:'center'})}
  const say=$('say'),st=say.textContent;if(st){const cl=say.className,s=cl?32:25,ls=wrap(st,'C6',s,W-32-(cl?28:0)),lh=s*1.15;ls.forEach((l,i)=>{const y=H*.25+i*lh;if(cl){const w=mw(l,'C6',s)+28,ch=s*1.2;rr(W/2-w/2,y+lh/2-ch/2-3,w,ch+8,7,cl==='guns'?'#ffbc30':CORAL);T(l,W/2,y,'C6',s,lh,{al:'center',col:cl==='guns'?'#241600':'#fff'})}else T(l,W/2,y,'C6',s,lh,{al:'center',sh:true})})}
  let x=16;for(const [id,lab,s] of [['dalt','altitude, ft',26],['dspd','knots',21],['dg','g',21],['daoa','wing angle',21]]){const v=$(id).textContent,w=Math.max(mw(v,'C7',s),mw(lab,'B5',13));T(v,x+w/2,120,'C7',s,s,{al:'center',sh:true});T(lab,x+w/2,120+s,'B5',13,14.95,{al:'center',sh:true});x+=w+14}
  let y=parseFloat($('top').style.top);for(const b of $('top').children){const w=mw(b.textContent,'B6',15)+30;rr(W-14-w,y,w,44,22,'#08222fa8');T(b.textContent,W-14-w/2,y,'B6',15,44,{al:'center'});y+=50}
  if(!$('touch').hidden){const py=H*.38,at=e=>[parseFloat(e.style.left),py+parseFloat(e.style.top)];let[a,b]=at($('base'));c.beginPath();c.arc(a,b,64,0,7);c.fillStyle='#08222f55';c.fill();c.beginPath();c.arc(a,b,63,0,7);c.lineWidth=2;c.strokeStyle='#fff9';c.stroke();
   [a,b]=at($('knob'));c.save();c.shadowColor='#0006';c.shadowBlur=8*S;c.shadowOffsetY=2*S;c.beginPath();c.arc(a,b,29,0,7);c.fillStyle='#fff6eccc';c.fill();c.restore();
   const r=W-14,bt=H-18;for(const [id,R0,B0,D] of [['tfire',0,0,98],['tmis',4,112,74],['tfla',110,14,70],['tspd',94,98,66]]){const e=$(id);if(e.hidden)continue;const X=r-R0-D/2,Y=bt-B0-D/2,on=e.classList.contains('on'),rd=e.classList.contains('ready'),s=id==='tfire'?18:14;c.beginPath();c.arc(X,Y,D/2,0,7);c.fillStyle=on&&(id==='tfire'||!rd)?PALE:id==='tfire'?CORAL:rd?'#1d7a5c':'#08222f99';c.fill();c.beginPath();c.arc(X,Y,D/2-1,0,7);c.strokeStyle=rd?MINT:'#fff9';c.lineWidth=2;c.stroke();
    const col=on?DEEP:PALE,bb=e.querySelector('b'),t=id==='tfire'?$('lfire').textContent:bb?e.firstChild.textContent:e.textContent;if(bb&&!bb.hidden){const h=s*1.1+19;T(t,X,Y-h/2,'B6',s,s*1.1,{al:'center',col});T(bb.textContent,X,Y-h/2+s*1.1,'C7',19,19,{al:'center',col})}else T(t,X,Y-s*.55,'B6',s,s*1.1,{al:'center',col})}}
 }
 function over(){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(.24,'#0c354600');g.addColorStop(.58,'#0c3546d9');g.addColorStop(1,'#08222ff5');c.fillStyle=g;c.fillRect(0,0,W,H);
  let y=H-42.2-(3*52+24)-20-(62+8)*2-44.7-12;T($('ohead').textContent,px,y,'C7',38,38);y+=50;[['oscore','points'],['obest','best on this device'],['owave','wave reached'],['okills','jets down']].forEach(([id,l],i)=>{const X=px+(i%2)*150,Y=y+(i>>1)*71;T($(id).textContent,X,Y,'C7',40,40);T(l,X,Y+40,'B5',16,23.2)});y+=154;
  let x=0;for(const b of d.querySelectorAll('#over .row button')){const go=b.id==='bagain',w=go?mw(b.textContent,'C7',25)+68:mw(b.textContent,'B6',16)+40;if(x&&x+w>IW){x=0;y+=64}rr(px+x,y,w,go?58:52,go?29:26,go?CORAL:null,go?null:'#fff6ec80');T(b.textContent,px+x+w/2,y,go?'C7':'B6',go?25:16,go?58:52,{al:'center'});x+=w+12}}
 return{titleTop:()=>title(false).top,frame(img,tap){
  if(!gc||gc.width!==img.width||gc.height!==img.height){gc=createCanvas(img.width,img.height);gx=gc.getContext('2d')}
  gx.putImageData(new ID(img.data,img.width,img.height),0,0);
  c.setTransform(S,0,0,S,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';c.drawImage(gc,0,0,W,H);
  veil('red',[[.45,'#d4281c00'],[1,'#d4281ccc']]);veil('dark',[[0,'#0008'],[.62,'#000'],[1,'#000']]);
  if(!$('hud').hidden)hud();if(!$('title').hidden)title(true);if(!$('over').hidden)over();
  if(tap){c.beginPath();c.arc(tap[0],tap[1],22+tap[2]*10,0,7);c.fillStyle=`rgba(255,255,255,${.55*(1-tap[2])})`;c.fill()}
  return cv}}}
