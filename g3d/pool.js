/* 8-ball on the pool-hall table. Two real players play each other on one shared table (see the net block below);
   the house (CPU) plays you only while you're the one real player at the table.
   Aim with the mouse, hold the mouse button to build power, release to shoot. */
(function(){
const R=.038,HL=1.25,HW=.675,Y=.868,PR=.068;              // ball radius, half length/width of the cloth, ball centre height, pocket radius
const POCK=[[-HL,-HW],[0,-HW-.01],[HL,-HW],[-HL,HW],[0,HW+.01],[HL,HW]];
const COLS=[0xf4f1e8,0xf2c12e,0x1f52c8,0xd42a2a,0x5b2a9a,0xf07a1a,0x1d8a4a,0x8a1a1a,0x141414];   // 0 cue,1..8
const colOf=n=>COLS[n===0?0:n===8?8:((n-1)%8)+1];
const grp=n=>n===0?'cue':n===8?'eight':n<8?'solids':'stripes';
let L=null,T3=null,tbl=null,root=null,balls=[],aimLine=null,ghost=null,cueStick=null,hud=null,decor=[];
const DIFF={easy:{noise:.1,pick:.45,pow:.3,cut:1.05,name:'Easy'},normal:{noise:.036,pick:.25,pow:.18,cut:1.2,name:'Normal'},hard:{noise:.016,pick:.08,pow:.1,cut:1.3,name:'Hard'}};
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let ribs={},pocketRing=null,fine=false;
const S={mode:'house',anSn:0,anAt:0,acc:0,diff:DIFF[LSg('lf_pooldiff')]?LSg('lf_pooldiff'):'normal',guide:LSg('lf_poolguide')==='basic'?'basic':'full',score:{you:0,cpu:0},plan:null,on:false,aim:0,pitch:.35,power:0,charging:false,chT:0,moving:false,turn:'you',groups:{you:null,cpu:null},shot:null,over:null,cpuT:0,camZ:1,camD:1,msg:'',inHand:false};
function texFor(n){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),col='#'+colOf(n).toString(16).padStart(6,'0');
  g.fillStyle=n>8?'#f4f1e8':col;g.fillRect(0,0,256,128);if(n>8){g.fillStyle=col;g.fillRect(0,34,256,60)}
  if(n){for(const cx of[64,192]){g.fillStyle='#f8f6ee';g.beginPath();g.arc(cx,64,22,0,7);g.fill();g.fillStyle='#111';g.font='bold 26px Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,cx,66)}}
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t}
function build(){
  L=window.LF3D;T3=L.THREE;tbl=L.poolTable||window.__poolT;if(!tbl)return false;
  for(const o of tbl.children)if(o.userData?.poolDecor||o.isMesh&&o.geometry?.type==='SphereGeometry'&&o.position.y>.85||o.isMesh&&o.geometry?.type==='CylinderGeometry'&&Math.abs(o.position.y-.9)<.02&&o.rotation.z>1)decor.push(o);
  root=new T3.Group();tbl.add(root);
  const geo=new T3.SphereGeometry(R,24,16);
  for(let n=0;n<16;n++){const m=new T3.Mesh(geo,new T3.MeshStandardMaterial({map:texFor(n),roughness:.12,metalness:0,envMapIntensity:.9}));m.castShadow=true;root.add(m);balls.push({n,m,x:0,z:0,vx:0,vz:0,in:false})}
  // aim line + ghost ball + cue stick
  const rib=(n,col,w,op)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(n*12),3));const ix=[];for(let i=0;i<n;i++){const k=i*4;ix.push(k,k+1,k+2,k+2,k+1,k+3)}g.setIndex(ix);g.setDrawRange(0,0);
    const m=new T3.Mesh(g,new T3.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,toneMapped:false,side:T3.DoubleSide}));m.frustumCulled=false;m.renderOrder=5;m.userData={n,w};root.add(m);return m};
  ribs={cue:rib(8,0xffffff,.007,.8),obj:rib(4,0xffd23b,.009,.9),def:rib(4,0x7fd4ff,.005,.6)};
  pocketRing=new T3.Mesh(new T3.RingGeometry(PR*.72,PR*.95,32),new T3.MeshBasicMaterial({color:0x46e07a,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));pocketRing.rotation.x=-Math.PI/2;pocketRing.renderOrder=5;pocketRing.visible=false;root.add(pocketRing);
  aimLine=new T3.Line(new T3.BufferGeometry().setFromPoints([new T3.Vector3(),new T3.Vector3()]),new T3.LineDashedMaterial({color:0xffffff,dashSize:.03,gapSize:.02,transparent:true,opacity:.75,toneMapped:false}));root.add(aimLine);
  aimLine.visible=false;aimLine.material.visible=false;
  ghost=new T3.Mesh(new T3.SphereGeometry(R,20,12),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28,depthWrite:false,toneMapped:false}));ghost.renderOrder=6;
  ghost.add(new T3.Mesh(new T3.SphereGeometry(R*1.003,16,10),new T3.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.5,toneMapped:false})));root.add(ghost);
  cueStick=new T3.Group();const sh=new T3.Mesh(new T3.CylinderGeometry(.006,.013,1.45,12),new T3.MeshStandardMaterial({color:0xc89a5a,roughness:.45}));sh.rotation.x=Math.PI/2;sh.position.z=-.725;cueStick.add(sh);
  const tip=new T3.Mesh(new T3.CylinderGeometry(.0062,.0062,.012,10),new T3.MeshStandardMaterial({color:0x3a6ad8}));tip.rotation.x=Math.PI/2;tip.position.z=-.006;cueStick.add(tip);
  const butt=new T3.Mesh(new T3.CylinderGeometry(.0135,.015,.35,12),new T3.MeshStandardMaterial({color:0x1a1010,roughness:.3}));butt.rotation.x=Math.PI/2;butt.position.z=-1.27;cueStick.add(butt);root.add(cueStick);
  hud=document.createElement('div');hud.id='poolHud';hud.innerHTML='<b>8-Ball</b><span id="phT"></span><span id="phG"></span><div id="phP"><i></i></div><small>Mouse aims (Shift = fine) · hold click or Space for power · G guides · scroll zoom · E or Esc leaves the table</small><span id="phO"><span id="phH">House:</span> <button data-d="easy">Easy</button><button data-d="normal">Normal</button><button data-d="hard">Hard</button> · <button id="phGd"></button> · <button id="phQ">? Rules</button><button id="phA" hidden>Play again</button><button id="phX">Leave table</button></span>';document.body.appendChild(hud);
  hud.querySelector('#phX').onclick=()=>POOL.exit();hud.querySelector('#phA').onclick=e=>{POOL.again();e.target.blur()};
  hud.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.diff=b.dataset.d;LSs('lf_pooldiff',S.diff);hudDraw();b.blur()});
  hud.querySelector('#phGd').onclick=e=>{S.guide=S.guide==='full'?'basic':'full';LSs('lf_poolguide',S.guide);hudDraw();e.target.blur()};
  addEventListener('keydown',e=>{if(e.key==='Shift')fine=true;if(S.on&&(e.key==='g'||e.key==='G')&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))hud.querySelector('#phGd').click()});
  addEventListener('keyup',e=>{if(e.key==='Shift')fine=false});addEventListener('blur',()=>fine=false);
  const st=document.createElement('style');st.textContent=`#poolHud{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:7;display:none;flex-direction:column;align-items:center;gap:3px;padding:6px 14px 8px;opacity:.82;transition:opacity .2s;border-radius:16px;background:rgba(10,4,5,.8);border:1px solid rgba(217,169,78,.35);backdrop-filter:blur(10px);color:#fff;font:600 14px Outfit,sans-serif;text-align:center;min-width:280px;max-width:min(560px,94vw)}
#poolHud:hover{opacity:1}#poolHud b{font:400 18px "Abril Fatface",Georgia,serif;color:#d9a94e}#poolHud small{color:#cbb;font-size:11.5px;max-width:360px}#poolHud #phT{font-weight:800;font-size:16px}#poolHud #phG{color:#ddd;font-size:12.5px}
#phP{width:220px;height:8px;border-radius:8px;background:#ffffff22;overflow:hidden}#phP i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3ad07a,#d9a94e,#ff3b4e);border-radius:8px}
#phO{font-size:12px;color:#cbb;display:flex;gap:4px;align-items:center;flex-wrap:wrap;justify-content:center}#phO button{padding:3px 9px;min-height:0;font-size:11.5px;opacity:.6}#phO button.on{opacity:1;outline:1px solid #f2c14e}
#phO #phX{opacity:1;border-color:#f2c14e}#phX,#phQ,#phA{padding:3px 9px;min-height:0;font-size:11.5px}#poolHud small{font-size:11px!important;max-width:none!important}body.pool #act,body.pool #help,body.pool #chat,body.pool #chatbox,body.pool .chat{display:none!important}
@media(max-width:520px){#poolHud{bottom:6px;padding:5px 8px 6px;min-width:0;width:94vw}#poolHud small{display:none}#poolHud b{font-size:15px}#poolHud #phT{font-size:14px}#phP{width:70%}}`;document.head.appendChild(st);
  return true}
const H=1/360;            // fixed physics step: every browser runs the same steps, so a shared shot ends the same everywhere
function rackB(B){        // the starting rack (no randomness, so every screen racks the same)
  const order=[1,9,2,10,8,3,11,4,12,5,13,6,14,7,15];      // 8 in the middle, mixed corners
  let k=0;const fx=.62;
  for(let r=0;r<5;r++)for(let i=0;i<=r;i++){const b=B[order[k++]];b.x=fx+r*R*1.75;b.z=(i-r/2)*R*2.02;b.vx=b.vz=0;b.in=false}
  const c=B[0];c.x=-.62;c.z=0;c.vx=c.vz=0;c.in=false;return B}
const newB=()=>rackB(Array.from({length:16},(_,n)=>({n,x:0,z:0,vx:0,vz:0,in:false})));
function rack(){
  rackB(balls);
  S.groups={you:null,cpu:null};S.turn='you';S.over=null;S.shot=null;S.moving=false;S.msg='Your break';S.aim=0;
  for(const b of balls){b.m.visible=true;b.m.quaternion.identity()}
}
const leftIn=(B,g)=>B.filter(b=>!b.in&&grp(b.n)===g).length;
const left=g=>leftIn(balls,g);
function freeSpot(B){const c=B[0];let x=-.62,z=0;for(let t=0;t<40;t++){if(B.every(b=>b===c||b.in||Math.hypot(b.x-x,b.z-z)>2.2*R))break;z=(Math.random()-.5)*1.1;x=-.62+(Math.random()-.5)*.3}return[x,z]}
function placeCue(){const c=balls[0];c.in=false;c.vx=c.vz=0;[c.x,c.z]=freeSpot(balls);c.m.visible=true}
function shoot(power,aim){const c=balls[0];const v=.4+power*3.6;c.vx=Math.cos(aim)*v;c.vz=Math.sin(aim)*v;S.moving=true;S.acc=0;S.shot={by:S.turn,first:null,potted:[],scratch:false}}
// one physics step on plain ball records. Only + - * / and sqrt (exact in every browser), so the same start gives the same table everywhere.
function sub(B,sh){
  let moving=false;const h=H,PR2=PR*PR,NP2=PR*PR*2.56;
  for(const b of B){if(b.in)continue;const sp=Math.sqrt(b.vx*b.vx+b.vz*b.vz);if(sp<.004){b.vx=b.vz=0;continue}
    const dec=Math.max(0,sp-(.32+sp*.5)*h)/sp;b.vx*=dec;b.vz*=dec;b.x+=b.vx*h;b.z+=b.vz*h;moving=true;
    // pockets
    for(const P of POCK){const dx=b.x-P[0],dz=b.z-P[1];if(dx*dx+dz*dz<PR2){b.in=true;b.vx=b.vz=0;if(sh)sh.potted.push(b.n);break}}
    if(b.in)continue;
    // cushions (with gaps at the pockets)
    let nearP=false;for(const P of POCK){const dx=b.x-P[0],dz=b.z-P[1];if(dx*dx+dz*dz<NP2){nearP=true;break}}
    if(!nearP){if(b.x<-HL+R){b.x=-HL+R;b.vx=-b.vx*.72}if(b.x>HL-R){b.x=HL-R;b.vx=-b.vx*.72}if(b.z<-HW+R){b.z=-HW+R;b.vz=-b.vz*.72}if(b.z>HW-R){b.z=HW-R;b.vz=-b.vz*.72}}
    else{b.x=Math.max(-HL-.02,Math.min(HL+.02,b.x));b.z=Math.max(-HW-.02,Math.min(HW+.02,b.z))}}
  for(let i=0;i<16;i++){const a=B[i];if(a.in)continue;for(let j=i+1;j<16;j++){const b=B[j];if(b.in)continue;
    const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;if(d2>=4*R*R||d2===0)continue;const d=Math.sqrt(d2);
    const nx=dx/d,nz=dz/d,ov=2*R-d;a.x-=nx*ov/2;a.z-=nz*ov/2;b.x+=nx*ov/2;b.z+=nz*ov/2;
    const rv=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(rv<=0)continue;const imp=rv*.96;
    a.vx-=imp*nx;a.vz-=imp*nz;b.vx+=imp*nx;b.vz+=imp*nz;
    if(sh&&sh.first==null){if(a.n===0)sh.first=b.n;else if(b.n===0)sh.first=a.n}}}
  return moving}
const settle=B=>{for(const b of B){b.vx=b.vz=0}};
function simulate(B,sh){let n=0;while(n<21600){n++;if(!sub(B,sh))break}settle(B);return n}   // whole shot at once (the host), at most 60 s of table time
// animate: run the fixed steps that fit in this frame; returns false once the balls stop
function step(dt){
  S.acc=(S.acc||0)+Math.min(dt,.25);let moving=true;
  while(S.acc>=H){S.acc-=H;if(!sub(balls,S.shot)){moving=false;settle(balls);S.acc=0;break}}
  for(const b of balls){if(b.in){b.m.visible=false;continue}b.m.visible=true;const sp=Math.hypot(b.vx,b.vz);b.m.position.set(b.x,Y,b.z);if(sp>0){const ax=new T3.Vector3(b.vz,0,-b.vx).normalize();b.m.quaternion.premultiply(new T3.Quaternion().setFromAxisAngle(ax,sp*dt/R))}}
  return moving}
// 8-ball rules for one shot, for either side (keys me/op): what the shot means and whose turn is next. G is changed when the table opens up.
function judge(B,G,me,op,sh){
  const scratch=sh.potted.includes(0),pot8=sh.potted.includes(8),pots=sh.potted.filter(n=>n!==0&&n!==8);
  let foul=scratch||sh.first==null;
  if(!foul&&G[me]){const cleared=leftIn(B,G[me])===0&&!pots.some(n=>grp(n)===G[me]);foul=grp(sh.first)!==G[me]&&!(cleared&&sh.first===8)}
  else if(!foul&&!G[me]&&sh.first===8)foul=true;
  if(pot8){const cleared=G[me]&&B.filter(b=>grp(b.n)===G[me]).every(b=>b.in);const won=!!cleared&&!scratch&&!foul;return{over:won?me:op,early:!won,scratch,foul,pots:pots.length}}
  if(!G[me]&&!foul&&pots.length){G[me]=grp(pots[0]);G[op]=G[me]==='solids'?'stripes':'solids'}
  const keep=!foul&&pots.some(n=>!G[me]||grp(n)===G[me]);
  return{over:null,foul,scratch,keep,pots:pots.length,turn:foul||!keep?op:me}}
function endShot(){
  const sh=S.shot;S.shot=null;if(!sh)return;const me=sh.by,op=me==='you'?'cpu':'you',G=S.groups;
  const r=judge(balls,G,me,op,sh),who=me==='you'?'You':'The house';
  if(r.over!=null){S.over=r.over;S.score[r.over]++;
    S.msg=!r.early?(me==='you'?'You sank the 8. You win!':'The house sank the 8. You lose.'):who+' sank the 8 too early. '+(op==='you'?'You win!':'You lose.');
    if(r.scratch)balls[0].in=true;L.toast?.(S.msg);return}
  if(r.scratch)placeCue();
  if(r.foul){S.turn=op;S.msg=`${who} fouled${r.scratch?' (scratch)':''}. ${op==='you'?'Your':"The house's"} turn, ball in hand`;if(!r.scratch&&op==='you')placeCue();S.inHand=true}
  else if(r.keep){S.msg=`${who} potted ${r.pots===1?'a ball':r.pots+' balls'}, ${me==='you'?'shoot again':'the house shoots again'}`}
  else{S.turn=op;S.msg=op==='you'?'Your turn':"The house's turn"}
  S.plan=null;if(S.turn==='cpu')S.cpuT=performance.now()+1300}
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function cpuPlan(){
  const D=DIFF[S.diff]||DIFF.normal,c=balls[0],G=S.groups.cpu,targets=balls.filter(b=>!b.in&&b.n&&(G?(left(G)?grp(b.n)===G:b.n===8):b.n!==8));
  const cand=[];
  for(const b of targets)for(const[px,pz]of POCK){const dx=px-b.x,dz=pz-b.z,d=Math.hypot(dx,dz),gx=b.x-dx/d*2*R,gz=b.z-dz/d*2*R;
    const ax=gx-c.x,az=gz-c.z,ad=Math.hypot(ax,az);const cut=Math.acos(Math.max(-1,Math.min(1,(ax*dx+az*dz)/(ad*d))));if(cut>D.cut)continue;
    if(balls.some(o=>!o.in&&o!==c&&o!==b&&segDist(c.x,c.z,gx,gz,o.x,o.z)<2*R))continue;
    if(balls.some(o=>!o.in&&o!==c&&o!==b&&segDist(b.x,b.z,px,pz,o.x,o.z)<2*R))continue;      // pocket path blocked
    cand.push({score:cut*1.4+d*.4+ad*.3,aim:Math.atan2(az,ax),pow:Math.min(1,.28+(d+ad)*.32),ad,cut})}
  cand.sort((a,b)=>a.score-b.score);
  let best=cand[0];
  if(cand.length>1&&Math.random()<D.pick)best=cand[1+Math.floor(Math.random()*Math.min(3,cand.length-1))];   // not always the best shot
  if(!best){const b=targets[Math.floor(Math.random()*targets.length)]||balls.find(b=>!b.in&&b.n);best={aim:Math.atan2(b.z-c.z,b.x-c.x),pow:.55,ad:1,cut:0}}
  // aiming error grows with distance and cut angle, like a real player
  const err=gauss()*D.noise*(.55+best.ad*.55)*(1+best.cut*.6);
  return{aim:best.aim+err,pow:Math.max(.15,Math.min(1,best.pow*(1+gauss()*D.pow*.5)))}}
function segDist(x1,z1,x2,z2,px,pz){const dx=x2-x1,dz=z2-z1,l=dx*dx+dz*dz||1;let t=((px-x1)*dx+(pz-z1)*dz)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(x1+t*dx-px,z1+t*dz-pz)}
// guide tracing: rails reflect, pockets swallow, balls stop the line
function trace(x,z,dx,dz,len,bounces,skip){const pts=[[x,z]];let hit=null,pocket=null;
  while(len>1e-4){let tMin=len,kind=null,ball=null,wall=null;
    for(const b of balls){if(b.in||skip.includes(b))continue;const ox=b.x-x,oz=b.z-z,p=ox*dx+oz*dz;if(p<=0)continue;const q=ox*ox+oz*oz-p*p,r2=4*R*R;if(q>r2)continue;const t=p-Math.sqrt(r2-q);if(t<tMin&&t>-1e-6){tMin=Math.max(0,t);kind='ball';ball=b}}
    for(const[px,pz]of POCK){const ox=px-x,oz=pz-z,p=ox*dx+oz*dz;if(p<=0)continue;const q=ox*ox+oz*oz-p*p,r2=PR*PR;if(q>r2)continue;const t=p-Math.sqrt(r2-q);if(t<tMin){tMin=Math.max(0,t);kind='pocket';ball=[px,pz]}}
    const ws=[[(HL-R-x)/dx,'x'],[(-HL+R-x)/dx,'x'],[(HW-R-z)/dz,'z'],[(-HW+R-z)/dz,'z']];
    for(const[t,a]of ws)if(t>1e-6&&t<tMin){tMin=t;kind='wall';wall=a}
    x+=dx*tMin;z+=dz*tMin;pts.push([x,z]);len-=tMin;
    if(kind==='ball'){hit=ball;break}
    if(kind==='pocket'){pocket=ball;pts[pts.length-1]=[ball[0],ball[1]];break}
    if(kind==='wall'){const np=POCK.find(([px,pz])=>Math.hypot(x-px,z-pz)<PR*1.6);if(np){pocket=np;pts[pts.length-1]=[np[0],np[1]];break}   // no cushion at the jaws: it drops
      if(bounces--<=0)break;if(wall==='x')dx=-dx;else dz=-dz;len*=.72;continue}
    break}
  return{pts,hit,pocket,x,z,dx,dz}}
function aimTrace(){const c=balls[0];return trace(c.x,c.z,Math.cos(S.aim),Math.sin(S.aim),3,0,[c])}
function ribSet(m,pts){const a=m.geometry.attributes.position.array,w=m.userData.w,yy=Y-R+.003;let n=0;
  for(let i=0;i+1<pts.length&&n<m.userData.n;i++){const[x1,z1]=pts[i],[x2,z2]=pts[i+1],dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz);if(l<1e-5)continue;const nx=-dz/l*w,nz=dx/l*w,k=n*12;
    a.set([x1+nx,yy,z1+nz,x1-nx,yy,z1-nz,x2+nx,yy,z2+nz,x2-nx,yy,z2-nz],k);n++}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.setDrawRange(0,n*6);m.visible=n>0}
function legal(b){const G=S.mode==='house'?S.groups.you:N.st?.grp?.[mySeat()];if(!b)return true;if(!G)return b.n!==8;return left(G)?grp(b.n)===G:b.n===8}
function guides(show){
  for(const k in ribs)ribs[k].visible=false;pocketRing.visible=false;ghost.visible=false;if(!show)return;
  const full=S.guide==='full',c=balls[0],dx=Math.cos(S.aim),dz=Math.sin(S.aim);
  const tr=trace(c.x,c.z,dx,dz,full?3.2:3,full?2:0,[c]);ribSet(ribs.cue,tr.pts);S.lookD=Math.min(1.1,Math.max(.5,Math.hypot(tr.pts[1][0]-c.x,tr.pts[1][1]-c.z)*.55));
  if(!tr.hit)return;const b=tr.hit;
  ghost.position.set(tr.x,Y,tr.z);ghost.visible=true;const ok=legal(b);ghost.material.color.setHex(ok?0xffffff:0xff4a4a);ghost.children[0].material.color.setHex(ok?0xffffff:0xff4a4a);
  // object ball goes along the line of centres; cue ball glances off along the tangent
  let nx=b.x-tr.x,nz=b.z-tr.z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;const cs=Math.max(0,dx*nx+dz*nz);
  const ot=trace(b.x,b.z,nx,nz,full?.35+cs*2.4:.25+cs*.5,full?1:0,[b,c]);ribSet(ribs.obj,ot.pts);
  ribs.obj.material.color.setHex(!ok?0xff4a4a:ot.pocket?0x46e07a:0xffd23b);
  if(ot.pocket&&ok){pocketRing.position.set(ot.pocket[0],Y-R+.004,ot.pocket[1]);pocketRing.visible=true}
  if(full){let tx=dx-cs*nx,tz=dz-cs*nz;const tl=Math.hypot(tx,tz);if(tl>.05){tx/=tl;tz/=tl;const dt=trace(tr.x,tr.z,tx,tz,.15+tl*.9,1,[c,b]);ribSet(ribs.def,dt.pts)}}}
function hudDraw(){if(!hud)return;
  if(S.mode!=='house'){netHud();return}
  const G=S.groups;
  hud.querySelector('#phT').textContent=S.over?S.msg:S.moving?'…':S.msg||(S.turn==='you'?'Your turn':"The house's turn");
  hud.querySelector('#phG').textContent=G.you?`You: ${G.you} (${left(G.you)} left) · House: ${G.cpu} (${left(G.cpu)} left)`:'Table open: pot any ball to claim solids or stripes';
  hud.querySelector('#phP i').style.width=Math.round(S.power*100)+'%';
  hud.querySelector('#phA').hidden=!S.over;
  hud.querySelectorAll('[data-d]').forEach(b=>{b.classList.toggle('on',b.dataset.d===S.diff);b.hidden=false});
  const hl=hud.querySelector('#phH');if(hl)hl.textContent='House:';
  hud.querySelector('#phGd').textContent='Guides: '+(S.guide==='full'?'Full':'Basic');
  hud.querySelector('b').textContent=`8-Ball · You ${S.score.you} – ${S.score.cpu} House`}
function showB(){for(const b of balls){b.m.visible=!b.in;if(!b.in)b.m.position.set(b.x,Y,b.z)}}

/* ---------- two real players share the table (room t-po); the house plays only while you're the one real player there ----------
   Like the casino tables, one browser hosts (the first one at the table). It checks each shot, runs it to the end with the fixed
   steps and sends where the balls stop. Every screen replays the same shot from the same start with the same steps, so the balls
   roll the same for both players and anyone watching; at the end everyone snaps to the host's resting table. Pool has no chips. */
const TURN_MS=90000;
const NET=()=>window.LFNET||null;
const N={seen:new Set(),r:null,st:null,host:false,hp:null,j:0,un:[],tk:0,skew:0,last:0,foreign:0,sitT:0,paT:0,pa:null,own:new Map(),ih:null};
const myId=()=>NET()?.me?.id||'';
const mySeat=()=>N.st?N.st.seats.findIndex(s=>s&&s.id===myId()):-1;
const srvNow=()=>Date.now()+(N.host?0:N.skew);
const packB=B=>B.map(b=>[b.x,b.z,b.in?1:0]);
const unpackB=a=>a.map((v,n)=>({n,x:+v[0],z:+v[1],vx:0,vz:0,in:!!v[2]}));
function loadB(a){a.forEach((v,n)=>{const b=balls[n];b.x=+v[0];b.z=+v[1];b.vx=b.vz=0;b.in=!!v[2]})}
// the host's side: one shared match
const PS={
  init:()=>({g:'po',r:'',seats:[null,null],ph:'wait',turn:0,brk:0,grp:[null,null],b:packB(newB()),inH:false,sn:0,shot:null,re:0,np:null,sc:[0,0],ev:null,dl:0}),
  start(st,now){Object.assign(st,{r:Math.random().toString(36).slice(2,8),ph:'aim',turn:st.brk,grp:[null,null],b:packB(newB()),inH:false,shot:null,re:0,np:null,ev:{k:'break',by:st.brk},dl:now+TURN_MS});st.brk^=1},
  free(st,k,now,why){const s=st.seats[k];st.seats[k]=null;st.sc=[0,0];st.shot=null;st.np=null;st.ph='wait';st.inH=false;st.b=packB(newB());st.ev={k:why||'left',n:s?.n||'Player'}},
  act(st,a,now){const k=st.seats.findIndex(s=>s&&s.id===a.id);
    switch(a.t){
      case 'sit':{if(k>=0)return;const e=st.seats.indexOf(null);if(e<0)return;st.seats[e]={id:a.id,n:String(a.n||'Player').slice(0,20)};
        if(st.seats[0]&&st.seats[1]){st.sc=[0,0];st.brk=0;this.start(st,now)}else st.ev={k:'wait'};return true}
      case 'leave':if(k<0)return;this.free(st,k,now);return true;
      case 'again':if(k<0||st.ph!=='over'||!st.seats[0]||!st.seats[1])return;st.brk=st.win===0?1:0;this.start(st,now);return true;   // the loser breaks
      case 'shot':{if(k<0||st.ph!=='aim'||st.turn!==k||a.sn!==st.sn)return;
        let vx=+a.vx,vz=+a.vz;if(!Number.isFinite(vx)||!Number.isFinite(vz))return;const sp=Math.sqrt(vx*vx+vz*vz);if(!(sp>0))return;if(sp>4.001){vx=vx/sp*4;vz=vz/sp*4}
        const B=unpackB(st.b);
        if(st.inH){const cx=+a.cx,cz=+a.cz;if(!Number.isFinite(cx)||!Number.isFinite(cz)||Math.abs(cx)>HL-R||Math.abs(cz)>HW-R)return;
          if(B.some(b=>b.n&&!b.in&&Math.hypot(b.x-cx,b.z-cz)<2*R))return;B[0].x=cx;B[0].z=cz;B[0].in=false}
        else if(B[0].in)return;
        const from=packB(B);B[0].vx=vx;B[0].vz=vz;const sh={by:k,first:null,potted:[]};const n=simulate(B,sh);
        const G={0:st.grp[0],1:st.grp[1]},op=k^1,r=judge(B,G,k,op,sh);
        st.sn++;st.shot={sn:st.sn,by:k,vx,vz,from,at:now};st.b=packB(B);st.ph='roll';st.re=now+Math.round(n*H*1000)+350;
        if(r.over!=null)st.np={ph:'over',turn:k,grp:[G[0],G[1]],inH:false,win:r.over,ev:{k:r.early?'early':'win',by:k,win:r.over,sc:r.scratch}};
        else st.np={ph:'aim',turn:r.turn,grp:[G[0],G[1]],inH:r.foul,ev:{k:r.foul?'foul':r.keep?'pot':'miss',by:k,n:r.pots,sc:r.scratch}};
        return true}
    }},
  tick(st,now,here){let ch=false;
    st.seats.forEach((s,k)=>{if(s&&!here(s.id)){this.free(st,k,now);ch=true}});
    if(st.ph==='roll'&&now>=st.re&&st.np){const p=st.np;st.ph=p.ph;st.turn=p.turn;st.grp=p.grp;st.inH=p.inH;st.ev=p.ev;st.np=null;st.dl=now+TURN_MS;
      if(p.ph==='over'){st.win=p.win;st.sc[p.win]++}ch=true}
    if(st.ph==='aim'&&st.dl&&now>st.dl){st.ev={k:'time',by:st.turn};st.turn^=1;st.inH=true;st.dl=now+TURN_MS;ch=true}
    return ch}
};
function peersOf(){try{return N.r?.peers()||[]}catch{return[]}}
function nElect(){const ps=peersOf().filter(p=>p.kind==='viewer'&&typeof p.presence?.j==='number').sort((a,b)=>a.presence.j-b.presence.j||(a.peer<b.peer?-1:1));
  N.hp=ps[0]?.peer||null;N.host=!!ps[0]&&ps[0].sameTab}
const nHere=id=>id===myId()||peersOf().some(p=>!p.sameTab&&p.presence?.id===id);
function nPres(){const r=N.r;if(!r)return;const me=NET()?.me||{};r.presence({n:me.name||'Player',id:me.id,j:N.j,pa:N.pa,ih:N.ihs||null}).catch(()=>{})}
function nPush(){if(!N.st||!N.r)return;N.last=Date.now();N.r.emit('st',{s:N.st,now:Date.now(),hj:N.j}).catch(()=>{});onState(N.st)}
function nSend(a){a.id=myId();a.n=NET()?.me?.name||'Player';
  if(N.host&&N.st){if(PS.act(N.st,a,Date.now()))nPush();return}
  N.r?.emit('act',a).catch(()=>NET()?.toast?.('Pool: that move did not reach the table'))}
function nOnSt(m){if(m.sameTab)return;const d=m.data;if(!d||typeof d!=='object'||!d.s||d.s.g!=='po'||!Array.isArray(d.s.b)||d.s.b.length!==16)return;
  if(m.peer!==N.hp){if(N.host&&typeof d.hj==='number'&&d.hj<N.j)N.foreign=Date.now();else if(N.st)return}
  if(typeof d.now==='number'){const e=d.now-Date.now();N.skew=Math.abs(e-N.skew)>1500?e:N.skew*.8+e*.2}
  onState(d.s)}
function nOnAct(m){if(!N.host||!N.st)return;const a=m.data;if(!a||typeof a!=='object'||typeof a.id!=='string'||typeof a.t!=='string')return;
  if(!m.sameTab){const p=peersOf().find(x=>x.peer===m.peer);if(!p||p.presence?.id!==a.id)return;const who=m.by||p.by||'g:'+m.peer,o=N.own.get(a.id);if(o===undefined)N.own.set(a.id,who);else if(o!==who)return}
  else if(a.id!==myId())return;
  if(PS.act(N.st,a,Date.now()))nPush()}
function nTick(){if(!N.r)return;const now=Date.now();
  if(N.r)nElect();
  if(N.host&&now-N.j>2500&&now-N.foreign>3000){
    if(!N.st){N.st=PS.init();nPush()}
    if(PS.tick(N.st,now,nHere)||now-N.last>1500)nPush()}
  const st=N.st;
  if(st&&mySeat()<0&&st.seats.includes(null)&&now>N.sitT){N.sitT=now+2000;nSend({t:'sit'})}   // take a free seat (a watcher gets up next)
  // aiming: others see your cue move
  const pa=S.mode==='pvp'&&st?.ph==='aim'&&st.turn===mySeat()&&!S.moving?Math.round(S.aim*1000)/1000:null,ih=pa!=null&&st.inH&&N.ih?[Math.round(N.ih.x*1e4)/1e4,Math.round(N.ih.z*1e4)/1e4]:null;
  if((pa!==N.pa||String(ih)!==String(N.ihs))&&now>N.paT){N.paT=now+120;N.pa=pa;N.ihs=ih;nPres()}
  if(S.moving&&S.anSn>(st?.sn||0)&&performance.now()-S.anAt>4000){S.moving=false;S.anSn=st?.sn||0;S.shot=null;if(st)loadB(st.b);showB();NET()?.toast?.("That shot didn't reach the table. Shoot again.");hudDraw()}}
async function netJoin(){const lf=NET();N.j=Date.now();N.st=null;N.host=false;N.skew=0;N.foreign=0;N.sitT=0;N.pa=null;N.own=new Map();N.seen=new Set();S.anSn=0;
  clearInterval(N.tk);N.tk=setInterval(nTick,200);
  let r=null;try{const lobby=lf?.room?.();if(lobby)r=await lobby.join('t-po')}catch(e){console.warn('pool join',e)}
  if(!S.on){try{r?.leave()}catch{}return}
  if(!r){if(S.mode==='join'){setMode('house');hudDraw()}return}   // solo (no room): just the house
  N.r=r;N.un.push(r.on('st',nOnSt),r.on('act',nOnAct),r.onPeers(ch=>{nElect();const ids=(ch?.peers||peersOf()).filter(p=>!p.sameTab&&typeof p.presence?.j==='number').map(p=>p.peer+p.presence.j);if(ids.some(k=>!N.seen.has(k))&&N.host&&N.st)nPush();N.seen=new Set(ids)}));nPres()}   // someone walked up (their presence is out once they listen): send them the table now
function netLeave(){clearInterval(N.tk);N.tk=0;const r=N.r;if(r&&N.st&&mySeat()>=0)try{r.emit('act',{t:'leave',id:myId()}).catch(()=>{})}catch{}
  N.un.forEach(u=>{try{u()}catch{}});N.un=[];N.r=null;N.st=null;N.host=false;N.pa=null;if(r)try{r.leave()}catch{}}
// every screen: follow the shared table
function setMode(m){const was=S.mode;S.mode=m;S.charging=false;S.power=0;S.plan=null;
  if(m==='house'){rack();if(was==='pvp')NET()?.toast?.('Your opponent left the table. The house plays you until someone sits down.')}
  else{S.moving=false;S.shot=null;S.anSn=0;S.over=null;
    if(was!=='pvp'&&was!=='watch'){const st=N.st,o=st?.seats.find(s=>s&&s.id!==myId());NET()?.toast?.(m==='pvp'?`You're playing ${o?.n||'a friend'}: two real players, so the house steps aside.`:`The table is full: watching ${st.seats[0].n} vs ${st.seats[1].n}.`)}}}
function onState(st){N.st=st;if(!S.on||!root)return;
  const k=mySeat(),full=!!(st.seats[0]&&st.seats[1]),m=full?(k>=0?'pvp':'watch'):'house';
  if(m!==S.mode)setMode(m);
  if(m!=='house'){const sh=st.shot;
    if(sh&&sh.sn>(S.anSn||0)&&st.ph!=='roll'){S.anSn=sh.sn;S.moving=false;S.shot=null;loadB(st.b);showB()}   // that shot is over already (or we just walked up): no replay
    else if(sh&&sh.sn>(S.anSn||0)&&Array.isArray(sh.from)&&sh.from.length===16){   // a new shot: replay it from its start
      S.anSn=sh.sn;S.anAt=performance.now();loadB(sh.from);balls[0].vx=+sh.vx;balls[0].vz=+sh.vz;S.shot={by:sh.by,first:null,potted:[]};S.moving=true;S.acc=0;
      const late=(srvNow()-(+sh.at||0))/1000;if(late>.6&&st.ph==='roll'){let k2=Math.floor(late/H);while(k2-->0)if(!sub(balls,S.shot)){S.moving=false;settle(balls);break}}   // joined mid-shot: catch up
      if(!S.moving)loadB(st.b);showB()}
    else if(!S.moving){loadB(st.b);showB()}}
  hudDraw()}
function myTurn(){const st=N.st;return S.mode==='pvp'&&!!st&&st.ph==='aim'&&st.turn===mySeat()&&!S.moving}
function ihPlace(){const st=N.st;if(!myTurn()||!st.inH)return;const key=st.r+':'+st.sn+':'+st.turn+':'+st.dl;   // ball in hand: put the cue ball on a free spot behind the head string
  if(N.ih?.key!==key){loadB(st.b);const[x,z]=freeSpot(balls);N.ih={key,x,z}}
  const c=balls[0];c.x=N.ih.x;c.z=N.ih.z;c.in=false;c.m.visible=true}
function nName(k){const st=N.st;if(k===mySeat())return'You';return st?.seats[k]?.n||'Player'}
function netMsg(){let st=N.st;if(!st)return'Joining the table…';if(S.moving)return'…';
  if(st.ph==='roll'){if(!st.np)return'…';st={...st,...st.np,sc:st.sc,win:st.np.win}}   // the balls stopped here; the host flips the turn a moment later
  const e=st.ev||{},by=nName(e.by),you=e.by===mySeat();
  if(st.ph==='wait')return'Waiting for a second player';
  if(st.ph==='over'){const w=st.win,mine=w===mySeat();return(e.k==='early'?`${by} sank the 8 too early. `:`${by} sank the 8. `)+(S.mode==='watch'?`${nName(w)} wins!`:mine?'You win!':'You lose.')}
  const t=st.turn===mySeat()?(st.inH?'Your turn, ball in hand':'Your turn'):`${nName(st.turn)}'s turn${st.inH?', ball in hand':''}`;
  const pre=e.k==='break'?(st.turn===mySeat()?'Your break':`${nName(st.turn)} breaks`):e.k==='foul'?`${by} fouled${e.sc?' (scratch)':''}. `:e.k==='pot'?`${by} potted ${e.n===1?'a ball':e.n+' balls'}, ${you?'shoot again':'shoots again'}`:e.k==='time'?`${by} ran out of time. `:'';
  return e.k==='break'||e.k==='pot'?pre:pre+t}
function netHud(){const st=N.st,k=mySeat(),o=k^1;
  hud.querySelector('#phT').textContent=netMsg();
  const G=st?.grp||[null,null];
  hud.querySelector('#phG').textContent=!st||st.ph==='wait'?'Pool is for two: the house only plays you when nobody else is at the table':G[0]?(S.mode==='pvp'?`You: ${G[k]} (${left(G[k])} left) · ${nName(o)}: ${G[o]} (${left(G[o])} left)`:`${nName(0)}: ${G[0]} (${left(G[0])} left) · ${nName(1)}: ${G[1]} (${left(G[1])} left)`):'Table open: pot any ball to claim solids or stripes';
  hud.querySelector('#phP i').style.width=Math.round(S.power*100)+'%';
  hud.querySelector('#phA').hidden=!(S.mode==='pvp'&&st?.ph==='over');
  hud.querySelectorAll('[data-d]').forEach(b=>b.hidden=true);const hl=hud.querySelector('#phH');if(hl)hl.textContent=S.mode==='watch'?'Watching ·':'';
  hud.querySelector('#phGd').textContent='Guides: '+(S.guide==='full'?'Full':'Basic');
  const sc=st?.sc||[0,0];hud.querySelector('b').textContent=S.mode==='pvp'?`8-Ball · You ${sc[k]} – ${sc[o]} ${nName(o)}`:`8-Ball · ${nName(0)} ${sc[0]} – ${sc[1]} ${nName(1)}`}

const V1=()=>new (window.LF3D.THREE.Vector3)();
const POOL=window.POOL={
  get on(){return S.on},
  get mode(){return S.mode},
  _dbg(){return root?{S,balls,N}:null},
  _sim:{sub,simulate,judge,newB,packB,unpackB,H,PS},
  near(x,z){const q=window.__poolT?.position;return!!q&&Math.hypot(x-q.x,z-q.z)<2.4},
  enter(){if(!root&&!build())return;S.on=true;S.mode=NET()?.room?.()?'join':'house';S.score={you:0,cpu:0};rack();decor.forEach(o=>o.visible=false);hud.style.display='flex';document.body.classList.add('pool');hudDraw();netJoin()},
  again(){if(!S.on||!root)return;if(S.mode==='house'){rack();hudDraw()}else if(S.mode==='pvp')nSend({t:'again'})},
  exit(){const was=S.on;S.on=false;S.charging=false;S.power=0;S.inHand=false;if(was)netLeave();S.mode='house';if(!root)return;hud.style.display='none';document.body.classList.remove('pool');decor.forEach(o=>o.visible=true);for(const b of balls)b.m.visible=false;ghost.visible=cueStick.visible=false;guides(false)},
  look(dx,dy){if(!S.on)return;if(S.mode!=='house'&&!myTurn()){S.pitch=Math.max(.12,Math.min(1.2,S.pitch+dy*.003));return}S.aim+=dx*(fine?.0005:window.LF_STEADY?.()?.0011:.0022);   // LF_STEADY: steady hands from the bar (party.js), aim comfort only
    S.pitch=Math.max(.12,Math.min(1.2,S.pitch+dy*.003))},
  zoom(f){S.camZ=Math.max(.5,Math.min(2.2,S.camZ*f))},
  down(){if(!S.on||S.moving)return;if(S.mode==='house'?(!S.over&&S.turn==='you'):myTurn()){S.charging=true;S.chT=performance.now()}},
  up(){if(!S.charging)return;S.charging=false;
    if(S.power>.03){
      if(S.mode==='house'){shoot(S.power,S.aim);S.inHand=false}
      else if(myTurn()){const st=N.st,v=.4+S.power*3.6,vx=Math.cos(S.aim)*v,vz=Math.sin(S.aim)*v,c=balls[0];
        const a={t:'shot',sn:st.sn,vx,vz};if(st.inH){a.cx=c.x;a.cz=c.z}
        // play it right away on this screen; the host runs the same shot from the same start and everyone else replays it
        loadB(st.b);if(st.inH){c.x=a.cx;c.z=a.cz;c.in=false}
        S.anSn=st.sn+1;S.anAt=performance.now();c.vx=vx;c.vz=vz;S.shot={by:mySeat(),first:null,potted:[]};S.moving=true;S.acc=0;N.pa=null;N.ihs=null;nSend(a)}}
    S.power=0;hudDraw()},
  frame(dt,now){if(!S.on||!root)return null;const c=balls[0],house=S.mode==='house';
    if(S.charging){const k=(now-S.chT)/1100;S.power=k%2<1?k%1:1-k%1}
    if(S.moving){const m=step(dt);if(!m){S.moving=false;if(house){endShot()}else{S.shot=null;const st=N.st;if(st&&st.sn>=S.anSn){loadB(st.b);showB()}}hudDraw()}}
    else{if(!house)ihPlace();showB()}
    if(house&&!S.moving&&!S.over&&S.turn==='cpu'&&now>S.cpuT){if(!S.plan)S.plan=cpuPlan();const p=S.plan;let da=Math.atan2(Math.sin(p.aim-S.aim),Math.cos(p.aim-S.aim));S.aim+=da*Math.min(1,dt*5);
      if(now>S.cpuT+900){S.aim=p.aim;S.plan=null;shoot(p.pow,p.aim);S.msg="The house shoots";hudDraw()}}
    // the other player's aim: their cue moves on everyone's screen
    const st=N.st,mine=house?S.turn==='you':myTurn();
    if(!house&&st&&st.ph==='aim'&&!mine&&!S.moving){const sp=peersOf().find(p=>p.presence?.id===st.seats[st.turn]?.id),ta=sp?.presence?.pa,ih=sp?.presence?.ih;
      if(st.inH&&Array.isArray(ih)&&Number.isFinite(+ih[0])&&Number.isFinite(+ih[1])){c.x=Math.max(-HL,Math.min(HL,+ih[0]));c.z=Math.max(-HW,Math.min(HW,+ih[1]));c.in=false;c.m.visible=true;c.m.position.set(c.x,Y,c.z)}   // where they put the cue ball
      if(typeof ta==='number'&&Number.isFinite(ta)){const da=Math.atan2(Math.sin(ta-S.aim),Math.cos(ta-S.aim));S.aim+=da*Math.min(1,dt*8)}}
    const canAim=!S.moving&&!c.in&&(house?!S.over:!!st&&st.ph==='aim');
    cueStick.visible=canAim;guides(canAim&&mine);
    if(canAim){
      const back=.02+(mine?S.power:0)*.25;cueStick.position.set(c.x-Math.cos(S.aim)*back,Y+.03,c.z-Math.sin(S.aim)*back);cueStick.rotation.set(0,Math.PI/2-S.aim,0);cueStick.rotateX(.08)}
    if(S.charging)hudDraw();
    // camera: behind the cue ball while aiming, high over the table while balls roll
    S.camD+=(S.camZ-S.camD)*Math.min(1,dt*8);
    const p=V1(),l=V1(),over=house?S.over:st?.ph==='over'||st?.ph==='wait';
    if(canAim||over){const d=(.55+S.pitch*.6)*S.camD;p.set(c.x-Math.cos(S.aim)*d*Math.cos(S.pitch),Y+.08+Math.sin(S.pitch)*d*1.1,c.z-Math.sin(S.aim)*d*Math.cos(S.pitch));S.lk=(S.lk||.5)+((mine?S.lookD||.5:.5)-(S.lk||.5))*Math.min(1,dt*4);l.set(c.x+Math.cos(S.aim)*S.lk,Y,c.z+Math.sin(S.aim)*S.lk)}
    else{const a=S.aim,d=1.35*S.camD;p.set(-Math.cos(a)*d,Y+2.1*S.camD,-Math.sin(a)*d);l.set(Math.cos(a)*.15,Y,Math.sin(a)*.15)}
    tbl.localToWorld(p);tbl.localToWorld(l);return{pos:p,look:l}}
};
})();
