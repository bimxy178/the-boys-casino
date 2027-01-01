// cards: 3D Blackjack and Baccarat renderers (original art)
(()=>{
'use strict';
const G=window.G3D=window.G3D||{};
const L=()=>window.LF3D;
const DUR=.46,FLIP=.34;

/* ---------- shared CSS for the dock ---------- */
function css(){
  if(document.getElementById('g3d-cards-css'))return;
  const s=document.createElement('style');s.id='g3d-cards-css';
  s.textContent=`
body.seat3d #bjt .dealer,body.seat3d #bjt .arc,body.seat3d #bjt .seat .hand,body.seat3d #bat .bhands .hand{display:none}
body.seat3d #bjt .seats{grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px}
body.seat3d #bjt .seat{min-height:0;padding:6px;gap:2px;font-size:13px}
body.seat3d #bjt .seat .hv{font-size:12px}
body.seat3d #bjt .msg,body.seat3d #bat .msg{font-size:17px}
body.seat3d #bat .bspot{padding:8px 6px}body.seat3d #bat .bspot b{font-size:17px}
body.seat3d #bat .hist span,body.seat3d #bjt .hist span{min-width:26px;height:26px;font-size:12px}
body.seat3d .ctrl{padding:8px 0}
body.seat3d .chipbtn{width:46px;height:46px}
`;document.head.appendChild(s);
}

/* ---------- small helpers ---------- */
const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3),easeQ=t=>t<0?0:t>1?1:1-Math.pow(1-t,4),easeIO=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function mats(){
  const X=L();if(X._cardsM)return X._cardsM;
  const {THREE}=X,face={};
  const get=c=>{if(!c||c==='??')return null;if(!face[c])face[c]=X.cardMats[c]||(X.cardMats[c]=new THREE.MeshStandardMaterial({map:X.cardTex(c[0]==='T'?'10':c[0],c[1]),color:X.cardTint??0xa8a296,roughness:.92,envMapIntensity:.06}));return face[c]};
  const back=X.cardMats.back||(X.cardMats.back=new THREE.MeshStandardMaterial({map:X.cardBack,color:X.cardTint??0xa8a296,roughness:.92,envMapIntensity:.06}));
  const edge=new THREE.MeshStandardMaterial({color:0x9c968a,roughness:.92,envMapIntensity:.06});
  const cardBox=new THREE.BoxGeometry(.14,.004,.2);
  const ring=new THREE.TorusGeometry(.2,.012,8,48),disc=new THREE.CircleGeometry(.2,40);
  const ringM=new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.9,toneMapped:false});
  const turnM=new THREE.MeshBasicMaterial({color:0x5ef0a0,transparent:true,opacity:.9,toneMapped:false});
  const discM=new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.18,depthWrite:false,toneMapped:false});
  return X._cardsM={get,back,edge,cardBox,ring,disc,ringM,turnM,discM};
}
// a 2-sided card: box body + face plane (up) + back plane (down). rotation.z=PI shows back.
function makeCard(code){
  const X=L(),{THREE}=X,M=mats(),g=new THREE.Group();
  const body=new THREE.Mesh(M.cardBox,M.edge);g.add(body);
  const f=new THREE.Mesh(X.cardG,M.get(code)||M.back);f.rotation.x=-Math.PI/2;f.position.y=.0025;g.add(f);
  const b=new THREE.Mesh(X.cardG,M.back);b.rotation.x=Math.PI/2;b.position.y=-.0025;g.add(b);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  g.userData={code,face:f};return g;
}
function labelSprite(text,sub,col){return L().makeLabel(text,sub,col||'#f2c14e')}
function dispose(o){if(!o)return;o.parent?.remove(o);if(o.isSprite){o.material.map?.dispose();o.material.dispose()}}
// a bet in the player's own chips (chips.js)
function stackMeshes(par,amt,x,y,z,ang,pid){const grp=new (L().THREE.Group)();grp.position.set(x,y,z);par.add(grp);return G.chips.pile(grp,[[pid,amt]],{ang})}

/* ---------- table camera: first person, seat view or top-down view (V or the camera button), shared by blackjack, baccarat and hold'em ----------
   First person (eyes, the default; also at roulette and craps) is your own character's view, driven by seatlook.js in the main
   script; V goes eyes -> seat view -> top-down -> eyes at the card tables, eyes <-> table view at roulette and craps.
   Each game gives the table points that must stay in view (in table space) and a direction. fit() finds the closest camera that keeps
   every point inside the free part of the screen (below the top bar, above the game panel) for the current screen shape and field of view.
   Results are cached per game, seat, view and screen shape, so it costs nothing per frame. */
const TC={mode:(()=>{try{return localStorage.getItem('lf_tcam')==='top'?'top':'seat'}catch{return'seat'}})(),cache:new Map(),ovAt:0,ylo:-.1,btn:null,
  games:{bj:1,ba:1,pk:1},fgames:{bj:1,ba:1,pk:1,rl:1,cp:1},on:false,
  eyes:(()=>{try{return localStorage.getItem('lf_fpv')!=='0'}catch{return true}})(),
  setEyes(v){this.eyes=!!v;try{localStorage.setItem('lf_fpv',v?'1':'0')}catch{}this.cache.clear();this.sync()},
  set(m){this.mode=m==='top'?'top':'seat';try{localStorage.setItem('lf_tcam',this.mode)}catch{}this.cache.clear();this.sync()},
  toggle(){const fg=this.fgame(),cg=this.game();
    if(fg&&this.eyes){this.setEyes(false);if(cg)this.set('seat');else this.sync();return}
    if(cg&&this.mode==='seat'){this.set('top');return}
    if(fg){this.setEyes(true);this.lamps(null);if(cg)this.set('seat');else this.sync();return}
    this.set(this.mode==='top'?'seat':'top')},
  sync(){const b=this.btn;if(!b)return;const fg=this.fgame(),cg=this.game();let t,l;
    if(fg&&this.eyes){t='Table view';l=cg?'Switch to the seat view':'Switch to the table view'}
    else if(cg&&this.mode==='seat'){t='Top view';l='Switch to the top-down view'}
    else if(fg){t='👁 Eyes';l='Switch to first person: look around the table'}
    else{t=this.mode==='top'?'Seat view':'Top view';l=this.mode==='top'?'Switch to the seat view':'Switch to the top-down view'}
    if(b.textContent!==t)b.textContent=t;b.title=l+' (V)';b.setAttribute('aria-label',b.title)},
  // seated (not watching someone) at a table that has the first-person view
  fgame(){const b=document.body,X=window.LF3D;if(!b.classList.contains('seat3d')||!X)return null;const g=X.view;if(!this.fgames[g]||!X.myseat||X.myseat.g!==g)return null;return X.pov&&X.me&&X.pov!==X.me.id?null:g},
  // first person is showing right now
  fpv(){return!!(this.eyes&&this.fgame())},
  // which game you're seated at, if it uses this camera
  game(){const b=document.body;if(!b.classList.contains('seat3d'))return null;const g=window.LF3D?.T?.g;return g&&this.games[g]?g:null},
  ui(){if(this.btn||!document.getElementById('zoomCtl'))return;const b=document.createElement('button');b.id='tcamB';b.style.cssText='width:auto;padding:0 10px;font-size:14px';
    b.onclick=e=>{e.stopPropagation();this.toggle();b.blur()};document.getElementById('zoomCtl').prepend(b);this.btn=b;this.sync();
    addEventListener('keydown',e=>{if(e.code!=='KeyV'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable))return;if(!this.game()&&!this.fgame())return;e.preventDefault();e.stopPropagation();this.toggle()},true)},
  show(on){this.on=!!on;this.vis();if(!on)this.lamps(null)},
  vis(){this.ui();if(this.btn)this.btn.style.display=this.on||this.fgame()?'':'none';this.sync()},
  // the pendant lamp over the table would block a camera looking straight down: hide its shade, cord and beam (not its light) in the top view
  hid:[],hidFor:null,
  lamps(grp){const want=grp&&this.mode==='top'?grp:null;if(want===this.hidFor)return;this.hid.forEach(o=>o.visible=true);this.hid=[];this.hidFor=want;if(!want)return;
    const X=window.LF3D,c=new X.THREE.Vector3();want.getWorldPosition(c);
    for(const o of X.scene?.children||[]){if(!o.isGroup||Math.abs(o.position.y-3.15)>.05||Math.hypot(o.position.x-c.x,o.position.z-c.z)>2.4)continue;
      if(!o.children.some(k=>k.isSpotLight))continue;for(const k of o.children)if(k.visible&&(k.isMesh||k.isSprite)){k.visible=false;this.hid.push(k)}}
    if(X.lampM?.visible){X.lampM.visible=false;this.hid.push(X.lampM)}},
  // free screen band in NDC: top bar ~64px, game panel from its real top edge (read at most twice a second)
  band(){const now=performance.now();if(now>this.ovAt){this.ovAt=now+500;const ov=document.getElementById('ov'),H=innerHeight||800;
      const top=ov&&!ov.hidden&&ov.getBoundingClientRect?ov.getBoundingClientRect().top:H*.6,f=Math.min(.8,Math.max(.4,top/H));const y=1-2*f+.06;
      if(Math.abs(y-this.ylo)>.04){this.ylo=y;this.cache.clear()}}
    return{ylo:this.ylo,yhi:1-2*(70/(innerHeight||800)),xm:.9}},
  // pts: [[x,y,z],...] table space; yaw: camera sits toward (cos yaw, sin yaw) from the points; pitch: radians down from level
  fit(key,pts,yaw,pitch0){
    const cam=window.LF3D?.camera,asp=(innerWidth||1280)/(innerHeight||800),fov=(cam?.fov||55)*Math.PI/360,b=this.band();
    const k=key+'|'+this.mode+'|'+asp.toFixed(2)+'|'+fov.toFixed(3)+'|'+b.ylo.toFixed(2);let r=this.cache.get(k);if(r)return r;
    // stay under the ceiling (6.2 m): if the view needs more height, tilt the camera down less steeply and try again
    for(let pitch=pitch0;;pitch-=.08){r=this.solve(pts,yaw,pitch,fov,asp,b);if(r.c[1]-r.f[1]*r.D<=this.maxY||pitch<.8)break}
    this.cache.set(k,r);if(this.cache.size>40)this.cache.delete(this.cache.keys().next().value);return r},
  maxY:5.7,
  solve(pts,yaw,pitch,fov,asp,b){
    const cp=Math.cos(pitch),f=[-Math.cos(yaw)*cp,-Math.sin(pitch),-Math.sin(yaw)*cp],rt=[-f[2],0,f[0]],rl=Math.hypot(rt[0],rt[2]);rt[0]/=rl;rt[2]/=rl;
    const up=[rt[1]*f[2]-rt[2]*f[1],rt[2]*f[0]-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]];
    const c=[0,0,0];pts.forEach(p=>{c[0]+=p[0]/pts.length;c[1]+=p[1]/pts.length;c[2]+=p[2]/pts.length});
    const V=pts.map(p=>{const v=[p[0]-c[0],p[1]-c[1],p[2]-c[2]];return[v[0]*rt[0]+v[1]*rt[1]+v[2]*rt[2],v[0]*up[0]+v[1]*up[1]+v[2]*up[2],v[0]*f[0]+v[1]*f[1]+v[2]*f[2]]});
    const th=Math.tan(fov),ym=(b.ylo+b.yhi)/2,yh=(b.yhi-b.ylo)/2;
    // for a distance D, shift the camera (ox,oy) to centre the points in the band, then check the spread
    const tryD=D=>{let ox=0,oy=0,sx=0,sy=0;for(let it=0;it<8;it++){let x0=9,x1=-9,y0=9,y1=-9;
        for(const[x,y,z]of V){const d=Math.max(.05,D+z),nx=(x-ox)/(d*th*asp),ny=(y-oy)/(d*th);if(nx<x0)x0=nx;if(nx>x1)x1=nx;if(ny<y0)y0=ny;if(ny>y1)y1=ny}
        const ex=(x0+x1)/2,ey=(y0+y1)/2-ym;ox+=ex*D*th*asp;oy+=ey*D*th;sx=(x1-x0)/2;sy=(y1-y0)/2}
      return{ox,oy,ok:sx<=b.xm&&sy<=yh}};
    let lo=.5,hi=30,best=tryD(hi);for(let i=0;i<22;i++){const m=(lo+hi)/2,t=tryD(m);if(t.ok){hi=m;best=t}else lo=m}
    const D=hi,cc=[c[0]+rt[0]*best.ox+up[0]*best.oy,c[1]+rt[1]*best.ox+up[1]*best.oy,c[2]+rt[2]*best.ox+up[2]*best.oy];
    return{c:cc,f,D}},
  // world camera for a table group; zoom scales the distance (the +/- buttons and mouse wheel)
  pose(grp,r,zoom){this.lamps(grp);const D=Math.min(r.D*zoom,(this.maxY+.3-r.c[1])/Math.max(.05,-r.f[1])),p=[r.c[0]-r.f[0]*D,r.c[1]-r.f[1]*D,r.c[2]-r.f[2]*D];const P=toWorld(grp,p[0],p[1],p[2]),Lk=toWorld(grp,r.c[0],r.c[1],r.c[2]);
    return{pos:[P.x,P.y,P.z],look:[Lk.x,Lk.y,Lk.z],raw:true,rate:4}}
};
G.tcam=TC;

/* ---------- generic table scene manager ---------- */
function Scene(game){
  return {game,root:null,cards:new Map(),stacks:new Map(),labels:new Map(),movers:[],hidden:[],rings:[],fx:[],lastR:null,lastPh:null,camA0:null,
    tbl(){return L().tables[this.game]},
    enter(){
      css();TC.show(true);const X=L(),{THREE}=X,t=this.tbl();if(!t)return;
      this.root=new THREE.Group();t.add(this.root);
      // hide decorative cards and loose chips (keep the dealer's tray)
      t.children.forEach(o=>{if(!o.isMesh)return;const isCard=o.geometry===X.cardG,isChip=o.geometry===X.chipG&&o.position.z>.34;if((isCard||isChip)&&o.visible){o.visible=false;this.hidden.push(o)}});
      this.camA0=null;this.lastR=null;this.lastPh=null;this.calm=true;
    },
    leave(){
      TC.show(false);this.hidden.forEach(o=>o.visible=true);this.hidden=[];
      for(const l of this.labels.values())dispose(l.s);this.labels.clear();
      this.fx.forEach(f=>dispose(f.o));this.fx=[];
      if(this.root){this.root.parent?.remove(this.root);this.root=null}
      this.cards.clear();this.stacks.clear();this.movers=[];this.rings=[];
    },
    // place/animate a card by key
    card(key,code,x,z,rot,from,delay,fd){
      let c=this.cards.get(key);const t=performance.now()/1000;
      if(!c){if(!this.cards.size&&!this.calm)window.LFSFX?.('shuffle');const m=makeCard(code);m.position.set(from[0],this.H+.12,from[2]);m.rotation.set(0,rot,Math.PI);this.root.add(m);
        const up=!!(code&&code!=='??');
        // a new card leaves the shoe face down, glides low with a little spin and turns face up as it lands
        c={m,code,sx:from[0],sz:from[2],tx:x,tz:z,rot,r0:rot+.9,shoe:true,start:t+(delay??this.queue*.16),flip:up,fl0:null};
        if(this.calm){c.start=t-DUR;c.snd=1;c.flip=false;c.shoe=false;m.rotation.z=up?0:Math.PI}
        this.cards.set(key,c);this.queue++}
      else{if(c.code!==code){c.code=code;if(code&&code!=='??'){c.m.userData.face.material=mats().get(code);c.flip=true;c.fl0=null;c.flipAt=t+(fd||0)}}
        if(Math.abs(c.tx-x)>.001||Math.abs(c.tz-z)>.001){c.sx=c.m.position.x;c.sz=c.m.position.z;c.tx=x;c.tz=z;c.start=t;c.r0=c.rot;c.shoe=false}}
      c.rot=rot;c.seen=this.gen;return c;
    },
    stack(key,amt,x,z,ang,pid){
      let s=this.stacks.get(key);const cm=G.chips.setOf(pid);
      if(s&&s.amt===amt&&s.cm===cm){s.seen=this.gen;return s}
      const old=s;if(s)s.g.parent?.remove(s.g);
      const g=stackMeshes(this.root,amt,x,this.H,z,ang,pid);s={g,amt,cm,seen:this.gen,x,z};this.stacks.set(key,s);
      // a new bet slides in from the player's side of the table; a raised bet re-stacks with the chips dropping in
      if(!this.calm)s.anim={t0:performance.now()/1000,fx:old?x:x+Math.cos(ang)*.55,fz:old?z:z+Math.sin(ang)*.55,slide:!old};
      return s;
    },
    label(key,text,sub,col,x,y,z){
      let l=this.labels.get(key);const sig=text+'|'+sub+'|'+col;
      if(!l||l.sig!==sig){if(l)dispose(l.s);const s=labelSprite(text,sub,col),k=/\(you\)/.test(text)||key==='dl'||key==='lp'||key==='lb'?1:.82;s.scale.set(.72*k,.24*k,1);this.root.add(s);l={s,sig,k,me:/\(you\)/.test(text)};this.labels.set(key,l)}
      l.s.position.set(x,y,z);l.seen=this.gen;return l;
    },
    begin(){this.gen=(this.gen||0)+1;this.queue=0},
    end(){
      for(const[k,c]of this.cards)if(c.seen!==this.gen){
        // sweep away to the discard
        this.movers.push({o:c.m,fx:c.m.position.x,fz:c.m.position.z,tx:this.discard[0],tz:this.discard[2],t0:performance.now()/1000,d:.45,kill:true,snd:'gather'});this.cards.delete(k)}
      for(const[k,s]of this.stacks)if(s.seen!==this.gen){s.g.parent?.remove(s.g);this.stacks.delete(k)}
      for(const[k,l]of this.labels)if(l.seen!==this.gen){dispose(l.s);this.labels.delete(k)}
    },
    ring(x,z,mat,scale=1){const X=L(),{THREE}=X,M=mats();const r=new THREE.Mesh(M.ring,mat);r.rotation.x=-Math.PI/2;r.position.set(x,this.H+.006,z);r.scale.setScalar(scale);this.root.add(r);
      const d=new THREE.Mesh(M.disc,M.discM);d.rotation.x=-Math.PI/2;d.position.set(x,this.H+.004,z);d.scale.setScalar(scale);this.root.add(d);this.rings.push(r,d);return r},
    clearRings(){this.rings.forEach(r=>r.parent?.remove(r));this.rings=[]},
    float(text,col,x,z){const X=L(),{THREE}=X;
      const t=X.canvasTex(256,96,(g,w,h)=>{g.font='800 60px Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(text,w/2,h/2);g.fillStyle=col;g.fillText(text,w/2,h/2)});
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));s.scale.set(.6,.225,1);s.renderOrder=12;s.position.set(x,this.H+.35,z);this.root.add(s);
      this.fx.push({o:s,t0:performance.now()/1000,y0:this.H+.35})},
    burst(x,z,col){const X=L();const gl=X.glow(col,1.4,.9);gl.position.set(x,this.H+.05,z);this.root.add(gl);this.fx.push({o:gl,t0:performance.now()/1000,glow:true})},
    // winnings leave the dealer's tray, land beside the bet, then after a moment slide off to the player (out = direction of the seat)
    flyChips(amt,from,to,delay=0,out,pid){if(amt<=0)return;const g=stackMeshes(this.root,amt,from[0],this.H,from[2],0,pid);g.visible=false;
      this.movers.push({o:g,fx:from[0],fz:from[2],tx:to[0],tz:to[2],t0:performance.now()/1000+delay,d:.62,kill:false,arc:.22,hold:1.7,out:out||[0,1],snd:'pay',snd2:'collect'})},
    frame(dt,now){
      if(!this.root)return;const t=now/1000;
      // through your own eyes your name tag hangs right in front of your face: keep it small
      const fp=TC.fpv();for(const l of this.labels.values())if(l.me&&l.fp!==fp){l.fp=fp;const q=l.k*(fp?.34:1);l.s.scale.set(.72*q,.24*q,1)}
      for(const c of this.cards.values()){
        const m=c.m,u=Math.min(1,Math.max(0,(t-c.start)/DUR)),k=easeQ(u);if(u>0&&!c.snd){c.snd=1;L().dealDir=c.dir;window.LFSFX?.('deal')}
        m.visible=t>=c.start||!c.shoe;
        m.position.x=c.sx+(c.tx-c.sx)*k;m.position.z=c.sz+(c.tz-c.sz)*k;
        m.position.y=this.H+.004+(c.shoe?(1-k)*.11+Math.sin(u*Math.PI)*.04:Math.sin(u*Math.PI)*.06);m.rotation.y=c.rot+(c.r0-c.rot)*(1-k)*(1-k);
        if(c.flip&&u>=.72&&t>=(c.flipAt||0)){if(c.fl0==null){c.fl0=t;L().dealDir=c.dir;window.LFSFX?.('flip')}const f=easeIO((t-c.fl0)/FLIP);m.rotation.z=Math.PI*(1-f);m.position.y+=Math.sin(f*Math.PI)*.085;if(f>=1)c.flip=false}
        else if(!c.flip&&(!c.code||c.code==='??'))m.rotation.z=Math.PI;
        else if(!c.flip)m.rotation.z=0;
      }
      for(let i=this.movers.length-1;i>=0;i--){const v=this.movers[i],k=ease((t-v.t0)/v.d);if(t<v.t0)continue;if(v.snd){window.LFSFX?.(v.snd);v.snd=null}
        v.o.position.x=v.fx+(v.tx-v.fx)*k;v.o.position.z=v.fz+(v.tz-v.fz)*k;if(v.arc)v.o.position.y=this.H+Math.sin(k*Math.PI)*v.arc;
        v.o.visible=true;
        if(k>=1){if(v.kill){v.o.parent?.remove(v.o);this.movers.splice(i,1)}else{const c=(t-v.t0-v.d-(v.hold||0))/.45;
          if(c>0){if(v.snd2){window.LFSFX?.(v.snd2);v.snd2=null}const e=easeIO(c);v.o.position.x=v.tx+v.out[0]*.7*e;v.o.position.z=v.tz+v.out[1]*.7*e;v.o.scale.setScalar(Math.max(.001,1-e*e))}
          if(c>=1){v.o.parent?.remove(v.o);this.movers.splice(i,1)}}}}
      for(const s of this.stacks.values()){const a=s.anim;if(!a)continue;const e=t-a.t0;if(!a.snd&&e>=(a.slide?.2:.05)){a.snd=1;window.LFSFX?.(a.slide?'toss':'chip')}
        if(a.slide){const k=easeQ(e/.36);s.g.position.x=a.fx+(s.x-a.fx)*k;s.g.position.z=a.fz+(s.z-a.fz)*k;s.g.position.y=this.H+Math.sin(Math.min(1,e/.36)*Math.PI)*.05}
        let done=e>.4;s.g.children.forEach((c,i)=>{const q=(e-(a.slide?.22:0)-i*.012)/.15;if(q<1)done=false;c.position.y=c.userData.y0+(q<0?.14:(1-ease(q))*.14)});
        if(done){s.g.position.set(s.x,this.H,s.z);s.g.children.forEach(c=>c.position.y=c.userData.y0);s.anim=null}}
      for(let i=this.fx.length-1;i>=0;i--){const f=this.fx[i],a=t-f.t0;
        if(f.glow){f.o.material.opacity=Math.max(0,.9-a*.45);f.o.scale.setScalar(1.4+a*.8)}else{f.o.position.y=f.y0+a*.25;f.o.material.opacity=Math.max(0,1-Math.max(0,a-1.6)*.8)}
        if(a>3){dispose(f.o);this.fx.splice(i,1)}}
      const p=.75+Math.sin(t*4)*.25;for(const r of this.rings)if(r.geometry===mats().ring)r.material.opacity=p;
    }
  };
}
// world position helper for cam
function toWorld(grp,x,y,z){const v=new (L().THREE.Vector3)(x,y,z);grp.updateMatrixWorld();return grp.localToWorld(v)}

/* ---------- BLACKJACK ---------- */
const BJS=Scene('bj');BJS.H=.86;BJS.discard=[.97,0,.23];
const SHOE=[-.76,0,.4];   // the mouth of the shoe (placed in room.js)
const seatAng=i=>Math.PI-.36-i*(Math.PI-.72)/4;
const tot=c=>{let t=0,a=0;for(const x of c){if(!x||x==='??')continue;const r=x[0];if(r==='A'){a++;t+=11}else t+='TJQK'.includes(r)?10:+r}while(t>21&&a){t-=10;a--}return t};
function bjSeatIdx(st,id){const s=st.seats?.[id];return Number.isInteger(s?.i)?s.i:Math.max(0,(st.order||[]).indexOf(id))}   // s.i = the stool they sat on
G.bj={
  enter(){BJS.camA0=null;BJS.enter()},
  leave(){BJS.leave()},
  cam(s,angle,zoom){
    const t=BJS.tbl();if(!t)return null;const st=L().T.st,id=(L().pov||L().me.id),H=BJS.H,sat=!!(st&&st.order?.includes(id)),i=sat?bjSeatIdx(st,id):2;
    if(TC.mode==='top')return TC.pose(t,TC.fit('bj:top',[[-2.25,H,-.1],[2.25,H,-.1],[0,H,2.3],[-1.6,H,1.6],[1.6,H,1.6],[0,H+.3,-.45]],Math.PI/2,1.32),zoom);
    const sa=seatAng(i),ca=Math.cos(sa),sn=Math.sin(sa),nh=Math.max(1,st?.seats?.[id]?.h?.length||1),w=.12+(nh-1)*.2,px=-sn*w,pz=ca*w;
    // your cards, your bet circle and the dealer's cards (with her total above them)
    const pts=[[ca*1.3+px,H,sn*1.3+pz],[ca*1.3-px,H,sn*1.3-pz],[ca*1.52+sn*.3,H,sn*1.52-ca*.3],[ca*1.9,H,sn*1.9],[-.42,H,.62],[.42,H,.62],[0,H+.66,.55]];
    return TC.pose(t,TC.fit('bj:'+i+':'+nh,pts,sa+(Math.PI/2-sa)*.3,.74),zoom);
  },
  update(st){
    const S=BJS;if(!S.root)return;S.begin();S.clearRings();const me=(L().pov||L().me.id),H=S.H;
    const fresh=!S.cards.size,dly=(k,i)=>fresh&&k<2?(k*6+i)*.16:undefined;   // stools 0-4 in order, then the dealer (5)
    // dealer cards along the flat side
    (st.dealer||[]).forEach((c,k)=>{const n=st.dealer.length;S.card('d'+k,c==='??'?null:c,(k-(n-1)/2)*.16,.62,0,SHOE,dly(k,5))});
    if(st.dealer?.length){const hid=st.dealer.includes('??');const v=tot(st.dealer);S.label('dl','Dealer',hid?(v?v+' + ?':''):String(v)+(v>21?' bust':''),'#f2c14e',0,H+.55,.55)}
    // seats
    (st.order||[]).forEach((id,si)=>{const s=st.seats[id];if(!s)return;const a=seatAng(s.i??si),ca=Math.cos(a),sa=Math.sin(a);
      const bx=ca*1.82,bz=sa*1.82;
      if(id===me)S.ring(bx,bz,mats().ringM,1.05);
      if(st.turn===id&&st.ph==='play')S.ring(ca*1.38,sa*1.38,mats().turnM,1.7);
      const hands=s.h?.length?s.h:null;
      if(hands){hands.forEach((h,hi)=>{const nh=hands.length,off=(hi-(nh-1)/2)*.34,px=-sa*off,pz=ca*off;
          h.c.forEach((c,k)=>{const r=1.36-k*.03,x=ca*r+px+sa*k*.1,z=sa*r+pz-ca*k*.1;S.card(`s${id}:${hi}:${k}`,c,x,z,-a+Math.PI/2+.08*k,SHOE,nh===1?dly(k,s.i??si):undefined)});
          S.stack(`b${id}:${hi}`,h.b,ca*1.82+px,sa*1.82+pz,a,id);
        });
        const txt=hands.map(h=>{const v=tot(h.c);return h.st==='bj'?'Blackjack':v>21?v+' bust':String(v)}).join(' / ');
        S.label('l'+id,String(s.n).slice(0,14)+(id===me?' (you)':''),txt,id===me?'#5ef0a0':'#f2c14e',ca*1.45,H+.62,sa*1.45);
      }else{if(s.b)S.stack('b'+id,s.b,bx,bz,a,id);S.label('l'+id,String(s.n).slice(0,14)+(id===me?' (you)':''),s.b?'Bet '+L().fmt(s.b):'No bet yet',id===me?'#5ef0a0':'#f2c14e',ca*1.95,H+.5,sa*1.95)}
    });
    S.end();
    // results
    const key=st.r+':'+st.ph;
    if(st.ph==='done'&&S.lastPh!=='done'&&!S.calm){
      (st.order||[]).forEach((id,si)=>{const s=st.seats[id];if(!s?.h?.length)return;const a=seatAng(s.i??si),ca=Math.cos(a),sa=Math.sin(a),net=s.net||0;
        const pos=[ca*1.82,0,sa*1.82];
        if(net>0){S.flyChips(net,[0,0,.22],[pos[0]-sa*.24,0,pos[2]+ca*.24],.25+si*.12,[ca,sa],id);S.burst(pos[0],pos[2],0x5ef0a0);S.float('+'+L().fmt(net),'#5ef0a0',pos[0],pos[2])}
        else if(net<0){for(const[k,st2]of S.stacks)if(k.startsWith('b'+id)){S.movers.push({o:st2.g,fx:st2.g.position.x,fz:st2.g.position.z,tx:0,tz:.22,t0:performance.now()/1000+.3,d:.6,kill:true,arc:.2,snd:'sweep'});S.stacks.delete(k)}
          S.burst(pos[0],pos[2],0xff4a5a);S.float(L().fmt(net),'#ff8a8a',pos[0],pos[2])}
        else{S.float('Push','#ffffff',pos[0],pos[2])}});
    }
    S.lastPh=st.ph;S.lastR=st.r;S.calm=false;
  },
  frame(dt,now){BJS.frame(dt,now)}
};

/* ---------- BACCARAT ---------- (the kidney table and its printed layout: BACL in src/js/world/setup.js) */
const BL=new Proxy({},{get:(o,k)=>window.BACL?.[k]});   // the table layout (window.BACL, src/js/world/setup.js), shared with room.js
const BAS=Scene('ba');BAS.H=.86;BAS.discard=[-.88,0,.32];
let BSHOE=[.76,0,.37];
const bacV=c=>c[0]==='A'?1:'TJQK'.includes(c[0])?0:+c[0];
const bacT=h=>h.reduce((a,c)=>a+(c&&c!=='??'?bacV(c):0),0)%10;
const bacUp=h=>!!h?.length&&!h.includes('??');
// which seat a bettor's chips sit at: the stool they bet from (B.s), else a free seat
function baSeats(st){const m={},used=new Set();const E=Object.entries(st.bets||{});
  for(const[id,B]of E)if(Number.isInteger(B.s)&&B.s>=0&&B.s<BL.N&&!used.has(B.s)){m[id]=B.s;used.add(B.s)}
  for(const[id]of E)if(m[id]==null){let k=0;while(used.has(k)&&k<BL.N)k++;m[id]=k<BL.N?k:Object.keys(m).length%BL.N;used.add(m[id])}
  return m}
function baMySeat(st){const X=L(),id=X.pov||X.me.id,ms=X.myseat;if(id===X.me.id&&ms&&ms.g==='ba'&&Number.isInteger(ms.gs))return ms.gs;const s=st&&baSeats(st)[id];return s==null?null:s}   // pov: the player you spectate
// big score plaque over each hand: side name, the total so far (third cards included), NATURAL, and WINS / TIE / dimmed at the end
function baPlaque(S,key,side,cards,res,x,y,z){
  const tot=bacT(cards),nat=cards.length===2&&tot>=8,sig=side+tot+res+nat+cards.length;let l=S.labels.get(key);
  if(!l||l.sig!==sig){if(l)dispose(l.s);const X=L(),{THREE}=X,P=side==='p',base=P?'#2a63d4':'#c8283a',lite=P?'#9cc4ff':'#ffa4ac',gold='#ffd34d';
    const t=X.canvasTex(320,236,(g,w,h)=>{const r=(x,y,ww,hh,rad)=>{g.beginPath();g.moveTo(x+rad,y);g.arcTo(x+ww,y,x+ww,y+hh,rad);g.arcTo(x+ww,y+hh,x,y+hh,rad);g.arcTo(x,y+hh,x,y,rad);g.arcTo(x,y,x+ww,y,rad);g.closePath()};
      const hi=(res==='win'||res==='tie'||res==='dragon'||res==='panda'),dim=res==='lose';
      if(hi){g.shadowColor=gold;g.shadowBlur=26}r(14,14,w-28,h-28,30);const gr=g.createLinearGradient(0,14,0,h-14);gr.addColorStop(0,dim?'#3a3a42':base);gr.addColorStop(1,dim?'#1c1c22':'#0b0b12');g.fillStyle=gr;g.fill();
      g.shadowBlur=0;g.lineWidth=hi?10:5;g.strokeStyle=hi?gold:dim?'#777':lite;g.stroke();
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=dim?'#aaa':'#fff';g.font='800 34px Outfit, sans-serif';g.fillText(P?'PLAYER':'BANKER',w/2,48);
      g.font='900 112px Outfit, sans-serif';g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.6)';g.strokeText(String(tot),w/2,128);g.fillStyle=hi?gold:dim?'#bbb':'#fff';g.fillText(String(tot),w/2,128);
      const tag=res==='dragon'?'DRAGON 7':res==='panda'?'PANDA 8':res==='win'?'WINS':res==='tie'?'TIE':nat?'NATURAL':'';if(tag){g.font='800 30px Outfit, sans-serif';g.fillStyle=hi?gold:lite;g.fillText(tag,w/2,194)}});
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));s.renderOrder=11;const hi=(res==='win'||res==='tie'||res==='dragon'||res==='panda');s.scale.set(hi?.52:.46,hi?.38:.34,1);S.root.add(s);l={s,sig};S.labels.set(key,l)}
  l.s.position.set(x,y,z);l.seen=S.gen;return l}
/* the scoreboard on the pole by the table: bead plate (every hand in order, with its winning total) and big road (a column per
   streak, ties as green slashes), the way real baccarat boards show the shoe. Drawn into the canvas the room built (userData.baRoad). */
function baRoadDraw(cv,road){const g=cv.getContext('2d'),w=cv.width,h=cv.height,k=w/512;g.save();g.scale(k,k);const W=512,Hh=h/k;
  g.fillStyle='#07080c';g.fillRect(0,0,W,Hh);g.fillStyle='#11131b';g.fillRect(8,8,W-16,40);
  g.font='700 24px Georgia, serif';g.textAlign='left';g.textBaseline='middle';g.fillStyle='#f2c14e';g.fillText('BACCARAT',18,28);
  g.font='600 15px Outfit, sans-serif';g.textAlign='right';g.fillStyle='#cfd3dc';g.fillText('THIS SHOE',W-18,28);
  const R=road||[],cnt={p:0,b:0,t:0};R.forEach(x=>cnt[x[0]]++);
  // bead plate: 6 rows, filled top to bottom then left to right (last 48 hands)
  const cs=19,bx=12,by=58,bead=R.slice(-48);g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=1;
  for(let c=0;c<=8;c++){g.beginPath();g.moveTo(bx+c*cs*1.25,by);g.lineTo(bx+c*cs*1.25,by+6*cs*1.25);g.stroke()}for(let r=0;r<=6;r++){g.beginPath();g.moveTo(bx,by+r*cs*1.25);g.lineTo(bx+8*cs*1.25,by+r*cs*1.25);g.stroke()}
  bead.forEach((x,i)=>{const c=Math.floor(i/6),r=i%6,px=bx+c*cs*1.25+cs*.625,py=by+r*cs*1.25+cs*.625;g.fillStyle=x[0]==='p'?'#2f6fe4':x[0]==='b'?'#d62e43':'#21a35b';
    g.beginPath();g.arc(px,py,cs*.5,0,7);g.fill();g.fillStyle='#fff';g.font='700 13px Outfit, sans-serif';g.textAlign='center';g.fillText(String(x[0]==='p'?x[1]:x[0]==='b'?x[2]:x[1]),px,py+1)});
  // big road: same winner runs down a column (6 deep, then turns right), a new winner starts a new column, ties mark the last circle
  const rx=bx+8*cs*1.25+14,rw=W-rx-12,rc=15,cols=Math.floor(rw/rc);const cells=[];let col=-1,row=0,last=null,ties=0;
  for(const x of R){if(x[0]==='t'){if(cells.length)cells[cells.length-1].t++;else ties++;continue}
    if(x[0]!==last){col++;row=0;last=x[0]}else{row++;if(row>5){row=5;col++}}cells.push({c:col,r:row,s:x[0],t:0})}
  const off=Math.max(0,col-cols+1);g.strokeStyle='rgba(255,255,255,.08)';
  for(let c=0;c<=cols;c++){g.beginPath();g.moveTo(rx+c*rc,by);g.lineTo(rx+c*rc,by+6*rc);g.stroke()}for(let r=0;r<=6;r++){g.beginPath();g.moveTo(rx,by+r*rc);g.lineTo(rx+cols*rc,by+r*rc);g.stroke()}
  for(const e of cells){const c=e.c-off;if(c<0)continue;const px=rx+c*rc+rc/2,py=by+e.r*rc+rc/2;g.lineWidth=2.6;g.strokeStyle=e.s==='p'?'#4a86ff':'#ff4a5e';g.beginPath();g.arc(px,py,rc*.36,0,7);g.stroke();
    if(e.t){g.strokeStyle='#2fd27a';g.lineWidth=2.2;g.beginPath();g.moveTo(px-rc*.36,py+rc*.36);g.lineTo(px+rc*.36,py-rc*.36);g.stroke()}}
  // totals
  const ty=by+6*cs*1.25+22;g.font='700 16px Outfit, sans-serif';g.textAlign='left';
  [['PLAYER',cnt.p,'#4a86ff'],['BANKER',cnt.b,'#ff4a5e'],['TIE',cnt.t,'#2fd27a']].forEach(([n,v,c],i)=>{const x=18+i*120;g.fillStyle=c;g.beginPath();g.arc(x,ty,7,0,7);g.fill();g.fillStyle='#e8e8ee';g.fillText(n+' '+v,x+13,ty+1)});
  g.textAlign='right';g.fillStyle='#8a8f9c';g.fillText(R.length?'HANDS '+R.length:'NEW SHOE',W-18,ty+1);g.restore()}
G.baRoad=baRoadDraw;
let baRoadSig='';
function baRoadUpdate(road){const t=BAS.tbl();if(!t||!road?.length)return;const sig=road.length+':'+road[road.length-1].join('');if(sig===baRoadSig)return;
  let m=null;t.traverse(o=>{if(o.userData?.baRoad)m=o});const tex=m?.material?.map,cv=tex?.image;if(!cv)return;baRoadSig=sig;baRoadDraw(cv,road);tex.needsUpdate=true}
G.ba={
  enter(){BAS.discard=[BL.discard[0],0,BL.discard[1]];BSHOE=[BL.shoe[0]-.12,0,BL.shoe[1]+.05];BAS.camA0=null;BAS.enter();BAS.swept=new Set();BAS.sweptR=null},
  leave(){BAS.leave()},
  cam(s,angle,zoom){
    const t=BAS.tbl();if(!t)return null;const H=BAS.H;
    if(TC.mode==='top')return TC.pose(t,TC.fit('ba:top',[[-BL.AI,H,.05],[BL.AI,H,.05],[0,H,BL.BI],[-1.45,H,1.0],[1.45,H,1.0],[0,H+.3,.3]],Math.PI/2,1.32),zoom);
    const st=L().T.st,i=baMySeat(st),sa=i==null?Math.PI/2:BL.th(i),ca=Math.cos(sa),sn=Math.sin(sa);
    // both card boxes (third cards included), the score plaques, and your Player / Banker / Tie boxes
    const sp=i==null?[[0,BL.BI*.62],[0,BL.BI*.9]]:['t','p'].map(k=>BL.spot(i,k));
    const pts=[[-.7,H,.47],[.7,H,.47],[-.7,H,.7],[.7,H,.7],[0,H+.5,.55],...sp.map(([x,z])=>[x,H,z])];
    return TC.pose(t,TC.fit('ba:'+i,pts,sa+(Math.PI/2-sa)*.35,.78),zoom);
  },
  update(st){
    const S=BAS;if(!S.root)return;S.begin();S.clearRings();const me=(L().pov||L().me.id),H=S.H;
    if(S.sweptR!==st.r){S.swept=new Set();S.sweptR=st.r}
    const fresh=!S.cards.size,dly=(k,b)=>fresh&&k<2?(k*2+b)*.22:undefined;
    // the dealer slides each card out of the shoe face down (Player, Banker, Player, Banker), turns each pair over, and lays
    // a third card sideways at the outer end of its box
    for(const side of['p','b']){const h=(side==='p'?st.pc:st.bc)||[];
      h.forEach((c,k)=>{const q=BL.card[side][Math.min(k,2)],cd=S.card(side+k,c==='??'?null:c,q[0],q[1],k>1?Math.PI/2:0,BSHOE,dly(k,side==='p'?0:1),k<2?k*.28:0);cd.dir=side==='p'?-.45:.4})}
    const fin=st.ph==='done'&&st.res;
    if(bacUp(st.pc))baPlaque(S,'lp','p',st.pc,fin?(st.res==='p'?(st.side?.n?'panda':'win'):st.res==='t'?'tie':'lose'):'',-.4,H+.34,.5);
    if(bacUp(st.bc))baPlaque(S,'lb','b',st.bc,fin?(st.res==='b'?(st.side?.d?'dragon':'win'):st.res==='t'?'tie':'lose'):'',.4,H+.34,.5);
    const seats=baSeats(st),mine=baMySeat(st);
    if(mine!=null&&st.ph==='bet'){const[x,z]=BL.spot(mine,'p');S.ring(x,z,mats().ringM,.8)}
    Object.entries(st.bets||{}).forEach(([id,B])=>{const i=seats[id],a=BL.th(i);
      for(const[k,v]of Object.entries(B.b||{})){if(!BL.SPOTS.includes(k)||!v||S.swept.has(id+':'+k))continue;const[x,z]=BL.spot(i,k),sk=S.stack(`${id}:${k}`,v,x,z,a,id);sk.g.scale.setScalar(k in BL.SIDE?.62:1)}   // smaller stacks on the side circles
      const[nx,nz]=BL.at(a,1.06);S.label('n'+id,String(B.n||'Player').slice(0,14)+(id===me?' (you)':''),'Seat '+BL.NUM[i]+' · '+L().fmt(Object.values(B.b||{}).reduce((x,y)=>x+y,0)),id===me?'#5ef0a0':'#f2c14e',nx,H+.42,nz);
    });
    S.end();
    if(st.road)baRoadUpdate(st.road);
    // the result: losing bets are swept to the tray first, then winners are paid from the tray beside their bet; a Tie leaves
    // Player and Banker bets standing (a push)
    if(st.ph==='done'&&S.lastPh!=='done'&&st.res&&!S.calm){const res=st.res,now=performance.now()/1000,tray=[BL.tray[0],0,BL.tray[1]];
      const[wx]=res==='p'?[-.4]:res==='b'?[.4]:[0];S.burst(wx,.58,res==='p'?0x4a8cff:res==='b'?0xff4a5a:0x5ef0a0);
      let pi=0;
      Object.entries(st.bets||{}).forEach(([id,B])=>{const i=seats[id],a=BL.th(i),ca=Math.cos(a),sa=Math.sin(a),stake=Object.values(B.b||{}).reduce((x,y)=>x+y,0),net=(st.pay?.[id]||0)-stake;
        for(const[k,v]of Object.entries(B.b||{})){if(!v)continue;const key=`${id}:${k}`,sk=S.stacks.get(key),[x,z]=BL.spot(i,k);
          const sd=st.side||{},win=k==='n'?!!sd.n:k==='d'?!!sd.d:k===res,push=res==='t'&&(k==='p'||k==='b');   // n: Panda 8, d: Dragon 7
          if(win){const n=k==='t'?v*8:k==='d'?v*40:k==='n'?v*25:k==='b'?Math.floor(v*.95):v;S.flyChips(n,tray,[x-sa*.13,0,z+ca*.13],1.0+pi*.14,[ca,sa],id);pi++}
          else if(!push&&sk){S.movers.push({o:sk.g,fx:sk.g.position.x,fz:sk.g.position.z,tx:tray[0],tz:tray[2],t0:now+.35,d:.6,kill:true,arc:.2,snd:'sweep'});S.stacks.delete(key);S.swept.add(key)}}
        const[fx,fz]=BL.at(a,.86);S.float(net>0?'+'+L().fmt(net):net<0?L().fmt(net):'Push',net>0?'#5ef0a0':net<0?'#ff8a8a':'#fff',fx,fz);
        if(net>0)S.burst(fx,fz,0x5ef0a0)});
    }
    S.lastPh=st.ph;S.calm=false;
  },
  frame(dt,now){BAS.frame(dt,now)}
};
})();
