// wheels: 3D Roulette ('rl') and Big Six Money Wheel ('wh') renderers
(()=>{
const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
const WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const A37=Math.PI*2/37,TAU=Math.PI*2,H=.86,WX=-1.5;
const L=()=>window.LF3D;
const v3=()=>new (L().THREE.Vector3)();
let V1=null,V2=null;
const angWrap=a=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI};
const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
const hashCi=id=>{let h=7;for(const c of String(id))h=h*31+c.charCodeAt(0)|0;return(h>>>0)%6};

/* ---------- css: compact dock, hide 2D wheels ---------- */
let cssDone=false;
function css(){if(cssDone)return;cssDone=true;const s=document.createElement('style');s.textContent=`
body.seat3d .wheelbox{display:none}
body.seat3d .rlwrap{display:block;margin-bottom:8px}
body.seat3d .rside{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-items:unset}
body.seat3d .rside .lbl{display:none}
body.seat3d .rside .chipbtn{width:42px;height:42px;font-size:12px}
body.seat3d #rlt .spt{font-size:13px}
body.seat3d #rhist,body.seat3d #whhist{max-height:36px;overflow:hidden}
body.seat3d #wht .rlwrap{margin-bottom:4px}
body.seat3d .wspots{grid-template-columns:repeat(7,minmax(84px,1fr));gap:6px}
body.seat3d .wspot{padding:8px 4px}body.seat3d .wspot b{font-size:16px}body.seat3d .wspot small{font-size:10px}
body.seat3d #rplayers,body.seat3d #whplayers{margin-top:6px}
@media(max-width:700px){body.seat3d .wspots{grid-template-columns:repeat(4,1fr)}}`;document.head.append(s)}

/* ---------- shared bits ---------- */
let SH=null;
function shared(){if(SH)return SH;const T=L().THREE;
  SH={ring:new T.TorusGeometry(.085,.012,8,28),ringM:new T.MeshBasicMaterial({color:0xffd36b,toneMapped:false}),
    dolly:new T.CylinderGeometry(.04,.05,.1,20),dollyM:new T.MeshStandardMaterial({color:0xf2e6c8,metalness:.6,roughness:.2,emissive:0x664400,emissiveIntensity:.4}),
    dollyTop:new T.CylinderGeometry(.042,.042,.012,20),dollyTopM:new T.MeshBasicMaterial({color:0xffd36b,toneMapped:false})};
  return SH}
// everybody's chips on one spot: one stack, each player's part in their own set (chips.js), a gold ring when some of it is yours
function chipStack(own){const T=L().THREE,g=new T.Group();window.G3D.chips.pile(g,own,{tower:1,high:14});
  if(own.some(o=>o[0]===(L().pov||L().me.id))){const r=new T.Mesh(shared().ring,shared().ringM);r.rotation.x=Math.PI/2;r.position.y=.004;g.add(r);g.userData.ring=r}
  return g}
// {spot: [[player, amount],...]}
function bySpot(st){const o={};for(const[id,B]of Object.entries(st.bets||{}))for(const[sp,a]of Object.entries(B.b||{}))if(a>0)(o[sp]??=[]).push([id,a]);return o}
// a new or raised bet drops onto the felt (chips fall in one by one) with a toss sound; prev holds each stack's last amount
// (null right after sitting down, so bets already on the table just appear)
function betIn(obj,sp,own,g,now){const p=obj.prev;if(!p)return false;const up=own.filter(([id,a])=>a>(p[id+'|'+sp]||0)).map(o=>o[0]);if(!up.length)return false;g.userData.drop=now;g.userData.who=up;return true}
function dropTick(g,now){const d=g.userData.drop;if(d==null)return;let done=true;g.children.forEach((c,i)=>{if(c.userData.y0==null||!g.userData.who.includes(c.userData.own))return;const q=(now-d-i*14)/160;if(q<1)done=false;
  c.position.y=c.userData.y0+(q<0?.16:(1-(1-Math.pow(1-Math.min(1,q),3)))*.16)});if(done)g.userData.drop=null}
function bigLabel(text,bg,fg='#fff',sub=''){const T=L().THREE;
  const t=L().canvasTex(512,256,(g,w,h)=>{g.fillStyle='rgba(8,5,5,.78)';L().rr(g,16,16,w-32,h-32,40);g.fill();g.strokeStyle='#f2c14e';g.lineWidth=6;L().rr(g,16,16,w-32,h-32,40);g.stroke();
    g.fillStyle=bg;g.beginPath();g.arc(w/2,sub?108:h/2,78,0,7);g.fill();g.strokeStyle='#f2e3b0';g.lineWidth=5;g.stroke();
    g.fillStyle=fg;g.font=`800 ${text.length>2?64:96}px Outfit, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,(sub?108:h/2)+4);
    if(sub){g.font='700 38px Outfit, sans-serif';g.fillStyle='#ffd36b';g.fillText(sub,w/2,218)}});
  const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,toneMapped:false}));s.renderOrder=12;return s}
function disposeSprite(s){if(!s)return;s.parent?.remove(s);s.material.map?.dispose();s.material.dispose()}
function clearGroup(g){while(g.children.length){const c=g.children.pop();c.traverse?.(o=>{if(o.isSprite){o.material.map?.dispose();o.material.dispose()}})}}

/* ================= ROULETTE ================= */
const RX=(px)=>.7+(px/1024-.5)*3.05,RZ=(py)=>(py/512-.5)*1.55;
const x0=240,cw=(1024-240-110)/12,ch=96,y0=40;
function spotXZ(sp){
  if(sp[0]==='n'){const n=+sp.slice(1);if(n===0)return[RX(x0-30),RZ(y0+ch*1.5)];const col=Math.floor((n-1)/3),row=2-(n-1)%3;return[RX(x0+col*cw+cw/2),RZ(y0+row*ch+ch/2)]}
  if(sp[0]==='c'){const row={c3:0,c2:1,c1:2}[sp];return[RX(x0+12*cw+45),RZ(y0+row*ch+ch/2)]}
  if(sp[0]==='d'&&sp.length===2){const i=+sp[1]-1;return[RX(x0+i*4*cw+2*cw),RZ(y0+ch*3+35)]}
  const i=['low','even','red','black','odd','high'].indexOf(sp);if(i>=0)return[RX(x0+i*2*cw+cw),RZ(y0+ch*3+105)];
  return[.7,0]}
function rlWins(sp,n){if(sp[0]==='n')return+sp.slice(1)===n;if(n===0)return false;
  switch(sp){case'red':return RED.includes(n);case'black':return!RED.includes(n);case'odd':return n%2===1;case'even':return n%2===0;case'low':return n<=18;case'high':return n>=19;
    case'd1':return n<=12;case'd2':return n>12&&n<=24;case'd3':return n>24;case'c1':return n%3===1;case'c2':return n%3===2;case'c3':return n%3===0}return false}
const numCol=n=>n===0?'#0b8a4a':RED.includes(n)?'#c4161c':'#151515';

const RL={grp:null,stacks:[],key:'',spinR:null,t0:0,dur:6500,free:0,pi:0,doneAt:0,marker:null,label:null,res:null,ph:'',lastB:0,
  enter(){const l=L();if(!l)return;css();V1=V1||v3();V2=V2||v3();
    if(!this.grp){this.grp=new l.THREE.Group();l.tables.rl.add(this.grp)}
    this.key='';this.spinR=null;this.ph='';this.prev=null;
    this.decor=[];l.tables.rl.traverse(o=>{if(o.isMesh&&o.geometry===l.chipG&&o.visible&&!this.grp.children.includes(o.parent)){o.visible=false;this.decor.push(o)}});},
  leave(){for(const o of this.decor||[])o.visible=true;this.decor=[];if(this.grp){clearGroup(this.grp);this.grp.parent?.remove(this.grp);this.grp=null}this.stacks=[];this.prev=null;this.marker=null;disposeSprite(this.label);this.label=null;this.spinR=null;this.key='';
    const b=L()?.ball;if(b)b.userData.a=Math.PI/2-Math.atan2(b.position.x-WX,b.position.z)},
  update(st){const l=L();if(!l||!this.grp)return;
    const key=st.r+'|'+JSON.stringify(st.bets||{});
    if(key!==this.key){this.key=key;this.buildStacks(st)}
    const now=performance.now();
    if(st.ph==='spin'&&this.spinR!==st.r){this.spinR=st.r;this.t0=now;this.dur=Math.max(1500,Math.min(6500,(st.dl||Date.now()+6500)-Date.now()));this.pi=WHEEL.indexOf(+st.res);
      const b=l.ball;this.free=Math.atan2(b.position.x-WX,b.position.z);this.r0=Math.hypot(b.position.x-WX,b.position.z)}
    if(st.ph==='done'&&this.spinR!==st.r){this.spinR=st.r;this.t0=now-1e6;this.dur=1;this.pi=WHEEL.indexOf(+st.res);this.free=0}
    if(st.ph==='done'&&this.ph!=='done'){this.doneAt=now;this.res=+st.res;this.showResult(+st.res)}
    if(st.ph==='bet'&&this.ph!=='bet'){this.hideResult();if(this.spinR!=null){const b=l.ball;b.userData.a=Math.PI/2-Math.atan2(b.position.x-WX,b.position.z)}this.spinR=null}
    this.ph=st.ph;
    for(const s of this.stacks)s.win=st.ph==='done'?rlWins(s.spot,+st.res):null;
  },
  buildStacks(st){const T=L().THREE;for(const s of this.stacks)this.grp.remove(s.g);this.stacks=[];
    const now=performance.now(),seen={};let tossed=false;
    for(const[sp,own]of Object.entries(bySpot(st))){const[x,z]=spotXZ(sp),g=chipStack(own);g.position.set(x,H+.003,z);this.grp.add(g);
      if(betIn(this,sp,own,g,now))tossed=true;for(const[id,a]of own)seen[id+'|'+sp]=a;
      this.stacks.push({g,spot:sp,home:[x,z],win:null})}
    this.prev=seen;if(tossed)window.LFSFX?.('toss');
    if(st.ph==='done')for(const s of this.stacks)s.win=rlWins(s.spot,+st.res)},
  showResult(n){const T=L().THREE,sh=shared();
    if(!this.marker){const m=new T.Group();m.add(new T.Mesh(sh.dolly,sh.dollyM));const top=new T.Mesh(sh.dollyTop,sh.dollyTopM);top.position.y=.056;m.add(top);const gl=L().glow(0xffd36b,.55,.9);gl.position.y=.08;m.add(gl);this.marker=m;this.grp.add(m)}
    const[x,z]=spotXZ('n'+n);this.marker.position.set(x,H+.05,z);this.marker.visible=true;
    disposeSprite(this.label);this.label=bigLabel(String(n),numCol(n),'#fff',n===0?'Green':RED.includes(n)?'Red':'Black');this.label.scale.set(.7,.35,1);this.label.position.set(WX,H+.62,0);this.grp.add(this.label)},
  hideResult(){if(this.marker)this.marker.visible=false;disposeSprite(this.label);this.label=null;
    for(const s of this.stacks){s.g.visible=true;s.g.scale.setScalar(1);s.g.position.set(s.home[0],H+.003,s.home[1])}},
  frame(dt,now){const l=L();if(!l||!this.grp||l.T.g!=='rl')return;
    // ball takeover: spin then drop into the real result pocket
    if(this.spinR!=null&&this.pi>=0){const b=l.ball,R=l.rotor.rotation.y,t=now-this.t0,T1=this.dur*.7;
      const target=-this.pi*A37+R;let beta,r,y;
      if(t<this.dur){const f=1-t/this.dur;this.free-=dt*(1.5+9*f*f);
        const k=smooth((t-T1)/(this.dur-T1));beta=this.free+angWrap(target-this.free)*k;r=.74-(.74-.5)*k;
        const hop=k>0&&k<1?Math.abs(Math.sin(k*Math.PI*3))*.035*(1-k):0;y=H+.17-.05*k+hop}
      else{beta=target;r=.5;y=H+.12}
      b.position.set(WX+Math.sin(beta)*r,y,Math.cos(beta)*r);
    }
    if(this.marker?.visible)this.marker.position.y=H+.05+Math.sin(now/220)*.012;
    if(this.label){this.label.position.y=H+.62+Math.sin(now/400)*.03}
    for(const s of this.stacks)dropTick(s.g,now);
    // chips: losers swept to the dealer, winners pulse
    if(this.ph==='done'){const s0=(now-this.doneAt-1800)/900;
      if(s0>=0&&this.swAt!==this.doneAt){this.swAt=this.doneAt;if(this.stacks.some(s=>s.win===false))window.LFSFX?.('sweep');if(this.stacks.some(s=>s.win))setTimeout(()=>window.LFSFX?.('pay'),350)}
      for(const s of this.stacks){if(s.win===false){const k=smooth(s0);if(k>0){s.g.position.x=s.home[0]+(-.4-s.home[0])*k;s.g.position.z=s.home[1]+(-.95-s.home[1])*k;s.g.position.y=H+.003+Math.sin(k*Math.PI)*.12;s.g.scale.setScalar(1-k*.6);s.g.visible=k<1}}
        else if(s.win){const p=1+Math.max(0,Math.sin(now/160))*.12;s.g.scale.set(p,1,p)}}}
  },
  cam(sg,angle,zoom){const l=L(),g=l?.tables?.rl;if(!g)return null;V1=V1||v3();V2=V2||v3();
    const st=l.T.st,now=performance.now(),focus=st&&(st.ph==='spin'||(st.ph==='done'&&now-this.doneAt<2600));
    let p,k;
    if(focus){p=[-1.1,2.25,1.5];k=[-1.45,.05,-.35]}else{p=[.15,3.05,2.75];k=[-.05,-.45,-.75]}
    const z=zoom||1;V1.set(k[0]+(p[0]-k[0])*z,k[1]+(p[1]-k[1])*z,k[2]+(p[2]-k[2])*z);V2.set(k[0],k[1]+.55,k[2]);
    g.localToWorld(V1);g.localToWorld(V2);return{pos:[V1.x,V1.y,V1.z],look:[V2.x,V2.y,V2.z]}}
};

/* ================= MONEY WHEEL ================= */
const WKEYS=['1','2','5','10','20','J','L'];
const WCOLS={'1':'#e8b22e','2':'#2a86d9','5':'#8e44ad','10':'#17a589','20':'#d93246','J':'#111','L':'#f2c14e'};
const WLABS={'1':'1','2':'2','5':'5','10':'10','20':'20','J':'Joker','L':'Lucky'};
const WPAYS={'1':1,'2':2,'5':5,'10':10,'20':20,'J':40,'L':40};
const BW=2.1,BD=.62,CELL=BW/7;
const WH={grp:null,board:null,stacks:[],key:'',label:null,glowS:null,ph:'',doneAt:0,res:null,
  enter(){const l=L();if(!l)return;css();V1=V1||v3();V2=V2||v3();const T=l.THREE;
    if(!this.grp){this.grp=new T.Group();l.tables.wh.add(this.grp)}  // daily spin: no bet board
    this.key='';this.ph='';this.prev=null;
    // hide my own avatar (it stands between the camera and the wheel)
    this.hid=null;for(const o of l.scene.children)if(o.isGroup&&o.userData?.toon&&Math.hypot(o.position.x-l.P.x,o.position.z-l.P.z)<.05){o.visible=false;this.hid=o;break}},
  buildBoard(){const l=L(),T=l.THREE;const b=new T.Group();
    // floating holo bet board, left of the wheel, tilted toward the player
    b.position.set(-2.05,1.25,.75);b.rotation.y=.42;
    const tilt=new T.Group();tilt.rotation.x=.95;b.add(tilt);
    const tex=l.canvasTex(1024,320,(g,w,h)=>{g.fillStyle='#120607';g.fillRect(0,0,w,h);const cwp=w/7;
      WKEYS.forEach((k,i)=>{const x=i*cwp;g.fillStyle=WCOLS[k];g.globalAlpha=.85;l.rr(g,x+8,10,cwp-16,h-20,22);g.fill();g.globalAlpha=1;g.strokeStyle='#f2e3b0';g.lineWidth=4;l.rr(g,x+8,10,cwp-16,h-20,22);g.stroke();
        g.fillStyle=k==='L'||k==='1'?'#1a1008':'#fff';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${k.length>2?46:k==='J'||k==='L'?40:72}px Outfit, sans-serif`;g.fillText(WLABS[k],x+cwp/2,h*.36);
        g.font='700 30px Outfit, sans-serif';g.fillText(WPAYS[k]+' to 1',x+cwp/2,h*.8)})});
    const top=new T.Mesh(new T.BoxGeometry(BW+.12,.04,BD+.12),l.lacquer);tilt.add(top);
    const face=new T.Mesh(new T.PlaneGeometry(BW,BD),new T.MeshStandardMaterial({map:tex,roughness:.5,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.35}));face.rotation.x=-Math.PI/2;face.position.y=.022;tilt.add(face);
    const rim=new T.Mesh(new T.BoxGeometry(BW+.16,.05,.03),l.gold);rim.position.set(0,.02,(BD+.12)/2);tilt.add(rim);const rim2=rim.clone();rim2.position.z=-(BD+.12)/2;tilt.add(rim2);
    const gl=l.glow(0xffc45a,2.6,.22);gl.position.set(0,0,-.1);b.add(gl);
    const stand=new T.Mesh(new T.CylinderGeometry(.03,.03,1.2,10),l.gold);stand.position.set(0,-.62,0);b.add(stand);
    const foot=new T.Mesh(new T.CylinderGeometry(.22,.26,.04,24),l.gold);foot.position.set(0,-1.23,0);b.add(foot);
    this.board=b;this.tilt=tilt;this.cells=new T.Group();tilt.add(this.cells);this.grp.add(b)},
  leave(){if(this.hid){this.hid.visible=true;this.hid=null}if(this.grp){clearGroup(this.grp);this.grp.parent?.remove(this.grp);this.grp=null}this.stacks=[];this.prev=null;this.board=null;disposeSprite(this.label);this.label=null;disposeSprite(this.glowS);this.glowS=null;this.key=''},
  update(st){const l=L();if(!l||!this.grp)return;
    const key=st.r+'|'+JSON.stringify(st.bets||{});if(key!==this.key){this.key=key;this.buildStacks(st)}
    const now=performance.now();
    if(st.ph==='done'&&this.ph!=='done'){this.doneAt=now;this.res=this.segKey(st.res);this.showResult(this.res)}
    if(st.ph!=='done'&&this.ph==='done')this.hideResult();
    this.ph=st.ph;
    for(const s of this.stacks)s.win=st.ph==='done'?s.spot===this.res:null},
  segKey(i){// read the segment key off the 2D wheel's data if present, else recompute WSEG the same way index.html does
    if(!this._seg){const c={'1':24,'2':15,'5':7,'10':4,'20':2,'J':1,'L':1},a=[];for(const[k,n]of Object.entries(c))for(let j=0;j<n;j++)a.push([k,(j+(k==='L'?0:.5))/n+(k==='J'?.5/n:0)]);this._seg=a.sort((x,y)=>x[1]-y[1]).map(x=>x[0])}
    return this._seg[i]},
  buildStacks(st){clearGroup(this.cells);this.stacks=[];const now=performance.now(),seen={};let tossed=false;
    for(const[sp,own]of Object.entries(bySpot(st))){const i=WKEYS.indexOf(sp);if(i<0)continue;
      const g=chipStack(own);g.position.set(-BW/2+CELL*(i+.5),.025,.05);this.cells.add(g);
      if(betIn(this,sp,own,g,now))tossed=true;for(const[id,a]of own)seen[id+'|'+sp]=a;
      this.stacks.push({g,spot:sp,home:[g.position.x,g.position.z],win:null})}
    this.prev=seen;if(tossed)window.LFSFX?.('toss')},
  showResult(key){const l=L(),T=l.THREE;disposeSprite(this.label);disposeSprite(this.glowS);
    const col=WCOLS[key]||'#fff';
    this.label=bigLabel(WLABS[key]||'?',col,key==='L'||key==='1'?'#1a1008':'#fff',`pays ${WPAYS[key]} to 1`);this.label.scale.set(1.2,.6,1);this.label.position.set(1.95,2.75,.6);this.grp.add(this.label);
    this.glowS=l.glow(new T.Color(col==='#111'?'#fff':col),1.1,1);this.glowS.position.set(0,2.35+1.3-.3,.3);this.grp.add(this.glowS)},
  hideResult(){disposeSprite(this.label);this.label=null;disposeSprite(this.glowS);this.glowS=null;
    for(const s of this.stacks){s.g.visible=true;s.g.scale.setScalar(1);s.g.position.set(s.home[0],.025,s.home[1])}},
  frame(dt,now){const l=L();if(!l||!this.grp||l.T.g!=='wh')return;
    if(this.label)this.label.position.y=2.75+Math.sin(now/380)*.04;
    if(this.glowS){const p=.9+Math.sin(now/140)*.35;this.glowS.scale.set(1.3*p,1.3*p,1)}
    if(this.board)this.board.position.y=1.25+Math.sin(now/700)*.03;
    for(const s of this.stacks)dropTick(s.g,now);
    if(this.ph==='done'){const s0=(now-this.doneAt-1800)/900;
      if(s0>=0&&this.swAt!==this.doneAt){this.swAt=this.doneAt;if(this.stacks.some(s=>s.win===false))window.LFSFX?.('sweep');if(this.stacks.some(s=>s.win))setTimeout(()=>window.LFSFX?.('pay'),350)}
      for(const s of this.stacks){if(s.win===false){const k=smooth(s0);if(k>0){s.g.position.y=.025+k*.5;s.g.position.x=s.home[0]+(1.2-s.home[0])*k*.4;s.g.scale.setScalar(1-k*.7);s.g.visible=k<1}}
        else if(s.win){const p=1+Math.max(0,Math.sin(now/160))*.15;s.g.scale.set(p,1,p)}}}},
  cam(sg,angle,zoom){const l=L(),g=l?.tables?.wh;if(!g)return null;V1=V1||v3();V2=V2||v3();
    const z=zoom||1,k=[-.45,1.5,0],p=[-.35,2.55,5.0];
    V1.set(k[0]+(p[0]-k[0])*z,k[1]+(p[1]-k[1])*z,k[2]+(p[2]-k[2])*z);V2.set(k[0],k[1]+.55,k[2]);g.localToWorld(V1);g.localToWorld(V2);
    return{pos:[V1.x,V1.y,V1.z],look:[V2.x,V2.y,V2.z]}}
};

window.G3D=window.G3D||{};window.G3D.rl=RL;window.G3D.wh=WH;
})();
