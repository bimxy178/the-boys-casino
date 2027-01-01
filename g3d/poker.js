// pk: 3D Texas Hold'em renderer for The Boys Casino (original art)
(()=>{
const A=2.7,B=1.6,H=.86,TZ=-5.4;
const SUITK={'♠':'S','♥':'H','♦':'D','♣':'C'};
let L=null,root=null,hidden=[],seats=[],board=[],potG=null,potAmt=-1,ring=null,tmr=null,btnM=null,sbM=null,bbM=null,stM=null,ban=null,banKey='',dealPos=null,
  base=1,lastR='',lastPh='',seat0=0,pollAt=0,myKey='',flow=null,css=false,winGlow=[],sweeps=[],potPend=null,calm=false;
const easeIO=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,easeO=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
const tmpV=()=>new L.THREE.Vector3();
const snd=n=>window.LFSFX?.(n);
function injectCSS(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
body.seat3d #pkt .ptable{height:auto!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;display:flex;flex-direction:column;align-items:center;gap:6px}
body.seat3d #pkt .pcenter{position:static!important;transform:none!important;display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:center}
body.seat3d #pkt #pboard{display:none}
body.seat3d #pkt .pot{font-size:16px}
body.seat3d #pkt .pwin{font-size:17px;font-weight:700}
body.seat3d #pkt #pseats{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
body.seat3d #pkt .pseat{position:static!important;transform:none!important;width:auto!important;display:none}
body.seat3d #pkt .pseat.empty:has(button){display:inline-flex;background:none;border:0;padding:0}
body.seat3d #pkt .note{display:none}
body.seat3d #pkt .ctrl{padding:6px 0}
body.seat3d #pkt .tbar{display:none}
`;document.head.append(s)}
const slotAng=j=>Math.PI/2+j*Math.PI/3;
const seatXZ=(t,ka,kb)=>[Math.cos(t)*(A-ka),Math.sin(t)*(B-kb)];
function cardObj(code){
  const T3=L.THREE,o=new T3.Group(),flip=new T3.Group();o.add(flip);
  const face=L.card3(flip,code||null,0,0,0,0);face.position.y=.0012;face.castShadow=true;
  const back=L.card3(flip,null,0,0,0,0);back.rotation.x=Math.PI/2;back.position.y=-.0012;
  o.userData={code:code||null,face,back,back0:back.material,flip,cur:new T3.Vector3(),tgt:new T3.Vector3(),yaw:0,tyaw:0,up:0,tup:0,t0:0,arc:0,sc:1,tsc:1};
  return o;
}
function setFace(o,code){if(o.userData.code===code)return;const ud=o.userData;ud.flip.remove(ud.face);ud.face=L.card3(ud.flip,code,0,0,0,0);ud.face.position.y=.0012;ud.code=code}
// sounds wait for the moment the card really moves or turns (dsnd/fsnd, played in frame), so a dealt hand gets one swish per card
function place(o,x,z,yaw,up,now,fromDeal){const u=o.userData;if(!calm&&up>.5&&u.tup<=.5)u.fsnd=1;
  if(fromDeal&&calm){u.cur.set(x,H+.004,z);u.yaw=yaw;u.up=up;u.f0=null;u.arc=0}
  else if(fromDeal){u.dsnd=1;u.cur.copy(dealPos);u.yaw=yaw+Math.PI;u.up=0;u.arc=1}
  // a card turns over on a timed ease (it lands first when it was just dealt)
  if(up!==u.tup||fromDeal&&!calm){u.fFrom=u.up;u.f0=fromDeal?now+260:Math.max(now,u.t0||0)}
  u.tgt.set(x,H+.004,z);u.tyaw=yaw;u.tup=up;u.t0=now}
// chips on the felt (chips.js). own = [[player id, amount],...]: a bet is one player's chips, the pot everybody's, each in their own set.
// from: where the chips come from (the bettor's edge of the table); the new chips are tossed in from there
function stack(g,own,from){own=own.filter(o=>o[1]>0);const n=own.reduce((a,o)=>a+o[1],0),C=G3D.chips,cm=own.map(o=>C.setOf(o[0])),k=own.join('|'),u=g.userData;if(u.k===k&&u.cm&&cm.length===u.cm.length&&cm.every((m,i)=>m===u.cm[i]))return;
  const prev=u.n||0,had={};for(const c of g.children){had[c.userData.own+':'+c.userData.ci]=1}
  u.k=k;u.cm=cm;u.n=n;while(g.children.length)g.remove(g.children[0]);u.drop=null;u.toss=null;if(n<=0)return;
  C.pile(g,own,own.length>1?{max:own.length>3?2:3,row:own.length>3?5:4}:{row:4,max:4});
  // chips of a value (or a player) that wasn't there before are the ones that fly in, at least one
  let any=false;for(const c of g.children){if(!had[c.userData.own+':'+c.userData.ci]) c.userData.top=any=true}if(!any)g.children[g.children.length-1].userData.top=true;
  if(n>prev&&!calm){if(from)u.toss={t0:performance.now(),fx:from[0],fz:from[1],snd:1};else u.drop=performance.now()}}
// who has how much in the middle: what each seat put in this hand, less what still lies in front of it
function potOwn(st,total,act){const o=[];let sum=0;for(const s of st.seats){const a=s&&s.in?(s.t||0)-(act?s.b||0:0):0;if(a>0){o.push([s.id,a]);sum+=a}}
  if(sum<total)o.push([null,total-sum]);else for(let d=sum-total;d>0&&o.length;){const m=o.reduce((x,y)=>y[1]>x[1]?y:x),t=Math.min(d,m[1]);m[1]-=t;d-=t}return o}
// a betting round ends: each seat's bet slides into the pot before the pot stack grows
function sweep(g,to,now){if(!g.children.length)return;const T3=L.THREE,m=new T3.Group();m.position.copy(g.position);while(g.children.length)m.add(g.children[0]);g.userData.n=0;g.userData.k='';root.add(m);
  sweeps.push({g:m,fx:m.position.x,fz:m.position.z,tx:to[0],tz:to[1],t0:now+sweeps.length*60,snd:1})}
function labelTex(s){if(!s)return;s.parent?.remove(s);s.material.map?.dispose();s.material.dispose()}
function disc(text,bg,fg){const T3=L.THREE,t=L.canvasTex(128,128,(g,w,h)=>{g.fillStyle=bg;g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=6;g.beginPath();g.arc(64,64,50,0,7);g.stroke();g.fillStyle=fg;g.font=`bold ${text.length>2?40:54}px Outfit, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,64,68)});
  const m=new T3.Mesh(new T3.CylinderGeometry(.085,.085,.022,28),[new T3.MeshStandardMaterial({color:bg,roughness:.7,envMapIntensity:.25}),new T3.MeshStandardMaterial({map:t,roughness:.7,envMapIntensity:.25}),new T3.MeshStandardMaterial({color:bg})]);m.castShadow=true;m.visible=false;return m}
function build(){
  const T3=L.THREE;root=new T3.Group();L.tables.pk.add(root);
  dealPos=new T3.Vector3(0,H+.5,-B+.35);
  for(let k=0;k<6;k++){const S={cards:[cardObj(null),cardObj(null)],bet:new T3.Group(),lab:null,labKey:'',hl:null};S.cards.forEach(c=>{c.visible=false;root.add(c)});root.add(S.bet);seats.push(S)}
  for(let i=0;i<5;i++){const c=cardObj(null);c.visible=false;root.add(c);board.push(c)}
  potG=new T3.Group();root.add(potG);
  ring=new T3.Mesh(new T3.RingGeometry(.24,.31,48),new T3.MeshBasicMaterial({color:0xffd54a,transparent:true,opacity:.8,depthWrite:false,blending:T3.AdditiveBlending,toneMapped:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;root.add(ring);
  const rg=L.glow(0xffc23a,1.4,.6);rg.position.y=.12;ring.add(rg);
  // move timer: an arc around the acting seat that runs down over the 15 s turn (draw range of a 64-segment ring)
  tmr=new T3.Mesh(new T3.RingGeometry(.335,.37,64,1,Math.PI/2,Math.PI*2),new T3.MeshBasicMaterial({color:0xfff1c2,transparent:true,opacity:.95,depthWrite:false,toneMapped:false,side:T3.DoubleSide}));
  tmr.rotation.x=-Math.PI/2;tmr.visible=false;root.add(tmr);
  btnM=disc('D','#fffaf0','#1a1a1a');sbM=disc('SB','#2a86d9','#fff');bbM=disc('BB','#d93246','#fff');stM=disc('STR','#1f1f24','#f2c14e');root.add(btnM,sbM,bbM,stM);
  for(let i=0;i<3;i++){const g=L.glow(0xffd36b,1.8,0);g.visible=false;root.add(g);winGlow.push(g)}
}
function hideDecor(on){
  const g=L.tables.pk;if(on){hidden=[];for(const c of g.children){if(c===root)continue;const geo=c.geometry;if(geo===L.cardG||geo===L.chipG||(c.isMesh&&geo?.type==='CylinderGeometry'&&geo.parameters?.radiusTop===.09)){if(c.visible){c.visible=false;hidden.push(c)}}}}
  else{hidden.forEach(c=>c.visible=true);hidden=[]}
}
function myCards(){ // read only what the 2D view already shows the local player
  const s=[...document.querySelectorAll('#pseats .pseat')].find(x=>/\(you\)/.test(x.querySelector('.nm')?.textContent||''));if(!s)return null;
  const cs=[...s.querySelectorAll('.cd')];if(cs.length<2||cs.some(c=>c.classList.contains('back')))return null;
  return cs.slice(0,2).map(c=>{const r=c.querySelector('b')?.textContent,su=SUITK[c.querySelector('i')?.textContent];return r&&su?(r==='10'?'T':r)+su:null});
}
function render(st,now){
  if(!root)return;
  const me=L.me.id,myK=st.seats.findIndex(s=>s&&s.id===me),act=['pre','flop','turn','river'].includes(st.ph),show=st.ph==='show';
  base=1;   // fixed: game seat k is drawn at the stool it belongs to (slot k-1 = stool k in room.js), so everyone sees the same seats
  const newHand=st.r!==lastR;if(newHand){lastR=st.r;flow=null;potG.position.set(0,0,0);if(!calm&&act)snd('shuffle')}
  const mine=myK>=0?myCards():null;myKey=mine?mine.join():'';
  let curPos=null;const wcs=show&&Array.isArray(st.wh)?new Set(st.wh.flatMap(w=>w.c||[])):null;   // showdown: winning five cards grow, the rest shrink
  for(let k=0;k<6;k++){
    const s=st.seats[k],S=seats[k],j=(k-base+6)%6,t=slotAng(j),[cx,cz]=seatXZ(t,.78,.55),yaw=Math.PI/2-t,tx=-Math.sin(t),tz=Math.cos(t);
    // cards
    const inHand=s&&s.in&&(act||show)&&st.ph!=='wait';
    S.cards.forEach((c,i)=>{
      if(!inHand){c.visible=false;c.userData.dealt=false;return}
      let code=null;if(k===myK&&mine)code=mine[i];if(s.sh)code=s.sh[i];
      {const ud=c.userData,bm=L.cbMat?.(s.id)||ud.back0;if(ud.back&&ud.back.material!==bm)ud.back.material=bm}   // the player's card back (crate item)
      if(code)setFace(c,code);const up=code?1:0;
      const off=(i-.5)*.17;let x=cx+tx*off,z=cz+tz*off;
      if(s.f){x=cx*.55+tx*off*.4;z=cz*.55+tz*off*.4}
      const fresh=!c.userData.dealt||newHand;if(fresh){c.visible=true;c.userData.dealt=true}
      place(c,x,z,yaw+(i-.5)*.12,s.f?0:up,now+(fresh?(i*6+j)*110:0),fresh);c.userData.tsc=s.f?.82:wcs&&code?(wcs.has(code)?1.18:.86):1;
    });
    // bets
    const nb=s&&act?s.b:0,[bx,bz]=seatXZ(t,1.15,.85);
    if(!newHand&&!calm&&nb<(S.bet.userData.n||0)&&(st.ph!==lastPh||show))sweep(S.bet,[-.3,.32],now);
    stack(S.bet,[[s?.id,nb]],seatXZ(t,.22,.15));S.bet.position.set(bx,H,bz);
    // label
    const nm=s?s.n+(k===myK?' (you)':s.bot?' · bot':''):'';
    const stackAmt=s?(s.in&&act?s.w-s.t:s.bot?s.bc:s.bk||0):0;
    const sub=s?(show&&s.hn?s.hn:(s.la||''))+(stackAmt!=null?((s.la||(show&&s.hn))?' · ':'')+L.fmt(stackAmt):''):'';
    const key=s?nm+'|'+sub+'|'+(st.cur===k)+'|'+(s.f?1:0)+(s.nx?'n':''):'';
    if(key!==S.labKey){S.labKey=key;labelTex(S.lab);S.lab=null;
      if(s&&k!==myK&&!s.nx){S.lab=L.makeLabel(nm,sub,s.f?'#777':st.cur===k?'#ffd54a':k===myK?'#4ade80':'#e8b22e');const[lx,lz]=seatXZ(t,.12,.08);S.lab.position.set(lx,H+.42,lz);S.lab.scale.multiplyScalar(.72);if(s.f)S.lab.material.opacity=.55;root.add(S.lab)}}
    if(st.cur===k&&act)curPos=[...seatXZ(t,.4,.32)];
  }
  // board
  board.forEach((c,i)=>{const code=st.board[i];if(!code){c.visible=false;c.userData.dealt=false;return}
    setFace(c,code);const t=slotAng(0),yaw=Math.PI/2-t,fresh=!c.userData.dealt;if(fresh){c.visible=true;c.userData.dealt=true}
    place(c,(i-2)*.35-.01,-.09,yaw,1,now+(fresh?(i<3?i*180:0):0),fresh);c.userData.tsc=wcs?(wcs.has(code)?1.18:.86):1});
  // pot
  const potNow=act?st.pot-st.seats.reduce((a,s)=>a+(s&&s.in?s.b:0),0):show?st.pot:0;
  if(potNow!==potAmt){potAmt=potNow;if(sweeps.length&&!newHand)potPend={o:potOwn(st,potNow,act),at:now+520};else{potPend=null;stack(potG,potOwn(st,potNow,act))}}
  if(!flow)potG.position.set(-.3,H,.32);
  // winner flow
  winGlow.forEach(g=>g.visible=false);
  if(show){let wi=0;const wk=st.wh?.length?st.wh.map(w=>w.k):null;st.seats.forEach((s,k)=>{if(s&&s.won>0&&(!wk||wk.includes(k))){const j=(k-base+6)%6,t=slotAng(j),[x,z]=seatXZ(t,.5,.38);if(!flow)flow={t0:now+900,x,z};const g=winGlow[wi++];if(g){g.visible=true;g.position.set(x,H+.25,z);g.material.opacity=.9}}})}
  // markers
  const mark=(m,k,da)=>{if(k<0||!st.seats[k]||st.ph==='wait'){m.visible=false;return}const j=(k-base+6)%6,t=slotAng(j)+da,[x,z]=seatXZ(t,.62,.45);m.visible=true;m.position.set(x,H+.012,z)};
  mark(btnM,st.btn,.28);
  const inn=st.seats.map((s,k)=>s&&s.in?k:-1).filter(k=>k>=0);
  // blind markers stay in front of the seats that posted them for the whole hand (the host records st.sb/st.bb at the deal)
  if((act||show)&&inn.length>=2){let sb=st.sb,bb=st.bb;if(sb==null||sb<0){const ord=k=>{for(let j=1;j<=6;j++){const q=(k+j)%6;if(st.seats[q]?.in)return q}return -1};sb=inn.length===2?st.btn:ord(st.btn);bb=ord(sb)}mark(sbM,sb,-.28);mark(bbM,bb,-.28);if(st.st>=0)mark(stM,st.st,-.28);else stM.visible=false}else{sbM.visible=false;bbM.visible=false;stM.visible=false}
  if(curPos){ring.visible=true;ring.position.set(curPos[0],H+.006,curPos[1]);tmr.position.set(curPos[0],H+.007,curPos[1])}else ring.visible=false;
  // banner over the dealer: whose turn it is (or how the hand ended), the street, the pot and the bet to call
  {const cur=act?st.seats[st.cur]:null,mineT=cur&&st.cur===myK;
    const title=act?(cur?(mineT?'Your turn':cur.n+'’s turn'):'Dealing…'):show?(st.win||'Hand over').split(' · ')[0]:st.ph==='wait'?'Waiting for players':'';
    const sub=[{pre:'Preflop',flop:'Flop',turn:'Turn',river:'River',show:'Showdown'}[st.ph]||'',st.pot?'Pot '+L.fmt(st.pot):'',act&&st.mb?'Bet '+L.fmt(st.mb):''].filter(Boolean).join(' · ');
    const key=title+'|'+sub+'|'+mineT;
    if(key!==banKey){banKey=key;labelTex(ban);ban=null;if(title){ban=L.makeLabel(title,sub,mineT?'#4ade80':act?'#ffd54a':'#e8b22e');ban.position.set(0,1.95,-B-.35);ban.scale.multiplyScalar(.9);root.add(ban)}}}
  lastPh=st.ph;calm=false;
}
G3D.pk={
  enter(){L=window.LF3D;if(!L||!L.tables.pk)return;injectCSS();G3D.tcam?.show(true);if(!root)build();root.visible=true;hideDecor(true);
    seat0=Math.atan2(L.P.x-0,L.P.z-(L.tables.pk?.position.z??TZ));lastR='';potAmt=-1;calm=true;const st=L.T.st;if(st&&st.g==='pk')render(st,performance.now())},
  leave(){G3D.tcam?.show(false);if(!root)return;root.visible=false;hideDecor(false);labelTex(ban);ban=null;banKey='';seats.forEach(S=>{labelTex(S.lab);S.lab=null;S.labKey='';S.cards.forEach(c=>{c.visible=false;c.userData.dealt=false})});board.forEach(c=>{c.visible=false;c.userData.dealt=false});stack(potG,[]);potAmt=-1;flow=null;sweeps.forEach(w=>w.g.parent?.remove(w.g));sweeps=[];potPend=null},
  update(st){if(!root||!root.visible||st.g!=='pk')return;render(st,performance.now())},
  frame(dt,now){
    if(!root||!root.visible)return;
    const st=L.T.st;
    if(st&&st.g==='pk'&&now>pollAt){pollAt=now+350;const m=myCards(),k=m?m.join():'';if(k!==myKey)render(st,now)}
    const kk=1-Math.exp(-dt*9);
    const anim=c=>{if(!c.visible)return;const u=c.userData;if(now<u.t0){c.position.copy(u.cur);return}
      if(u.dsnd){u.dsnd=0;snd('deal')}if(u.fsnd&&u.f0!=null&&now>=u.f0){u.fsnd=0;snd('flip')}
      u.cur.lerp(u.tgt,kk);const d=u.cur.distanceTo(u.tgt);c.position.copy(u.cur);c.position.y+=Math.min(.25,d*.35)*u.arc;if(d<.01)u.arc=0;
      u.yaw+=(u.tyaw-u.yaw)*kk;if(u.f0!=null){const q=(now-u.f0)/340;u.up=q<0?u.fFrom:u.fFrom+(u.tup-u.fFrom)*easeIO(q);if(q>=1){u.up=u.tup;u.f0=null}}else u.up=u.tup;c.rotation.y=u.yaw;u.flip.rotation.z=Math.PI*(1-u.up);u.flip.position.y=Math.sin(Math.PI*u.up)*.06;
      u.sc+=(u.tsc-u.sc)*kk;c.scale.setScalar(u.sc)};
    for(const S of seats)for(const c of S.cards)anim(c);for(const c of board)anim(c);
    const drop=g=>{const d=g.userData.drop;if(d==null)return;let done=true;g.children.forEach((c,i)=>{const q=(now-d-i*12)/150;if(q<1)done=false;c.position.y=c.userData.y0+(q<0?.14:(1-easeO(q))*.14)});if(done)g.userData.drop=null};
    // a bet is tossed from the player's edge of the table: each new chip arcs in, tumbling, and lands on its column
    const toss=g=>{const T=g.userData.toss;if(!T)return;const dx=T.fx-g.position.x,dz=T.fz-g.position.z;let done=true,fi=0;
      for(const c of g.children){const u=c.userData;if(u.hx==null){u.hx=c.position.x;u.hz=c.position.z}if(!u.top)continue;
        const q=(now-T.t0-(fi++%14)*24)/300;if(q<1)done=false;const a=Math.max(0,Math.min(1,q)),e=easeO(a);c.visible=q>=0;
        c.position.set(u.hx+dx*(1-e),u.y0+(1-e)*.16+Math.sin(a*Math.PI)*.09,u.hz+dz*(1-e));c.rotation.z=(1-e)*1.4}
      if(T.snd&&now-T.t0>230){T.snd=0;snd('toss')}
      if(done){for(const c of g.children){const u=c.userData;c.visible=true;if(u.hx!=null)c.position.set(u.hx,u.y0,u.hz);c.rotation.z=0}g.userData.toss=null}};
    for(const S of seats){drop(S.bet);toss(S.bet)}drop(potG);
    for(let i=sweeps.length-1;i>=0;i--){const w=sweeps[i],q=(now-w.t0)/430;if(q<0)continue;if(w.snd){w.snd=0;snd('sweep')}const e=easeIO(q);w.g.position.set(w.fx+(w.tx-w.fx)*e,H+Math.sin(Math.min(1,q)*Math.PI)*.12,w.fz+(w.tz-w.fz)*e);
      if(q>=1){w.g.parent?.remove(w.g);sweeps.splice(i,1)}}
    if(potPend&&now>potPend.at){stack(potG,potPend.o);potPend=null}
    if(ring.visible){const p=.5+.5*Math.sin(now/220);ring.material.opacity=.45+.45*p;ring.scale.setScalar(1+.08*p)}
    if(ring.visible&&st&&st.cur>=0&&L.srv){const left=Math.max(0,Math.min(1,(st.dl-L.srv())/(L.pkTurn||15000))),n=Math.ceil(left*64);tmr.visible=n>0;tmr.geometry.setDrawRange(0,n*6);tmr.material.color.setHex(left<1/3?0xff5a4e:0xfff1c2)}else tmr.visible=false;
    if(flow&&now>flow.t0){if(!flow.snd){flow.snd=1;snd('collect')}const k=Math.min(1,(now-flow.t0)/900),e=k*k*(3-2*k);potG.position.set(-.3+(flow.x+.3)*e,H+Math.sin(k*Math.PI)*.35,.32+(flow.z-.32)*e)}
    for(const g of winGlow)if(g.visible)g.material.opacity=.55+.35*Math.sin(now/160);
  },
  cam(sg,angle,zoom){
    L=L||window.LF3D;const TC=G3D.tcam,t=L&&L.tables.pk;
    if(!TC||!t){const d=3.2*zoom,h=3.5*zoom;return{pos:[sg.x+Math.sin(angle)*d,h,sg.z+Math.cos(angle)*d],look:[sg.x,0,sg.z]}}
    // your seat's place on the table (game seat k sits at slot k-1); not seated: the side you walked up from
    const st=L.T.st,myK=st?.seats?st.seats.findIndex(s=>s&&s.id===(L.pov||L.me.id)):-1,ta=myK>=0?slotAng((myK-base+6)%6):Math.PI/2-angle;
    const [mx,mz]=seatXZ(ta,.78,.55),yaw=Math.atan2(Math.sin(ta)*B,Math.cos(ta)*A),key=myK>=0?'k'+((myK-base+6)%6):'a'+Math.round(ta*8);
    if(TC.mode==='top')return TC.pose(t,TC.fit('pk:top:'+key,[[-A,H,0],[A,H,0],[0,H,B],[0,H,-B],[-1.9,H,1.1],[1.9,H,1.1],[-1.9,H,-1.1],[1.9,H,-1.1]],yaw,1.3),zoom);
    // seat view: your two cards, the board, the pot and part of the seats beside you
    const n1=seatXZ(ta+Math.PI/3,1.2,.8),n2=seatXZ(ta-Math.PI/3,1.2,.8),tx=-Math.sin(ta)*.2,tz=Math.cos(ta)*.2;
    const pts=[[mx+tx,H,mz+tz],[mx-tx,H,mz-tz],[-.78,H,-.2],[.78,H,-.2],[-.3,H,.32],[n1[0],H,n1[1]],[n2[0],H,n2[1]]];
    return TC.pose(t,TC.fit('pk:seat:'+key,pts,yaw,.8),zoom);
  }
};
})();
