/* Slot machine screens: draws a machine's game on a 1280x720 canvas (original symbol art, spinning reels with
   motion blur, paylines, win roll-ups, free spins and Hold & Spin), driven by outcomes from slots.js. */
(function(){
'use strict';
const S=window.SLOTS,W=1280,H=720;
const SND=(n,o)=>{try{window.LFSLOT&&window.LFSLOT(n,o)}catch(e){}};   // sounds live in the game (LFSLOT in src/js/world/tv.js)
const TH={
  ruby:{title:'Ruby Sevens',sub:'Classic 3-reel · 5 lines · wilds double wins',bg:['#3a0610','#14020a'],frame:'#e0b44a',reel:['#f4efe4','#ffffff','#d9d2c2'],ink:'#2a0a0a',glow:'#ff4060',line:['#ff3b4e','#3aa8ff','#46e07a','#ffd23b','#ff5ad1']},
  star:{title:'Starfall',sub:'5 reels · 20 lines · 3 scatters = free spins, all wins x2',bg:['#140a3a','#04020f'],frame:'#8a7bff',reel:['#120c30','#1c1450','#0c0820'],ink:'#fff',glow:'#9a8cff'},
  gold:{title:'Gold Rush 243',sub:'243 ways · wilds on reels 2-4 · free spins add wilds',bg:['#3a240c','#120a04'],frame:'#d9a440',reel:['#f2e3c0','#fff4da','#d8c49a'],ink:'#3a2410',glow:'#ffc040'},
  lant:{title:'Lucky Lanterns',sub:'25 lines · 6 lanterns start Hold & Spin · fill the screen for the Grand',bg:['#4a0808','#140202'],frame:'#f2c14e',reel:['#2a0606','#3a0a0a','#1a0404'],ink:'#fff',glow:'#ffb040'}};
const LINECOL=['#ff3b4e','#3aa8ff','#46e07a','#ffd23b','#ff5ad1','#3ae0d0','#ff8a3a','#b46bff','#ffffff','#9aff3a'];
const fmtN=n=>Math.floor(n).toLocaleString('en-US');
const shortN=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1)+'M':n>=1e4?Math.round(n/1e3)+'K':fmtN(n);
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const lg=(g,x0,y0,x1,y1,stops)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr};
const rg=(g,x,y,r,stops)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr};
function star(g,x,y,r1,r2,n){g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?r2:r1;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()}
function txt(g,t,x,y,size,fill,stroke,font='Georgia, serif',weight='bold'){g.font=`${weight} ${size}px ${font}`;g.textAlign='center';g.textBaseline='middle';if(stroke){g.lineJoin='round';g.lineWidth=size*.12;g.strokeStyle=stroke;g.strokeText(t,x,y)}g.fillStyle=fill;g.fillText(t,x,y)}
/* ---------- symbol art (all original) ---------- */
function rank(g,k,cx,cy,s,cols){const t=k==='T'?'10':k,z=s*(t.length>1?.6:.78),y=cy+s*.05;g.save();g.font=`${z}px "Abril Fatface", Georgia, serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.shadowColor=cols[1];g.shadowBlur=s*.12;g.strokeStyle=cols[2];g.lineWidth=z*.2;g.strokeText(t,cx,y);g.shadowBlur=0;   // dark rim with a coloured glow
  g.strokeStyle=lg(g,0,cy-s*.4,0,cy+s*.4,['#fff6d8','#e0b44a','#7a4a10']);g.lineWidth=z*.075;g.strokeText(t,cx,y);   // gold inlay
  g.fillStyle=lg(g,0,cy-s*.38,0,cy+s*.38,[cols[0],cols[1],cols[2]]);g.fillText(t,cx,y);
  g.beginPath();g.rect(cx-s*.5,cy-s*.5,s,s*.46);g.clip();g.fillStyle='rgba(255,255,255,.3)';g.fillText(t,cx,y);g.restore()}
const RANKC={star:{A:['#ff9ad8','#c0208a','#3a0628'],K:['#9ae0ff','#2080c0','#06283a'],Q:['#c8a0ff','#6a30c0','#1a0838'],J:['#9affc0','#20a060','#063a1c'],T:['#ffe69a','#c09020','#3a2806']},
  gold:{A:['#ffd27a','#b06010','#3a1a04'],K:['#e0e0e0','#808890','#202428'],Q:['#ffb0a0','#b03a20','#3a0c06'],J:['#c0e0a0','#5a8a30','#1a2a0c'],T:['#d0b090','#7a5030','#2a1808']},
  lant:{A:['#ffe08a','#d09010','#4a2a00'],K:['#ff9a8a','#c02020','#3a0606'],Q:['#ffc8e0','#c04a8a','#3a0a20'],J:['#a0f0d0','#209a70','#063a28'],T:['#ffd0a0','#c06a20','#3a1a06']}};
function drawSym(g,m,k,cx,cy,s,vals){
  g.save();g.lineJoin='round';
  if(m==='ruby'){
    if(k==='-'){g.globalAlpha=.3;g.strokeStyle='#b8243a';g.lineWidth=s*.018;g.beginPath();g.moveTo(cx-s*.4,cy);g.lineTo(cx-s*.16,cy);g.moveTo(cx+s*.16,cy);g.lineTo(cx+s*.4,cy);g.stroke();
      const gw=s*.11,gh=s*.09;g.fillStyle=lg(g,cx-gw,cy-gh,cx+gw,cy+gh,['#ff8a9a','#c01030','#5a0010']);g.beginPath();g.moveTo(cx-gw,cy-gh*.35);g.lineTo(cx-gw*.55,cy-gh);g.lineTo(cx+gw*.55,cy-gh);g.lineTo(cx+gw,cy-gh*.35);g.lineTo(cx,cy+gh*1.2);g.closePath();g.fill();
      g.strokeStyle='#e0b44a';g.lineWidth=s*.01;g.stroke();g.beginPath();g.moveTo(cx-gw,cy-gh*.35);g.lineTo(cx+gw,cy-gh*.35);g.stroke();g.fillStyle='#e0b44a';for(const dx of[-.46,.46]){g.beginPath();g.arc(cx+dx*s,cy,s*.022,0,7);g.fill()}g.globalAlpha=1}
    else if(k==='R7'||k==='B7'){const c=k==='R7'?['#ffd0d0','#ff3a44','#b0000e','#4a0006']:['#d8ecff','#3a90ff','#0c40b0','#04143a'],z=s*.95,y=cy+s*.05;   // dark rim, gold inlay, bright gradient face, top shine
      g.font=`900 ${z}px Georgia, serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
      g.shadowColor=c[1];g.shadowBlur=s*.14;g.strokeStyle=c[3];g.lineWidth=z*.16;g.strokeText('7',cx,y);g.shadowBlur=0;
      g.strokeStyle=lg(g,0,cy-s*.4,0,cy+s*.4,['#fff3c0','#e0b44a','#8a5a10']);g.lineWidth=z*.07;g.strokeText('7',cx,y);
      g.fillStyle=lg(g,0,cy-s*.4,0,cy+s*.4,[c[0],c[1],c[2]]);g.fillText('7',cx,y);
      g.save();g.beginPath();g.rect(cx-s*.5,cy-s*.5,s,s*.42);g.clip();g.fillStyle='rgba(255,255,255,.28)';g.fillText('7',cx,y);g.restore()}
    else if(/^B[123]$/.test(k)){const n=+k[1],bh=s*.2,gap=s*.06,tot=n*bh+(n-1)*gap;for(let i=0;i<n;i++){const y=cy-tot/2+i*(bh+gap);g.fillStyle='#141414';rr(g,cx-s*.42,y,s*.84,bh,bh*.3);g.fill();g.strokeStyle='#e0b44a';g.lineWidth=s*.02;g.stroke();txt(g,'BAR',cx,y+bh/2+1,bh*.72,'#f2d27a',null,'Arial Black, Arial, sans-serif','900')}}
    else if(k==='CH'){g.strokeStyle='#2a7a20';g.lineWidth=s*.05;g.beginPath();g.moveTo(cx-s*.18,cy+s*.05);g.quadraticCurveTo(cx-s*.05,cy-s*.35,cx+s*.1,cy-s*.38);g.moveTo(cx+s*.2,cy+s*.08);g.quadraticCurveTo(cx+s*.15,cy-s*.2,cx+s*.1,cy-s*.38);g.stroke();
      g.fillStyle='#3aa030';g.beginPath();g.ellipse(cx+s*.2,cy-s*.36,s*.14,s*.06,-.4,0,7);g.fill();
      for(const[dx,dy]of[[-.18,.16],[.2,.2]]){g.fillStyle=rg(g,cx+dx*s-s*.05,cy+dy*s-s*.06,s*.2,['#ff8a8a','#d00018','#6a0008']);g.beginPath();g.arc(cx+dx*s,cy+dy*s,s*.17,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(cx+dx*s-s*.06,cy+dy*s-s*.07,s*.04,0,7);g.fill()}}
    else if(k==='W'){g.shadowColor='#ff2050';g.shadowBlur=s*.2;g.beginPath();const pts=[[0,-.42],[.36,-.16],[.24,.36],[-.24,.36],[-.36,-.16]];pts.forEach(([x,y],i)=>i?g.lineTo(cx+x*s,cy+y*s):g.moveTo(cx+x*s,cy+y*s));g.closePath();g.fillStyle=lg(g,cx-s*.3,cy-s*.4,cx+s*.3,cy+s*.4,['#ff9ab0','#e0103a','#7a0018']);g.fill();g.shadowBlur=0;
      g.strokeStyle='rgba(255,220,230,.7)';g.lineWidth=s*.015;g.beginPath();g.moveTo(cx,cy-s*.42);g.lineTo(cx,cy+s*.36);g.moveTo(cx-s*.36,cy-s*.16);g.lineTo(cx+s*.24,cy+s*.36);g.moveTo(cx+s*.36,cy-s*.16);g.lineTo(cx-s*.24,cy+s*.36);g.stroke();
      g.fillStyle='#141414';rr(g,cx-s*.36,cy-s*.06,s*.72,s*.2,s*.05);g.fill();g.strokeStyle='#e0b44a';g.lineWidth=s*.02;g.stroke();txt(g,'WILD',cx,cy+s*.045,s*.15,'#f2d27a',null,'Arial Black, Arial, sans-serif','900')}
  }else if(m==='star'){
    if(/^[AKQJT]$/.test(k))rank(g,k,cx,cy,s,RANKC.star[k]);
    else if(k==='CO'){g.save();g.translate(cx,cy);g.rotate(-.6);g.fillStyle=lg(g,-s*.45,0,s*.2,0,['rgba(120,200,255,0)','rgba(160,220,255,.8)']);g.beginPath();g.moveTo(-s*.48,0);g.quadraticCurveTo(0,-s*.18,s*.14,-s*.12);g.lineTo(s*.14,s*.12);g.quadraticCurveTo(0,s*.18,-s*.48,0);g.fill();g.restore();
      g.fillStyle=rg(g,cx+s*.08,cy-s*.1,s*.18,['#ffffff','#9ad8ff','#2060c0']);g.beginPath();g.arc(cx+s*.12,cy-s*.12,s*.16,0,7);g.fill()}
    else if(k==='PL'){g.fillStyle=rg(g,cx-s*.08,cy-s*.08,s*.32,['#ffd6a0','#e07020','#5a1a06']);g.beginPath();g.arc(cx,cy,s*.26,0,7);g.fill();g.strokeStyle='rgba(255,230,180,.85)';g.lineWidth=s*.035;g.beginPath();g.ellipse(cx,cy,s*.44,s*.12,-.3,0,7);g.stroke();
      g.fillStyle='rgba(90,30,6,.35)';g.fillRect(cx-s*.25,cy-s*.04,s*.5,s*.04)}
    else if(k==='MO'){g.fillStyle=rg(g,cx-s*.05,cy-s*.05,s*.34,['#ffffff','#d8dcf0','#7880a8']);g.beginPath();g.arc(cx,cy,s*.3,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(cx+s*.16,cy-s*.08,s*.26,0,7);g.fill();g.globalCompositeOperation='source-over'}
    else if(k==='GE'){g.shadowColor='#40ffd0';g.shadowBlur=s*.15;star(g,cx,cy,s*.4,s*.16,4);g.fillStyle=lg(g,cx-s*.3,cy-s*.3,cx+s*.3,cy+s*.3,['#c0fff0','#20c0a0','#06503a']);g.fill()}
    else if(k==='W'){g.shadowColor='#fff';g.shadowBlur=s*.25;star(g,cx,cy,s*.46,s*.2,8);g.fillStyle=rg(g,cx,cy,s*.46,['#ffffff','#ffe080','#ff7a20']);g.fill();g.shadowBlur=0;txt(g,'WILD',cx,cy+s*.02,s*.2,'#4a1060','#fff','Arial Black, Arial, sans-serif','900')}
    else if(k==='SC'){for(let i=0;i<3;i++){g.strokeStyle=['#ff7ad8','#9a8cff','#5ad8ff'][i];g.lineWidth=s*.05;g.beginPath();for(let a=0;a<5.5;a+=.1){const r=s*(.05+a*.07);g.lineTo(cx+Math.cos(a+i*2.1)*r,cy+Math.sin(a+i*2.1)*r*.7)}g.stroke()}
      g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,s*.06,0,7);g.fill();txt(g,'BONUS',cx,cy+s*.36,s*.15,'#fff','#6a1a9a','Arial Black, Arial, sans-serif','900')}
  }else if(m==='gold'){
    if(/^[AKQJT]$/.test(k))rank(g,k,cx,cy,s,RANKC.gold[k]);
    else if(k==='NU'){g.fillStyle=rg(g,cx-s*.1,cy-s*.1,s*.4,['#fff6b0','#f2c020','#8a5a00']);g.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=s*(.3+((i*7)%3)*.04);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8)}g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(cx-s*.1,cy-s*.1,s*.05,0,7);g.fill()}
    else if(k==='PI'){g.save();g.translate(cx,cy);g.rotate(-.7);g.fillStyle='#8a5a30';g.fillRect(-s*.035,-s*.1,s*.07,s*.5);g.fillStyle=lg(g,0,-s*.25,0,-s*.05,['#e0e4ea','#7a8088']);g.beginPath();g.moveTo(-s*.42,-s*.02);g.quadraticCurveTo(0,-s*.3,s*.42,-s*.02);g.quadraticCurveTo(0,-s*.18,-s*.42,-s*.02);g.fill();g.restore()}
    else if(k==='LA'){g.fillStyle='#3a2a1a';g.fillRect(cx-s*.2,cy+s*.26,s*.4,s*.06);g.fillRect(cx-s*.2,cy-s*.3,s*.4,s*.06);g.fillStyle=rg(g,cx,cy,s*.24,['#fff8c0','#ffb020','rgba(200,90,0,.6)']);rr(g,cx-s*.17,cy-s*.24,s*.34,s*.5,s*.08);g.fill();
      g.strokeStyle='#2a1a0a';g.lineWidth=s*.025;g.stroke();g.beginPath();g.arc(cx,cy-s*.36,s*.08,Math.PI,0);g.stroke()}
    else if(k==='HO'){g.strokeStyle=lg(g,0,cy-s*.3,0,cy+s*.3,['#e8e8ee','#8a8a96']);g.lineWidth=s*.12;g.lineCap='butt';g.beginPath();g.arc(cx,cy,s*.24,Math.PI*.8,Math.PI*2.2);g.stroke();g.fillStyle='#4a4a54';for(let i=0;i<6;i++){const a=Math.PI*.85+i*(Math.PI*1.3/5);g.beginPath();g.arc(cx+Math.cos(a)*s*.24,cy+Math.sin(a)*s*.24,s*.02,0,7);g.fill()}}
    else if(k==='CA'){g.fillStyle=lg(g,0,cy-s*.1,0,cy+s*.2,['#8a6040','#4a3020']);g.beginPath();g.moveTo(cx-s*.4,cy-s*.08);g.lineTo(cx+s*.4,cy-s*.08);g.lineTo(cx+s*.3,cy+s*.2);g.lineTo(cx-s*.3,cy+s*.2);g.closePath();g.fill();
      g.fillStyle='#f2c020';for(let i=0;i<5;i++){g.beginPath();g.arc(cx-s*.24+i*s*.12,cy-s*.1-(i%2)*s*.05,s*.08,0,7);g.fill()}g.fillStyle='#2a2a2a';for(const x of[-.2,.2]){g.beginPath();g.arc(cx+x*s,cy+s*.26,s*.07,0,7);g.fill()}}
    else if(k==='W'){g.fillStyle=lg(g,0,cy-s*.2,0,cy+s*.2,['#a87040','#6a4020']);rr(g,cx-s*.42,cy-s*.18,s*.84,s*.36,s*.04);g.fill();g.strokeStyle='#3a2010';g.lineWidth=s*.03;g.stroke();g.fillStyle='#d0c0a0';for(const x of[-.36,.36])for(const y of[-.12,.12]){g.beginPath();g.arc(cx+x*s,cy+y*s,s*.02,0,7);g.fill()}
      txt(g,'WILD',cx,cy+s*.02,s*.24,'#ffd040','#3a1a06','Georgia, serif','900')}
    else if(k==='SC'){g.save();g.translate(cx,cy);g.rotate(.35);g.fillStyle=lg(g,-s*.08,0,s*.08,0,['#a00010','#ff3a3a','#a00010']);rr(g,-s*.09,-s*.32,s*.18,s*.56,s*.04);g.fill();g.fillStyle='#e0d0a0';g.fillRect(-s*.09,-s*.04,s*.18,s*.06);
      g.strokeStyle='#5a4a3a';g.lineWidth=s*.02;g.beginPath();g.moveTo(0,-s*.32);g.quadraticCurveTo(s*.12,-s*.42,s*.06,-s*.46);g.stroke();g.fillStyle='#ffe040';star(g,s*.06,-s*.46,s*.07,s*.03,6);g.fill();g.restore();txt(g,'BONUS',cx,cy+s*.38,s*.14,'#ffd040','#3a1a06','Arial Black, Arial, sans-serif','900')}
  }else if(m==='lant'){
    if(/^[AKQJT]$/.test(k))rank(g,k,cx,cy,s,RANKC.lant[k]);
    else if(k==='KO'){g.save();g.translate(cx,cy);g.rotate(-.3);g.fillStyle=lg(g,-s*.3,0,s*.3,0,['#ffffff','#ff8a3a','#ff4a1a']);g.beginPath();g.ellipse(0,0,s*.3,s*.14,0,0,7);g.fill();
      g.beginPath();g.moveTo(-s*.26,0);g.lineTo(-s*.46,-s*.14);g.lineTo(-s*.42,0);g.lineTo(-s*.46,s*.14);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(s*.18,-s*.03,s*.03,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(s*.185,-s*.03,s*.015,0,7);g.fill();g.restore()}
    else if(k==='IN'){g.fillStyle=lg(g,0,cy-s*.2,0,cy+s*.2,['#fff0a0','#f2b820','#8a5a00']);g.beginPath();g.moveTo(cx-s*.4,cy+s*.14);g.quadraticCurveTo(cx-s*.36,cy-s*.12,cx-s*.2,cy-s*.06);g.quadraticCurveTo(cx,cy-s*.3,cx+s*.2,cy-s*.06);g.quadraticCurveTo(cx+s*.36,cy-s*.12,cx+s*.4,cy+s*.14);g.closePath();g.fill();g.strokeStyle='#7a4a00';g.lineWidth=s*.02;g.stroke()}
    else if(k==='FA'){for(let i=0;i<7;i++){const a=Math.PI*1.15+i*(Math.PI*.7/6);g.fillStyle=i%2?'#c02020':'#e04040';g.beginPath();g.moveTo(cx,cy+s*.2);g.arc(cx,cy+s*.2,s*.44,a,a+Math.PI*.7/6);g.closePath();g.fill()}g.strokeStyle='#f2c14e';g.lineWidth=s*.02;g.beginPath();g.arc(cx,cy+s*.2,s*.44,Math.PI*1.15,Math.PI*1.85);g.stroke()}
    else if(k==='LO'){for(let i=0;i<6;i++){g.save();g.translate(cx,cy+s*.06);g.rotate(-1.2+i*.48);g.fillStyle=lg(g,0,-s*.36,0,0,['#ffd0e8','#e0508a']);g.beginPath();g.ellipse(0,-s*.18,s*.08,s*.2,0,0,7);g.fill();g.restore()}g.fillStyle='#f2c14e';g.beginPath();g.arc(cx,cy+s*.06,s*.07,0,7);g.fill()}
    else if(k==='W'){g.fillStyle=rg(g,cx,cy,s*.42,['#ff5a3a','#c01010','#6a0606']);g.beginPath();g.arc(cx,cy,s*.38,0,7);g.fill();g.strokeStyle='#f2c14e';g.lineWidth=s*.04;g.stroke();txt(g,'WILD',cx,cy+s*.02,s*.2,'#ffe08a','#4a0606','Georgia, serif','900')}
    else if(k==='LANT'){g.fillStyle='#3a1a06';g.fillRect(cx-s*.12,cy-s*.42,s*.24,s*.07);g.fillRect(cx-s*.12,cy+s*.33,s*.24,s*.07);
      g.shadowColor='#ffb040';g.shadowBlur=s*.25;g.fillStyle=rg(g,cx,cy,s*.4,['#fff0a0','#ff6a20','#a00a0a']);g.beginPath();g.ellipse(cx,cy,s*.33,s*.36,0,0,7);g.fill();g.shadowBlur=0;
      g.strokeStyle='rgba(90,10,0,.5)';g.lineWidth=s*.015;for(const dx of[-.18,0,.18]){g.beginPath();g.ellipse(cx,cy,Math.abs(dx)*s+.01,s*.36,0,0,7);g.stroke()}
      g.strokeStyle='#f2c14e';g.lineWidth=s*.02;g.beginPath();g.moveTo(cx,cy+s*.4);g.lineTo(cx,cy+s*.48);g.stroke();
      if(vals!=null){const t=typeof vals==='number'?shortN(vals):vals;txt(g,t,cx,cy+s*.02,s*(t.length>5?.16:t.length>3?.2:.26),'#fff','#5a0606','Arial Black, Arial, sans-serif','900')}}
  }
  g.restore()}
/* atlases: one sharp and one motion-blurred copy of every symbol, so spinning reels draw fast */
/* ---------- shared sprites, drawn once ---------- */
const FONT_T='"Abril Fatface", Georgia, serif',FONT_U='Outfit, Arial, sans-serif';
const fontOK=()=>{try{return!!document.fonts&&document.fonts.check('40px "Abril Fatface"')}catch(e){return false}};
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const SPR={};
const spr=(k,f)=>SPR[k]||(SPR[k]=f());
const glowSpr=col=>spr('g'+col,()=>{const c=mkC(128,128),g=c.getContext('2d');g.fillStyle=rg(g,64,64,64,[rgba(col,.95),rgba(col,.4),rgba(col,0)]);g.fillRect(0,0,128,128);return c});
const coinSpr=()=>spr('coin',()=>{const c=mkC(72,72),g=c.getContext('2d');
  g.fillStyle=lg(g,0,0,72,72,['#fff4b0','#e8a810','#8a5200','#f2c84a']);g.beginPath();g.arc(36,36,34,0,7);g.fill();
  g.fillStyle=rg(g,28,26,32,['#fffbe0','#f6cf3a','#b07400']);g.beginPath();g.arc(36,36,26,0,7);g.fill();
  g.strokeStyle='rgba(120,70,0,.6)';g.lineWidth=2;g.stroke();g.fillStyle='#c98a06';star(g,36,37,15,6.5,5);g.fill();g.fillStyle='#fff3b8';star(g,35,35,13,5.5,5);g.fill();
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(26,22,10,5,-.6,0,7);g.fill();return c});
const raysSpr=col=>spr('r'+col,()=>{const S=900,c=mkC(S,S),g=c.getContext('2d');g.translate(S/2,S/2);
  for(let i=0;i<20;i++){g.rotate(Math.PI*2/20);g.fillStyle=i%2?rgba(col,.55):'rgba(255,255,255,.28)';g.beginPath();g.moveTo(0,0);g.lineTo(S*.7,-S*.07);g.lineTo(S*.7,S*.07);g.closePath();g.fill()}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.fillStyle=rg(g,S/2,S/2,S/2,['rgba(0,0,0,1)','rgba(0,0,0,.6)','rgba(0,0,0,0)']);g.fillRect(0,0,S,S);return c});
const bulbSpr=(col,on)=>spr('b'+col+on,()=>{const c=mkC(36,36),g=c.getContext('2d');if(on){g.fillStyle=rg(g,18,18,18,[rgba('#ffffff',1),rgba(col,.85),rgba(col,0)]);g.fillRect(0,0,36,36)}
  g.fillStyle=on?'#fffbe8':rgba(col,.35);g.beginPath();g.arc(18,18,on?5:4,0,7);g.fill();if(!on){g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1;g.stroke()}return c});
const sparkSpr=()=>spr('spark',()=>{const c=mkC(48,48),g=c.getContext('2d');g.fillStyle=rg(g,24,24,24,['rgba(255,255,255,1)','rgba(255,240,190,.5)','rgba(255,220,120,0)']);g.fillRect(0,0,48,48);g.fillStyle='#fff';star(g,24,24,22,2.2,4);g.fill();return c});
/* ---------- symbol atlas: every symbol drawn once (with a drop shadow and a top sheen), plus a motion-blurred copy ---------- */
const ATL={};
function atlas(id,cw,ch){const fk=fontOK(),k=id+cw+'x'+ch+fk;if(ATL[k])return ATL[k];const m=S[id],keys=[...new Set(m.strips.flat().concat(m.fstrips?m.fstrips.flat():[]))].filter(x=>x!=='-'||m.kind==='classic');
  const one=s=>{const t=mkC(cw,ch),g=t.getContext('2d'),sz=Math.min(cw,ch)*.9;drawSym(g,id,s,cw/2,ch/2-2,sz);
    if(s!=='-'){const d=Math.max(2,sz*.022),mask=col=>{const m=mkC(cw,ch),q=m.getContext('2d');q.drawImage(t,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,cw,ch);return m};
      const rim=(col,dx,dy,a)=>{const m=mask(col),q=m.getContext('2d');q.globalCompositeOperation='destination-out';q.drawImage(t,dx,dy);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.drawImage(m,0,0);g.globalAlpha=1};
      rim('#fff',d,d,.55);rim('#000',-d,-d,.4);   // bevel: a light rim on the top-left edges, a dark one bottom-right
      g.globalCompositeOperation='source-atop';g.fillStyle=lg(g,0,ch*.12,0,ch*.6,['rgba(255,255,255,.3)','rgba(255,255,255,.06)','rgba(255,255,255,0)']);g.fillRect(0,0,cw,ch*.52);g.globalCompositeOperation='source-over'}
    const o=mkC(cw,ch),q=o.getContext('2d');if(s!=='-'){q.shadowColor='rgba(0,0,0,.55)';q.shadowBlur=ch*.07;q.shadowOffsetY=ch*.035}q.drawImage(t,0,0);return o};
  const tiles=keys.map(one);
  const sharp=mkC(cw*keys.length,ch),blur=mkC(cw*keys.length,ch),gs=sharp.getContext('2d'),gb=blur.getContext('2d');
  tiles.forEach((t,i)=>{gs.drawImage(t,i*cw,0);gb.save();gb.beginPath();gb.rect(i*cw,0,cw,ch);gb.clip();for(let j=-7;j<=7;j++){gb.globalAlpha=.1;gb.drawImage(t,i*cw,j*ch*.032,cw,ch*1.08)}gb.restore()});
  return ATL[k]={keys,idx:Object.fromEntries(keys.map((s,i)=>[s,i])),sharp,blur,cw,ch,tiles}}
/* Ruby Sevens backdrop: a faint diamond lattice with small cut rubies at the joins */
function rubyBack(g){const sx=96,sy=64;
  g.strokeStyle='rgba(255,90,120,.12)';g.lineWidth=2;g.beginPath();for(let x=-sx*14;x<W*2;x+=sx){g.moveTo(x,0);g.lineTo(x+H*sx/2/sy,H);g.moveTo(x,0);g.lineTo(x-H*sx/2/sy,H)}g.stroke();
  for(let y=0;y<=H;y+=sy)for(let x=(y/sy%2)*sx/2;x<=W;x+=sx){const r=7;g.fillStyle=rg(g,x-2,y-2,r*1.6,['rgba(255,170,185,.55)','rgba(200,20,50,.4)','rgba(90,0,16,.15)']);g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fill();g.strokeStyle='rgba(224,180,74,.35)';g.lineWidth=1;g.stroke()}}
/* each machine's scenery behind the reels, painted once */
const prand=seed=>{let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647};
function backdrop(id,g){const th=TH[id],R=prand(id.length*977+13);
  g.fillStyle=lg(g,0,0,0,H,[th.bg[0],th.bg[1]]);g.fillRect(0,0,W,H);
  if(id==='ruby'){g.fillStyle=lg(g,0,0,W,0,['rgba(0,0,0,.35)','rgba(0,0,0,0)','rgba(0,0,0,.35)']);for(let x=0;x<W;x+=80){g.fillRect(x,0,40,H)}rubyBack(g)}
  if(id==='star'){for(let i=0;i<34;i++){const x=R()*W,y=R()*H,r=80+R()*260,c=['#7a3cff','#ff3cb4','#2a8cff','#40e0ff'][i%4];g.fillStyle=rg(g,x,y,r,[rgba(c,.16),rgba(c,0)]);g.fillRect(x-r,y-r,r*2,r*2)}
    for(let i=0;i<420;i++){const x=R()*W,y=R()*H,z=R();g.fillStyle=`rgba(255,255,255,${.25+z*.6})`;g.fillRect(x,y,z>.92?2.4:1.2,z>.92?2.4:1.2)}
    const px=1150,py=96;g.fillStyle=rg(g,px-20,py-24,90,['#ffd6a8','#c05a2a','#2a0a20']);g.beginPath();g.arc(px,py,62,0,7);g.fill();g.strokeStyle='rgba(255,220,180,.6)';g.lineWidth=5;g.beginPath();g.ellipse(px,py,112,22,-.3,0,7);g.stroke()}
  if(id==='gold'){for(let x=0;x<W;x+=72){g.fillStyle=lg(g,x,0,x+72,0,['#3a2410','#5a3a1a','#4a2e14']);g.fillRect(x,0,70,H);g.strokeStyle='rgba(20,10,0,.35)';g.lineWidth=1.5;for(let j=0;j<6;j++){const ox=x+8+R()*54;g.beginPath();g.moveTo(ox,0);g.bezierCurveTo(ox+R()*10-5,H*.3,ox+R()*10-5,H*.7,ox,H);g.stroke()}g.fillStyle='#120802';g.fillRect(x+70,0,2,H)}
    for(const y of[96,612]){g.fillStyle=lg(g,0,y-14,0,y+14,['#2a1a0a','#6a4422','#2a1a0a']);g.fillRect(0,y-14,W,28);g.fillStyle='#b88a4a';for(let x=30;x<W;x+=144){g.beginPath();g.arc(x,y,4,0,7);g.fill()}}
    g.fillStyle=rg(g,W/2,0,W*.7,['rgba(255,200,90,.3)','rgba(255,160,40,0)']);g.fillRect(0,0,W,H)}
  if(id==='lant'){g.strokeStyle='rgba(255,190,90,.08)';g.lineWidth=3;for(let i=0;i<18;i++){const x=R()*W,y=R()*H,r=30+R()*70;g.beginPath();g.arc(x,y,r,R()*3,R()*3+3.5);g.stroke();g.beginPath();g.arc(x+r*.4,y,r*.5,0,3.5);g.stroke()}
    for(const lx of[46,W-46]){g.strokeStyle='rgba(60,10,0,.9)';g.lineWidth=2;g.beginPath();g.moveTo(lx,120);g.lineTo(lx,560);g.stroke()}
    g.strokeStyle='rgba(242,193,78,.18)';g.lineWidth=2;for(let x=0;x<W;x+=40){g.strokeRect(x+6,H-34,28,28);g.strokeRect(x+13,H-27,14,14)}}
  g.fillStyle=rg(g,W/2,H*.48,W*.62,['rgba(255,255,255,.07)','rgba(0,0,0,0)','rgba(0,0,0,.55)']);g.fillRect(0,0,W,H)}
/* each symbol's win animation: wilds burst with rays, bonus symbols wobble and sparkle, top pays pulse with a shine, bars and cherries shake, card ranks bounce */
const symKind=s=>s==='W'?'wild':s==='SC'||s==='LANT'?'scat':/^[AKQJT]$/.test(s)?'rank':/^B[123]$/.test(s)||s==='CH'?'shake':'high';
const SHN=mkC(260,160),SHG=SHN.getContext('2d');   // scratch canvas for the shine sweep
/* ---------- the screen ---------- */
const REEL_GAP=8,CH=144,Y0=134;
class Screen{
  constructor(canvas,id,hooks){this.c=canvas;this.g=canvas.getContext('2d');this.hooks=hooks||{};this.coins=[];this.sparks=[];this.set(id);this.loop=this.loop.bind(this);this.raf=requestAnimationFrame(this.loop)}
  set(id){this.id=id;this.m=S[id];this.th=TH[id];const cl=this.m.kind==='classic';this.cols=this.m.reels;this.cw=cl?250:186;this.ch=CH;
    this.x0=Math.round((W-this.cw*this.cols-(this.cols-1)*REEL_GAP)/2);this.y0=Y0;this.rw=this.cw*this.cols+(this.cols-1)*REEL_GAP;this.rh=this.ch*3;this.A=atlas(id,this.cw,this.ch);
    this.strips=this.m.strips;this.pos=this.m.strips.map(s=>Math.floor(Math.random()*s.length));this.sp=this.pos.map(()=>null);this.grid=null;this.vals=null;this.bounce={};
    this.win=0;this.winShow=0;this.msg=this.th.sub;this.hl=null;this.mode='base';this.fs=null;this.hold=null;this.cel=null;this.coins=[];this.dim=null;this.fast=false;this.t0=performance.now();this.busy=false;this.anti=-1;this.ld=0;this.ST=null;this.hlT=0}
  destroy(){cancelAnimationFrame(this.raf);this.dead=true}
  wait(ms){return new Promise(r=>setTimeout(r,this.fast?Math.min(ms,90):ms))}
  cellXY(r,k){return[this.x0+r*(this.cw+REEL_GAP),this.y0+k*this.ch]}
  // which reel the anticipation slow-down starts on (two bonus symbols showing, lanterns piling up, two sevens on the line), or -1
  anticFrom(grid){const id=this.id;let c=0;if(!grid)return-1;
    if(id==='star'){for(let r=0;r<this.cols-1;r++){c+=grid[r].filter(s=>s==='SC').length;if(c>=2)return r+1}}
    else if(id==='gold'){if(grid[0].includes('SC')&&grid[2].includes('SC'))return 3}
    else if(id==='lant'){for(let r=1;r<this.cols-1;r++){c=0;for(let q=0;q<=r;q++)c+=grid[q].filter(s=>s==='LANT').length;if(c>=4)return r+1}}
    else if(id==='ruby'){const hi=s=>/^(R7|B7|W)$/.test(s);if(hi(grid[0][1])&&hi(grid[1][1]))return 2}
    return-1}
  // spin the reels to the outcome's stops; resolves when every reel has landed
  spinTo(stops,grid,vals,strips){this.strips=strips||this.m.strips;this.grid=null;this.vals=null;this.hl=null;const now=performance.now(),cl=this.m.kind==='classic',af=this.fast?-1:this.anticFrom(grid);this.anti=af;
    return new Promise(res=>{let left=this.cols,last=0;this.sp=stops.map((st,r)=>{const L=this.strips[r].length,p0=((this.pos[r]%L)+L)%L,ex=af>=0&&r>=af?r-af+1:0,turns=(this.fast?1:2)+r*(cl?1:.6)+ex*2.2,dist=((p0-st)%L+L)%L+Math.round(turns)*L,
        dur=this.fast?260+r*60:(cl?750:620)+r*(cl?380:170)+ex*1150;last=Math.max(last,dur);return{p0,dist,dur,t0:now,ex,done:()=>{left--;if(!left){this.grid=grid;this.vals=vals||null;this.anti=-1;res()}}}});
      SND('spin',{n:this.cols,fast:this.fast,ms:last+200})})}
  loop(now){if(this.dead)return;this.raf=requestAnimationFrame(this.loop);let moving=false;
    for(let r=0;r<this.cols;r++){const s=this.sp[r];if(!s)continue;moving=true;const tt=now-s.t0;let x=tt/s.dur;if(x>=1)x=1;
      const e=x<1?1-Math.pow(1-x,s.ex?4:3):1,wind=tt<130&&!this.fast?.28*Math.sin(tt/130*Math.PI):0,L=this.strips[r].length;this.pos[r]=s.p0-s.dist*e+wind;s.v=x<1?(s.ex?4:3)*Math.pow(1-x,s.ex?3:2)*s.dist/s.dur*1000:0;
      if(x>=1){this.pos[r]=((s.p0-s.dist)%L+L)%L;this.sp[r]=null;SND('stop',{r});this.bounce[r]=now;const P=Math.round(this.pos[r]);for(let k=0;k<3;k++){if(/^(W|SC|LANT)$/.test(this.strips[r][(P+k)%L])){const[cx,cy]=this.cellXY(r,k);for(let i=0;i<10;i++){const a=Math.random()*7,v=1.5+Math.random()*4;this.sparks.push({x:cx+this.cw/2,y:cy+this.ch/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,z:10+Math.random()*22})}}}s.done()}}
    if(this.winShow<this.win)this.winShow=Math.min(this.win,this.winShow+Math.max(1,(this.win-this.winShow)*.08,this.win/90));
    const live=moving||((now-this.t0)/1000)%5<1.15||this.cel||this.coins.length||this.sparks.length||this.hl||this.winShow<this.win||this.mode!=='base';
    if(!live&&now-this.ld<66)return;this.ld=now;this.draw(now)}
  /* the parts of the screen that never move: scenery, title, the reel window's frame, reel backs, glass and the meter boxes */
  statics(){const fk=fontOK();if(this.ST&&this.ST.fk===fk)return this.ST;const th=this.th,c=mkC(W,H),g=c.getContext('2d');backdrop(this.id,g);
    const hold=this.m.kind==='hold',ty=hold?60:58,ts=hold?50:64;g.font=`${ts}px ${FONT_T}`;const tw=g.measureText(th.title).width;
    // title plate
    g.save();g.shadowColor=th.glow;g.shadowBlur=30;g.fillStyle='rgba(0,0,0,.45)';rr(g,W/2-tw/2-40,ty-ts*.62,tw+80,ts*1.2,ts*.6);g.fill();g.restore();
    g.strokeStyle=lg(g,0,ty-ts*.6,0,ty+ts*.6,['#fff3c0',th.frame,'#6a4a10']);g.lineWidth=3;rr(g,W/2-tw/2-40,ty-ts*.62,tw+80,ts*1.2,ts*.6);g.stroke();
    g.save();g.font=`${ts}px ${FONT_T}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor=th.glow;g.shadowBlur=26;g.strokeStyle='#1a0606';g.lineWidth=ts*.16;g.strokeText(th.title,W/2,ty+3);g.shadowBlur=0;
    g.strokeStyle=lg(g,0,ty-ts/2,0,ty+ts/2,['#fff6d0','#e0b44a','#8a5a10']);g.lineWidth=ts*.06;g.strokeText(th.title,W/2,ty+3);g.fillStyle=lg(g,0,ty-ts/2,0,ty+ts/2,['#fffbe8','#ffe08a',th.frame]);g.fillText(th.title,W/2,ty+3);g.restore();
    const tmw=Math.ceil(tw+60),tmh=Math.ceil(ts*1.5),tm=mkC(tmw,tmh),tmg=tm.getContext('2d');tmg.font=`${ts}px ${FONT_T}`;tmg.textAlign='center';tmg.textBaseline='middle';tmg.fillStyle='#fff';tmg.fillText(th.title,tmw/2,tmh/2+3);
    const tsc=mkC(tmw,tmh);   // the logo's shimmer: the title's own shape, a light band runs through it now and then
    const orn={ruby:'R7',star:'W',gold:'NU'}[this.id];if(orn)for(const sx of[-1,1]){const ox=W/2+sx*(tw/2+86);g.drawImage(glowSpr(th.glow),ox-60,ty-60,120,120);drawSym(g,this.id,orn,ox,ty+2,80)}
    if(hold){[['GRAND','#ff4a4a'],['MAJOR','#ff9a20'],['MINOR','#3aa8ff'],['MINI','#46e07a']].forEach(([n,col],i)=>{const[bx,by]=this.plaque(i);g.save();g.shadowColor=col;g.shadowBlur=18;g.fillStyle='rgba(0,0,0,.7)';rr(g,bx,by,180,68,14);g.fill();g.restore();
      g.strokeStyle=lg(g,0,by,0,by+68,['#fff',col,rgba(col,.6)]);g.lineWidth=3;rr(g,bx,by,180,68,14);g.stroke();txt(g,n,bx+90,by+18,17,col,null,FONT_U,'800')})}
    // reel window frame: shadow, a bevelled gold border, inner lip, corner gems
    const fx=this.x0-24,fy=this.y0-20,fw=this.rw+48,fh=this.rh+40;
    g.save();g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=40;g.shadowOffsetY=12;g.fillStyle='#000';rr(g,fx,fy,fw,fh,24);g.fill();g.restore();
    g.fillStyle=lg(g,0,fy,0,fy+fh,['#fff3c0',th.frame,'#5a3a08',th.frame,'#fff0b0']);rr(g,fx,fy,fw,fh,24);g.fill();
    g.fillStyle=lg(g,0,fy,0,fy+fh,['#3a2406','#120a02']);rr(g,fx+7,fy+7,fw-14,fh-14,18);g.fill();
    g.strokeStyle='rgba(255,240,200,.55)';g.lineWidth=1.5;rr(g,fx+1.5,fy+1.5,fw-3,fh-3,23);g.stroke();
    for(const[cx,cy]of[[fx+6,fy+6],[fx+fw-6,fy+6],[fx+6,fy+fh-6],[fx+fw-6,fy+fh-6]]){g.fillStyle=rg(g,cx-3,cy-3,16,['#fff','#ffe08a',th.frame,'#3a2406']);g.beginPath();g.arc(cx,cy,12,0,7);g.fill();g.fillStyle=rg(g,cx-2,cy-2,8,['#fff',th.glow,rgba(th.glow,.4)]);g.beginPath();g.arc(cx,cy,6,0,7);g.fill()}
    // reel backs: a curved drum each, dark metal bars between them
    for(let r=0;r<this.cols;r++){const[x,y]=this.cellXY(r,0);g.fillStyle=lg(g,0,y,0,y+this.rh,[th.reel[2],th.reel[0],th.reel[1],th.reel[0],th.reel[2]]);g.fillRect(x,y,this.cw,this.rh);
      if(r){g.fillStyle=lg(g,x-REEL_GAP,0,x,0,['#2a1a06','#c9a24a','#2a1a06']);g.fillRect(x-REEL_GAP,y,REEL_GAP,this.rh)}}
    const gl=mkC(this.rw,this.rh),q=gl.getContext('2d');   // glass, drawn over the reels every frame
    for(let r=0;r<this.cols;r++){const x=r*(this.cw+REEL_GAP);q.fillStyle=lg(q,0,0,0,this.rh,['rgba(0,0,0,.62)','rgba(0,0,0,.12)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,.12)','rgba(0,0,0,.62)']);q.fillRect(x,0,this.cw,this.rh);
      q.fillStyle=lg(q,x,0,x+this.cw,0,['rgba(0,0,0,.28)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,.28)']);q.fillRect(x,0,this.cw,this.rh)}
    q.fillStyle=lg(q,0,0,this.rw,this.rh,['rgba(255,255,255,.13)','rgba(255,255,255,.02)','rgba(255,255,255,0)','rgba(255,255,255,.04)']);q.beginPath();q.moveTo(0,0);q.lineTo(this.rw*.55,0);q.lineTo(this.rw*.3,this.rh);q.lineTo(0,this.rh);q.closePath();q.fill();
    q.fillStyle='rgba(255,255,255,.08)';q.fillRect(0,0,this.rw,3);
    // meter strip
    const by=600;g.fillStyle=lg(g,0,by-6,0,H,['rgba(0,0,0,.55)','rgba(0,0,0,.85)']);g.fillRect(0,by-6,W,H-by+6);g.fillStyle=lg(g,0,0,W,0,[rgba(th.frame,0),th.frame,rgba(th.frame,0)]);g.fillRect(0,by-6,W,2);
    const box=(lab,x,w,col)=>{g.fillStyle=lg(g,0,by+8,0,by+86,['#6a6050','#1a1814','#4a4234']);rr(g,x-3,by+7,w+6,80,15);g.fill();
      g.fillStyle='#000';rr(g,x,by+10,w,74,12);g.fill();g.fillStyle=lg(g,0,by+10,0,by+30,[rgba(col,.5),rgba(col,.18)]);g.beginPath();g.roundRect(x,by+10,w,20,[12,12,0,0]);g.fill();
      txt(g,lab,x+w/2,by+20.5,13,'#fff',null,FONT_U,'800');g.globalAlpha=.08;g.fillStyle=col;for(let i=0;i<w-16;i+=4)g.fillRect(x+8+i,by+36,2,44);g.globalAlpha=1};
    box('CREDIT',36,280,'#ff8a6a');box('BET',332,170,'#ffd23b');box('WIN',W-316,280,'#46e07a');
    // where the chasing bulbs sit round the frame
    const bl=[],per=2*(fw+fh),n=Math.round(per/34);for(let i=0;i<n;i++){let d=i/n*per,x,y;if(d<fw){x=fx+d;y=fy}else if((d-=fw)<fh){x=fx+fw;y=fy+d}else if((d-=fh)<fw){x=fx+fw-d;y=fy+fh}else{d-=fw;x=fx;y=fy+fh-d}bl.push([x,y])}
    return this.ST={fk,c,glass:gl,bulbs:bl,by,tm,tsc,tmx:W/2-tmw/2,tmy:ty-tmh/2}}
  // the status text between the Bet and Win boxes: broken over two lines and made smaller until it fits, so it never runs into a box
  say(g,t,x,y,w){const k=t+'|'+fontOK();if(this.sk!==k){this.sk=k;const f=z=>{g.font=`700 ${z}px ${FONT_U}`},fit=(L,z)=>{f(z);return L.every(l=>g.measureText(l).width<=w)};let best=[[t],19];
      if(!fit([t],19)){const cut=[...t.matchAll(/ · |[ ]/g)].map(m=>[m.index,m[0].length]).sort((a,b)=>Math.abs(a[0]-t.length/2)-Math.abs(b[0]-t.length/2)),mid=cut.filter(c=>c[1]===3)[0],two=mid&&Math.abs(mid[0]-t.length/2)<t.length*.25?mid:cut[0],L=two?[t.slice(0,two[0]),t.slice(two[0]+two[1])]:[t];let z=19;while(z>11&&!fit(L,z))z--;best=[L,z]}this.sl=best}
    const[L,z]=this.sl;L.forEach((l,i)=>txt(g,l,x,y+(i-(L.length-1)/2)*(z+6),z,'#f6e7b8',null,FONT_U,'700'))}
  // payline numbers: odd lines on the left, even on the right, spread down the row their line starts (or ends) in, never on top of each other
  tags(){if(this.tg&&this.tgm===this.m)return this.tg;const N={},T=this.m.lines.map((ln,i)=>{const s=i%2,r=ln[s?ln.length-1:0],k=s+'|'+r;N[k]=(N[k]||0)+1;return[s,r,N[k]-1,k]});this.tgm=this.m;return this.tg=T.map(([s,r,q,k])=>[s,r,q,N[k]])}
  plaque(i){return[i<2?36+i*196:W-216-(i-2)*196,18]}
  draw(now){const g=this.g,th=this.th,t=(now-this.t0)/1000,ST=this.statics(),by=ST.by;g.drawImage(ST.c,0,0);
    // drifting sparkle in the scenery
    if(this.id==='star'){for(let i=0;i<40;i++){const x=(i*397)%W,y=(i*211)%H,a=Math.abs(Math.sin(t*.9+i*1.3));if(a<.55)continue;g.globalAlpha=(a-.55)*2;g.drawImage(sparkSpr(),x-8,y-8,16,16)}g.globalAlpha=1}
    if(this.id==='lant'){for(let i=0;i<8;i++){const x=(i<4?46:W-46)+Math.sin(t*.9+i)*3,y=170+(i%4)*112+Math.sin(t*1.2+i)*5;g.globalAlpha=.6+.2*Math.sin(t*2+i);g.drawImage(glowSpr('#ff9a30'),x-34,y-34,68,68);g.globalAlpha=1;g.fillStyle='#d0201a';g.beginPath();g.ellipse(x,y,9,12,0,0,7);g.fill();g.fillStyle='#ffd040';g.fillRect(x-5,y-14,10,3);g.fillRect(x-5,y+11,10,3)}}
    if(this.id==='gold'){for(let i=0;i<26;i++){const x=(i*277)%W,y=H-((t*22+i*97)%H),a=.4+.4*Math.sin(t*3+i);g.globalAlpha=a;g.fillStyle='#ffd870';g.fillRect(x,y,2.5,2.5)}g.globalAlpha=1}
    if(this.id==='ruby'){for(let i=0;i<22;i++){const x=(i*487+90)%W,y=(i*263+40)%H,a=Math.sin(t*1.3+i*1.7);if(a<.3)continue;g.globalAlpha=a;g.drawImage(sparkSpr(),x-10,y-10,20,20)}g.globalAlpha=1}
    if(this.mode==='fs'){g.fillStyle='rgba(140,70,255,.16)';g.fillRect(0,0,W,H)}
    if(this.m.kind==='hold'){const J=this.m.jack,bet=this.hooks.bet?this.hooks.bet():10;[J.GRAND,J.MAJOR,J.MINOR,J.MINI].forEach((x,i)=>{const[bx,b2]=this.plaque(i);txt(g,fmtN(x*bet),bx+90,b2+46,26,'#fff',null,FONT_U,'800')})}
    // bulbs chase round the frame (faster and in a sweep while a big moment plays)
    const hot=!!this.cel||this.anti>=0,ph=Math.floor(t*(hot?14:5));ST.bulbs.forEach(([x,y],i)=>{const on=hot?((i+ph)%4<2):((i+ph)%3===0);g.drawImage(bulbSpr(th.glow,on),x-18,y-18)});
    for(let r=0;r<this.cols;r++){const[x,y]=this.cellXY(r,0);g.save();g.beginPath();g.rect(x,y,this.cw,this.rh);g.clip();
      g.drawImage(ST.c,x,y,this.cw,this.rh,x,y,this.cw,this.rh);
      const moving=!!this.sp[r],A=this.A,src=moving&&this.sp[r].v>4?A.blur:A.sharp,ta=this.bounce[r]?now-this.bounce[r]:999,dy=ta<420?15*Math.exp(-ta/90)*Math.sin(ta/52):0;
      if(moving||!this.grid){const L=this.strips[r].length,p=this.pos[r],i0=Math.floor(p),fr=p-i0;
        for(let k=-1;k<4;k++){const s=this.strips[r][(((i0+k)%L)+L)%L];if(this.bare)break;const yy=y+(k-fr)*this.ch+(moving?0:dy),ai=A.idx[s];if(ai==null)continue;
          const pop=!moving&&ta<380&&/^(W|SC|LANT)$/.test(s)?1+.22*Math.sin(Math.min(1,ta/380)*Math.PI):1;   // a wild or bonus symbol pops as it lands
          if(pop>1){g.globalAlpha=.6*(1-ta/380);g.drawImage(glowSpr(th.glow),x+this.cw/2-this.ch*.8,yy+this.ch/2-this.ch*.8,this.ch*1.6,this.ch*1.6);g.globalAlpha=1}
          const w=this.cw*pop,h=this.ch*pop;g.drawImage(src,ai*A.cw,0,A.cw,A.ch,x+(this.cw-w)/2,yy+(this.ch-h)/2,w,h)}
        if(this.anti>=0&&r>=this.anti&&moving){g.fillStyle=rgba(th.glow,.12+.08*Math.sin(t*14));g.fillRect(x,y,this.cw,this.rh)}}
      else{
        for(let k=0;k<3;k++){const s=this.grid[r][k];const yy=y+k*this.ch+dy,cx=x+this.cw/2,cy=yy+this.ch/2;const isHot=this.hl&&this.hl.cells.some(c=>c[0]===r&&c[1]===k),dimmed=(this.hl&&!isHot)||(this.dim&&this.dim(r,k));
          g.save();const kd=isHot?this.hotFx(g,s,cx,cy,now):null;
          if(s==='LANT'&&this.vals){const v=this.vals[r*3+k];const bet=this.hooks.bet?this.hooks.bet():1;drawSym(g,this.id,'LANT',cx,cy,Math.min(this.cw,this.ch)*.9,typeof v==='number'?v*bet:v)}
          else if(!(s==='-'&&A.idx['-']==null)){const ai=A.idx[s];if(ai!=null){g.drawImage(A.sharp,ai*A.cw,0,A.cw,A.ch,cx-this.cw/2,cy-this.ch/2,this.cw,this.ch);if(kd&&kd!=='rank')this.shine(g,ai,cx,cy,now)}}
          g.restore();
          if(kd==='high'||kd==='scat'||kd==='wild'){const ht=(now-this.hlT)/1000;for(let i=0;i<3;i++){const a=ht*2.6+i*2.09,z=14+6*Math.sin(ht*7+i);g.drawImage(sparkSpr(),cx+Math.cos(a)*this.ch*.44-z/2,cy+Math.sin(a)*this.ch*.36-z/2,z,z)}}
          if(dimmed){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,y+k*this.ch,this.cw,this.ch)}}}
      // a quick flash as each reel stops
      if(ta<220){const f=1-ta/220;g.fillStyle=`rgba(255,250,230,${.16*f})`;g.fillRect(x,y,this.cw,this.rh);g.fillStyle=lg(g,0,y+this.rh-30,0,y+this.rh,['rgba(255,255,255,0)',`rgba(255,240,200,${.55*f})`]);g.fillRect(x,y+this.rh-30,this.cw,30)}
      g.restore()}
    g.drawImage(ST.glass,this.x0,this.y0);
    {const ph=(t%5)/1.1;if(ph<1&&!this.cel){const q=ST.tsc.getContext('2d'),w=ST.tsc.width,h=ST.tsc.height,bx=ph*(w+160)-120;q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.fillStyle=lg(q,bx,0,bx+120,h,['rgba(255,255,255,0)','rgba(255,255,235,.9)','rgba(255,255,255,0)']);q.fillRect(0,0,w,h);
      q.globalCompositeOperation='destination-in';q.drawImage(ST.tm,0,0);g.globalCompositeOperation='lighter';g.drawImage(ST.tsc,ST.tmx,ST.tmy);g.globalCompositeOperation='source-over'}}
    // anticipation: the reels still turning get a pulsing frame and glow ("one more bonus...")
    if(this.anti>=0){const a=.55+.45*Math.sin(t*14);for(let r=this.anti;r<this.cols;r++){if(!this.sp[r])continue;const[x,y]=this.cellXY(r,0);g.globalCompositeOperation='lighter';g.globalAlpha=.3*a;g.drawImage(glowSpr(th.glow),x-40,y-30,this.cw+80,this.rh+60);g.globalAlpha=1;g.globalCompositeOperation='source-over';
      for(const[w,c]of[[14,rgba(th.glow,.25*a)],[6,rgba(th.glow,.8)],[2,'#fff']]){g.strokeStyle=c;g.lineWidth=w;rr(g,x+2,y+2,this.cw-4,this.rh-4,12);g.stroke()}}}
    // win: the line drawn as a glowing band, a frame on every winning symbol, the amount in a tag
    if(this.hl){const col=this.hl.col;
      if(this.hl.line!=null&&this.m.lines){const ln=this.m.lines[this.hl.line],pts=[[this.x0-14,this.cellXY(0,ln[0])[1]+this.ch/2]];ln.forEach((row,r)=>{const[x,y]=this.cellXY(r,row);pts.push([x+this.cw/2,y+this.ch/2])});pts.push([this.x0+this.rw+14,pts[pts.length-1][1]]);
        for(const[w,c]of[[18,rgba(col,.22)],[9,rgba(col,.7)],[3,'rgba(255,255,255,.95)']]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}}
      for(const[r,k]of this.hl.cells){const[x,y]=this.cellXY(r,k);for(const[w,c]of[[10,rgba(col,.3)],[4,col],[1.5,'#fff']]){g.strokeStyle=c;g.lineWidth=w;rr(g,x+6,y+6,this.cw-12,this.ch-12,16);g.stroke()}}
      if(this.hl.amt){const cs=this.hl.cells,mx=cs.reduce((a,c)=>a+this.cellXY(c[0],c[1])[0],0)/cs.length+this.cw/2,my=cs.reduce((a,c)=>a+this.cellXY(c[0],c[1])[1],0)/cs.length+this.ch/2,lab='+'+fmtN(this.hl.amt);
        g.font=`800 30px ${FONT_U}`;const w=g.measureText(lab).width+40;g.fillStyle='rgba(10,6,0,.85)';rr(g,mx-w/2,my-24,w,48,24);g.fill();g.strokeStyle=col;g.lineWidth=3;rr(g,mx-w/2,my-24,w,48,24);g.stroke();txt(g,lab,mx,my+1,30,'#fff',null,FONT_U,'800')}}
    // payline numbers down both sides
    if(this.m.lines){const n=this.m.lines.length;for(let i=0;i<n;i++){const ln=this.m.lines[i],c=LINECOL[i%LINECOL.length],[side,row,q,qn]=this.tags()[i],x=side?this.x0+this.rw+28:this.x0-58,y=this.y0+row*this.ch+this.ch/2-10+(q-(qn-1)/2)*Math.min(24,(this.ch-24)/Math.max(1,qn-1)),on=this.hl&&this.hl.line===i;
        g.fillStyle=on?c:'rgba(0,0,0,.72)';rr(g,x,y,30,20,10);g.fill();g.strokeStyle=c;g.lineWidth=1.5;g.stroke();txt(g,String(i+1),x+15,y+10.5,12,on?'#000':c,null,FONT_U,'800')}}
    // status line (free spins, Hold & Spin)
    const sy=110;
    if(this.mode==='fs'&&this.fs){const s=`FREE SPIN ${this.fs.i} OF ${this.fs.n}${this.fs.mult>1?'  ·  ALL WINS x'+this.fs.mult:''}  ·  ${fmtN(this.fs.tot)}`;g.font=`800 19px ${FONT_U}`;const w=g.measureText(s).width+44;g.fillStyle='rgba(60,20,120,.92)';rr(g,W/2-w/2,sy-14,w,28,14);g.fill();g.strokeStyle='#c8a8ff';g.lineWidth=2;g.stroke();txt(g,s,W/2,sy,19,'#fff',null,FONT_U,'800')}
    if(this.mode==='hold'&&this.hold){g.fillStyle='rgba(80,20,0,.92)';rr(g,W/2-200,sy-14,400,28,14);g.fill();g.strokeStyle='#ffd23b';g.lineWidth=2;g.stroke();txt(g,'RESPINS',W/2-130,sy,16,'#ffd23b',null,FONT_U,'800');
      for(let i=0;i<3;i++){g.fillStyle=i<this.hold.left?'#ffd23b':'rgba(255,255,255,.18)';g.beginPath();g.arc(W/2-58+i*26,sy,8,0,7);g.fill()}txt(g,'TOTAL '+fmtN(this.hold.tot),W/2+100,sy,17,'#fff',null,FONT_U,'800')}
    if(this.bare)return;
    // meters
    const lit=(v,x,w,col)=>{g.save();g.shadowColor=col;g.shadowBlur=12;txt(g,v,x+w/2,by+58,32,col,null,FONT_U,'800');g.restore()};
    lit(fmtN(this.hooks.credit?this.hooks.credit():0),36,280,'#ff9a7a');lit(fmtN(this.hooks.bet?this.hooks.bet():0),332,170,'#ffe066');
    const wf=this.winShow<this.win?1+.06*Math.sin(t*30):1;g.save();g.translate(W-176,by+58);g.scale(wf,wf);g.shadowColor='#3aff7a';g.shadowBlur=14;txt(g,fmtN(this.winShow),0,0,34,'#6cff9c',null,FONT_U,'800');g.restore();
    this.say(g,this.msg||'',(502+W-316)/2,by+47,W-316-502-28);
    this.hooks.tick&&this.hooks.tick(this.winShow);
    if(this.cel)this.drawCel(g,now);
    // coins and sparks
    if(this.cel&&this.cel.rain&&now-this.cel.t0<this.cel.ms-500){for(let i=0;i<this.cel.rain;i++)if(this.coins.length<160)this.coins.push({x:Math.random()*W,y:-40-Math.random()*60,vx:(Math.random()-.5)*2,vy:3+Math.random()*5,r:Math.random()*6,vr:.1+Math.random()*.25,s:.55+Math.random()*.6})}
    const cs=coinSpr();for(const c of this.coins){c.x+=c.vx;c.y+=c.vy;c.vy+=.42;c.r+=c.vr;const sx=Math.cos(c.r),z=36*(c.s||1);g.save();g.translate(c.x,c.y);g.scale(Math.abs(sx)<.08?.08:sx,1);g.drawImage(cs,-z,-z,z*2,z*2);g.restore()}
    this.coins=this.coins.filter(c=>c.y<H+50);
    for(const p of this.sparks){p.l-=.03;p.x+=p.vx;p.y+=p.vy;g.globalAlpha=Math.max(0,p.l);g.drawImage(sparkSpr(),p.x-p.z/2,p.y-p.z/2,p.z,p.z)}g.globalAlpha=1;this.sparks=this.sparks.filter(p=>p.l>0);
    if(this.onDraw)this.onDraw()}
  /* a big moment: rays, the title (stepping up BIG > SUPER > MEGA as the count climbs), the amount counting up, a coin shower */
  drawCel(g,now){const c=this.cel,dt=now-c.t0,k=Math.min(1,dt/280),out=Math.max(0,Math.min(1,(c.ms-dt)/300)),a=Math.min(k,out);
    g.fillStyle=`rgba(0,0,0,${.62*a})`;g.fillRect(0,0,W,H);
    let col=c.col,title=c.title,v=c.amt||0;
    if(c.amt){const cu=this.fast?1:Math.min(1,dt/(c.count||2400)),e=1-Math.pow(1-cu,3);v=c.amt*e;
      if(c.tiers){const x=v/c.bet,tier=x>=100?2:x>=40?1:0;if(tier!==c.tier){c.tier=tier;c.tt=now;if(tier>0)this.sparkle(30)}title=['BIG WIN','SUPER WIN','MEGA WIN'][tier];col=['#ffd23b','#ff8a3a','#ff4a6a'][tier]}}
    const pop=c.tt?Math.max(0,1-(now-c.tt)/350):0;
    g.save();g.globalAlpha=a;g.translate(W/2,H/2-10);g.rotate(now/1000*.35);const rs=raysSpr(col),rz=(1.1+.08*Math.sin(now/300))*(.7+.3*k);g.drawImage(rs,-450*rz,-450*rz,900*rz,900*rz);g.restore();
    g.save();g.globalAlpha=a;g.drawImage(glowSpr(col),W/2-380,H/2-260,760,440);g.translate(W/2,H/2-40);const sc=(.55+.45*k)*(1+.22*pop);g.scale(sc,sc);
    const ts=c.size||(title.length>9?104:118);g.font=`${ts}px ${FONT_T}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.strokeStyle='#1a0406';g.lineWidth=ts*.2;g.strokeText(title,0,0);g.strokeStyle=lg(g,0,-ts/2,0,ts/2,['#fff8d8','#e0b44a','#7a4a08']);g.lineWidth=ts*.08;g.strokeText(title,0,0);
    g.fillStyle=lg(g,0,-ts/2,0,ts/2,['#ffffff','#fff0b0',col]);g.fillText(title,0,0);
    if(c.amt){const s=fmtN(v);g.font=`800 84px ${FONT_U}`;g.strokeStyle='#1a0406';g.lineWidth=14;g.strokeText(s,0,108);g.fillStyle=lg(g,0,70,0,146,['#ffffff','#ffe066']);g.fillText(s,0,108)}
    if(c.sub){g.font=`800 34px ${FONT_U}`;g.strokeStyle='#1a0406';g.lineWidth=8;const yy=c.amt?180:96;g.strokeText(c.sub,0,yy);g.fillStyle='#fff';g.fillText(c.sub,0,yy)}
    g.restore();
    if(dt<260){g.fillStyle=`rgba(255,250,230,${(1-dt/260)*.55})`;g.fillRect(0,0,W,H)}}
  // a winning symbol's own animation: sets the transform (and draws what goes behind it); returns its kind
  hotFx(g,s,cx,cy,now){const kd=symKind(s),ht=(now-this.hlT)/1000,ch=this.ch,col=this.hl.col;let sc=1,rot=0,dx=0,dy=0;
    g.globalAlpha=.42+.3*Math.sin(ht*8);g.drawImage(glowSpr(kd==='wild'?'#fff0a0':col),cx-ch*.8,cy-ch*.8,ch*1.6,ch*1.6);g.globalAlpha=1;
    if(kd==='wild'){g.save();g.translate(cx,cy);g.rotate(ht*1.5);g.globalAlpha=.75;const rz=ch*1.3;g.drawImage(raysSpr('#ffd23b'),-rz/2,-rz/2,rz,rz);g.restore();g.globalAlpha=1;sc=1.08+.07*Math.sin(ht*10)}
    else if(kd==='scat'){rot=Math.sin(ht*9)*.13;sc=1.1+.06*Math.sin(ht*6)}
    else if(kd==='rank'){const b=Math.abs(Math.sin(ht*6));dy=-b*ch*.08;sc=1+.06*b}
    else if(kd==='shake'){dx=Math.sin(ht*40)*3.5*Math.max(0,Math.sin(ht*3+1));sc=1.07}
    else sc=1.1+.06*Math.sin(ht*7);
    if(ht<.25)sc*=1+.25*Math.sin(ht/.25*Math.PI);   // every win starts with a punch
    g.translate(cx+dx,cy+dy);g.rotate(rot);g.scale(sc,sc);g.translate(-cx,-cy);return kd}
  // a band of light sweeping across a symbol (only where the symbol is)
  shine(g,ai,cx,cy,now){const A=this.A,tile=A.tiles[ai],cw=this.cw,ch=this.ch,u=((now-this.hlT)/1000*.85)%1.5-.25;if(u<-.2||u>1.2)return;
    SHG.globalCompositeOperation='source-over';SHG.clearRect(0,0,cw,ch);const bx=u*(cw+ch)-ch;SHG.fillStyle=lg(SHG,bx,0,bx+ch*.5,ch*.5,['rgba(255,255,255,0)','rgba(255,255,240,.75)','rgba(255,255,255,0)']);SHG.fillRect(0,0,cw,ch);
    SHG.globalCompositeOperation='destination-in';SHG.drawImage(tile,0,0);SHG.globalCompositeOperation='source-over';
    g.globalCompositeOperation='lighter';g.drawImage(SHN,0,0,cw,ch,cx-cw/2,cy-ch/2,cw,ch);g.globalCompositeOperation='source-over'}
  celebrate(o){this.cel={...o,t0:performance.now(),tier:-1};if(o.burst)this.burst(o.burst);if(o.amt||o.rain)this.sparkle(24);return this.wait(o.ms).then(()=>{this.cel=null})}
  sparkle(n){for(let i=0;i<n;i++){const a=Math.random()*7,v=2+Math.random()*7;this.sparks.push({x:W/2,y:H/2-20,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,z:16+Math.random()*30})}}
  burst(n){for(let i=0;i<n;i++)this.coins.push({x:W/2+(Math.random()-.5)*240,y:H/2,vx:(Math.random()-.5)*18,vy:-8-Math.random()*14,r:Math.random()*6,vr:.2+Math.random()*.3,s:.6+Math.random()*.5})}
  async showWins(wins,bet,cap){if(!wins.length)return;
    this.hl={cells:wins.flatMap(w=>w.cells),col:'#ffd23b',amt:wins.length>1?wins.reduce((a,w)=>a+w.amt,0):0};this.hlT=performance.now();if(wins.length>1)await this.wait(cap?500:1000);
    const order=wins.slice(0,cap||wins.length);for(let i=0;i<order.length;i++){const w=order[i];this.hl={cells:w.cells,col:w.line!=null?LINECOL[w.line%LINECOL.length]:'#ffd23b',line:w.line,amt:w.amt};if(i===0&&wins.length===1||!this.hlT)this.hlT=performance.now();
      this.msg=w.scat?`${w.n} × BONUS pays ${fmtN(w.amt)}`:w.ways?`${w.n} × ${nameOf(this.id,w.sym)} · ${w.ways} way${w.ways>1?'s':''} · ${fmtN(w.amt)}`:`LINE ${w.line+1} · ${w.n} × ${nameOf(this.id,w.sym)} · ${fmtN(w.amt)}`;await this.wait(cap?650:1050)}
    this.hl=null}
  // play a whole outcome (already scaled to its bet); resolves with the total won. this.jp = a progressive jackpot paid on this spin
  async play(o){SND('press');this.busy=true;this.fast=false;this.win=0;this.winShow=0;this.msg='Good luck!';this.mode='base';this.cel=null;this.dim=null;
    await this.spinTo(o.stops,o.grid,o.vals);
    const base=o.wins.reduce((a,w)=>a+w.amt,0);this.win=base;if(base)SND('win',{x:base/o.bet});
    if(base){this.msg=`You win ${fmtN(base)}`;if(base/o.bet>=3)this.sparkle(14);await this.showWins(o.wins,o.bet)}else if(!o.fs&&!o.hold)this.msg='No win this time · spin again';
    if(o.fs){const n=o.fs.n;SND('bonus');await this.celebrate({title:'FREE SPINS',sub:`${n} spins${this.m.fsMult>1?' · all wins x'+this.m.fsMult:' · extra wilds every spin'}`,col:'#b46bff',ms:2300,size:110});
      this.mode='fs';this.fs={i:0,n,tot:0,mult:this.m.fsMult||1};for(const f of o.fs.spins){this.fs.i++;await this.wait(350);
        let g2=f.grid;if(f.add&&f.add.length){g2=f.grid.map(c=>c.slice());for(const[r,k]of f.add)g2[r][k]=this.view(f.stops,r,k)}
        await this.spinTo(f.stops,g2,null,this.m.fstrips||this.m.strips);
        if(f.add&&f.add.length){await this.wait(250);this.grid=f.grid;this.sparkle(10);this.msg=`+${f.add.length} wilds`;await this.wait(500)}
        this.fs.tot+=f.win;this.win+=f.win;if(f.win)SND('win',{x:Math.min(4,f.win/o.bet)});if(f.win)await this.showWins(f.wins,o.bet,2);if(f.re){const plus=f.re;this.fs.n+=plus;await this.celebrate({title:`+${plus}`,sub:'more free spins',col:'#b46bff',ms:1400,size:130})}}
      this.mode='base';SND(o.fs.total/o.bet>=15?'big':'win',{x:o.fs.total/o.bet});await this.celebrate({title:'FREE SPINS WIN',amt:o.fs.total,col:'#ffd23b',ms:3000,count:1800,rain:2,size:84})}
    if(o.hold){const h=o.hold;SND('bonus');await this.celebrate({title:'HOLD & SPIN',sub:'3 respins · every new lantern resets them',col:'#ffb040',ms:2300,size:100});
      this.mode='hold';const held={...h.start},bet=o.bet;this.hold={left:3,tot:Object.values(held).reduce((a,v)=>a+this.m.worth(v,bet),0)};
      const showGrid=()=>{const gr=[0,1,2,3,4].map(r=>[0,1,2].map(k=>held[r*3+k]!=null?'LANT':'-'));this.grid=gr;this.vals=Object.fromEntries(Object.entries(held).map(([i,v])=>[i,v]))};
      showGrid();this.dim=(r,k)=>held[r*3+k]==null;await this.wait(900);
      for(const st of h.steps){this.msg='Respin…';const empties=[];for(let i=0;i<15;i++)if(held[i]==null)empties.push(i);
        const t0=performance.now(),dur=this.fast?150:900;SND('spin',{n:1,ms:dur+200});await new Promise(res=>{const tick=()=>{if(performance.now()-t0>dur||this.dead)return res();const gr=this.grid.map(c=>c.slice());for(const i of empties)gr[Math.floor(i/3)][i%3]=Math.random()<.15?'LANT':'-';this.grid=gr;setTimeout(tick,70)};tick()});
        SND('stop',{r:2});if(st.nw.length)SND('lant');for(const[i,v]of st.nw){held[i]=v}showGrid();this.hold.left=st.left;this.hold.tot=Object.values(held).reduce((a,v)=>a+this.m.worth(v,bet),0);
        if(st.nw.length){this.msg=`+${st.nw.length} lantern${st.nw.length>1?'s':''} · respins reset`;this.burst(6*st.nw.length);this.sparkle(8)}else this.msg=`${st.left} respin${st.left===1?'':'s'} left`;await this.wait(st.nw.length?900:600)}
      this.dim=null;if(h.grand){SND('jackpot');await this.celebrate({title:'GRAND',amt:this.m.jack.GRAND*bet,col:'#ff4a4a',ms:3600,count:2200,rain:4,size:140})}
      this.win+=h.total;SND(h.total/bet>=15?'big':'win',{x:h.total/bet});await this.celebrate({title:'HOLD & SPIN WIN',amt:h.total,col:'#ffd23b',ms:3000,count:1800,rain:2,size:80});this.mode='base'}
    const x=o.total/o.bet;if(x>=15){SND(x>=100?'jackpot':'big',{x});await this.celebrate({title:'BIG WIN',amt:o.total,bet:o.bet,tiers:1,col:'#ffd23b',ms:this.fast?500:x>=100?5200:x>=40?4400:3600,count:x>=100?3800:x>=40?3000:2200,rain:x>=100?4:x>=40?3:2,burst:30})}
    if(this.jp>0){const a=this.jp;this.jp=0;await this.celebrate({title:'JACKPOT',sub:'progressive · all machines',amt:a,col:'#ff4fd8',ms:5000,count:3200,rain:5,burst:40,size:136})}
    this.win=o.total;this.winShow=o.total;if(o.total)this.msg=`Total win ${fmtN(o.total)}`;this.busy=false;return o.total}
  view(stops,r,k){const s=(this.m.fstrips||this.m.strips)[r];return s[(stops[r]+k)%s.length]}
}
const NAMES={R7:'Red 7',B7:'Blue 7',B3:'Triple Bar',B2:'Double Bar',B1:'Bar',CH:'Cherry',W:'Wild',ANY7:'Any 7',ANYBAR:'Any Bar',CO:'Comet',PL:'Ringed Planet',MO:'Moon',GE:'Star Gem',SC:'Bonus',NU:'Nugget',PI:'Pickaxe',LA:'Lantern',HO:'Horseshoe',CA:'Mine Cart',KO:'Koi',IN:'Gold Ingot',FA:'Fan',LO:'Lotus',LANT:'Lantern',A:'A',K:'K',Q:'Q',J:'J',T:'10'};
function nameOf(id,k){return id==='gold'&&k==='LA'?'Oil Lamp':NAMES[k]||k}
// what the machines on the floor need (slotbank.js): the picture without its reels, the symbol sheet and where the reels sit
function floor(id){const c=mkC(W,H),s=new Screen(c,id,{credit:()=>0,bet:()=>10});s.destroy();s.bare=1;s.t0=performance.now()-1500;s.draw(performance.now());
  return{still:c,A:s.A,syms:[...new Set(S[id].strips.flat())].filter(k=>s.A.idx[k]!=null),x0:s.x0,y0:s.y0,cw:s.cw,ch:s.ch,gap:REEL_GAP,cols:s.cols}}
// a paytable for the help sheet
function paytable(id,bet){const m=S[id],f=x=>fmtN(x),sym=k=>{const c=document.createElement('canvas');c.width=c.height=64;drawSym(c.getContext('2d'),id,k,32,32,58,id==='lant'&&k==='LANT'?'5x':null);return`<img src="${c.toDataURL()}" width="40" height="40" alt="${nameOf(id,k)}">`};
  let h=`<p>${TH[id].sub}. Pays below are for your current bet of <b>${f(bet)}</b>. The machine returns about 95% over time; every spin is independent.</p>`;
  if(m.kind==='classic'){const lb=bet/5;h+=`<p>Bet is spread over 5 lines (3 rows and 2 diagonals). Each Wild in a win doubles it.</p><table>`;for(const[k,grp,x]of m.table)h+=`<tr><td>${grp?grp.map(sym).join(''):sym(k)+sym(k)+sym(k)}</td><td>${nameOf(id,k)}${grp?' (any mix)':' x3'}</td><td>${f(x*lb)}</td></tr>`;
    h+=`<tr><td>${sym('CH')}${sym('CH')}</td><td>Two cherries from the left</td><td>${f(m.cherry[2]*lb)}</td></tr><tr><td>${sym('CH')}</td><td>One cherry on the left</td><td>${f(m.cherry[1]*lb)}</td></tr></table>`}
  else{const unit=m.kind==='ways'?bet/m.coins:bet/m.lines.length;h+=m.kind==='ways'?`<p>Wins pay on any position on adjacent reels from the left (243 ways). The pay shown is per way.</p>`:`<p>${m.lines.length} lines, left to right. Wild stands in for every symbol except ${m.kind==='hold'?'lanterns':'Bonus'}.</p>`;
    h+=`<table><tr><td></td><td>3</td><td>4</td><td>5</td></tr>`;for(const k in m.pays)h+=`<tr><td>${sym(k)} ${nameOf(id,k)}</td>${[3,4,5].map(n=>`<td>${f(m.pays[k][n]*unit)}</td>`).join('')}</tr>`;h+='</table>';
    if(m.kind==='lines')h+=`<p>${sym('SC')} 3, 4 or 5 Bonus anywhere pay ${f(m.scatPay[3]*bet)}, ${f(m.scatPay[4]*bet)} or ${f(m.scatPay[5]*bet)} and award ${m.fsAward[3]}, ${m.fsAward[4]} or ${m.fsAward[5]} free spins with all wins x${m.fsMult}. 3 more during free spins add 10.</p>`;
    if(m.kind==='ways')h+=`<p>${sym('SC')} 3 Bonus (reels 1, 3 and 5) pay ${f(m.scatPay[3]*bet)} and award ${m.fsN} free spins. Every free spin drops ${m.fsWilds} extra wilds on reels 2-4.</p>`;
    if(m.kind==='hold')h+=`<p>${sym('LANT')} Lanterns carry cash values (1x to 25x your bet) or a jackpot. Land 6 or more for Hold &amp; Spin: lanterns stick, you get 3 respins, and every new lantern resets them to 3. Fill all 15 spots for the Grand (${f(m.jack.GRAND*bet)}). Mini ${f(m.jack.MINI*bet)} · Minor ${f(m.jack.MINOR*bet)} · Major ${f(m.jack.MAJOR*bet)}.</p>`}
  return h}
window.SLOTUI={Screen,floor,paytable,TH,nameOf};
})();
