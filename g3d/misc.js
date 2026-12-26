// misc: 3D renderers for Craps, Crash and Slots (original art)
(()=>{
const G3D=window.G3D||(window.G3D={});
let css=false;
function addCss(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
body.seat3d #cpt .dicebox{display:none}
body.seat3d #cpt .cspot{padding:8px 6px;gap:2px}body.seat3d #cpt .cspot small{display:none}body.seat3d #cpt .cspot b{font-size:16px}
body.seat3d #cpt .cspots{grid-template-columns:repeat(5,1fr);max-width:none}body.seat3d #cpt .cspot.wide{grid-column:auto}
body.seat3d #cpt .msg{font-size:17px}body.seat3d #cpt .hist span{min-width:26px;height:26px;font-size:12px}
body.seat3d #crt .crbox{display:none}body.seat3d #crt .note{display:none}body.seat3d #crt .hist span{height:26px;font-size:12px}
body.seat3d #slt .reels,body.seat3d #slt h2,body.seat3d #slt .paytbl{display:none}
body.seat3d #slt .slotm{padding:8px;gap:8px;background:none;border:0;box-shadow:none}
@media(max-width:700px){body.seat3d #cpt .cspots{grid-template-columns:repeat(3,1fr)}}`;document.head.append(s)}
const L=()=>window.LF3D;
const tmpV=()=>new (L().THREE.Vector3)();
const FX=v=>L()?.rsX?L().rsX(v):v,FZ=v=>L()?.rsZ?L().rsZ(v):v;   // to floor coordinates (the room is stretched after layout)
function findGroup(x,z,tol=.4){const sc=L().scene;let best=null,bd=tol;for(const o of sc.children){if(!o.isGroup)continue;const d=Math.hypot(o.position.x-x,o.position.z-z);if(d<bd){bd=d;best=o}}return best}
function label(text,sub,col){return L().makeLabel(text,sub,col||'#f2c14e')}
function dropSprite(s){if(!s)return;s.parent?.remove(s);s.material.map?.dispose();s.material.dispose()}
const ease=x=>1-Math.pow(1-x,3);

/* ================= CRAPS ================= */
const CP_X=3.996,CP_Z=1.973,H=.8,LI=3.9,WI=1.6;
const fx=cx=>(cx/1024-.5)*LI,fz=cy=>(cy/420-.5)*WI;
const NUMX={4:0,5:1,6:2,8:3,9:4,10:5};
const SPOTS={pass:[fx(512),fz(378),2.6],dont:[fx(512),fz(324),2.6],field:[fx(331),fz(261),1.6],seven:[fx(845),fz(249),.9],craps:[fx(845),fz(277),.9]};
const FACE={1:[0,0,0],6:[Math.PI,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],2:[-Math.PI/2,0,0],5:[Math.PI/2,0,0]};
/* slow-mo throw: real time k (0..1) -> animation time. Fast toss, about 3x slow motion through the bounces, quick settle.
   The whole show fits inside the host's 2.2 s roll phase, so the payout is never late. */
const SLO=[[0,0],[.2,.42],[.85,.88],[1,1]],ROLL_MS=2100,CINE_HOLD=450;
function warp(k){for(let i=1;i<SLO.length;i++){const[k0,a0]=SLO[i-1],[k1,a1]=SLO[i];if(k<=k1){const s=(a1-a0)/(k1-k0);return[a0+(k-k0)*s,s]}}return[1,1]}
let skipB=null;
function skipBtn(show){if(!skipB&&show){skipB=document.createElement('button');skipB.id='cpSkip';skipB.textContent='Skip slow-mo ⏭';
    skipB.style.cssText='position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:40;padding:7px 14px;border-radius:18px;border:1px solid rgba(242,193,78,.6);background:rgba(10,10,14,.55);color:#f2c14e;font:600 13px Outfit,sans-serif;cursor:pointer;backdrop-filter:blur(4px)';
    skipB.onclick=e=>{e.stopPropagation();cp.skipCine()};document.body.append(skipB);
    addEventListener('keydown',e=>{if(e.code==='Space'&&cp.cine&&!cp.cine.skip&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)){e.preventDefault();cp.skipCine()}})}
  if(skipB)skipB.hidden=!show}
const cp={st:null,g:null,bets:null,sig:'',hidden:[],puck:null,puckOn:null,puckOff:null,lbl:null,lblKey:'',glows:[],roll:null,seat0:0,winKey:'',cine:null,cv:null,
  skipCine(){if(this.cine)this.cine.skip=true;skipBtn(false)},
  enter(){addCss();const LF=L(),T3=LF.THREE;this.g=LF.tables.cp||findGroup(FX(CP_X),FZ(CP_Z));if(!this.g)return;this.betSum=null;
    this.seat0=Math.atan2(LF.P.x-this.g.position.x,LF.P.z-this.g.position.z);
    // hide decorative chips and the static puck
    this.hidden=[];this.g.traverse(o=>{if(o.isMesh&&(o.geometry===LF.chipG||(o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.radiusTop===.08&&o.geometry.parameters.height===.025))&&o.visible){o.visible=false;this.hidden.push(o)}});
    this.bets=new T3.Group();this.g.add(this.bets);this.sig='';
    const puckTex=on=>LF.canvasTex(128,128,(c,w,h)=>{c.fillStyle=on?'#f6f1e4':'#111';c.beginPath();c.arc(64,64,64,0,7);c.fill();c.strokeStyle=on?'#c8102e':'#f2c14e';c.lineWidth=8;c.beginPath();c.arc(64,64,56,0,7);c.stroke();c.fillStyle=on?'#c8102e':'#fff';c.font='bold 46px Outfit, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(on?'ON':'OFF',64,66)});
    this.puckOn=new T3.MeshStandardMaterial({map:puckTex(true),roughness:.4});this.puckOff=new T3.MeshStandardMaterial({map:puckTex(false),roughness:.4});
    const side=new T3.MeshStandardMaterial({color:0x222222,roughness:.4});
    this.puck=new T3.Mesh(new T3.CylinderGeometry(.09,.09,.03,32),[side,this.puckOff,side]);this.puck.castShadow=true;this.puck.position.set(-1.55,H+.016,-.45);this.g.add(this.puck);
    this.puck.userData={x:-1.55,z:-.45,tx:-1.55,tz:-.45,hop:0};
    this.lbl=null;this.lblKey='';this.glows=[];this.roll=null;this.winKey='';
    const d=LF.dice3D;d.forEach((m,i)=>{m.userData.myRest=new T3.Vector3(.25+i*.15,H+.0375,-.15+i*.05);m.userData.myQ=m.quaternion.clone()});
    if(LF.T.st&&LF.T.g==='cp')this.update(LF.T.st);
  },
  leave(){const LF=L();if(!LF)return;this.betSum=null;this.hidden.forEach(o=>o.visible=true);this.hidden=[];
    if(this.bets){this.bets.parent?.remove(this.bets);this.bets=null}
    if(this.puck){this.puck.parent?.remove(this.puck);this.puck.geometry.dispose();this.puckOn.map.dispose();this.puckOn.dispose();this.puckOff.map.dispose();this.puckOff.dispose();this.puck=null}
    dropSprite(this.lbl);this.lbl=null;this.glows.forEach(dropGlow);this.glows=[];this.roll=null;this.cine=null;skipBtn(false);
    LF.dice3D.forEach(m=>{m.userData.t0=-1e9;m.userData.shown=null})},
  cam(s,angle,zoom){const a=angle-this.seat0,d=3*zoom;const c=this.cineCam();if(c)return c;const X=this.g?this.g.position.x:FX(CP_X),Z=this.g?this.g.position.z:FZ(CP_Z);return{pos:[X+Math.sin(a)*d,1+2.2*zoom,Z+Math.cos(a)*d],look:[X+Math.sin(a)*.95,1.45,Z+Math.cos(a)*.95]}},
  // cinematic camera: low and close, chasing the dice through the slow-mo, then hands back to the seat view (loop.js eases it home)
  cineCam(){const C=this.cine;if(!C||C.skip||!this.g)return null;const LF=L(),T3=LF.THREE,el=performance.now()-C.t0;
    if(el>ROLL_MS+CINE_HOLD){this.cine=null;skipBtn(false);return null}
    const cv=this.cv||(this.cv={c:new T3.Vector3(),p:new T3.Vector3(),l:new T3.Vector3()});
    cv.c.set(0,0,0);LF.dice3D.forEach(m=>cv.c.add(m.position));cv.c.multiplyScalar(1/LF.dice3D.length);   // dice are children of the table group: local coords
    const p=Math.min(1,el/ROLL_MS),z=ease(Math.min(1,p/.35)),dist=1.6-1*z,h=.55-.32*z;
    cv.p.set(cv.c.x+.5*dist,H+h,cv.c.z+.86*dist);cv.l.set(cv.c.x-.05,H+.03,cv.c.z-.04);this.g.localToWorld(cv.p);this.g.localToWorld(cv.l);
    return{pos:[cv.p.x,cv.p.y,cv.p.z],look:[cv.l.x,cv.l.y,cv.l.z],raw:true,rate:7}},
  update(st){if(!this.g||!this.bets)return;this.st=st;const LF=L(),T3=LF.THREE;
    // bets
    const sig=JSON.stringify(Object.entries(st.bets||{}).map(([id,B])=>[id,B.b]));
    if(sig!==this.sig){this.sig=sig;this.drawBets(st)}
    // puck
    const pu=this.puck.userData;if(st.point){pu.tx=fx(97+166*NUMX[st.point]);pu.tz=fz(64)+.06;this.puck.material[1]=this.puckOn}else{pu.tx=-1.55;pu.tz=-.45;this.puck.material[1]=this.puckOff}
    if(Math.abs(pu.tx-pu.x)>.01||Math.abs(pu.tz-pu.z)>.01){pu.fx=pu.x;pu.fz=pu.z;pu.hop=performance.now()}
    // roll start
    const key=st.r+':'+st.dice.join(',');
    if(st.ph==='roll'&&(!this.roll||this.roll.key!==key))this.startRoll(st,key);
    if(st.ph!=='roll'&&this.roll&&this.roll.key!==key)this.roll=null;
    // result label + glows
    if(st.ph==='done'){const k='d'+st.r+st.dice;if(this.lblKey!==k){this.lblKey=k;dropSprite(this.lbl);const s=st.dice[0]+st.dice[1];
        this.lbl=label(String(s)+'  ·  '+st.dice.join(' + '),st.msg,s===7?'#ff4d5e':'#4ade80');this.lbl.scale.set(2.2,.73,1);this.lbl.position.set(0,H+.3,.1);this.lbl.userData.t0=performance.now();this.g.add(this.lbl);this.winGlows(st,s)}}
    else if(st.ph==='bet'&&this.lbl&&performance.now()-this.lbl.userData.t0>2500){dropSprite(this.lbl);this.lbl=null;this.glows.forEach(dropGlow);this.glows=[]}
  },
  drawBets(st){const LF=L(),T3=LF.THREE,g=this.bets;while(g.children.length){const c=g.children.pop();if(c.isSprite)c.material.dispose()}
    // a toss sound when the money on the table goes up (not when you first sit down and the bets are already there)
    {const sum=Object.values(st.bets||{}).reduce((a,B)=>a+Object.values(B.b||{}).reduce((x,y)=>x+(+y||0),0),0);if(this.betSum!=null&&sum>this.betSum)window.LFSFX?.('toss');else if(this.betSum!=null&&sum<this.betSum&&st.ph!=='bet')setTimeout(()=>window.LFSFX?.('sweep'),450);this.betSum=sum}   // settled bets raked off the layout
    // everybody's chips on a spot lie together as one pile, each player's in their own set (chips.js)
    const me=LF.pov||LF.me.id;for(const k in SPOTS){const own=[];for(const[id,B]of Object.entries(st.bets||{})){const a=+B.b?.[k]||0;if(a>0)own.push([id,a])}if(!own.length)continue;
      const[x,z,span]=SPOTS[k],p=new T3.Group();p.position.set(x,H+.001,z);window.G3D.chips.pile(p,own,{max:own.length>2?2:3,row:Math.max(3,Math.floor(span/.17))});g.add(p);
      const mine=p.children.filter(c=>c.userData.own===me);if(mine.length){const r=LF.glow(0xf2c14e,.42,.85);r.position.set(x+mine.reduce((a,c)=>a+c.position.x,0)/mine.length,H+.03,z+mine[0].position.z);g.add(r)}}
  },
  startRoll(st,key){const LF=L(),T3=LF.THREE,now=performance.now();window.LFSFX?.('dice');
    this.roll={key,t0:now,dur:ROLL_MS,d:LF.dice3D.map((m,i)=>{const s=new T3.Vector3(-1.5+i*.12,H+.5,.75),w=new T3.Vector3(.2+i*.35+Math.random()*.3,H+.12,-.6),
      f=new T3.Vector3(.05+i*.17+Math.random()*.12,H+.0375,-.32+Math.random()*.16),v=st.dice[i],q=new T3.Quaternion().setFromEuler(new T3.Euler(...(FACE[v]||FACE[1])));
      q.premultiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,1,0),Math.random()*6.28));
      return{s,w,f,q,av:new T3.Vector3(9+Math.random()*6,6+Math.random()*5,8+Math.random()*6),qs:new T3.Quaternion()}})};
    this.glows.forEach(dropGlow);this.glows=[];dropSprite(this.lbl);this.lbl=null;
    if(localStorage.getItem('lf_cpslow')!=='0'){this.cine={t0:now,skip:false};skipBtn(true)}
  },
  winGlows(st,s){const LF=L();this.glows.forEach(dropGlow);this.glows=[];
    const won=[];if([2,3,4,9,10,11,12].includes(s))won.push('field');if(s===7)won.push('seven');if([2,3,12].includes(s))won.push('craps');
    if(/pass line wins|point made/i.test(st.msg))won.push('pass');if(/don't pass wins/i.test(st.msg)||(!/point/.test(st.msg)&&(s===2||s===3)&&/craps/i.test(st.msg)))won.push('dont');
    for(const k of won){const[x,z,span]=SPOTS[k];const gl=LF.glow(0x7dff9a,Math.max(.9,span*.8),.0);gl.scale.set(span+.4,.6,1);gl.position.set(x,H+.05,z);gl.userData.t0=performance.now();this.g.add(gl);this.glows.push(gl)}
    const myPay=st.pay?.[(LF.pov||LF.me.id)]||0;if(myPay>0){const gl=LF.glow(0xffd36b,1.6,0);gl.position.set(0,H+.6,.3);gl.userData.t0=performance.now();gl.userData.big=1;this.g.add(gl);this.glows.push(gl)}
  },
  frame(dt,now){if(!this.g)return;const LF=L(),st=this.st;
    // dice
    const r=this.roll;
    LF.dice3D.forEach((m,i)=>{const u=m.userData;
      if(r){const D=r.d[i],kr=Math.min(1,(now-r.t0)/r.dur),[k,sl]=warp(kr),dts=dt*sl;
        if(k<.42){const t=k/.42;m.position.lerpVectors(D.s,D.w,t);m.position.y=D.s.y+(D.w.y-D.s.y)*t+Math.sin(t*Math.PI)*.45}
        else{const t=(k-.42)/.58;m.position.lerpVectors(D.w,D.f,ease(t));m.position.y=D.f.y+Math.abs(Math.sin(t*Math.PI*3))*.12*(1-t)*(1-t)}
        if(k<.8){const f=1-k;m.rotation.x+=D.av.x*dts*f;m.rotation.y+=D.av.y*dts*f;m.rotation.z+=D.av.z*dts*f;D.qs.copy(m.quaternion)}
        else m.quaternion.slerpQuaternions(D.qs,D.q,ease((k-.8)/.2));
        if(k>=1){u.myRest.copy(D.f);u.myQ.copy(D.q)}}
      else{m.position.copy(u.myRest);
        if(st&&st.dice&&u.myVal!==st.dice[i]+':'+st.r){u.myVal=st.dice[i]+':'+st.r;const T3=LF.THREE;u.myQ.setFromEuler(new T3.Euler(...(FACE[st.dice[i]]||FACE[1])));u.myQ.premultiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,1,0),.4+i))}
        m.quaternion.copy(u.myQ)}
      u.t0=now;u.shown='x'});
    if(r&&now-r.t0>r.dur+50&&st?.ph!=='roll')this.roll=null;
    // puck hop
    const pu=this.puck?.userData;if(pu){if(pu.hop){const k=Math.min(1,(now-pu.hop)/600);pu.x=pu.fx+(pu.tx-pu.fx)*ease(k);pu.z=pu.fz+(pu.tz-pu.fz)*ease(k);this.puck.position.set(pu.x,H+.016+Math.sin(k*Math.PI)*.18,pu.z);this.puck.rotation.x=Math.sin(k*Math.PI)*.6;if(k>=1){pu.hop=0;this.puck.rotation.x=0}}else this.puck.position.set(pu.x,H+.016,pu.z)}
    // glows + label float
    for(const gl of this.glows){const t=(now-gl.userData.t0)/1000;gl.material.opacity=gl.userData.big?Math.max(0,.8-t*.3)*(.6+.4*Math.sin(t*9)):.35+.3*Math.sin(t*6)}
    if(this.lbl){const t=(now-this.lbl.userData.t0)/1000;this.lbl.position.y=H+.3+Math.min(.12,t*.12)+Math.sin(t*2)*.015}
  }
};
function dropGlow(g){g.parent?.remove(g);g.material.dispose()}
G3D.cp=cp;

/* ================= CRASH ================= */
const SX0=15.88,SZ0=4,PX0=14.6;   // laid-out coordinates (screen on the east wall, pad in front of it)
const cr={st:null,rk:null,parts:[],labels:[],seen:null,boom:0,boomAt:0,lastPh:'',flame:null,pad:null,
  enter(){addCss();const LF=L(),T3=LF.THREE;
    const g=new T3.Group();g.position.set(FX(PX0),0,FZ(SZ0));LF.scene.add(g);this.pad=g;
    const ped=new T3.Mesh(new T3.CylinderGeometry(.32,.42,1.05,28),LF.blackGloss||LF.chrome);ped.position.y=.525;ped.castShadow=ped.receiveShadow=true;g.add(ped);const pr=new T3.Mesh(new T3.TorusGeometry(.33,.03,8,32),LF.gold);pr.rotation.x=Math.PI/2;pr.position.y=1.03;g.add(pr);const lift=new T3.Group();lift.position.y=1.05;g.add(lift);const g0=g;{const g=lift;
    // launch pad
    const padM=new T3.MeshStandardMaterial({color:0x2a2f3a,metalness:.6,roughness:.35});
    const base=new T3.Mesh(new T3.CylinderGeometry(.55,.65,.18,32),padM);base.position.y=.09;base.receiveShadow=base.castShadow=true;g.add(base);
    const ring=new T3.Mesh(new T3.TorusGeometry(.5,.025,8,40),LF.emis(0xff4d6d,2.2));ring.rotation.x=Math.PI/2;ring.position.y=.185;g.add(ring);
    for(const a of[0,2.09,4.19]){const l=new T3.Mesh(new T3.BoxGeometry(.05,.7,.05),LF.chrome);l.position.set(Math.cos(a)*.42,.5,Math.sin(a)*.42);l.rotation.z=Math.cos(a)*-.15;l.rotation.x=Math.sin(a)*.15;g.add(l)}
    // rocket
    const rk=new T3.Group(),white=new T3.MeshStandardMaterial({color:0xf4f1ea,roughness:.3,metalness:.1}),red=new T3.MeshStandardMaterial({color:0xd7263d,roughness:.35}),goldM=LF.gold;
    const body=new T3.Mesh(new T3.CylinderGeometry(.14,.16,.62,28),white);body.position.y=.31;rk.add(body);
    const nose=new T3.Mesh(new T3.ConeGeometry(.14,.3,28),red);nose.position.y=.77;rk.add(nose);
    const band=new T3.Mesh(new T3.CylinderGeometry(.152,.152,.06,28),goldM);band.position.y=.5;rk.add(band);
    const win=new T3.Mesh(new T3.CircleGeometry(.065,24),new T3.MeshStandardMaterial({color:0x7fd8ff,emissive:0x2a8ab8,emissiveIntensity:.8,metalness:.6,roughness:.1}));win.position.set(0,.38,.155);rk.add(win);
    const wr=new T3.Mesh(new T3.TorusGeometry(.068,.012,8,24),goldM);wr.position.set(0,.38,.156);rk.add(wr);
    for(let i=0;i<4;i++){const f=new T3.Mesh(new T3.BoxGeometry(.02,.2,.16),red);const a=i*Math.PI/2;f.position.set(Math.sin(a)*.17,.08,Math.cos(a)*.17);f.rotation.y=a;rk.add(f)}
    const fl=new T3.Mesh(new T3.ConeGeometry(.1,.4,16,1,true),new T3.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.9,blending:T3.AdditiveBlending,depthWrite:false,toneMapped:false}));fl.rotation.x=Math.PI;fl.position.y=-.2;rk.add(fl);this.flame=fl;
    const fg=LF.glow(0xff8a3d,1.1,.9);fg.position.y=-.25;rk.add(fg);this.fglow=fg;
    rk.traverse(o=>{if(o.isMesh&&o!==fl)o.castShadow=true});
    rk.position.set(0,.19,0);g.add(rk);this.rk=rk;}
    // particle pool (shared geometry)
    this.pgeo=new T3.SphereGeometry(.05,8,6);this.parts=[];
    for(let i=0;i<70;i++){const m=new T3.Mesh(this.pgeo,new T3.MeshBasicMaterial({color:0xffc04d,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,toneMapped:false}));m.visible=false;m.userData={v:new T3.Vector3(),life:0,max:1};LF.scene.add(m);this.parts.push(m)}
    this.pi=0;this.labels=[];this.seen=new Set();this.boom=0;this.lastPh='';this.mult=1;
    this.flash=LF.glow(0xffe0a0,4,0);this.flash.position.set(FX(PX0),2.5,FZ(SZ0));LF.scene.add(this.flash);
    if(LF.T.st&&LF.T.g==='cr')this.update(LF.T.st);
  },
  leave(){const LF=L();if(!this.pad)return;LF.scene.remove(this.pad);this.pad.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(![LF.gold,LF.chrome,LF.blackGloss].includes(o.material)&&!Array.isArray(o.material))o.material.dispose()}else if(o.isSprite)o.material.dispose()});
    this.parts.forEach(p=>{LF.scene.remove(p);p.material.dispose()});this.parts=[];this.pgeo?.dispose();this.labels.forEach(dropSprite);this.labels=[];LF.scene.remove(this.flash);this.flash.material.dispose();this.pad=null;this.rk=null},
  cam(s,angle,zoom){return{pos:[FX(SX0)-9.4*zoom,3.1,FZ(SZ0)+.3],look:[FX(PX0),1.5,FZ(SZ0)]}},
  emit(pos,n,col,spd,life){const T3=L().THREE;for(let i=0;i<n;i++){const p=this.parts[this.pi++%this.parts.length];p.visible=true;p.position.copy(pos);
    const a=Math.random()*6.28,b=Math.random()*2-1;p.userData.v.set(Math.cos(a)*Math.sqrt(1-b*b),b,Math.sin(a)*Math.sqrt(1-b*b)).multiplyScalar(spd*(.4+Math.random()*.8));p.userData.life=0;p.userData.max=life*(.6+Math.random()*.6);p.material.color.set(col[i%col.length]);p.scale.setScalar(1+Math.random())}},
  update(st){this.st=st;const LF=L();if(!this.rk)return;
    if(st.ph!==this.lastPh){if(st.ph==='done'&&this.lastPh==='fly'||st.ph==='done'&&!this.boomAt){this.boomAt=performance.now();this.boom=1;const p=this.rk.getWorldPosition(tmpV());this.emit(p,60,['#ffd36b','#ff6a3d','#ff3b4e','#fff1c2'],2.6,1.4);this.flash.position.copy(p)}
      if(st.ph==='bet'){this.boom=0;this.boomAt=0;this.seen=new Set();this.labels.forEach(dropSprite);this.labels=[]}
      this.lastPh=st.ph}
    for(const[id,b]of Object.entries(st.bets||{}))if(b.out&&!this.seen.has(id)){this.seen.add(id);const l=label(String(b.n||'Player').slice(0,14),`cashed out ${(+b.out).toFixed(2)}×  +${LF.fmt(Math.floor(b.b*b.out))}`,id===(LF.pov||LF.me.id)?'#f2c14e':'#4ade80');
      const p=this.rk.getWorldPosition(tmpV());l.scale.set(2.6,.86,1);l.position.set(p.x-.3,p.y+.7,p.z+(Math.random()-.5)*1.8);l.userData={t0:performance.now(),y0:l.position.y};LF.scene.add(l);this.labels.push(l)}
  },
  frame(dt,now){if(!this.rk)return;const LF=L(),st=this.st;let m=1,ph=st?.ph||'bet';
    if(st){if(ph==='fly'){const T=LF.T;m=Math.max(1,Math.exp(.08*(Date.now()+(T.isHost?0:T.skew)-st.t0)/1000))}else if(ph==='done')m=st.cp||st.m||1}
    const h=Math.min(3.3,Math.log(m)/Math.log(10)*2.6);
    if(ph==='fly'){const wob=Math.sin(now/90)*.02*Math.min(1,h);this.rk.visible=true;this.rk.position.set(wob,.19+h,Math.sin(now/130)*.03*Math.min(1,h));this.rk.rotation.z=wob*2;
      const s=.8+Math.random()*.5+Math.min(1.5,h*.3);this.flame.scale.set(1,s,1);this.fglow.material.opacity=.7+Math.random()*.3;
      if(Math.random()<.7){const p=this.rk.getWorldPosition(tmpV());p.y-=.25;this.emit(p,1,['#ffb347','#ff6a3d','#888'],.4,.7)}}
    else if(ph==='done'){this.rk.visible=now-this.boomAt<80}
    else{this.rk.visible=true;this.rk.position.set(0,.19,0);this.rk.rotation.z=0;this.flame.scale.set(1,.25+Math.sin(now/120)*.05,1);this.fglow.material.opacity=.25}
    const ft=(now-this.boomAt)/1000;this.flash.material.opacity=this.boom&&ft<.8?Math.max(0,1-ft*1.3):0;this.flash.scale.setScalar(2+ft*8);
    for(const p of this.parts){if(!p.visible)continue;const u=p.userData;u.life+=dt;if(u.life>=u.max){p.visible=false;continue}
      p.position.addScaledVector(u.v,dt);u.v.y-=dt*1.6;u.v.multiplyScalar(1-dt*.9);p.material.opacity=1-u.life/u.max}
    for(let i=this.labels.length-1;i>=0;i--){const l=this.labels[i],t=(now-l.userData.t0)/1000;l.position.y=l.userData.y0+t*.35;l.material.opacity=Math.max(0,1-Math.max(0,t-2.5)/1);if(t>3.6){dropSprite(l);this.labels.splice(i,1)}}
  }
};
G3D.cr=cr;

/* ================= SLOTS ================= */
// the machine you play shows the live game (slotui.js draws it) on its screen; wins light it up and throw coins
const sl={scr:null,g:null,mat0:null,tex:null,canvas:null,lt:0,coins:[],show:0,showBig:0,light:null,
  pick(id){this.want=id;if(this.g){const c=this.canvas;this.leave();this.canvas=c;this.want=id;this.enter()}},
  find(){const LF=L(),P=LF.P;let best=null,bd=1e9;LF.scene.traverse(o=>{if(o.userData&&o.userData.slotScr&&(!this.want||o.userData.slotScr===this.want)){const w=new LF.THREE.Vector3();o.getWorldPosition(w);const d=Math.hypot(w.x-P.x,w.z-P.z);if(d<bd){bd=d;best=o}}});return best},
  enter(){addCss();const LF=L(),T3=LF.THREE;if(!this.want&&window.SL0)this.want=window.SL0();this.scr=this.find();if(!this.scr)return;this.g=this.scr.parent;this.scr.visible=true;
    if(this.canvas)this.screen(this.canvas);
    this.light=new T3.PointLight(0xffd36b,0,4,2);this.light.position.set(0,1.7,.8);this.g.add(this.light);
    this.halo=LF.glow(0xffd36b,2.2,0);this.halo.position.set(0,1.5,.6);this.g.add(this.halo);
    this.coinG=new T3.CylinderGeometry(.045,.045,.012,20);this.coinM=new T3.MeshStandardMaterial({color:0xf2c14e,metalness:1,roughness:.25,emissive:0x553300,emissiveIntensity:.4});
    this.coins=[];for(let i=0;i<40;i++){const c=new T3.Mesh(this.coinG,this.coinM);c.visible=false;c.userData={v:new T3.Vector3(),av:new T3.Vector3(),life:0};this.g.add(c);this.coins.push(c)}
    this.show=0},
  screen(canvas){this.canvas=canvas;if(!this.scr)return;const T3=L().THREE;if(this.tex){this.tex.dispose();this.tex=null}
    if(!this.mat0)this.mat0=this.scr.material;this.tex=new T3.CanvasTexture(canvas);this.tex.colorSpace=T3.SRGBColorSpace;this.scr.material=new T3.MeshBasicMaterial({map:this.tex,toneMapped:false})},
  leave(){if(!this.g)return;if(this.mat0){this.scr.material.dispose();this.scr.material=this.mat0;this.mat0=null}if(this.tex){this.tex.dispose();this.tex=null}this.scr.visible=false;
    for(const o of[this.light,this.halo,...this.coins])this.g.remove(o);this.want=null;this.halo.material.dispose();this.coinG.dispose();this.coinM.dispose();this.coins=[];this.g=null;this.scr=null},
  // the camera stands so that the cabinet's own screen lies exactly under the game picture on the page: you play on the machine
  cam(s,angle,zoom){const g=this.g;if(!g)return null;const p=g.position,r=document.querySelector('#slc')?.getBoundingClientRect(),c=L().camera,H=innerHeight,W=innerWidth;if(!r||!r.width)return{pos:[p.x+1.75*zoom,1.85+.35*zoom,p.z+.12],look:[p.x+.2,2.1,p.z]};
    const k=.842/r.width,d=Math.max(.45,k*H/(2*Math.tan((c?.fov||55)*Math.PI/360))),y=1.38+(r.top+r.height/2-H/2)*k,z=p.z+(r.left+r.width/2-W/2)*k,x=p.x+.21+d;return{pos:[x,y,z],look:[x-3,y,z],raw:true}},
  spin(){},
  win(mult){if(!this.g||!(mult>0))return;this.show=performance.now();this.showBig=mult>=15;this.burst(mult>=15?40:Math.min(30,8+mult*3))},
  frame(dt,now){if(!this.g)return;
    if(this.tex&&now-this.lt>66){this.lt=now;this.tex.needsUpdate=true}
    if(this.show){const t=(now-this.show)/1000,dur=this.showBig?4:2.2;if(t>dur){this.show=0;this.light.intensity=0;this.halo.material.opacity=0}
      else{const f=1-t/dur;this.light.intensity=(2.5+Math.sin(t*22)*1.5)*f;if(this.showBig)this.light.color.setHSL((t*1.5)%1,.9,.6);else this.light.color.set(0xffd36b);
        this.halo.material.opacity=(.5+.5*Math.sin(t*16))*f;this.halo.material.color.copy(this.light.color)}}
    for(const c of this.coins){if(!c.visible)continue;const u=c.userData;u.life+=dt;c.position.addScaledVector(u.v,dt);u.v.y-=dt*4.2;c.rotation.x+=u.av.x*dt;c.rotation.z+=u.av.z*dt;
      if(c.position.y<.03){c.position.y=.03;u.v.y*=-.35;u.v.x*=.6;u.v.z*=.6}if(u.life>2.2)c.visible=false}
  },
  burst(n){for(let i=0;i<n;i++){const c=this.coins[i%this.coins.length],u=c.userData;c.visible=true;u.life=0;c.position.set((Math.random()-.5)*.3,1.05,.55);
    u.v.set((Math.random()-.5)*1.4,1.8+Math.random()*1.6,.15+Math.random()*.35);u.av.set(Math.random()*20,0,Math.random()*20)}}
};
G3D.slots=sl;
})();
