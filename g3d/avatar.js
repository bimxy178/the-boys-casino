/* Characters: the people of tools/people (bodies, faces, clothes and hair: MakeHuman, CC0; put together in g3d/people.js) on the rig and
   the animations of Quaternius' Universal Animation Library (CC0). Players and guests come from a look code or a seed; each dealer
   is one fixed person (DEALERS); Delphine at the bar has her own model.
   window.LFAV.fill(group, {role, seed, col, fallback}) dresses an empty group; LFAV.anim(group, speed, dt, cam) animates it. */
(()=>{
const T=window.THREE,PP=window.LFPP;if(!T||!T.GLTFLoader||!PP){window.LFAV={fail:true};return}
const A={ok:false,fail:false,wait:[]};window.LFAV=A;A._dbg=()=>({D});
const BASE='chars/';
const rng=s=>{let a=s>>>0;a=Math.imul(a^(a>>>16),0x85ebca6b);a=Math.imul(a^(a>>>13),0xc2b2ae35);a=((a^(a>>>16))>>>0)||0x9e3779b9;return()=>{a^=a<<13;a>>>=0;a^=a>>>17;a^=a<<5;a>>>=0;return a/4294967296}};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const C=h=>new T.Color(h);
const D={};

/* ---------- loading ---------- */
A.load=()=>{
  const L=new T.GLTFLoader(),TL=new T.TextureLoader();
  /* models ship as glTF JSON with the binary buffer inlined; it is unpacked here and handed to the loader as a GLB */
  const g=A._glb=u=>fetch(BASE+u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()}).then(js=>{
    let bin=new Uint8Array(0);const b0=js.buffers&&js.buffers[0];
    if(b0&&b0.uri&&b0.uri.startsWith('data:')){const s=atob(b0.uri.slice(b0.uri.indexOf(',')+1));bin=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bin[i]=s.charCodeAt(i);delete b0.uri}
    let jb=new TextEncoder().encode(JSON.stringify(js));const jp=(4-jb.length%4)%4,bp=(4-bin.length%4)%4,jl=jb.length+jp,bl=bin.length+bp;
    const out=new Uint8Array(12+8+jl+(bl?8+bl:0)),dv=new DataView(out.buffer);
    dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);
    dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);out.set(jb,20);out.fill(32,20+jb.length,20+jl);
    if(bl){const o=20+jl;dv.setUint32(o,bl,true);dv.setUint32(o+4,0x004E4942,true);out.set(bin,o+8)}
    return new Promise((ok,no)=>L.parse(out.buffer,'',ok,no))});
  /* Low and Lowest graphics: big textures are shrunk once on load (a 2048 px dealer skin is about 21 MB of graphics memory with its
     mip levels, 5 MB at 1024): Low caps every texture at 1024 px, Lowest at 512 (skins 1024, faces stay readable) */
  const texCap=u=>{let lv='';try{const b=window.__gfxBootCfg?.();if(b)lv=b.lv==='custom'?(b.c.gd<1?'potato':''):b.lv}catch(e){}return lv==='potato'?(/_skin|^p[fmd]_|^p_/.test(u)?1024:512):lv==='low'?1024:0};
  const shrink=(x,cap)=>{const im=x.image,w=im&&(im.naturalWidth||im.width),h=im&&(im.naturalHeight||im.height);if(!cap||!w||Math.max(w,h)<=cap)return;
    try{const k=cap/Math.max(w,h),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);x.image=c;x.needsUpdate=true}catch(e){}};
  const t=(u,srgb)=>new Promise((ok,no)=>TL.load(BASE+u,x=>{x.flipY=false;if(srgb)x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;shrink(x,texCap(u));ok(x)},undefined,no));
  Promise.all([g('anims.json'),PP.load(BASE,t),vbLoad(t)])
  .then(([an,K])=>{
    for(const k of ['f','m']){const G=D[k]=prep({scene:PP.rig(K[k])},K[k]===K.f?PP.tex.f_l:PP.tex.m_l,null,k==='f',1);G.fit=K[k].fit;G.K=K[k]}
    if(D.vbK){const K=D.vbK,G=D.mh.vb=prep({scene:PP.rig(K)},null,null,true,1);G.fit=K.fit;G.K=K;G.vb=1}
    clips(an);
    A.ok=true;const w=A.wait;A.wait=[];for(const [gr,o] of w)build(gr,o);mhLoad(g,t)})
  .catch(e=>{console.warn('characters: falling back to built-in models',e);A.fail=true;const w=A.wait;A.wait=[];for(const [gr,o] of w)fallback(gr,o)})};

/* Delphine, the bartender (tools/mhbase/delphine.py), arrives after everything else; until then a guest stands in (MH_UP) */
D.mh={};const MH_UP=new Set(),DL_EX=/^(trousers|puff|coils|band|gold|towel)$/;   // DL_EX: Delphine's extra meshes (tools/mhbase/delphine.py)
function mhLoad(g,t){if(/nomh/.test(location.search))return;
  if(!/nodl/.test(location.search)){const k='mh_dl',tr=(u,s)=>t(u,s).then(x=>{x.wrapS=x.wrapT=T.RepeatWrapping;return x});   // Delphine
    Promise.all([g(k+'.json'),t(k+'_skin.jpg',1),t(k+'_nrm.jpg'),t(k+'_brow.jpg',1),t(k+'_brow_a.jpg'),t(k+'_eye.jpg',1),tr(k+'_top.jpg',1),tr(k+'_top_n.jpg'),tr(k+'_band.jpg',1)]).then(([gl,sk,nm,bc,ba,ey,tp,tn,bd])=>{
      const G=prep(gl,sk,nm,true,1);G.own=1;G.mt={bc,ba,ey,tp,tn,bd};G.fit=gl.userData&&gl.userData.fit||{};G.of=null;clipsFor(G);D.mh[k]=G;
      for(const gr of [...MH_UP]){const o=gr.userData.lfO;if(o&&o.role==='bartender'){MH_UP.delete(gr);rebuild(gr,o)}}}).catch(e=>console.warn('Delphine not loaded, the kit body stays',e))}
}
/* the Veiled Bride deals at every table (tools/meshy/bride/build.py: the owner's model on the dealers' skeleton, so every move is theirs).
   If her files don't arrive the tables keep their earlier dealers, who are also there as looks 'classic0' (blackjack), 1 hold'em, 2 roulette, 4 baccarat, 5 craps */
function vbLoad(t){if(/novb/.test(location.search))return null;
  const F=(window.__hdTier??1)>0?'vb3_h.json':'vb2.json';   // from Medium up the rounder one (tools/meshy/bride/smooth.py)
  return Promise.all([fetch(BASE+F).then(r=>{if(!r.ok)throw new Error(F+' '+r.status);return r.json()}),t('vb2.jpg',1),t('vb2_n.jpg')]).then(([j,map,n])=>{
    D.vbM=new T.MeshStandardMaterial({map,normalMap:n,normalMapType:T.ObjectSpaceNormalMap,color:0xb8bac0,roughness:.62,metalness:0,envMapIntensity:.4,side:T.DoubleSide});D.vbM.name='lfBride';
    // the tables' lamps are tinted (blue at hold'em, yellow at craps): most of the tint comes off the light on her, its brightness stays, so she looks the same at every
    // table; her skin keeps its own colour. The gown is silk: a soft sheen where it turns away, which skin (the redder pixels) has only a little of
    // the detail map holds her surface in her own rest space (seamless), so it turns with her bones here
    const HQ=(window.__hdTier??1)>0;D.vbM.customProgramCacheKey=()=>'lfvb4'+(HQ?'h':'');D.vbM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying mat3 vSk;varying vec3 vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;').replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
      #ifdef USE_SKINNING
        vSk=mat3(bindMatrixInverse)*mat3(skinMatrix)*mat3(bindMatrix);
      #else
        vSk=mat3(1.);
      #endif`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying mat3 vSk;varying vec3 vRp;float lfSkn=0.;').replace('#include <normal_fragment_maps>',`{vec3 on=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;${HQ?`lfSkn=smoothstep(.32,.5,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.02));
      // satin: a weave too fine to see that breaks the light into soft streaks; skin: pores
      vec3 q=vRp*mix(vec3(900.,260.,900.),vec3(1500.),lfSkn);float w=1.-smoothstep(.0003,.0011,length(fwidth(vRp)));vec3 h=sin(q+2.*sin(q.yzx*.37))*w;on=normalize(on+(h-on*dot(h,on))*mix(.035,.05,lfSkn));`:''}
      normal=normalize(normalMatrix*(vSk*on))*faceDirection;}`);
      if(HQ)sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;{float a=texture2D(map,vMapUv).g;roughnessFactor=clamp(roughness-.12+.2*(1.-a),.35,.9);}')
       .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void lfVb(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 cc,const in PhysicalMaterial mt,inout ReflectedLight rl){RE_Direct_Physical(dl,gp,gn,gv,cc,mt,rl);float nl=dot(gn,dl.direction);vec3 w=mix(vec3(.16),vec3(.42,.17,.11),lfSkn),q=clamp((nl+w)/(1.+w),0.,1.);rl.directDiffuse+=dl.color*max(q*q-max(nl,0.),0.)*BRDF_Lambert(mt.diffuseColor);}   // skin and thin cloth let light through past the edge of the shade
#undef RE_Direct
#define RE_Direct lfVb`)
       .replace('#include <lights_fragment_end>',`{vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz*.85+geometryViewDir*.55),H=normalize(up+geometryViewDir);float nh=saturate(dot(normal,H));reflectedLight.indirectSpecular+=vec3(1.,.98,.95)*dot(irradiance,vec3(.2126,.7152,.0722))*RECIPROCAL_PI*mix(.10,.05,lfSkn)*(pow(nh,10.)*.7+pow(nh,40.));}
#include <lights_fragment_end>`);sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`{vec3 vA=max(diffuseColor.rgb,vec3(.02)),vL=outgoingLight/vA;float vY=dot(vL,vec3(.2126,.7152,.0722)),vK=smoothstep(.32,.5,(vA.r-vA.b)/vA.r),vF=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);
      vL=mix(vL,vec3(1.03,1.,.95)*vY,.62);outgoingLight=vA*vL+vec3(1.,.97,.92)*vY*vF*mix(.16,.04,vK);}\n#include <opaque_fragment>`)};
    D.vbM.dispose=()=>{};D.vbK=PP.unpack(j)}).catch(e=>console.warn('the bride did not load, the first dealer stays',e))}
/* LFAV.talk(g, 0..1): g opens her or his mouth that far (voice.js calls it while a line plays); one speaker at a time */
let TALK=null;
A.talk=(g,o)=>{if(TALK){TALK.mo=0;TALK=null}const L=g&&g.userData.lf;if(L&&o>0){TALK=L;L.mo=Math.min(1,o)}};
A.outfit=g=>{const L=g&&g.userData.lf;return L&&L.of||null};
function rebuild(g,o){const L=g.userData.lf;if(L&&L.m){g.remove(L.m);L.m.traverse(n=>{if(n.material&&n.material.dispose)n.material.dispose()})}
  const keep={role:g.userData.role};g.userData.lf=null;build(g,o);Object.assign(g.userData,keep)}
function prep(gl,skin,nrm,fem,mh){
  const sc=gl.scene;sc.updateMatrixWorld(true);
  const o={scene:sc,skin,nrm,fem,bone:{}};
  sc.traverse(n=>{if(n.isBone)o.bone[n.name]=n;if(n.isSkinnedMesh){const nm=n.name.toLowerCase();if(nm.includes('brow'))o.brows=n;else if(nm.includes('eye'))o.eyes=n;else if(nm==='hair')o.hair=n;else if(nm==='top')o.top=n;else if(nm==='shoes'||nm==='soles')o[nm]=n;else if(nm==='lodbody')o.lod=n;else if(DL_EX.test(nm))(o.ex||(o.ex={}))[nm]=n;else o.body=n}});o.mh=!!mh;
  const P=nm=>new T.Vector3().setFromMatrixPosition(o.bone[nm].matrixWorld);
  const lm={pelvis:P('pelvis').y,sp1:P('spine_01').y,sp2:P('spine_02').y,sp3:P('spine_03').y,neck:P('neck_01').y,head:P('Head').y,
    shX:Math.abs(P('upperarm_l').x),elX:Math.abs(P('lowerarm_l').x),handX:Math.abs(P('hand_l').x),clavX:Math.abs(P('clavicle_l').x),
    thigh:P('thigh_l').y,knee:P('calf_l').y,ankle:P('foot_l').y,thX:Math.abs(P('thigh_l').x)};
  // body extents per height, torso only (arms excluded), for skirt shaping
  const pos=o.body.geometry.attributes.position,prof=[];
  const armB=new Set(o.body.skeleton.bones.map((b,i)=>/arm|hand|clavicle|thumb|index|middle|ring|pinky/i.test(b.name)?i:-1).filter(i=>i>=0)),SI0=o.body.geometry.attributes.skinIndex,SW0=o.body.geometry.attributes.skinWeight;
  const isArm=i=>{let w=0;for(let j=0;j<4;j++)if(armB.has(SI0.getComponent(i,j)))w+=SW0.getComponent(i,j);return w>.5};
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);if(isArm(i))continue;const k=Math.round(y*100);
    const p=prof[k]||(prof[k]={x:0,zf:-9,zb:9});p.x=Math.max(p.x,Math.abs(x));p.zf=Math.max(p.zf,z);p.zb=Math.min(p.zb,z)}
  // a 1 cm row can hold only a few of the mesh's vertices, so each height takes the extremes of the rows within 2.5 cm
  o.prof=y=>{const k=Math.round(y*100),r={x:0,zf:-9,zb:9};for(let d=-3;d<=3;d++){const p=prof[k+d];if(p){r.x=Math.max(r.x,p.x);r.zf=Math.max(r.zf,p.zf);r.zb=Math.min(r.zb,p.zb)}}return r.x?r:{x:.15,zf:.1,zb:-.1}};
  const up=P('upperarm_l'),hd=P('hand_l');lm.upY=up.y;lm.upZ=up.z;lm.handY=hd.y;lm.handZ=hd.z;
  o.lm=lm;
  {let mz=-9;const H=lm.head;for(let i=0;i<pos.count;i++){const y=pos.getY(i),z=pos.getZ(i);if(y>H-.03&&y<H+.12&&Math.abs(pos.getX(i))<.012&&z>mz){mz=z;lm.noseY=y;lm.noseZ=z}}}
  {let x0=9,x1=-9,y1=-9,z0=9,z1=-9;for(let i=0;i<pos.count;i++){const y=pos.getY(i);if(y>lm.neck+.05){const x=pos.getX(i),z=pos.getZ(i);if(x<x0)x0=x;if(x>x1)x1=x;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}}lm.top=y1;lm.hw=x1-x0;lm.hz=(z0+z1)/2}   // head size, for moving hair between bodies
  {const ny=lm.noseY||lm.head+.05;let ex=0,ez=0;for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=Math.abs(pos.getX(i));if(Math.abs(y-ny)<.02&&x<.12&&x>ex){ex=x;ez=pos.getZ(i)}}lm.earX=ex;lm.earZ=ez}   // ears, for earrings
  {let c=9;for(let i=0;i<pos.count;i++){const y=pos.getY(i);if(Math.abs(pos.getX(i))<.006&&y<lm.pelvis&&y>lm.pelvis-.4&&y<c)c=y}lm.crotch=c<9?c:lm.pelvis-.06}   // for swim bottoms
  o.headInv=o.bone.Head.matrixWorld.clone().invert();
  o.thL=P('thigh_l').x>0?'thigh_l':'thigh_r';o.thR=o.thL==='thigh_l'?'thigh_r':'thigh_l';   // thigh on +x / -x
  // the skin texture's average colour, used to re-tone skin
  o.mean=C(fem?0xa97853:0xa67858);
  return o}

/* the rest of the animation library, fetched only when someone plays one of its moves (the owner's trainer menu) */
const BASE_CLIPS=['Idle_Loop','Idle_Talking_Loop','Walk_Loop','Walk_Formal_Loop','Jog_Fwd_Loop','Sprint_Loop','Sitting_Idle_Loop','Sitting_Talking_Loop','Interact','PickUp_Table','Dance_Loop'];
const EXTRA_CLIPS=['Crouch_Fwd_Loop','Crouch_Idle_Loop','Death01','Driving_Loop','Fixing_Kneeling','Hit_Chest','Hit_Head','Idle_Torch_Loop','Jump_Land','Jump_Loop','Jump_Start','Pistol_Aim_Down','Pistol_Aim_Neutral','Pistol_Aim_Up','Pistol_Idle_Loop','Pistol_Reload','Pistol_Shoot','Punch_Cross','Punch_Jab','Push_Loop','Roll','Sitting_Enter','Sitting_Exit','Spell_Simple_Enter','Spell_Simple_Exit','Spell_Simple_Idle_Loop','Spell_Simple_Shoot','Swim_Fwd_Loop','Swim_Idle_Loop','Sword_Attack','Sword_Idle'];
A.clipNames=()=>[...BASE_CLIPS,...EXTRA_CLIPS,...Object.keys(A.EM||{}).filter(k=>k!=='X_photo'&&!A.EM[k].seat)];
let allP=null;
A.loadAll=()=>{if(allP)return allP;if(!A.ok)return Promise.reject(new Error('characters not loaded'));
  allP=A._glb('anims_all.json').then(gl=>{clips(gl,true)}).catch(e=>{allP=null;throw e});return allP};
// play any library move on a character: loops until stopped or until the character walks off; one-shots play once
A.play=(g,name,loop)=>{const L=g&&g.userData.lf;if(!L)return false;
  if(A.EM&&A.EM[name]){const M=A.EM[name];if(L.one){L.one.stop();L.one=null}if(!L.act.Idle_Loop)return false;L.em={M,t0:performance.now(),stop:0,c:L.em&&L.em.M.seat&&M.seat?1:0};L.user=true;L.userLoop=!!M.l;L.userStop=0;return true}   // made in emotes.js
  if(L.em)emEnd(g,L);const G=L.G||D[L.fem?'f':'m'],c=G.clips[name];if(!c)return false;
  let ac=L.act[name];if(!ac)ac=L.act[name]=L.mix.clipAction(c);
  if(L.one&&L.one!==ac)L.one.stop();
  const lp=loop==null?/_Loop$/.test(name):!!loop;ac.reset();ac.setLoop(lp?T.LoopRepeat:T.LoopOnce,lp?Infinity:1);ac.clampWhenFinished=!lp;ac.setEffectiveWeight(0);ac.play();
  L.one=ac;L.oneT=performance.now();L.oneD=lp?1e12:c.duration*1000+400;L.user=true;L.userLoop=lp;L.userStop=0;return true};
A.sit=(g,on)=>{const L=g&&g.userData.lf;if(L)L.sit=!!on};   // sitting pose on/off (blends over about half a second)
A.sitW=g=>(g&&g.userData.lf&&g.userData.lf.sitW)||0;
/* race suit over a player's clothes (src/js/world/karts.js): sp = {m, a, t: main, accent and trim colours, s: pattern 0-3, p: painted sheet or null} or null to
   take it off. Sets the body shader's outfit lines to a one-piece suit (high collar, long sleeves, full legs, boots) and puts the
   player's own outfit back exactly as it was when it comes off. Skirts hide under it. */
A.suit=(g,sp)=>{const L=g&&g.userData.lf;if(!L||g.userData.role||!L.px)return false;const key=sp?[sp.m,sp.a,sp.t,sp.s|0,sp.fx|0,sp.cl?1:0,sp.p?sp.p.uuid:''].join('|'):'';if((L.suitK||'')===key)return true;L.suitK=key;
  const x=L.px,G=L.G,K=G.K;if(!sp){if(L.su)L.su.visible=false;if(L.rs)L.rs.visible=false;L.lp.cloth[0].visible=true;wear(L,'body',x.body0);wear(L,'cloth',x.cloth0);return true}
  // the modelled suit, once its files are here (g3d/people.js, P.raceSuit); the plain one below until then
  if(!K.pc.ps)PP.gear(K).then(ok=>{if(ok&&L.suitK===key&&!L.gone){L.suitK='';A.suit(g,sp)}});
  else{if(!L.rs){L.rs=skin(L,'rsuit',PP.raceSuit(K,x.vs),PP.suitMat(K));L.rs.castShadow=L.rs.receiveShadow=true}const r=L.rs.material.userData.u;L.rs.visible=true;if(L.su)L.su.visible=false;r.uM.value.set(sp.m);r.uA.value.set(sp.a);r.uT.value.set(sp.t);r.uS.value.set(sp.s|0,sp.fx|0,sp.cl?1:0,0);r.uPt.value=sp.p||null;[sp.m,sp.a,sp.t].forEach((c,i)=>r.uX.value[i].set(sp.fc?sp.fc[i]:c));r.uPo.value=sp.p?1:0;
    L.lp.cloth[0].visible=false;wear(L,'body',PP.body(K,x.vs,['ps']));return true}
  if(!L.su){const m=bodyMat(G,{top:C(0),bot:C(0),shoe:C(0x141416),lip:C(0),chainC:C(0),neck:0,nd:0,hem:0,slv:0,waist:0,leg:0,shoeY:0,strap:0,rT:.55,mT:0,rB:.55,mB:0,lipA:0,chain:0,strapX:0,cover:1,bust:0,waist2:0,arm:1,puff:0},C(0x141416));L.su=skin(L,'suit',PP.suit(K,x.vs),m)}
  const u=L.su.material.userData.u,lm=G.lm;L.su.visible=true;u.uTop.value.set(sp.m);u.uBot.value.set(sp.m);u.uShoe.value.set(0x141416);u.uSuA.value.set(sp.a);u.uSuB.value.set(sp.t);
  u.uA.value.set(lm.neck+.09,.0,lm.pelvis+.07,lm.handX-.035);u.uB.value.set(lm.pelvis+.075,-1,-1,0);u.uSu.value.set(1,sp.s|0,sp.fx|0,0);
  // boots for the kart, cleats with a pale sole for the field
  wear(L,'cloth',PP.cloth(K,x.vs,[{k:'s_sneak',c:C(0x17171a),s:C(sp.cl?0xc9c9c4:0x0c0c0e),k2:C(0x17171a),r:.5}]));wear(L,'body',PP.body(K,x.vs,['suit','s_sneak']));return true};
/* fetch the race suits' files ahead of time (both genders) */
A.gear=()=>PP.packs.f?Promise.all([PP.gear(PP.packs.f),PP.gear(PP.packs.m)]):Promise.resolve();
A.kart=(g,k)=>{const L=g&&g.userData.lf;if(!L)return false;L.kart=k||null;L.sit=!!k;return true};   // go-kart seat: the sitting pose with legs out front and both hands on the wheel (k.st = steer -1..1; src/js/world/karts.js)
A.stop=g=>{const L=g&&g.userData.lf;if(L&&(L.one||L.em)&&L.user){L.userStop=performance.now()}};
function clips(gl,add){
  const mp=new T.Vector3();gl.scene.traverse(n=>{if(n.name==='pelvis')mp.copy(n.position)});(D.raw||(D.raw=[])).push([gl,mp]);
  for(const G of [D.f,D.m,...Object.values(D.mh)]){const bp=G.bone.pelvis.position.clone();if(!add||!G.clips)G.clips={};
    for(const c of gl.animations){const cc=c.clone();for(const tr of cc.tracks)if(tr.name==='pelvis.position'){const v=tr.values;for(let i=0;i<v.length;i+=3){v[i]+=bp.x-mp.x;v[i+1]+=bp.y-mp.y;v[i+2]+=bp.z-mp.z}}
      G.clips[c.name]=cc}}}
// a body loaded later (the shared base) gets every clip loaded so far, moved to its own pelvis height
function clipsFor(G){G.clips={};const bp=G.bone.pelvis.position;for(const [gl,mp] of D.raw||[])for(const c of gl.animations){const cc=c.clone();
  for(const tr of cc.tracks)if(tr.name==='pelvis.position'){const v=tr.values;for(let i=0;i<v.length;i+=3){v[i]+=bp.x-mp.x;v[i+1]+=bp.y-mp.y;v[i+2]+=bp.z-mp.z}}G.clips[c.name]=cc}}

/* ---------- looks ---------- */
const SKIN=[0xe6bc9c,0xe9c0a3,0xdcab88,0xc98f69,0xb07450,0x8f5a3c,0x6e432b,0x4f2f1e];
const HAIR_F=[0x1a1210,0x2a1a12,0x4a2c1a,0x6a4024,0x8a4a24,0xa8642e,0xc79a5c,0xe0c48a,0xeadcc0,0x5a1a1a];
const HAIR_M=[0x15100c,0x2a1c12,0x40291a,0x5c3c22,0x7a5634,0x9a7a56,0x6a6a6a];
const LIPS=[0x9a1020,0xb0182a,0x7a1428,0xc0405a,0xa0503e,0x8a2a3a];
const GOWN=[[0x7a0c18,.7,0],[0x500a1e,.7,0],[0x0c4a32,.68,0],[0x0b0b0e,.68,0],[0x1a2a7a,.7,0],[0xb8913e,.62,.15],[0xa9adb6,.62,.15],[0x3c1444,.7,0],[0xa83a58,.7,0],[0x1a1a1e,.64,.1]];
const TOPS=[0xf2ede4,0x1c1c20,0x8a1e2a,0x2a3a5a,0x3d5a46,0xd9b25a,0x6a4a7a,0xc96a50,0x7a8a9a,0xe8c8c8];
const JEANS=[0x2e4466,0x3d5a84,0x1c2030,0x6a7a90,0x24242a];
const PANTS=[0x2a2a2e,0x4a3c2c,0x7a6a50,0x1c2433,0x3a3a3a];

/* ---------- the dealers: each one a fixed person (figure, face, skin and makeup from tools/people/dealers.py) ----------
   n = order the tables build them (dealer0 blackjack, 1 hold'em, 2 roulette, 4 baccarat, 5 craps). Beach two-pieces and one lined
   lace set, opaque and fitted. hair: style and colour; top, bot: colours; sc: her height against the average woman. */
const DEALERS={
  0:{id:'bj',style:'long',hair:0x3a2216,top:0x0f6f73,bot:0x0f6f73,shoe:0xb98d6a,sc:.985,rT:.7},
  1:{id:'pk',style:'sleek',hair:0x0b090d,top:0x121016,bot:0x3d0a19,shoe:0x121014,sc:1.005,rT:.78},      // the goth
  2:{id:'rl',style:'fringe',hair:0xa8482a,top:0x0d5c3e,bot:0x0d5c3e,shoe:0xe4d9c8,sc:.955,rT:.7},
  4:{id:'ba',style:'pony',hair:0x17100f,top:0x1d3f94,bot:0x1d3f94,shoe:0x16306f,sc:.99,rT:.8},
  5:{id:'cp',style:'lob',hair:0xb98a4e,top:0xdb5f22,bot:0xdb5f22,shoe:0xf0ece2,sc:1.02,rT:.7}};
const BARKEEP={skin:0x5b3522,hair:0x110b09,lip:0x6e1f3a,lipA:.55,bust:.11,waist:-.26,hip:1.22,arm:1.26,belly:.11,thigh:.17,torso:.2,
  top:0x0e5a47,rT:.36,mT:.06,neck:'wrap',slv:'three',bot:0x131317,pants:1,shoe:0x121214,shoeK:'low',chain:1,chainC:0xd9b04a,frk:0};
A.BARKEEP=BARKEEP;A.hasBody=k=>!!D.mh[k];
const dealerLook=o=>{if(o.role!=='dealer'||typeof o.look!=='string')return null;const n=parseInt(o.look.replace(/\D/g,''),10);return DEALERS[n]||DEALERS[[0,1,2,4,5][n%5]]};
/* ---------- the character creator's choices: a look code "C" + 8 base-36 digits ---------- */
const CR={skin:SKIN,hairF:['long','bob','lob','buns','bun'],hairM:['parted','buzz','parted','buzz'],hairCF:HAIR_F,hairCM:HAIR_M,
  tops:['tee','hoodie','tank'],topC:[0xf2ede4,0x1c1c20,0x8a1e2a,0x2a3a5a,0x3d5a46,0xd9b25a,0x6a4a7a,0x7a8a9a],
  pants:[[0x2e4466,'Blue jeans'],[0x18181c,'Black jeans'],[0x8a7a5a,'Khakis'],[0x4a4c52,'Grey joggers']],shoes:[[0xf0efea,'White sneakers'],[0x1a1a1c,'Black'],[0x5a3a22,'Brown']]};
A.CR=CR;
/* the full creator (look codes "C" + body + 7 digits + "1" + 11 digits). Old 9-character codes still load as they always did.
   Positions: 2 skin, 3 hair style, 4 hair colour, 5 top, 6 top colour, 7 bottoms, 8 shoes, 9 version "1",
   10 build, 11 height, 12 face shape, 13 eyes, 14 lips, 15 freckles, 16 brows, 17 facial hair, 18 bottoms colour, 19 shoe colour, 20 chain */
Object.assign(CR,{
  skinX:[...SKIN,0xf3d6c2,0xd09a74,0x9c6644,0x3e2416],
  hs:[['long','Long'],['lob','Shoulder length'],['bob','Bob'],['buns','Twin tails'],['bun','Bun'],['crop','Pixie crop'],['parted','Side part'],['buzz','Buzz cut'],['bald','Shaved'],
    ['short','Short'],['messy','Textured crop'],['pony','Ponytail'],['braid','Braid'],['afro','Afro'],['fringe','Bob with fringe'],['sleek','Long with fringe']],
  hc:[...HAIR_F,...HAIR_M,0xd8d8dc,0xd86a9a,0x3a5ad0,0x7a4ac0],
  tops2:[['tee','T-shirt'],['vtee','V-neck tee'],['long','Long sleeve'],['hoodie','Hoodie'],['sweater','Sweater'],['polo','Polo'],['shirt','Button-up'],['tank','Tank top'],['crop','Crop top',1],['cami','Cami',1],['jacket','Field jacket'],['suit','Suit and tie',2]],
  topC2:[0xf2ede4,0x1c1c20,0x8a1e2a,0x2a3a5a,0x3d5a46,0xd9b25a,0x6a4a7a,0x7a8a9a,0xc96a50,0xe8c8c8,0x9ac0d8,0xf0d8a8,0x4a2a1a,0x5a6a3a,0xa82a5a,0x0e0e10],
  bots:[['jeans','Jeans'],['slacks','Trousers'],['joggers','Joggers'],['shorts','Shorts'],['skirt','Knee skirt',1],['midi','Midi skirt',1],['mini','Mini skirt',1]],
  botC:[0x2e4466,0x3d5a84,0x18181c,0x4a4c52,0x8a7a5a,0x4a3c2c,0x1c2433,0xc8b49a,0x6a1a2a,0x2c3a2c,0xe8e4da,0x6a7a90],
  shoeS:[['sneak','Sneakers'],['low','Shoes'],['boot','Boots']],
  shoeC:[0xf0efea,0x1a1a1c,0x5a3a22,0xa8805a,0x8a1a22,0x2a3a5a,0x6a6a70,0xc8b49a],
  buildF:[['Slim','b_slim'],['Average'],['Curvy','b_curvy'],['Athletic','b_fit']],
  buildM:[['Slim','b_slim'],['Average'],['Broad','b_broad'],['Heavy','b_heavy']],
  faces:[['Oval'],['Round'],['Narrow'],['Long'],['Wide'],['Heart'],['Soft'],['Strong']],
  eyes:[[0x6e4626,'Brown'],[0x8a6a2a,'Hazel'],[0x4a8a4a,'Green'],[0x3a74c0,'Blue'],[0x7a8a98,'Grey']],
  lips:[[0,0,'None'],[0xb0685e,.35,'Natural'],[0xc0405a,.45,'Rose'],[0x9a1020,.6,'Red'],[0x7a1428,.6,'Berry'],[0xc05a48,.45,'Coral']],
  brows:['Natural','Bold','Soft'],frk:['None','Light','Lots'],
  beards:['None','Full beard','Chin beard','Goatee','Moustache'],chains:['None','Gold chain','Silver chain'],
  heights:9});
const lkOk=c=>typeof c==='string'&&/^C[fm][0-9a-z]{7}(1[0-9a-z]{11})?$/.test(c);
/* a look code as choices (indexes into the lists above); old codes are converted to the nearest choices */
const LKK=['sk','hs','hc','t','tc','b','s'],LKX=['bd','ht','fc','ey','lp','fr','bw','fh','bc','sc','ch'];
const lkDecode=c=>{if(!lkOk(c))return null;const d=i=>parseInt(c[i],36),fem=c[1]==='f',o={g:c[1]};
  if(c.length>9){LKK.forEach((k,i)=>o[k]=d(2+i));LKX.forEach((k,i)=>o[k]=d(10+i))}
  else{const hs=fem?['long','bob','lob','buns','bun'][d(3)%5]:['parted','buzz','parted','buzz'][d(3)%4];
    Object.assign(o,{sk:d(2)%SKIN.length,hs:CR.hs.findIndex(x=>x[0]===hs),hc:fem?d(4)%HAIR_F.length:HAIR_F.length+d(4)%HAIR_M.length,t:[0,3,7][d(5)%3],tc:d(6)%CR.topC.length,
      b:[0,0,1,2][d(7)%4],s:[0,1,1][d(8)%3],bd:1,ht:4,fc:0,ey:0,lp:fem?1:0,fr:0,bw:0,fh:!fem&&d(3)%4>=2?1:0,bc:[0,2,4,3][d(7)%4],sc:[0,1,2][d(8)%3],ch:0})}
  const lim={sk:CR.skinX.length,hs:CR.hs.length,hc:CR.hc.length,t:CR.tops2.length,tc:CR.topC2.length,b:CR.bots.length,s:CR.shoeS.length,bd:4,ht:CR.heights,fc:CR.faces.length,ey:CR.eyes.length,lp:CR.lips.length,fr:3,bw:3,fh:CR.beards.length,bc:CR.botC.length,sc:CR.shoeC.length,ch:3};
  for(const k in lim)o[k]=(o[k]|0)%lim[k];
  if(!fem){o.fh=o.fh||0;if(CR.tops2[o.t][2]===1)o.t=0;if(CR.bots[o.b][2])o.b=0}else{o.fh=0;if(CR.tops2[o.t][2]===2)o.t=6}
  return o};
const lkEncode=o=>'C'+(o.g==='f'?'f':'m')+LKK.map(k=>((o[k]|0)%36).toString(36)).join('')+'1'+LKX.map(k=>((o[k]|0)%36).toString(36)).join('');
A.lkDecode=lkDecode;A.lkEncode=lkEncode;
A.lkOk=lkOk;
/* ---------- the race and paintball suit's shader: panels, piping, collar and gloves painted in bind-pose space ---------- */
function bodyMat(G,fit,skinC){
  // Medium and up (window.__hdTier from src/js/world/hd.js): skin and cloth get sheen, a soft glow at grazing angles
  // (peach fuzz on skin, fabric on clothes) that stops the bodies reading as plastic
  const hq=(window.__hdTier??1)>0,mo={map:G.skin,normalMap:G.nrm,roughness:.78,metalness:0,envMapIntensity:.45};
  const m=hq?new T.MeshPhysicalMaterial(Object.assign(mo,{sheen:1,sheenRoughness:.62,sheenColor:new T.Color(.14,.085,.07)})):new T.MeshStandardMaterial(mo);
  const L=G.lm,u={
    uSkin:{value:skinC},uMean:{value:G.mean},uTop:{value:fit.top},uBot:{value:fit.bot},uShoe:{value:fit.shoe},uLip:{value:fit.lip},uChainC:{value:fit.chainC},
    uA:{value:new T.Vector4(fit.neck,fit.nd,fit.hem,fit.slv)},uB:{value:new T.Vector4(fit.waist,fit.leg,fit.shoeY,fit.strap)},
    uC:{value:new T.Vector4(fit.rT,fit.mT,fit.rB,fit.mB)},uD:{value:new T.Vector4(fit.lipA,fit.chain,fit.strapX,L.shX)},
    uE:{value:new T.Vector4(L.neck,L.sp3,L.head,fit.cover)},
    uV:{value:new T.Vector4(fit.bust,fit.waist2,fit.arm,fit.puff)},uArm:{value:new T.Vector4(L.upY,L.upZ,L.handY,L.handZ)},uL:{value:new T.Vector4(L.handX,L.pelvis,L.sp1,fit.fem?1:0)},
    uK:{value:new T.Vector4(0,0,fit.bik?1:0,L.crotch||L.pelvis-.06)},   // z: swim bottoms (leg openings cut along the groin, w: crotch height)
uLaceC:{value:C(0x1a1a1e)},uFace:{value:0},uG:{value:new T.Vector4(fit.belly||0,fit.thigh||0,L.thX||.09,fit.torso||0)},
    uF:{value:new T.Vector4(L.noseY||0,L.noseZ||0,fit.frk||0,fit.print?1:0)},uPrintC:{value:C(fit.print||0xffffff)},
    uSu:{value:new T.Vector4(0,0,0,0)},uSfT:window.SKFX?SKFX.T:{value:0},uSuA:{value:C(0x16171b)},uSuB:{value:C(0xffffff)}};   // race suit (LFAV.suit): x on, y pattern; accent and trim colours   // freckles (strength in z), printed top (w)   // uK.x=1: the dealer's opaque lace-set layer
  m.userData.u=u;
  m.customProgramCacheKey=()=>'lfbody7'+(hq?'s':'');
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,m.userData.u);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform vec4 uA,uB,uD,uE,uV,uArm,uL,uG,uK;\nfloat lfBikL(vec3 p,vec4 k,float pel){float s=clamp(abs(p.x)/.17,0.,1.),t=smoothstep(-.06,0.,p.z);return mix(k.w-.012+(pel-.02-k.w+.012)*s,k.w+(pel+.005-k.w)*s,t);}').replace('#include <begin_vertex>',`#include <begin_vertex>
vB=position;
{ vec3 p=position;float ax=abs(p.x),armV=step(uD.w,ax)*step(uE.y-.08,p.y);
  // slimmer arms (not the hands): pull the cross-section toward the arm's axis
  float ta=clamp((ax-uD.w)/max(uL.x-uD.w,.01),0.,1.);vec2 c=vec2(mix(uArm.x,uArm.z,ta),mix(uArm.y,uArm.w,ta));
  float ak=armV*(1.-smoothstep(uL.x-.06,uL.x-.02,ax));transformed.yz=mix(p.yz,c+(p.yz-c)*uV.z,ak);
  // waist
  float wz=smoothstep(uL.y+.02,uL.z+.02,p.y)*(1.-smoothstep(uL.z+.05,uE.y+.02,p.y))*(1.-armV);transformed.x*=1.-uV.y*wz;transformed.z*=1.-uV.y*.5*wz;
  // bust (women)
  // one soft mound each side, summed (so the middle meets in a natural cleavage). A fuller bust also grows wider and
  // rounder at the base, sits a little lower and fuller underneath, so a large size stays a round, natural shape
  { float bv=uV.x*uL.w,fz=1.-step(.001,uG.x+uG.y+uG.w),bx=max(bv-.06,0.)*fz,bw=1.+2.2*clamp(bv-.03,0.,.1)*fz,ba=clamp(bx*20.,0.,1.);   // fz: not the bartender, whose figure is shaped on its own
    float bcy=uE.y+.045-.25*bx,bcx=.068+.1*bx;vec3 bs=vec3(0.);
    for(int i=0;i<2;i++){float sd=i==0?1.:-1.;vec3 dd=(p-vec3(sd*bcx,bcy,.075))/(vec3(.07,.068,.085)*bw);dd.y*=p.y<bcy?1.-.12*ba:1.+.06*ba;
      bs+=vec3(sd*.12,-.08-.7*bx,1.)*exp(-pow(dot(dd,dd)*1.7,1.+3.*bx));}
    transformed+=bs*bv*smoothstep(-.01,.03,p.z)*(1.-armV); }
  // fuller figure (the bartender): upper back and ribs, a soft rounded belly, fuller thighs
  if(uG.x+uG.y+uG.w>0.){
    float ut=smoothstep(uL.z-.04,uL.z+.08,p.y)*(1.-smoothstep(uE.y+.06,uE.x-.02,p.y))*(1.-armV);transformed.x*=1.+uG.w*ut;transformed.z*=1.+uG.w*.7*ut;
    vec3 bd=(p-vec3(0.,(uL.y+uL.z)*.5,.06))/vec3(.15,.12,.12);float bl=exp(-dot(bd,bd)*1.5)*smoothstep(-.04,.06,p.z)*(1.-armV);
    transformed+=vec3(sign(p.x)*.3*abs(p.x)/.15,-.25,1.)*uG.x*bl;
    float hb=exp(-pow((p.y-uL.y+.02)/.09,2.))*(1.-armV)*(1.-smoothstep(-.1,-.02,p.z));transformed.z-=uG.x*.6*hb;   // a rounder seat
    float tw=smoothstep(uL.y-.5,uL.y-.24,p.y)*(1.-smoothstep(uL.y-.04,uL.y+.05,p.y))*(1.-armV);vec2 tc=vec2(sign(p.x)*uG.z,-.005);
    transformed.xz=mix(transformed.xz,tc+(transformed.xz-tc)*(1.+uG.y),tw);}
  // clothes sit slightly off the skin
  float nk=uA.x+uE.w*.12*smoothstep(.055,.085,ax);
  float tm=(1.-armV)*step(p.y,nk)*step(uA.z,p.y)+armV*step(ax,uA.w)*step(.001,uA.w);
  float bm=(1.-armV)*step(p.y,uB.x)*step(uK.z>.5?lfBikL(p,uK,uL.y):uB.y,p.y);
  transformed+=objectNormal*(uV.w*tm+.0035*bm*(1.-tm));
}`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vB;uniform vec3 uSkin,uMean,uTop,uBot,uShoe,uLip,uChainC,uLaceC,uPrintC,uSuA,uSuB;uniform float uFace,uSfT;uniform vec4 uA,uB,uC,uD,uE,uV,uL,uK,uF,uG,uSu;
`+(window.SKFX?SKFX.glsl:'float sfxYn=.5;vec3 sfxAx=vec3(0.);vec3 sfx(int i,vec3 p,float a,float t,vec3 A,vec3 B,vec3 C,inout float g){return A;}')+`
vec3 lfSfG=vec3(0.);
float lfH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float lfTop,lfBot,lfShoe,lfChain;
float lfBikL(vec3 p,vec4 k,float pel){float s=clamp(abs(p.x)/.17,0.,1.),t=smoothstep(-.06,0.,p.z);return mix(k.w-.012+(pel-.02-k.w+.012)*s,k.w+(pel+.005-k.w)*s,t);}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
{ vec3 tx=diffuseColor.rgb;float lw=dot(uMean,vec3(.2126,.7152,.0722));
  vec3 a=uSkin*(dot(tx,vec3(.2126,.7152,.0722))/lw),b=min(tx*(uSkin/uMean),vec3(1.));
  diffuseColor.rgb=mix(a,b,.45);
  { float ul=dot(tx,vec3(.2126,.7152,.0722)),zone=max(step(uE.y-.05,vB.y)*step(vB.y,uE.y+.13),step(uL.y-.13,vB.y)*step(vB.y,uL.y+.1)),uw=max(1.-smoothstep(.04,.1,ul),zone*(1.-smoothstep(.07,.17,ul)))*step(vB.y,uE.x-.04);diffuseColor.rgb=mix(diffuseColor.rgb,uSkin*.82,uw); }   // hide the base model's painted underwear
  #ifdef USE_MAP
  vec2 q=(vMapUv-vec2(.1832,.2598))/vec2(.034,.018);float lm=(1.-smoothstep(.55,1.,length(q)))*smoothstep(.04,.14,tx.r-tx.g*1.25);
  diffuseColor.rgb=mix(diffuseColor.rgb,uLip*(.55+.9*dot(tx,vec3(.3,.59,.11))/lw*.5),lm*uD.x);
  #endif
  if(uF.x>0.){   // a natural flush: warmer, rosier cheeks and nose tip, so the face doesn't read as one flat tone
    float fz=step(uF.y-.07,vB.z),ck=exp(-pow((abs(vB.x)-.04)/.016,2.)-pow((vB.y-uF.x-.002)/.017,2.))*fz,ns=exp(-pow(vB.x/.009,2.)-pow((vB.y-uF.x-.004)/.011,2.))*step(uF.y-.015,vB.z);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,.9,.9),clamp(.5*ck+.35*ns,0.,1.));}
  if(uF.z>0.){vec2 fq=vec2(vB.x,vB.y)*520.,ff=fract(fq)-.5;float fm=(1.-smoothstep(.032,.062,abs(vB.x)))*(1.-smoothstep(.012,.026,abs(vB.y-uF.x+.012)))*step(uF.y-.07,vB.z);
    float dt=step(lfH(vec3(floor(fq),7.)),.16)*(1.-smoothstep(.18,.36,length(ff)));diffuseColor.rgb*=1.-.3*dt*fm*uF.z;}
  vec3 p=vB;float ax=abs(p.x),arm=smoothstep(uD.w-.012,uD.w+.012,ax)*step(uE.y-.08,p.y),aw=fwidth(p.y)*1.5+.002;
  float front=step(0.,p.z);
  float nk=uA.x-uA.y*front*(1.-smoothstep(0.,.11,ax));
  nk=max(nk,mix(nk,uE.x+.12,uE.w*smoothstep(.055,.085,ax)));   // crew-type tops cover the shoulders
  if(uB.w>1.5)nk=uA.x-uA.y*front*(1.-smoothstep(0.,.05,ax))-(1.-front)*.22;   // halter: deep back, narrow front panel
  nk-=uK.x*.0045*(.5+.5*cos(ax*300.));   // lace: scalloped edge
  lfTop=(1.-arm)*(1.-smoothstep(nk-aw,nk+aw,p.y))*smoothstep(uA.z-aw,uA.z+aw,p.y);
  if(uB.w>0.5&&uB.w<1.5){float s=(1.-arm)*(1.-smoothstep(.009,.014,abs(ax-uD.z)))*step(nk-.01,p.y)*step(p.y,uE.x+.03);lfTop=max(lfTop,s);}
  if(uB.w>1.5){float s=(1.-arm)*(1.-smoothstep(.02,.03,ax))*front*step(nk-.01,p.y)*step(p.y,uE.x+.03);lfTop=max(lfTop,s);}
  lfTop=lfTop+arm*step(ax,uA.w)*(uA.w>0.?1.:0.)*step(p.y,uE.x+.12);lfTop=min(lfTop,1.);
  float lfLeg=uK.z>.5?lfBikL(p,uK,uL.y):uB.y;   // swim bottoms: leg openings cut along the groin, fuller at the back
  lfBot=(1.-arm)*(1.-smoothstep(uB.x-aw,uB.x+aw,p.y))*smoothstep(lfLeg-aw,lfLeg+aw,p.y);
  #ifdef USE_MAP
  if(uK.z>.5){   // dealers in the lace set and swim bottoms: the base skin's painted underwear (grey, and its soft edge) is always
    // inside the new pieces. Find it in the texture (and a few pixels around it) and widen the bralette / bottoms over it
    float um=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(.005,0.):i==2?vec2(-.005,0.):i==3?vec2(0.,.005):vec2(0.,-.005);
      vec3 c=texture2D(map,vMapUv+o).rgb;float mx=max(c.r,max(c.g,c.b)),sat=(mx-min(c.r,min(c.g,c.b)))/max(mx,.001),ul2=dot(c,vec3(.2126,.7152,.0722));
      um=max(um,max(1.-smoothstep(.18,.42,sat),1.-smoothstep(.42,.7,ul2/lw)));}
    float zb=step(uE.y-.16,p.y)*step(p.y,uE.x+.04),zh=step(uL.y-.22,p.y)*step(p.y,uL.y+.15);
    lfTop=max(lfTop,um*zb*(1.-arm));lfBot=max(lfBot,um*zh*(1.-arm)*(1.-zb));}
  #endif
  lfShoe=(1.-arm)*(1.-smoothstep(uB.z-aw,uB.z+aw,p.y));
  float cy=uE.x+.035;lfChain=uD.y*(1.-arm)*(1.-smoothstep(.0035,.006,abs(p.y-cy)))*step(ax,.07);
  float wv=.94+.06*lfH(floor(p*900.));
  float he=min(min(abs(p.y-nk),abs(p.y-uA.z)),arm>.5?abs(ax-uA.w):1.),hb=min(abs(p.y-uB.x),abs(p.y-lfLeg));
  float hT=.72+.28*smoothstep(.0,.014,he),hB=.72+.28*smoothstep(.0,.014,hb);   // seams and hems read as edges, not paint
  vec3 topC=uTop*wv*hT,botC=uBot*wv*hB;
  if(uSu.x>.5){   // race suit: one piece in the main colour, accent panels by pattern (y), trim piping, collar and zip; gloves on the hands
    float leg=1.-step(uL.y-.06,p.y),tors=(1.-arm)*(1.-leg),acc=0.,pipe=0.;
    float coll=tors*(1.-smoothstep(.012,.02,abs(p.y-(nk-.014)))),zip=tors*front*(1.-smoothstep(.0028,.005,ax))*step(uB.x,p.y);
    float cuff=arm*(1.-smoothstep(.035,.045,uA.w-ax)),ank=leg*(1.-smoothstep(.04,.05,p.y-uB.y));
    if(uSu.y<.5){acc=max(tors*smoothstep(.094,.104,ax),leg*smoothstep(uG.z+.03,uG.z+.04,ax));pipe=tors*(1.-smoothstep(.003,.006,abs(ax-.099)));}   // side panels, outer leg stripes
    else if(uSu.y<1.5){float v=uE.y+.03-ax*.9;acc=tors*front*(1.-smoothstep(-.003,.003,p.y-v))*step(v-.09,p.y);pipe=tors*front*(1.-smoothstep(.003,.006,abs(p.y-v)));acc=max(acc,leg*(1.-step(uL.y-.32,p.y)));}   // a chevron on the chest, lower legs
    else if(uSu.y<2.5){acc=max(leg,tors*(1.-step(uL.z,p.y)));pipe=tors*(1.-smoothstep(.003,.006,abs(p.y-uL.z)));}   // two-tone: the lower half
    else{acc=(1.-arm)*(1.-smoothstep(.009,.012,abs(ax-.026)));}   // twin stripes down the front, over the shoulders and down the back
    acc=clamp(max(acc,max(cuff,ank)),0.,1.);vec3 sc=mix(uTop,uSuA,acc);sc=mix(sc,uSuB,clamp(max(max(coll,zip),pipe),0.,1.));
    /* animated driver suit (g3d/skinfx.js) */ if(uSu.z>.5){float sg=0.;vec3 q=(p-vec3(0.,.95,0.))*vec3(2.6,1.55,2.6);sfxYn=clamp(p.y/1.75,0.,1.);sfxAx=vec3(0.,-1.,0.);vec3 fc=sfx(int(uSu.z+.5),q,-q.y,uSfT,uTop,uSuA,uSuB,sg);float tr=clamp(max(coll,zip),0.,1.);sc=mix(fc,uSuB*.9,tr);lfSfG=fc*sg*(1.-tr);}
    topC=sc*wv*hT;botC=sc*wv*hB;
    float glove=arm*smoothstep(uA.w-.002,uA.w+.004,ax);lfSfG*=1.-glove;lfTop=max(lfTop,glove);topC=mix(topC,uShoe*1.5+.02,glove);}
  diffuseColor.rgb=mix(diffuseColor.rgb,botC,lfBot);
  if(uF.w>.5&&uK.x<.5){   // small five-petal floral print
    vec2 fg=vec2(p.x*55.+step(.5,fract(p.y*27.5))*.5,p.y*55.),fc=fract(fg)-.5;float fr=length(fc),fa=atan(fc.y,fc.x);
    float fl=(1.-smoothstep(.17+.09*cos(fa*5.),.22+.09*cos(fa*5.),fr))*step(.35,lfH(vec3(floor(fg)*1.7,3.))),fd=1.-smoothstep(.05,.08,fr);
    topC=mix(topC,uPrintC*wv,fl*.85);topC=mix(topC,vec3(.85,.7,.35),fd*fl);}
  if(uK.x>.5){   // lace set: solid lining underneath (never see-through), floral lace on top, solid under-bust band
    vec2 lg=vec2(p.x*150.,p.y*150.+step(.5,fract(p.x*75.))*.5),lc=fract(lg)-.5;float lr=length(lc);
    float petal=(1.-smoothstep(.27,.34,lr))*(.55+.45*cos(atan(lc.y,lc.x)*6.)),ring=1.-smoothstep(.02,.05,abs(lr-.43)),ctr=1.-smoothstep(.06,.1,lr);
    float lace=clamp(max(max(petal,ring),ctr),0.,1.);
    vec3 lc2=mix(uLaceC*.62,uLaceC*1.18,lace);
    lc2=mix(lc2,uLaceC*.9,1.-smoothstep(.011,.015,p.y-uA.z));
    topC=lc2*wv*hT;}
  diffuseColor.rgb=mix(diffuseColor.rgb,topC,lfTop);
  diffuseColor.rgb=mix(diffuseColor.rgb,uShoe,lfShoe);
  diffuseColor.rgb=mix(diffuseColor.rgb,uChainC,lfChain);
}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*uFace*smoothstep(uE.x+.02,uE.x+.07,vB.y);
totalEmissiveRadiance+=lfSfG*max(lfTop,lfBot);   // a soft fill on the face, so it reads as bright as her body under the overhead lamps`)
    .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
#ifdef USE_SHEEN
material.sheenColor*=mix(vec3(1.),diffuseColor.rgb*2.4,max(lfTop,lfBot)*.85);   // clothes: sheen in the fabric's own colour
#endif`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.72,step(uE.x+.04,vB.y));   // the face has a little more natural shine than the body
roughnessFactor=mix(roughnessFactor,uC.x,lfTop);roughnessFactor=mix(roughnessFactor,uC.z,lfBot*(1.-lfTop));roughnessFactor=mix(roughnessFactor,.35,lfShoe);roughnessFactor=mix(roughnessFactor,.4,lfChain);`)
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
metalnessFactor=mix(metalnessFactor,uC.y,lfTop);metalnessFactor=mix(metalnessFactor,uC.w,lfBot*(1.-lfTop));metalnessFactor=mix(metalnessFactor,1.,lfChain);`)
    .replace('#include <normal_fragment_maps>',`vec3 lfN0=normal;
#include <normal_fragment_maps>
normal=normalize(mix(normal,lfN0,clamp(max(max(lfTop,lfBot)*.85+lfShoe,.6*(1.-step(uE.x+.04,vB.y))),0.,1.)));`)};
  return m}

/* ---------- building ---------- */
const FAR=new T.Sphere(new T.Vector3(0,.95,0),1.4);
/* a guest without a look code: a look made up from the seed */
const guest=(r,o)=>{const f=(o.seed>>>12)%2===1,n=k=>Math.floor(r()*k),ix=(l,...w)=>{const k=pick(r,w);return l.findIndex(x=>x[0]===k)},X={g:f?'f':'m',sk:n(CR.skinX.length)};
  X.hs=f?ix(CR.hs,'long','lob','bob','bun','pony','braid','fringe','sleek','lob','long','afro'):ix(CR.hs,'short','messy','parted','crop','buzz','bald','afro','short');X.hc=f?n(HAIR_F.length-1):HAIR_F.length+n(HAIR_M.length);if(r()<.6)X.hc=f?n(4):HAIR_F.length+n(3);
  X.t=f?ix(CR.tops2,'tee','vtee','long','sweater','shirt','tank','crop','cami','jacket'):ix(CR.tops2,'tee','vtee','long','hoodie','sweater','polo','shirt','jacket','suit');X.tc=n(CR.topC2.length);
  X.b=f?ix(CR.bots,'jeans','jeans','slacks','shorts','skirt','midi','mini'):ix(CR.bots,'jeans','jeans','slacks','shorts','joggers');X.s=f?ix(CR.shoeS,'sneak','low','boot'):ix(CR.shoeS,'sneak','low','boot');
  if(CR.tops2[X.t][0]==='suit'){X.b=1;X.s=1;X.tc=pick(r,[1,3,7,15]);X.bc=pick(r,[2,3]);X.sc=1}else{X.bc=X.b===0?pick(r,[0,1,2,11]):n(CR.botC.length);X.sc=n(CR.shoeC.length)}
  X.bd=n(4);X.ht=2+n(5);X.fc=n(CR.faces.length);X.ey=n(5);X.lp=f?n(CR.lips.length):0;X.fr=r()<.2?1:0;X.bw=n(3);X.fh=!f&&r()<.4?1+n(4):0;X.ch=r()<.25?1+n(2):0;return X};
const ROUGH={jeans:.9,slacks:.8,suit:.75,cami:.6,shirt:.8,jacket:.88,crop:.7};
/* one skinned part on a person's skeleton; near and far detail swap in A.anim (L.lp) */
function skin(L,name,pr,mat){const s=new T.SkinnedMesh(pr.near,mat);s.name=name;s.bind(L.sk,L.bm);s.boundingSphere=FAR;s.frustumCulled=true;L.hub.add(s);L.lp[name]=[s,pr];if(L.nr)s.geometry=PP.at(pr,L.nr);return s}
function wear(L,name,pr){const e=L.lp[name];if(!e)return;e[1]=pr;e[0].geometry=PP.at(pr,L.nr)}
/* a person of g3d/people.js: figure, clothes, hair and face from a look (X) or a dealer (DL) */
function person(L,G,X,DL,o){const K=G.K,f=G.fem,vs=[],ex=new T.Vector4(0,0,0,0),eb={value:0};let list,sk,hid,hc;
  if(DL){vs.push('d_'+DL.id);const i=DL.id;list=[{k:'o_'+i+'_t',c:C(DL.top),r:DL.rT,hem:1},{k:'o_'+i+'_b',c:C(DL.bot),r:DL.rT,hem:1},{k:'s_low',c:C(DL.shoe),s:C(DL.shoe).multiplyScalar(.5),r:.5}];hc=C(DL.hair);hid=DL.style;sk={skin:C(0xffffff),tex:PP.tex['d_'+i],scalp:.8,brow:.6,browA:.8,lip:C(0)}}
  else{const b=(f?CR.buildF:CR.buildM)[X.bd][1],fc=X.fc?'f_'+CR.faces[X.fc][0].toLowerCase():0,lp=CR.lips[X.lp],t=CR.tops2[X.t][0],bt=CR.bots[X.b][0],sh=CR.shoeS[X.s][0],sc=C(CR.shoeC[X.sc]);if(b)vs.push(b);if(fc)vs.push(fc);
    list=[{k:'b_'+bt,c:C(CR.botC[X.bc]),r:ROUGH[bt]},{k:'t_'+t,c:o.col?C(o.col):C(CR.topC2[X.tc]),r:ROUGH[t],s:/shirt|polo|hoodie|suit/.test(t)?C(t==='suit'?0xf0eee8:0xdcd7cb):undefined},{k:'s_'+sh,c:sc,s:sh==='sneak'?C(X.sc?0xf2f1ec:0xb4b0a6):sc.clone().multiplyScalar(.4),r:sh==='sneak'?.7:.42,k2:sh==='low'?sc.clone().multiplyScalar(.45):undefined,top:sh==='boot'&&/^(jeans|slacks|joggers)$/.test(bt)?.03:0}];
    if(/^(mini|skirt|midi)$/.test(bt)){L.skirt=1;list.push({k:'b_shorts',c:list[0].c,r:list[0].r,in:.021})}   // skirts have shorts of the same cloth built in
    hc=C(CR.hc[X.hc]);hid=CR.hs[X.hs][0];const iris=CR.eyes[X.ey][0],bw=X.bw;sk={skin:C(CR.skinX[X.sk]),scalp:hid==='bald'?.12:hid==='buzz'?.9:.75,brow:bw===1?.8:bw===2?.35:.55,browA:bw===1?1:bw===2?.5:.78,lip:C(lp[0]||0xb0685e),lipA:lp[1],frk:[0,.55,1][X.fr],beard:X.fh,iris:iris?C(iris):null,chain:X.ch?C(X.ch===2?0xe8e8ec:0xd4af37):null}}
  Object.assign(sk,{hair:hc,ex,eb,hl:K.hl?.[hid]});const ws=list.map(g=>g.k),body=PP.body(K,vs,ws),cloth=PP.cloth(K,vs,list);L.px={vs,body0:body,cloth0:cloth,X,list};L.ex=ex;L.eb=eb;L.of=ws;
  const B=skin(L,'body',body,PP.skinMat(K,sk));B.castShadow=B.receiveShadow=true;const c=skin(L,'cloth',cloth,PP.clothMat(K));c.castShadow=c.receiveShadow=true;
  const w=skin(L,'brows',PP.brows(K,vs),PP.browMat(K,sk));w.renderOrder=2;L.face=[w];const hp=PP.hair(K,hid,vs);L.hair=hp?skin(L,'hair',hp,PP.hairMat(hc)):null;L.style=hid;
  // hats and head gear sit from the fit points, over the hair (cases.js headMount reads lfMount)
  const mt=new T.Object3D();mt.matrixAutoUpdate=false;mt.matrix.copy(G.headInv);const F=mhHatFit(G,LIFT[hid]??.014);mt.userData.lfMount=F;const Q=new T.Matrix4();for(const n of vs){const q=K.hairfit?.[n];if(q)Q.multiply(new T.Matrix4().set(q[0],q[3],q[6],q[9],q[1],q[4],q[7],q[10],q[2],q[5],q[8],q[11],0,0,0,1))}mt.matrix.multiply(Q);L.tq=Q.invert();   // follows the face shape, like the hair does
  L.mount=mt;return mt}
/* the bride: one mesh, one material. Her four extra bones (the two bell sleeves, the back veil, the face veil) are moved by brideTick */
function bride(L,G,P){const b=skin(L,'body',PP.body(G.K,[],[]),D.vbM);b.castShadow=b.receiveShadow=true;L.ex=new T.Vector4();L.eb={value:0};L.of=['bride'];L.style='veil';
  const q=n=>G.bone[n].getWorldQuaternion(new T.Quaternion()),sl=[['l',1],['r',-1]].map(([s,k])=>{const i=q('lowerarm_'+s).invert();return{b:P['sleeve_'+s],la:P['lowerarm_'+s],hd:P['hand_'+s],dn:new T.Vector3(0,-1,0).applyQuaternion(i),ax:new T.Vector3(k,0,0).applyQuaternion(i),a:0,v:0,p:null}});
  L.vb={sl,veil:P.veil,fv:P.fveil,s3:P.spine_03,hd:P.Head,q3:q('spine_03').invert(),qh:q('Head').invert(),fz:P.fveil.position.clone(),x:0,y:0,z:0,ry:null,sp:0,mo:0};
  const mt=new T.Object3D();mt.matrixAutoUpdate=false;mt.matrix.copy(G.headInv);mt.userData.lfMount=mhHatFit(G);L.mount=mt;return mt}
const _bQ=new T.Quaternion(),_bP=new T.Quaternion(),_bV=new T.Vector3(),_bW=new T.Vector3(),_bX=new T.Vector3(),_bE=new T.Euler(0,0,0,'YXZ'),cl=(v,a,b)=>v<a?a:v>b?b:v;
/* her hands stay in front of her gown, whatever the move: its front is measured once (how wide and how deep she is, every 2 cm from her
   thighs to her bust), each hand's joints are looked up in it, in the space of the bone they pass, and the arm moves the hand out by what is missing */
const OWN_Y0=.62,OWN_N=40,_oM=new T.Matrix4(),_oI=new T.Matrix4(),_oP=new T.Vector3(),_oD=new T.Vector3(),_oW=new T.Vector3(),_oE=new T.Vector3(),_oQ=new T.Quaternion();
function ownFront(L,G){if(G.own2)return G.own2;const p=L.lp.body[0].geometry.attributes.position,Z=[...Array(OWN_N)].map(()=>new Float32Array(26).fill(-9)),v=_oP;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.abs(v.x),r=Math.floor((v.y-OWN_Y0)/.02);if(r<0||r>=OWN_N||a>=.25||v.z<0)continue;const c=Math.floor(a*100);if(v.z>Z[r][c])Z[r][c]=v.z}
  // gaps between points take the larger neighbour, then it is evened out
  for(const q of Z){let w=25;while(w>0&&q[w]<0)w--;for(let c=0;c<=w;c++)if(q[c]<0){let a=c,b=c;while(a>0&&q[a]<0)a--;while(b<w&&q[b]<0)b++;q[c]=Math.max(q[a],q[b])}}
  return G.own2=Z}
function ownAt(Z,x,y){const f=(y-OWN_Y0)/.02,r=Math.floor(f);if(r<0||r>=OWN_N)return-9;const c=Math.min(25,Math.floor(Math.abs(x)*100));let m=-9;for(let i=Math.max(0,r-1);i<=Math.min(OWN_N-1,r+1);i++)for(let j=Math.max(0,c-1);j<=Math.min(25,c+1);j++)if(Z[i][j]>m)m=Z[i][j];return m}
function handsOff(L,dt){const B=rxBones(L),m=L.lp.body[0],S=m.skeleton,Z=ownFront(L,L.G),O=L.ob||(L.ob=['pelvis','spine_01','spine_03'].map(n=>{const i=S.bones.findIndex(b=>b.name===n);return[S.bones[i],S.boneInverses[i]]}));L.m.updateMatrixWorld(true);
  for(const s of['p','n']){const H=gripBones(L,B,s);if(!H)continue;const J=H.oj||(H.oj=[H.hd,...Object.values(H.by).flat()]);
    {let d=0,at=null;for(const b of J){_oP.setFromMatrixPosition(b.matrixWorld);const y=L.m.worldToLocal(_oD.copy(_oP)).y;if(y<OWN_Y0||y>1.42)continue;const o=O[y<.98?0:y<1.14?1:2];_oM.multiplyMatrices(o[0].matrixWorld,o[1]);_oP.applyMatrix4(_oI.copy(_oM).invert());
        if(_oP.z<-.08)continue;const f=ownAt(Z,_oP.x,_oP.y);if(f<0)continue;const q=(f+.018-_oP.z)*sm((1.4-_oP.y)/.05)*sm((_oP.z+.08)/.05);if(q>d){d=q;at=o}}
      // eased, so a hand that brushes past a fold doesn't twitch
      H.od=(H.od||0)+(d*1.1-(H.od||0))*Math.min(1,dt*(d>(H.od||0)?16:9));d=H.od;H.oa=at||H.oa;at=H.oa;if(d<.001||!at)continue;_oM.multiplyMatrices(at[0].matrixWorld,at[1]);_oD.set(0,0,d).transformDirection(_oM).multiplyScalar(d);H.hd.getWorldQuaternion(_oQ);_oW.setFromMatrixPosition(H.hd.matrixWorld);
      const ua=B.ua[s][0],la=B.la[s][0];_oE.setFromMatrixPosition(la.matrixWorld);_oP.setFromMatrixPosition(ua.matrixWorld).add(_oW).multiplyScalar(-.5).add(_oE);_oW.add(_oD);handTo(B,s,_oW,_oP,1);
      H.hd.parent.updateWorldMatrix(true,false);H.hd.quaternion.copy(H.hd.parent.getWorldQuaternion(_q1).invert().multiply(_oQ));ua.updateMatrixWorld(true)}}}
function brideTick(g,L,now,dt){const V=L.vb,k=Math.min(1,dt*9);if(dt<=0)return;
  handsOff(L,dt);
  L.m.position.z=-.07*(1-Math.cos(L.m.rotation.y));   // half a step back as she turns round, so her train clears the foot of the table
  // sleeves: each bell turns about her forearm until its long side hangs down, and swings a little behind a moving hand
  for(const s of V.sl){s.la.updateWorldMatrix(true,false);s.hd.updateWorldMatrix(true,false);s.la.getWorldQuaternion(_bQ).invert();_bW.setFromMatrixPosition(s.hd.matrixWorld);
    _bV.set(0,-1,0);if(s.p){_bX.subVectors(_bW,s.p).divideScalar(Math.max(dt,.008)).clampLength(0,2.5);(s.vl||(s.vl=new T.Vector3())).lerp(_bX,k);_bV.addScaledVector(s.vl,-.22)}(s.p||(s.p=new T.Vector3())).copy(_bW);
    _bV.applyQuaternion(_bQ);_bV.addScaledVector(s.ax,-_bV.dot(s.ax));const w=_bV.length();
    if(w>.12){const c=s.dn.dot(_bV)/w,n=_bX.crossVectors(s.dn,_bV).dot(s.ax)/w;let d=Math.atan2(n,c)-s.a;d-=Math.round(d/6.2832)*6.2832;s.v+=(d*150-s.v*17)*Math.min(dt,.033);s.a+=s.v*Math.min(dt,.033);if(Math.abs(d)>1.2)s.a+=d*k}
    s.b.quaternion.setFromAxisAngle(s.ax,s.a)}
  // the back veil: part of the head's turn and tilt comes down to it late, it hangs straight when she leans back and lifts when she spins
  const qs=V.s3.getWorldQuaternion(_bQ).multiply(V.q3),qh=V.hd.getWorldQuaternion(_bP).multiply(V.qh);_bE.setFromQuaternion(qs);const tilt=_bE.x,roll=_bE.z,yaw=_bE.y;
  _bE.setFromQuaternion(qh.premultiply(qs.clone().invert()));if(V.ry!==null){let d=yaw-V.ry;d-=Math.round(d/6.2832)*6.2832;V.sp+=(cl(d/Math.max(dt,.008),-9,9)-V.sp)*k}V.ry=yaw;
  const e=Math.min(1,dt*5);V.x+=(cl(_bE.x*.2-Math.min(0,tilt)*.8+Math.abs(V.sp)*.035,0,.4)-V.x)*e;V.y+=(cl(_bE.y*.3-V.sp*.05,-.35,.35)-V.y)*e;V.z+=(cl(_bE.z*.25-roll*.5-(V.sx||0)*.16,-.24,.24)-V.z)*e;
  // both veils trail a little when her shoulders move to one side
  _bW.setFromMatrixPosition(V.s3.matrixWorld);L.m.getWorldQuaternion(_oQ);_bX.set(1,0,0).applyQuaternion(_oQ);{const p=_bW.dot(_bX);if(V.px!=null)V.sx=(V.sx||0)+(cl((p-V.px)/Math.max(dt,.008),-1,1)-(V.sx||0))*Math.min(1,dt*7);V.px=p}
  const t=now/1000;_bE.set(V.x+.012*Math.sin(t*.9),V.y,V.z+.01*Math.sin(t*.63));
  // turned in her own upright axes, then put into the bone's parent space
  _bP.copy(V.q3);V.veil.quaternion.copy(_bP).multiply(_bQ.setFromEuler(_bE)).multiply(_bP.clone().invert());
  // the face veil stirs as she breathes and speaks
  V.mo+=((L.mo||0)-V.mo)*Math.min(1,dt*18);V.fv.position.copy(V.fz).addScaledVector(_bV.set(0,0,1).applyQuaternion(V.qh),.0015*Math.sin(t*1.5)+.011*V.mo).addScaledVector(_bV.set(1,0,0).applyQuaternion(V.qh),cl(-(V.sx||0)*.02,-.009,.009))}
const LIFT={bald:.003,buzz:.004,crop:.012,afro:.03,parted:.014};
function build(g,o){
  const r=rng(o.seed),LK=!o.role&&lkOk(o.look)?o.look:null,BK=o.role==='bartender'?BARKEEP:null,DW=dealerLook(o),VB=DW&&!/^classic/.test(o.look)&&D.mh.vb||null,DL=VB?DEALERS[0]:DW,MG=BK?D.mh.mh_dl:null,X=DL||MG?null:LK?lkDecode(LK):guest(r,o),fem=DL||BK?true:X.g==='f',G=MG||VB||(fem?D.f:D.m);
  if(BK&&!MG){MH_UP.add(g);Object.assign(X,{g:'f',sk:6,hs:CR.hs.findIndex(x=>x[0]==='afro'),hc:0,t:1,b:1,bc:2,bd:2})}g.userData.lfO=o;
  const m=T.SkeletonUtils.clone(G.scene);m.name='lfChar';
  const parts={};m.traverse(n=>{if(n.isSkinnedMesh){const nm=n.name.toLowerCase();parts[nm.includes('brow')?'brows':nm.includes('eye')?'eyes':DL_EX.test(nm)||/^(top|shoes|soles|lodbody)$/.test(nm)?nm:'body']=n}if(n.isBone)parts[n.name]=n});
  const L=g.userData.lf={G,fit:G.fit||null,m,fem,lp:{},face:[],hair:null,style:'curls',top:null};
  if(MG){parts.body.material=dlMats(G,parts);parts.body.castShadow=parts.body.receiveShadow=true;const M=G.mt;
    parts.brows.material=new T.MeshStandardMaterial({map:M.bc,alphaMap:M.ba,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});parts.brows.renderOrder=2;parts.eyes.material=barLit(new T.MeshStandardMaterial({map:M.ey,color:0xd2c8bf,roughness:.1,envMapIntensity:.6}),.2);
    for(const k of ['body','brows','eyes']){parts[k].boundingSphere=FAR;if(k!=='body')parts[k].castShadow=false}L.face=[parts.eyes,parts.brows];L.hair=parts.coils;L.top=parts.top;
    for(const [k,c,ro] of [['shoes',0x121214,.42],['soles',0x070708,.7]])if(parts[k]){parts[k].material=new T.MeshStandardMaterial({color:c,roughness:ro,side:T.DoubleSide,envMapIntensity:.6});parts[k].boundingSphere=FAR}
    const mt=new T.Object3D();mt.matrixAutoUpdate=false;mt.matrix.copy(G.headInv);mt.userData.lfMount=mhHatFit(G);parts.Head.add(mt)}
  else{const b=parts.body;L.sup=fem?0:.03;L.sk=b.skeleton;L.bm=b.bindMatrix;L.hub=b.parent;b.parent.remove(b);parts.Head.add(VB?bride(L,G,parts):person(L,G,X,DL,o))}
  m.scale.setScalar(MG?1:DL?DL.sc*.98:.978*(.93+X.ht*.0175));
  g.add(m);
  // animation
  const mix=new T.AnimationMixer(m),act={};
  for(const k in G.clips)act[k]=mix.clipAction(G.clips[k]);
  const walkK=o.role==='dealer'?'Walk_Formal_Loop':'Walk_Loop';
  // a calmer run (owner: the library jog looked goofy; it leaves the ground by 32 cm every stride): the CC0 jog is blended with
  // a copy of the walk kept in step with it (both put the left foot forward at the start of the loop), see RUN_J in A.anim
  if(o.role!=='dealer'&&G.clips.Walk_Loop&&G.clips.Jog_Fwd_Loop){const c=G.runW||(G.runW=G.clips.Walk_Loop.clone());c.name='Run_Walk_Sync';act.Run_Walk_Sync=mix.clipAction(c)}
  const base=['Idle_Loop',walkK,'Jog_Fwd_Loop','Idle_Talking_Loop','Run_Walk_Sync'];
  for(const k of base)if(act[k]){act[k].play();act[k].setEffectiveWeight(k==='Idle_Loop'?1:0)}
  for(const k in act){act[k].time=r()*act[k].getClip().duration}
  if(act.Run_Walk_Sync)act.Run_Walk_Sync.time=act.Jog_Fwd_Loop.time/act.Jog_Fwd_Loop.getClip().duration*act.Run_Walk_Sync.getClip().duration
  const u=g.userData;Object.assign(L,{mix,act,walkK,w:{idle:1,walk:0,jog:0,talk:0},one:null,nextG:performance.now()+3000+r()*8000,lod:0,base:base.filter(k=>act[k])});
  const rest=[];m.traverse(b=>{if(b.isBone&&/index|middle|ring|pinky|thumb/.test(b.name))rest.push([b,b.quaternion.clone()])});
  const side=b=>{const v=new T.Vector3();G.bone[b.name]&&v.setFromMatrixPosition(G.bone[b.name].matrixWorld);return v.x>0?1:-1};
  u.lf.relax={fing:rest,rt:parts.upperarm_r,fore:[parts.lowerarm_l,parts.lowerarm_r],bk:!!MG,tor:MG?[]:[['pelvis',.85],['spine_01',.8],['spine_02',.75],['spine_03',.7],['neck_01',.6]].map(([n,k])=>parts[n]&&[parts[n],parts[n].quaternion.clone(),k]).filter(Boolean),head:parts.Head,clav:['clavicle_l','clavicle_r'].map(n=>[parts[n],side(parts[n])]),arms:['upperarm_l','upperarm_r'].map(n=>[parts[n],side(parts[n])]),legs:['thigh_l','thigh_r'].map(n=>[parts[n],side(parts[n])]),
    // dealers: feet closer, weight on one hip
    dl:o.role==='dealer'||!!BK,hip:r()<.5?1:-1,pel:parts.pelvis,sp2:parts.spine_02,
    // players: a relaxed stance (owner: not the library idle's fighting stance): legs back to the rig's straight rest pose, feet close
    // and parallel, one knee softened in turn; the pelvis is lifted so the feet stay on the floor (relaxLegs)
    legR:['thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'].map(n=>parts[n]&&[parts[n],parts[n].quaternion.clone()]).filter(Boolean),
    ft:['foot_l','ball_l','foot_r','ball_r'].map(n=>parts[n]).filter(Boolean),wl:r()<.5?1:-1,wlT:0};
  // heads at people's size (measured: they came out a tenth too big); scaled at the joint, so hats, masks and helmets go along
  if(!MG&&!DL&&parts.Head)parts.Head.scale.setScalar(L.fem?.95:.93);
  if(!MG){L.wk={uWk:{value:new T.Vector4()}};L.fk={d:DL?1:0}}   // blinks and winks (the lids: g3d/people.js)
  if(DL){L.bust=VB?.13:.11;L.bn={sp3:parts.spine_03,sp2:parts.spine_02,pel:parts.pelvis,head:parts.Head}}
  if(MG){L.rq=new Map();m.traverse(b=>{if(b.isBone)L.rq.set(b,[b.quaternion.clone(),b.position.clone()])});u.lf.wide=.245;u.lf.mor=['body','brows','eyes'].map(k=>parts[k]).filter(x=>x&&x.morphTargetDictionary);u.lf.fc={cur:{},want:{},until:0,bk:0};const BT=window.__gfxBoot||{};u.lf.coil=parts.coils;u.lf.lowC=BT.lv==='potato'||BT.lv==='low';if(u.lf.lowC)parts.coils.visible=false}
  u.toon=null}
/* fit points on the shared base (tools/mhbase writes them): crown, hat (band centre and half sizes), brow, eyes, chest, back,
   hips, palm_l, palm_r; each {b: bone, p: position in that bone's space}. LFAV.fit(g) gives them (null on kit bodies),
   LFAV.mount(g, name, obj) parents obj to the bone at that point, so hats, helmets, masks, suits' badges and markers fit anyone */
A.fit=g=>{const L=g&&g.userData.lf;return L&&L.fit||null};
A.mount=(g,name,obj)=>{const L=g&&g.userData.lf,F=L&&L.fit&&L.fit[name];if(!F||!obj)return false;const B=rxBones(L),b=bonesOf(L)[F.b];if(!b)return false;
  obj.position.set(F.p[0],F.p[1],F.p[2]);b.add(obj);return true};
/* hair under a hat: o = {y, rx, rz, z, sl, m} in the hat's own space (metres): the rim's height at the middle of the head, its radii,
   its centre, its slope toward the face; m 1 covers the head (hair above the rim goes), 2 is a band (hair is pressed in along it). null lets go */
A.tuck=(g,o)=>{const L=g?.userData.lf,u=L?.hair?.material?.userData?.tk;if(!u)return;if(!o){u.uTk.value.w=0;return}u.uTk.value.set(o.y,o.rx,o.rz,o.m);u.uTz.value.set(o.z,o.sl);if(L.tq)u.uTq.value.copy(L.tq)};
function bonesOf(L){if(L.bn2)return L.bn2;const o={};L.m.traverse(b=>{if(b.isBone)o[b.name]=b});return L.bn2=o}
// hat placement in model space (what cases.js hairFit gives for kit hair): crown height over the hair, band width, depth centre
function mhHatFit(G,lift){const F=G.fit||{},H=G.bone.Head.matrixWorld,v=a=>new T.Vector3(...a).applyMatrix4(H);
  if(!F.crown||!F.hat)return{w:.165,top:G.lm.top+.012,cx:0,cz:G.lm.hz};const c=v(F.crown.p),h=v(F.hat.p),hl=lift??.014;
  return{w:Math.max(.15,Math.min(.2,2*(F.hat.r[0]+hl))),top:c.y+hl,cx:0,cz:Math.max(-.04,Math.min(.03,h.z)),r0:F.hat.r[0],z0:(F.hat.r[1]+F.hat.r[2])/2,cr:c.y,by:F.brow?v(F.brow.p).y:h.y-.004,lift:hl,zr:(F.hat.r[1]+F.hat.r[2])/2+hl+.006,zo:(F.hat.r[2]-F.hat.r[1])/2,hy:h.y,ey:F.eyes?v(F.eyes.p).toArray():null}}
/* the bartender's moves (DLM, further down) */
const RX={shake:{d:2600},laugh:{d:2400},pour:{d:2200},hip:{d:4200},nails:{d:4600},wag:{d:2600},wipe:{d:4200},fold:{d:5200},roll:{d:2600},toss:{d:2200},fan:{d:3400}};
A.react=(g,kind)=>{const L=g&&g.userData.lf,R=RX[kind];if(!L||!R)return false;const now=performance.now();
  if(L.em)emEnd(g,L);
  L.rx={k:kind,t0:now,d:R.d};L.nextG=now+R.d+4000;return true};
A.busy=g=>{const L=g&&g.userData.lf;return!!(L&&L.rx)};
/* the reactions are posed on her own skeleton every frame, on top of her idle: each joint turns about the body's own
   right / up / forward axes (worked out from where she faces), root to fingertips, so arms bend at the elbow, weight shifts
   from leg to leg with the knee softening, hips, shoulders and head move on the beat, and it all eases in and out */
const _R=new T.Vector3(),_U=new T.Vector3(),_F=new T.Vector3();
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),win=(t,a,b,c,d)=>sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)));
function rxBones(L){if(L.rb)return L.rb;const m=L.m,bn={};m.traverse(b=>{if(b.isBone)bn[b.name]=b});
  const sd=n=>{const b=bn[n];if(!b)return 1;const v=new T.Vector3();b.getWorldPosition(v);L.m.worldToLocal(v);return v.x>=0?1:-1};
  const lp=sd('upperarm_l')>=sd('upperarm_r'),pair=(a,b)=>{const A=[bn[a],lp?1:-1],B=[bn[b],lp?-1:1];return lp?{p:A,n:B}:{p:B,n:A}};   // p: the +x side, n: the -x side; told by the upper arms (collarbones sit on the middle line, and feet can cross)
  L.rb={pel:bn.pelvis,s1:bn.spine_01,s2:bn.spine_02,s3:bn.spine_03,neck:bn.neck_01,head:bn.Head,
    cl:pair('clavicle_l','clavicle_r'),ua:pair('upperarm_l','upperarm_r'),la:pair('lowerarm_l','lowerarm_r'),th:pair('thigh_l','thigh_r'),ca:pair('calf_l','calf_r'),ft:pair('foot_l','foot_r')};
  return L.rb}
const rot=(b,ax,a)=>{if(b&&a)rotW(b,ax,a)};
A._rx={rot:(b,k,a)=>rot(b,{R:_R,U:_U,F:_F}[k],a),armPose,rxBones,axes:L=>{L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0)}};   // for the pose checks in tests
/* one side's arm: fwd raises it forward, out lifts it sideways, bend folds the elbow forward, inn brings the forearm across */
function armPose(B,side,s,fwd,out,bend,inn){const ua=B.ua[side][0],la=B.la[side][0];rot(ua,_R,-fwd);rot(ua,_F,s*out);rot(ua,_U,-s*(inn||0));rot(la,_R,-bend)}
/* one side's hand to a point (two-bone IK on her own arm lengths): the elbow bends toward pole, blended in by w */
const _hS=new T.Vector3(),_hE=new T.Vector3(),_hH=new T.Vector3(),_hD=new T.Vector3(),_hP=new T.Vector3(),_hA=new T.Vector3(),_hB=new T.Vector3();
function handBone(la){if(la.userData.hd!==undefined)return la.userData.hd;let h=null;la.traverse(b=>{if(!h&&b!==la&&b.isBone&&/hand/i.test(b.name))h=b});return la.userData.hd=h}
function aimW(b,from,to,cur,want,w){_hA.subVectors(cur,from).normalize();_hB.subVectors(want,from).normalize();const c=Math.min(1,Math.max(-1,_hA.dot(_hB)));
  const ang=Math.acos(c)*w;if(ang<1e-4)return;_hD.crossVectors(_hA,_hB);if(_hD.lengthSq()<1e-10)return;rotW(b,_hD.normalize(),ang)}
function handTo(B,side,tgt,pole,w){if(w<.002)return;const ua=B.ua[side][0],la=B.la[side][0],hd=la&&handBone(la);if(!hd)return;
  hd.updateWorldMatrix(true,false);ua.getWorldPosition(_hS);la.getWorldPosition(_hE);hd.getWorldPosition(_hH);
  const l1=_hS.distanceTo(_hE),l2=_hE.distanceTo(_hH);_hD.subVectors(tgt,_hS);const d=Math.min(_hD.length(),(l1+l2)*.999),a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  _hD.normalize();_hP.copy(pole).addScaledVector(_hD,-pole.dot(_hD)).normalize();const elb=_hP.multiplyScalar(h).addScaledVector(_hD,a).add(_hS);
  aimW(ua,_hS,null,_hE,elb,w);hd.updateWorldMatrix(true,false);la.getWorldPosition(_hE);hd.getWorldPosition(_hH);aimW(la,_hE,null,_hH,tgt,w)}
const _hT=new T.Vector3(),_hQ=new T.Vector3();
/* in a go-kart. k.M is the kart's own list of where a driver goes (tools/karts: hip, wheel, feet; metres from the middle of the kart on
   the ground, +z forward), and the person's group stands on that spot. The pose is built from the body's rest pose, not from a clip, so it
   is the same for every build: hips in the seat, back along it, legs to the pedals and hands to the rim by their own lengths, fingers round
   the rim. k: st steering -1..1, gas and brk 0..1 (the feet), lean -1..1 (the body leans into the turn), look -1..1 (the eyes go there first), bob (metres, bumps) */
const _kC=new T.Vector3(),_kG=new T.Vector3(),_kP=new T.Vector3(),_kW=new T.Vector3(),_kN=new T.Vector3(),_kX=new T.Vector3(),_kT=new T.Vector3(),_kD=new T.Vector3(),_kI=new T.Vector3(),_kE=new T.Euler(),_kQ=new T.Quaternion(),_kq=new T.Quaternion(),_kr=new T.Quaternion(),_kg=new T.Quaternion();
function kartRest(L){if(L.kR)return L.kR;const B=rxBones(L);let sk=null;L.m.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton&&(!sk||o.skeleton.bones.length>sk.bones.length))sk=o.skeleton});if(!sk)return null;
  const q=new Map(),m=new T.Matrix4(),p=new T.Vector3(),c=new T.Vector3();sk.bones.forEach((b,i)=>{m.copy(sk.boneInverses[i]).invert();const r=new T.Quaternion();m.decompose(p,r,c);q.set(b,r)});
  const hd=['p','n'].map(s=>handBone(B.la[s][0])),bs=[B.pel,B.s1,B.s2,B.s3,B.neck,B.head,...['p','n'].flatMap(s=>[B.th[s][0],B.ca[s][0],B.ft[s][0],B.cl[s][0],B.ua[s][0],B.la[s][0]]),...hd];
  for(const h of hd)h&&h.traverse(b=>{if(b!==h&&b.isBone)bs.push(b)});return L.kR={q,keep:[...new Set(bs)].filter(Boolean).map(b=>[b,new T.Quaternion()]),pp:new T.Vector3()}}
// a bone to its rest direction turned by e (pitch, yaw, roll about the kart's own right, up and forward), blended in by w
function kSet(R,b,x,y,z,w){if(!b||!R.q.has(b))return;_kq.copy(_kg).multiply(_kQ.setFromEuler(_kE.set(x,y,z,'YXZ'))).multiply(R.q.get(b));b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(_kr).invert();b.quaternion.slerp(_kr.multiply(_kq),w)}
function kIK(a,b,c,tgt,pole,w){c.updateWorldMatrix(true,false);a.getWorldPosition(_hS);b.getWorldPosition(_hE);c.getWorldPosition(_hH);const l1=_hS.distanceTo(_hE),l2=_hE.distanceTo(_hH);_hD.subVectors(tgt,_hS);const d=Math.min(_hD.length(),(l1+l2)*.995),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _hD.normalize();_hP.copy(pole).addScaledVector(_hD,-pole.dot(_hD)).normalize();_kX.copy(_hP).multiplyScalar(h).addScaledVector(_hD,x).add(_hS);aimW(a,_hS,null,_hE,_kX,w);c.updateWorldMatrix(true,false);b.getWorldPosition(_hE);c.getWorldPosition(_hH);aimW(b,_hE,null,_hH,tgt,w)}
const kElb=(M,sd)=>{const e=M.elbow;return _kP.copy(_R).multiplyScalar(sd*(e?e[0]:.75)).addScaledVector(_U,e?e[1]:-1).addScaledVector(_F,e?e[2]:-.15)};   // which way the elbows point: down and out, or up and out of a narrow cockpit
function kartPose(L,w){const B=rxBones(L),k=L.kart,M=k.M,R=kartRest(L);if(!M||!R||!B.pel)return;const g=L.m.parent;w=sm(w);
  // no clip writes some of these bones while seated: keep what they were, and put that back before the next frame (A.anim)
  L.kq=R.keep;for(const x of R.keep)x[1].copy(x[0].quaternion);R.pp.copy(B.pel.position);
  g.updateWorldMatrix(true,true);g.getWorldQuaternion(_kg);_R.set(1,0,0).applyQuaternion(_kg);_U.set(0,1,0).applyQuaternion(_kg);_F.set(0,0,1).applyQuaternion(_kg);g.getWorldPosition(_kC);
  const at=(v,x,y,z)=>v.copy(_kC).addScaledVector(_R,x).addScaledVector(_U,y).addScaledVector(_F,z);
  const st=Math.max(-1,Math.min(1,k.st||0)),ln=k.lean||0,bob=k.bob||0,rec=M.rec??.34,t=performance.now()/1000,br=.008*Math.sin(t*1.7);
  at(_kP,-.012*ln,M.hip[0]+bob*.6,M.hip[1]);B.pel.parent.updateWorldMatrix(true,false);B.pel.parent.worldToLocal(_kP);B.pel.position.lerp(_kP,w);
  kSet(R,B.pel,-rec-.10,0,.02*ln,w);kSet(R,B.s1,-rec-.02+br,0,.04*ln,w);kSet(R,B.s2,-rec+.10+br-bob,.02*st,.07*ln,w);kSet(R,B.s3,-rec+.22+br*2-bob*2,.05*st,.10*ln,w);
  kSet(R,B.neck,-.02,.10*(k.look||0),.05*ln,w);kSet(R,B.head,.05+bob*2,.30*(k.look||0),-.03*ln,w);
  for(const s of['p','n']){const sd=s==='p'?1:-1,th=B.th[s][0],ca=B.ca[s][0],ft=B.ft[s][0],ho=M.feet,pr=s==='n'?k.gas||0:k.brk||0;if(!th||!ca||!ft)continue;   // the right foot has the throttle, the left one the brake
    kSet(R,th,-1.25,sd*.12,0,w);kSet(R,ca,-.5,sd*.05,0,w);at(_kT,sd*ho.x,ho.y,ho.z+.012*pr);
    if(ho.reach){ft.updateWorldMatrix(true,false);th.getWorldPosition(_hS);ca.getWorldPosition(_hE);ft.getWorldPosition(_hH);const l=(_hS.distanceTo(_hE)+_hE.distanceTo(_hH))*ho.reach;_kD.subVectors(_kT,_hS).setLength(l);_kT.copy(_hS).add(_kD)}
    _kP.copy(_U).addScaledVector(_R,sd*(M.knee??.42));kIK(th,ca,ft,_kT,_kP,w);kSet(R,ft,-(M.toe??.95)+.2*pr,sd*.12,0,w)}
  // the rim: n faces the driver, u is its top when straight ahead; the wheel turns by .9 rad each way, and the hands stay at a quarter to three
  const W=M.wheel,a=st*.9,gx=(v,p)=>v.set(0,0,0).addScaledVector(_R,p[0]).addScaledVector(_U,p[1]).addScaledVector(_F,p[2]);gx(_kN,W.n).normalize();_kW.crossVectors(_kN,_R).normalize();if(_kW.dot(_U)<0)_kW.negate();
  for(const s of['p','n']){const sd=s==='p'?1:-1,ua=B.ua[s][0],la=B.la[s][0],G=gripBones(L,B,s),hd=la&&handBone(la);if(!ua||!hd)continue;const c=Math.cos(a),q=Math.sin(a);
    _kI.copy(_R).multiplyScalar(-sd*.966*c-.259*q).addScaledVector(_kW,sd*.966*q-.259*c);   // from the grip (15 degrees up from level) to the middle of the wheel
    _kT.copy(_kW).multiplyScalar(sd*.259*q+.966*c).addScaledVector(_R,.966*q-sd*.259*c);at(_kG,...W.c).addScaledVector(_kI,-W.r);   // along the rim, thumb end up
    kSet(R,B.cl[s][0],-rec*.5+.1,0,.03*sd,w);
    _kD.copy(_kN).multiplyScalar(-.86).addScaledVector(_kI,.42).addScaledVector(_kT,.22);_gN.crossVectors(_kD,_kT).multiplyScalar(sd).normalize();if(_gN.dot(_kI)<0)_gN.negate();_kD.addScaledVector(_gN,-_kD.dot(_gN)).normalize();
    _kT.copy(_kG).addScaledVector(_kD,-.076).addScaledVector(_gN,-.031);kElb(M,sd);
    kSet(R,ua,-.9,0,-sd*.5,w);la.quaternion.slerp(kLoc(R,la),w);hd.quaternion.slerp(kLoc(R,hd),w);kIK(ua,la,hd,_kT,_kP,w);if(!G)continue;
    _m1.makeBasis(_kD,_gN,_gX.crossVectors(_kD,_gN));_m2.makeBasis(G.f,G.n,_gX.crossVectors(G.f,G.n));_qA.setFromRotationMatrix(_m1).multiply(_qB.setFromRotationMatrix(_m2).invert());   // the hand in the world
    // the forearm takes over half of the twist, so the wrist doesn't wring
    hd.updateWorldMatrix(true,false);hd.getWorldQuaternion(_qB);la.getWorldPosition(_hE);hd.getWorldPosition(_hH);_kX.subVectors(_hH,_hE).normalize();_kr.copy(_qA).multiply(_qB.invert());let tw=2*Math.atan2(_kr.x*_kX.x+_kr.y*_kX.y+_kr.z*_kX.z,_kr.w);if(tw>Math.PI)tw-=2*Math.PI;if(tw<-Math.PI)tw+=2*Math.PI;rotW(ua,_kP.copy(_hE).sub(ua.getWorldPosition(_hS)).normalize(),tw*.18*w);kIK(ua,la,hd,_kT,kElb(M,sd),w);la.getWorldPosition(_hE);hd.getWorldPosition(_hH);rotW(la,_kX.subVectors(_hH,_hE).normalize(),tw*.45*w);
    hd.parent.updateWorldMatrix(true,false);hd.parent.getWorldQuaternion(_qB).invert();hd.quaternion.slerp(_qB.multiply(_qA),w);hd.updateWorldMatrix(true,false);_gX.crossVectors(_kD,_gN).normalize();
    for(const f in G.by)G.by[f].forEach((b,j)=>{if(!b)return;const r=G.rest.get(b);_qA.copy(b.quaternion);if(r)b.quaternion.copy(r);b.updateWorldMatrix(true,false);if(f==='thumb')j===0?rotW(b,_kD,sd*.55):rotW(b,_gX,.3);else rotW(b,_gX,[.80,1.05,.75][j]||0);if(w<1){_qB.copy(b.quaternion);b.quaternion.copy(_qA).slerp(_qB,w)}})}}
// a bone's rest turn from its parent
function kLoc(R,b){const p=R.q.get(b.parent),q=R.q.get(b);return p&&q?_kq.copy(p).invert().multiply(q):b.quaternion}
/* paintball stance (src/js/world/pbplay.js), laid over the walk and idle clips: k = {p: aim up (radians), cr: crouch 0..1, ln: lean -1 left
   .. 1 right, tw: how far the chest turns from the hips, up: 0 marker at the shoulder .. 1 out, hand in the air, m: the marker (a child of g)} */
const _pC=new T.Vector3(),_pF=new T.Vector3(),_pR=new T.Vector3(),_pU=new T.Vector3(),_pG=new T.Vector3(),_pP=new T.Vector3(),_pM=new T.Matrix4(),_pQ=new T.Quaternion(),_pH=new T.Vector3();
A.pb=(g,k)=>{const L=g&&g.userData.lf;if(!L)return false;if(!k&&L.pb&&L.pq){for(const[b,q]of L.pq)b.quaternion.copy(q);L.pq=null;L.rb.pel.position.copy(L.pp)}L.pb=k||null;return true};
/* a hop, laid over whatever the body is doing (src/js/world/pbplay.js, hopPose): k = {a: in the air 0..1, v: rising 1 .. falling -1,
   l: knees taking the landing 0..1}. One knee leads, the other leg trails, the arms float up; on landing both knees give and the hips drop */
A.air=(g,k)=>{const L=g&&g.userData.lf;if(!L)return false;L.air=k||null;return true};
function airPose(L){const B=rxBones(L),k=L.air,a=k.a,l=k.l;if(a<.01&&l<.01||!B.th.p[0]||!B.pel)return;
  const R=L.relax&&L.relax.legR||[],S=new Set([B.s1,B.s2,B.head,...['p','n'].flatMap(s=>[B.th[s][0],B.ca[s][0],B.ft[s][0],B.ua[s][0],B.la[s][0]]),...R.map(r=>r[0])].filter(Boolean));
  L.aq=[...S].map(b=>[b,b.quaternion.clone()]);(L.ap||(L.ap=new T.Vector3())).copy(B.pel.position);
  L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  if(a>.01){for(const[b,q]of R)b.quaternion.slerp(q,a*.85);const f=1-Math.abs(k.v),up=Math.max(0,k.v),dn=Math.max(0,-k.v);
    rot(B.th.p[0],_R,-(.34+.42*f)*a);rot(B.ca.p[0],_R,(.5+.55*f-.3*dn)*a);rot(B.ft.p[0],_R,(.35*up+.1-.25*dn)*a);
    rot(B.th.n[0],_R,(.1*up-.12*f-.22*dn)*a);rot(B.ca.n[0],_R,(.42+.5*f-.1*dn)*a);rot(B.ft.n[0],_R,(.5*up+.12-.3*dn)*a);rot(B.s1,_R,(.05+.06*f)*a);
    if(!L.pb&&!L.kart)for(const[s,q]of[['p',1],['n',-1]])armPose(B,s,q,(s==='p'?-.18:.28)*a,(.3+.2*f)*a,.35*a,0)}
  if(l>.01&&L.relax&&L.relax.ft.length===4){const y0=footLow(L);for(const s of['p','n']){rot(B.th[s][0],_R,-.52*l);rot(B.ca[s][0],_R,.98*l);rot(B.ft[s][0],_R,-.46*l)}rot(B.s1,_R,.2*l);rot(B.head,_R,-.1*l);groundFeet(L,y0)}}
function pbPose(L,g){const B=rxBones(L),k=L.pb,up=k.up||0,cr=k.cr||0,p=k.p||0,tw=k.tw||0,ln=k.ln||0;
  L.pq=[B.pel,B.s1,B.s2,B.s3,B.neck,B.head,...['p','n'].flatMap(s=>[B.cl[s][0],B.ua[s][0],B.la[s][0],B.th[s][0],B.ca[s][0],B.ft[s][0]])].filter(Boolean).map(b=>[b,b.quaternion.clone()]);(L.pp||(L.pp=new T.Vector3())).copy(B.pel.position);
  L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  if(cr>.01&&L.relax.ft.length===4){const y0=footLow(L);const m=k.mv||0,q=(a,b)=>(a+(b-a)*m)*cr;   // still: down on one knee, sitting on the heel; on the move: both knees deep
    rot(B.th.p[0],_F,.09*cr);rot(B.th.p[0],_R,q(-1.8,-1.25));rot(B.ca.p[0],_R,q(1.86,1.95));rot(B.ft.p[0],_R,q(-.06,-.7));rot(B.th.n[0],_F,-.08*cr);rot(B.th.n[0],_R,q(-.86,-1.25));rot(B.ca.n[0],_R,q(2.34,1.95));rot(B.ft.n[0],_R,q(-.6,-.7));groundFeet(L,y0)}
  rot(B.s1,_R,(.1+.38*cr)*(1-up));rot(B.s1,_F,ln*.3);rot(B.s2,_F,ln*.24);for(const b of[B.s1,B.s2,B.s3])rot(b,_U,tw/3);rot(B.s2,_R,-p*.3-.12*cr);rot(B.s3,_R,-p*.35-.1*cr);rot(B.neck,_R,-p*.15-.08*cr);rot(B.head,_R,-p*.2-.1*(1-up));
  // a slide: the lead leg shoots out straight, the other folds under, the hips drop and the back leans away
  if(k.sl>.01&&L.relax.ft.length===4){const w=k.sl,y0=footLow(L);rot(B.th.p[0],_R,-.06*w);rot(B.ca.p[0],_R,-1.2*w);rot(B.ft.p[0],_R,-.1*w);rot(B.th.n[0],_R,-1.2*w);rot(B.ca.n[0],_R,.62*w);rot(B.ft.n[0],_R,.5*w);rot(B.s1,_R,-.4*w);groundFeet(L,y0)}
  // ducked: the back bends until the head is as low as the eyes this person looks through (k.ey over the ground), so nobody shows more over
  // a bunker than they can see over it, whatever their height
  if(k.ey&&cr>.02&&B.head){B.s1.updateWorldMatrix(true,false);B.s1.getWorldPosition(_pG);B.head.updateWorldMatrix(true,false);B.head.getWorldPosition(_pH);g.getWorldPosition(_pP);const f=_pH.y+.1-_pP.y-k.ey;_pH.sub(_pG);const y=_pH.y,z=_pH.dot(_F),sl=k.sl||0;
    if(f>0){let x=.2;for(let i=0;i<4;i++)x-=(y*Math.cos(x)-z*Math.sin(x)-y+f)/-(y*Math.sin(x)+z*Math.cos(x)+.05);x=Math.max(0,Math.min(.62,x))*cr;rot(B.s1,_R,x*.62);rot(B.s2,_R,x*.38);rot(B.neck,_R,-x*.3);rot(B.head,_R,-x*.45)}}
  const c=Math.cos(tw),s=Math.sin(tw);_pF.copy(_F).multiplyScalar(c).addScaledVector(_R,s);_pR.copy(_R).multiplyScalar(c).addScaledVector(_F,-s);
  _pH.copy(_pF);_pF.multiplyScalar(Math.cos(p)).addScaledVector(_U,Math.sin(p));_pU.copy(_U).multiplyScalar(Math.cos(p)).addScaledVector(_pH,-Math.sin(p));
  B.s3.updateWorldMatrix(true,false);B.s3.getWorldPosition(_pC);const m=k.m;
  if(up<.5){_pG.copy(_pC).addScaledVector(_pU,.17).addScaledVector(_pF,.33).addScaledVector(_pR,-.085);
    _pP.copy(_pR).multiplyScalar(-.7).addScaledVector(_U,-.8);_pH.copy(_pG).addScaledVector(_pF,-.055).addScaledVector(_pU,-.07).addScaledVector(_pR,-.02);handTo(B,'n',_pH,_pP,1);
    _pP.copy(_pR).multiplyScalar(.7).addScaledVector(_U,-.8);_pH.copy(_pG).addScaledVector(_pF,.045).addScaledVector(_pU,-.075).addScaledVector(_pR,.035);handTo(B,'p',_pH,_pP,1)}
  else{B.ua.n[0].getWorldPosition(_pH);_pH.addScaledVector(_U,.55).addScaledVector(_R,-.08).addScaledVector(_F,.05);_pP.copy(_R).multiplyScalar(-1).addScaledVector(_F,.3);handTo(B,'n',_pH,_pP,1);
    B.pel.getWorldPosition(_pG);_pG.addScaledVector(_R,.3).addScaledVector(_F,.08).addScaledVector(_U,-.02);_pP.copy(_R).multiplyScalar(.4).addScaledVector(_F,-.8);_pH.copy(_pG).addScaledVector(_U,.07);handTo(B,'p',_pH,_pP,1);
    _pF.copy(_U).multiplyScalar(-.75).addScaledVector(_F,.66).normalize();_pU.copy(_F).multiplyScalar(.75).addScaledVector(_U,.66).normalize();_pR.crossVectors(_pU,_pF)}
  if(m&&m.parent){_pM.makeBasis(_pR,_pU,_pF);m.quaternion.setFromRotationMatrix(_pM).premultiply(g.getWorldQuaternion(_pQ).invert());m.position.copy(g.worldToLocal(_pH.copy(_pG)))}}
/* her hand on her hip: at the side of her waist, elbow out and a little back */
let HIPW=.165;   // half her waist: where a hand on the hip lands (Delphine is wider, set per frame)
function hipHand(B,side,s,w){if(w<.002)return;B.pel.getWorldPosition(_hT);_hT.addScaledVector(_R,s*HIPW).addScaledVector(_U,.11).addScaledVector(_F,.01);
  _hQ.copy(_R).multiplyScalar(s).addScaledVector(_F,-.45).addScaledVector(_U,.1);handTo(B,side,_hT,_hQ,w)}
/* both hands meeting in front of her chest, well clear of her bust (gap: 0 hands together, 1 apart) */
/* one side's leg: k softens the knee (thigh forward, shin back, foot level) */
function legPose(B,side,k,roll){const th=B.th[side][0],ca=B.ca[side][0],ft=B.ft[side][0];rot(th,_F,roll||0);rot(th,_R,-k);rot(ca,_R,2*k);rot(ft,_R,-k)}
/* one frame of an emote from emotes.js, laid over the easy stand */
let EK=null;const _eP=new T.Vector3(),_eQ=new T.Vector3();
function emEnd(g,L){L.em=null;L.user=false;L.m.rotation.y=0;L.m.position.set(0,0,0)}
function emTick(g,L,now,mv){const X=L.em,M=X.M,B=rxBones(L);let t=(now-X.t0)/1000;if((mv||!L.sit===!!M.seat)&&!L.userStop)L.userStop=now;const desk=L.desk&&M.seat,out=L.userStop?1-(now-L.userStop)/250:M.l||desk?1:Math.min(1,(M.d-t)/.25),w=(X.c?1:sm(Math.min(1,t/(M.seat?.45:.25))))*sm(out);
  if(desk&&!M.l&&t>=M.d&&!L.userStop){L.em={M:A.EM.X_pksit,t0:now,stop:0,c:1};L.userLoop=true}   // somebody who stays at the table (L.desk): every move begins and ends with the arms on the rail
  if(out<=0){emEnd(g,L);g.userData.anEnded=true;return}
  const hd=s=>handBone(B.la[s>0?'p':'n'][0]);L.eq=[B.pel,B.s1,B.s2,B.s3,B.neck,B.head,...['cl','ua','la','th','ca','ft'].flatMap(k=>[B[k].p[0],B[k].n[0]]),hd(1),hd(-1)].filter(Boolean).map(b=>[b,b.quaternion.clone()]);L.ep=(L.ep||new T.Vector3()).copy(B.pel.position);
  L.m.rotation.y=0;L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);const y0=footLow(L);let air=0,sp=0,mx=0,mz=0;const q=s=>s>0?'p':'n';
  const K={in:M.rise?sm(t/1.1)*Math.min(1,w*1.5):1,fem:L.fem,arm:(s,f,o,b,i)=>armPose(B,q(s),s,f*w,o*w,b*w,(i||0)*w),fore:(s,a)=>{rot(B.la[q(s)][0],_F,s*a*w)},hand:(s,x,y,z,k,tb)=>{k*=w;if(k<.002)return;const bu=(L.bust||0)*.6;if(tb)g.getWorldPosition(_eP),_eP.y=y,_eP.addScaledVector(_R,x).addScaledVector(_F,z);   /* tb: from the chair, y above the floor (the table's rail and felt stand still however tall you are) */
    else B.s3.getWorldPosition(_eP),_eP.addScaledVector(_R,x).addScaledVector(_U,y).addScaledVector(_F,z+bu);_eQ.copy(_R).multiplyScalar(s*.8).addScaledVector(_U,-.7).addScaledVector(_F,-.15);handTo(B,q(s),_eP,_eQ,k)},
    leg:(s,u,k,o)=>{rot(B.th[q(s)][0],_F,s*(o||0)*w);rot(B.th[q(s)][0],_R,-u*w);rot(B.ca[q(s)][0],_R,k*w);rot(B.ft[q(s)][0],_R,(u-k)*w*.92)},shin:(s,a)=>rot(B.ca[q(s)][0],_F,s*a*w),point:(s,a)=>rot(B.ft[q(s)][0],_R,a*w),
    spine:(f,tw,sd)=>{rot(B.s1,_R,f*w*.3);rot(B.s2,_R,f*w*.35);rot(B.s3,_R,f*w*.35);rot(B.s2,_U,tw*w*.5);rot(B.s3,_U,tw*w*.5);rot(B.s1,_F,sd*w*.5);rot(B.s2,_F,sd*w*.5)},hips:(sd,tw,f)=>{if(f)rot(B.pel,_R,f*w),rot(B.th.p[0],_R,-f*w),rot(B.th.n[0],_R,-f*w);if(sd){rot(B.pel,_F,sd*w);rot(B.s1,_F,-sd*w*.8);rot(B.th.p[0],_F,-sd*w*.8);rot(B.th.n[0],_F,-sd*w*.8);mx+=-sd*.35}if(tw){rot(B.pel,_U,tw*w);rot(B.s1,_U,-tw*w*.6)}},
    head:(n,tn,tl)=>{rot(B.neck,_R,n*w*.4);rot(B.head,_R,n*w*.6);rot(B.head,_U,tn*w);rot(B.head,_F,tl*w)},shrug:(s,a)=>rot(B.cl[q(s)][0],_F,s*a*w),wrist:(s,a,b)=>{const h=hd(s);if(h){if(a)rot(h,_R,-a*w);if(b)rot(h,_F,s*b*w)}},hipHand:s=>hipHand(B,q(s),s,w),air:m=>{air+=m*w},spin:a=>{sp+=a},move:(x,z)=>{mx+=x;mz+=z}};
  M.f(M.l?t:Math.min(t,M.d),K);if(L.relax?.ft?.length&&!M.seat)groundFeet(L,y0);L.m.position.set(mx*w,air,mz*w);if(sp){const r=sp%(Math.PI*2);L.m.rotation.y=w<1&&t>.5?(r>Math.PI?r-Math.PI*2:r)*w:r}}
function rxTick(g,L,now){HIPW=L.wide||.165;const X=L.rx,t=(now-X.t0)/1000,D=X.d/1000;
  if(t>=D){L.rx=null;return}
  const B=rxBones(L),e=win(t,0,.4,D-.45,D);
  L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  if(X.k==='shake'){   // the bartender shakes a cocktail: both hands up by her shoulder, short quick strokes
    const h=win(t,0,.35,D-.4,D),st=Math.sin(t*Math.PI*2*3.4)*h;
    armPose(B,'p',1,(1.05+.16*st)*h,.18*h,1.55*h,.55*h);armPose(B,'n',-1,(1.0+.16*st)*h,.12*h,1.7*h,.75*h);
    rot(B.s3,_U,.12*h);rot(B.head,_F,.08*h);rot(B.s2,_F,.03*st);legPose(B,'p',.05*h,0)}
  else if(X.k==='laugh'){   // a real laugh: head back, shoulders bouncing, a hand to her chest
    const h=win(t,0,.25,D-.6,D),b=Math.abs(Math.sin(t*Math.PI*2*2.6))*h;
    rot(B.head,_R,-.16*h);rot(B.s3,_R,-.05*h+.03*b);rot(B.s2,_R,.025*b);rot(B.cl.p[0],_F,.05*b);rot(B.cl.n[0],_F,-.05*b);
    armPose(B,'p',1,.4*h,-.05*h,2.35*h,.85*h);armPose(B,'n',-1,.1*h,.1*h,.3*h,0)}
  else if(X.k==='pour'){   // sets a drink down on the counter in front of her and slides it over
    const h=win(t,0,.4,D-.5,D),sl=sm((t-.9)/.8);
    armPose(B,'p',1,(.75+.25*sl)*h,.05*h,(1.1-.6*sl)*h,.15*h);rot(B.s2,_R,.07*h);rot(B.head,_R,.08*h)}
}
/* Delphine's own moves: DLM, further down */
const DLF={laugh:{smile:1,open:.5,squint:.25,brows:.25},pour:{smirk:.35,squint:.15},shake:{smirk:.6,brow:.4}};
/* her face (morph targets made from MakeHuman's expressions): LFAV.face(g, {smile, smirk, brow, brows, squint, open, purse, side, roll}, ms)
   eases to an expression and back to her resting half-smirk. She blinks by herself, and her lips move while a speech bubble is up */
A.face=(g,want,ms)=>{const L=g&&g.userData.lf;if(L&&L.fk){L.fk.want=want||{};L.fk.u=performance.now()+(ms||1500);return true}if(!L||!L.fc)return false;L.fc.want=want||{};L.fc.until=performance.now()+(ms||1500);return true};
A.faceOf=g=>{const L=g&&g.userData.lf;return L&&L.fc?Object.assign({},L.fc.cur):null};
function faceTick(L,now,dt,talking){const F=L.fc,C=F.cur,t=now/1000;if(L.faceOn===false)return;const rx=L.rx&&DLF[L.rx.k],W=now<F.until?F.want:rx||{smirk:.18+.14*Math.sin(t*.37),squint:.08};
  if(now>F.bk+400){F.bk=now+1600+Math.random()*4200}const bx=(now-F.bk)/1000,bl=bx<0||bx>.17?0:bx<.06?bx/.06:1-(bx-.06)/.11;
  // eyes dart a little so they never sit dead still
  if(!(now<(F.dt||0))){F.dt=now+900+Math.random()*2600;F.dx=(Math.random()-.5)*(Math.random()<.25?.9:.24)}
  const tk=L.mo>0?L.mo*.62:talking&&!L.vo?Math.max(0,.34*Math.abs(Math.sin(t*9.3))*(.55+.45*Math.sin(t*3.1+1))+.12*Math.sin(t*17)):0;
  for(const k of['smile','smirk','brow','brows','squint','open','purse','side','roll']){let w=W[k]||0;if(k==='open')w=Math.max(w,tk);if(k==='side')w+=F.dx+(F.gx||0);if(L.mo>0){if(k==='purse')w=Math.max(w*.4,.34*Math.max(0,Math.sin(t*7.3))*Math.max(0,Math.sin(t*2.9+1)));else if(k==='brows')w+=.3*L.mo*Math.max(0,Math.sin(t*1.7))}C[k]=(C[k]||0)+(w-(C[k]||0))*Math.min(1,dt*(k==='open'?22:k==='side'||k==='roll'?16:8))}
  C.blink=bl*(1-.5*C.squint);
  for(const m of L.mor){const d=m.morphTargetDictionary,I=m.morphTargetInfluences;for(const k in d)I[d[k]]=C[k]||0}}
/* everyone else's face: blinks, a wink, an easy smile, a mouth that moves while they talk (LFAV.talk or a chat bubble) */
function ppFace(L,now,dt,talking){if(L.faceOn===false&&!L.mo)return;const F=L.fk,W=L.wk.uWk.value,E=L.ex,t=now/1000,F2=L.fc,e=(k,v,s)=>{F[k]=(F[k]||0)+(v-(F[k]||0))*Math.min(1,dt*s);return F[k]};
  const w=now<(F.u||0)?F.want:0,rx=L.rx?1:0;E.x=W.y>0?0:W.x;E.y=W.y>0?W.x:0;E.z=e('sm',w&&w.smile!=null?w.smile:rx?.85:(F.d?.3:.12)+.08*Math.sin(t*.4+(F.p||(F.p=Math.random()*9))),5);
  E.w=e('op',Math.max(L.mo||0,w&&w.open||0,talking?Math.max(0,.4*Math.abs(Math.sin(t*9.3))*(.55+.45*Math.sin(t*3.1+1))):0),24);L.eb.value=e('br',w&&(w.brows||w.brow)||(rx?.35:.08+.08*Math.sin(t*.23+F.p)),6)}
/* soft bar light: the back bar has no real lamp, so her materials carry their own warm key from the front, a cool fill and the glow of the
   shelves on her edges (shading from the view-space normal, no extra light in the scene) */
function barLit(m,k){m.onBeforeCompile=sh=>{sh.uniforms.uBl={value:k??1};sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uBl;')
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 bn=normalize(normal),bv=normalize(vViewPosition);float key=max(dot(bn,normalize(vec3(-.45,.62,.64))),0.),fil=max(dot(bn,normalize(vec3(.8,.1,.55))),0.),rm=pow(1.-max(dot(bn,bv),0.),3.)*smoothstep(-.4,.7,bn.y+abs(bn.x)*.6);
 totalEmissiveRadiance+=uBl*(diffuseColor.rgb*(vec3(1.,.86,.68)*(.11+.85*key*key)+vec3(.6,.66,.8)*.2*fil)+vec3(1.,.62,.3)*rm*.09);}`)};m.customProgramCacheKey=()=>'barlit3';return m}
function dlMats(G,P){const M=G.mt,S=o=>barLit(new T.MeshStandardMaterial(Object.assign({envMapIntensity:.4},o))),set=(k,m,sh)=>{const x=P[k];if(!x)return;x.material=m;x.boundingSphere=FAR;x.castShadow=!!sh;x.receiveShadow=false};
  const n2=new T.Vector2(.55,.55);
  set('top',S({map:M.tp,normalMap:M.tn,normalScale:n2,roughness:.46,envMapIntensity:.55,side:T.DoubleSide}),1);set('trousers',S({color:0x16161b,roughness:.8}),1);
  set('puff',S({color:0x15100d,roughness:.95}),1);set('coils',S({color:0x1d1511,roughness:.7,side:T.DoubleSide}));set('band',S({map:M.bd,roughness:.6,side:T.DoubleSide}));
  set('gold',S({color:0xe8b64c,roughness:.24,metalness:.85,envMapIntensity:1.1}));set('towel',barLit(new T.MeshStandardMaterial({color:0xcfc8b8,roughness:.95,side:T.DoubleSide,envMapIntensity:.3}),.5));
  return PP.softSkin(S({map:G.skin,normalMap:G.nrm,normalScale:new T.Vector2(.6,.6),roughness:.54}),22)}
/* a way of carrying yourself for a while (the bar's and the back alley's effects, src/js/ui/party.js): laid over whatever the
   body is doing, eased in and out, for you and for everyone who sees you. st: {k: name, sc: body size}. The +x arm is left to
   whatever is in that hand; seated players only get the upper-body part. */
A.style=(g,k,sc)=>{const L=g&&g.userData.lf;if(!L)return;const S=L.sty;if(!k&&!(sc&&sc!==1)){if(S)S.off=1;return}if(!S||S.k!==k)L.sty={k,sc:sc||1,cs:S?S.cs:1,w:0,t:S?S.t:Math.random()*9};else{S.off=0;S.sc=sc||1}};
A.floats=g=>{const S=g&&g.userData.lf&&g.userData.lf.sty;return!!(S&&S.k==='float'&&!S.off)};
function styTick(L,now,dt,speed){const S=L.sty;S.w+=((S.off?0:1)-S.w)*Math.min(1,dt*3.5);S.cs+=((S.off?1:S.sc)-S.cs)*Math.min(1,dt*2.5);S.t+=dt;
  if(S.off&&S.w<.01&&Math.abs(S.cs-1)<.004){L.sty=null;L.m.rotation.set(0,L.m.rotation.y,0);if(!L.rx)L.m.position.y=0;L.m.scale.setScalar(S.s0||L.m.scale.x);return}
  if(S.s0===undefined)S.s0=L.styS0??(L.styS0=L.m.scale.x);L.m.scale.setScalar(S.s0*S.cs);
  const sit=(L.sitW||0)>.5||!!L.kart,B=rxBones(L),t=S.t,s=Math.sin,w=S.w*(L.rx?.2:1)*(1-.75*(L.hold?.s||0)),go=Math.min(1,speed/1.4),still=1-go,ph=(L.act[L.walkK]?.time||0)/(L.act[L.walkK]?.getClip().duration||1)*Math.PI*2;
  L.m.rotation.x=L.m.rotation.z=0;if(!L.rx)L.m.position.y=0;
  L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  const tor=(f,l,y)=>{rot(B.s1,_R,f*.4*w);rot(B.s2,_R,f*.6*w);rot(B.s1,_F,l*.5*w);rot(B.s3,_F,l*.5*w);rot(B.s2,_U,y*w)},hd=(n,l,y)=>{rot(B.head,_R,n*w);rot(B.head,_F,l*w);rot(B.head,_U,y*w)},
    // the free arm as a whole pose (forward, out, elbow bend, inward), swinging a little with the steps
    arm=(f,o,b,i)=>{const ua=B.ua.n[0],la=B.la.n[0],hb=handBone(la);if(!hb)return;hb.updateWorldMatrix(true,false);ua.getWorldPosition(_hT);la.getWorldPosition(_hQ);const l1=_hT.distanceTo(_hQ),l2=_hQ.distanceTo(hb.getWorldPosition(_hA));f+=.3*go*s(ph+Math.PI);i=i||0;
      const cf=Math.cos(f),sf=s(f),co=Math.cos(o),g2=f+b;_hT.addScaledVector(_U,-cf*co*l1-Math.cos(g2)*l2).addScaledVector(_F,sf*l1+s(g2)*Math.cos(i)*l2).addScaledVector(_R,-s(o)*l1+(s(i)*s(Math.min(1.57,b))-s(o)*.4)*l2);
      _hQ.copy(_R).multiplyScalar(-.35-s(o)).addScaledVector(_F,-.8).addScaledVector(_U,-.25);handTo(B,'n',_hT,_hQ,w)},lean=(x,z)=>{if(!sit){L.m.rotation.x=x*w;L.m.rotation.z=z*w}},up=y=>{if(!sit&&!L.rx)L.m.position.y=y*w},hip=(r,y)=>{if(!sit){rot(B.pel,_F,r*w);rot(B.s1,_F,-r*w);rot(B.pel,_U,y*w);rot(B.s1,_U,-y*w)}},
    knees=k=>{if(sit)return;legPose(B,'p',k*w);legPose(B,'n',k*w);L.m.position.y-=.42*(1-Math.cos(k))*2*w};
  switch(S.k){
    case'strut':tor(-.12,.05*s(ph),.14*s(ph));hd(-.05,0,.12*s(t*.9));arm(-.05,.22+.05*s(ph),.35);break;                          // chest out, elbows wide
    case'snoot':tor(-.07,0,0);hd(-.24+.04*s(t*.7),.1*s(t*.45),.3*s(t*.37));arm(.42,.16,1.65,.6);hip(.03*s(ph)*go,0);break;       // nose in the air, one hand held just so
    case'noir':tor(.1,.03*s(ph),0);hd(.13+.03*s(t*.5),.05*s(t*.31),.22*s(t*.27)*still);arm(.05,.12,.4,.05);up(-.004);break;      // collar-up slouch, watching the room
    case'salsa':{const b=go>.3?ph:t*6.4;hip(.17*s(b),.2*s(b));tor(-.03,-.06*s(b),-.12*s(b));hd(0,.08*s(b),.1*s(b*.5));arm(.35+.25*s(b),.25,1.45,.2);up(.012*Math.abs(s(b)));break}
    case'wire':{const z=(t%2.6)<.42?1:0,j=()=>(Math.random()-.5)*(z?.24:.035);tor(-.04+j(),j(),j());hd(j(),j(),j());arm(.12+j()+z*.4,.16+z*.55,.55+j(),0);up(z?.03*Math.abs(s(t*40)):0);break}
    case'gold':tor(-.08,.03*s(t*1.2),.05*s(t*.8));hd(-.06,.05*s(t*.9),.12*s(t*.6));arm(.1,.14,.3);up(.006*s(t*2));break;
    case'drunk':{const q=t%4.4,lu=q<1.25?s(q/1.25*Math.PI):0,sd=Math.floor(t/4.4)%2?1:-1;lean(.09*s(t*1.1)+.16*lu,.13*s(t*.83)+.07*s(t*1.9)+sd*.3*lu);tor(.12+.1*s(t*1.3),-.12*s(t*.83)-sd*.24*lu,.2*s(t*.6));hd(.14*s(t*.9),.24*s(t*.7),.2*s(t*.5));
      arm(.25+.9*lu,.35+.75*lu,.35,0);knees(.12+.3*lu);break}
    case'fizz':{const h=t%5.2,k=h<.28?s(h/.28*Math.PI):0;up(go>.2?.05*Math.abs(s(ph)):.028*Math.abs(s(t*7.5))+.09*k);tor(-.04-.12*k,.04*s(t*7.5)*still,0);hd(-.05+.12*s(t*7.5)*still-.2*k,0,.1*s(t*1.4));arm(.2+.12*s(t*7.5),.14+.3*k,1.05,0);if(!sit)rot(B.ft.n[0],_R,-.28*Math.max(0,s(t*15))*still*w);break}
    case'fresh':tor(-.08+.02*s(t*1.1),0,0);hd(-.07,0,.1*s(t*.5));arm(.02,.12,.16);break;
    case'cool':lean(-.055,0);tor(.03,.04*s(ph),.09*s(ph));hd(.02+.07*Math.max(0,s(t*2.1))*still,.07,.16*s(t*.4));arm(-.2,.14,.8,.1);hip(.05*s(t*.5)*still,0);break;     // leans back, thumb by the pocket, slow nod
    case'boss':tor(-.13,.09*s(ph)*go,.2*s(ph)*go);hd(.06,.06*s(ph)*go,.22*s(t*.45)*still);arm(-.08,.34,.42,-.1);hip(.06*s(ph)*go,.08*s(ph)*go);break;
    case'loose':{const a=s(t*1.5);lean(0,.045*a);tor(.03,.14*s(t*1.5-.6),.16*s(t*.75));hd(-.08,.22*s(t*1.5-1.2),.16*s(t*.6));arm(.15+.3*s(t*1.5-1.5),.2+.2*s(t*1.5-1.1),.3+.25*s(t*1.5-2),0);hip(.09*a,.06*a);break}
    case'shiver':{const j=.028*s(t*57)+.02*s(t*43);tor(.15+j,j*.7,j);hd(.1+j*1.3,j,j*1.6);const B0=B.cl.n[0];rot(B0,_F,-.18*w);arm(.3+j,.06,1.4+j*2,1.25);knees(.1+j);break}
    case'bouncy':up(.035+.035*s(t*2.4));tor(-.05,.05*s(t*1.2),.08*s(t*.9));hd(-.08+.04*s(t*2.4),.1*s(t*1.7),.12*s(t*.8));arm(.1,.3+.14*s(t*2.4),.35);break;
    case'float':{up(.17+.035*s(t*1.35));lean(-.05+.12*go,.04*s(t*.9));tor(-.04,.05*s(t*.9),.06*s(t*.7));hd(-.1,.07*s(t*.8),.12*s(t*.5));arm(.1,.45+.12*s(t*1.35),.35);if(!sit){rot(B.th.p[0],_R,-.2*w);rot(B.ca.p[0],_R,.55*w);rot(B.th.n[0],_R,.08*w);rot(B.ca.n[0],_R,(.4+.08*s(t))*w);for(const q of['p','n'])rot(B.ft[q][0],_R,.55*w)}break}
    case'sneak':tor(.3,.05*s(ph),.1*s(t*.8)*still);hd(-.24,0,.5*s(t*.9)*still);arm(.7+.1*s(ph),.14,1.15,.1);knees(.3);break;                    // creeping about
    case'dash':lean(.06+.2*go,0);tor(.06,0,0);hd(-.16*go,0,0);arm(-.35*go,.1,.4);break;
    case'bighead':{const a=s(t*1.9);lean(0,.03*a);tor(0,.05*a,0);hd(.1*s(t*1.3),.17*a,.1*s(t*.9));break}
  }}
/* holding something in the +x hand. The thing itself is placed first (beside the chest, or at the lips by s 0..1; o.fp {p, d}: in front of your own eyes), then the arm is
   brought to it: wrist to a spot beside it, palm turned to it, fingers closed round it. Laid on after the animation each frame.
   mode: drink (gripped from the side, tips back as it empties), smoke (between two straight fingers), vape (in the fist, mouthpiece
   up), gad (an alley gadget: gadPose). o: {top: lips to grip, r: how thick it is, lv: how full, low: grip to its base, off: gripped by a handle this far out}.
   L.hold.c / .up / .n: where it is, which way it points and which way the palm faces, for whoever draws it (barFx). */
const _gC=new T.Vector3(),_gU=new T.Vector3(),_gD=new T.Vector3(),_gN=new T.Vector3(),_gM=new T.Vector3(),_gA=new T.Vector3(),_gB=new T.Vector3(),_gW=new T.Vector3(),_gP=new T.Vector3(),_gX=new T.Vector3(),_m1=new T.Matrix4(),_m2=new T.Matrix4(),_qA=new T.Quaternion(),_qB=new T.Quaternion();
// the hand's own frame: which way its fingers and its palm face, from its bones at rest
function gripBones(L,B,sd='p'){const K='gp'+sd;if(L[K]!==undefined)return L[K];const hd=handBone(B.la[sd][0]);if(!hd)return L[K]=null;const by={},rest=new Map((L.relax?.fing||[]).map(x=>[x[0],x[1]]));hd.traverse(b=>{const m=/^(thumb|index|middle|ring|pinky)_0(\d)/.exec(b.name);if(m)(by[m[1]]||(by[m[1]]=[]))[m[2]-1]=b});
  if(!by.index||!by.middle||!by.pinky||!by.thumb)return L[K]=null;const f=by.middle[0].position.clone().normalize(),t=by.index[0].position.clone().sub(by.pinky[0].position);t.addScaledVector(f,-t.dot(f)).normalize();
  return L[K]={hd,by,rest,f,n:new T.Vector3().crossVectors(f,t).multiplyScalar(sd==='p'?1:-1)}}
const CURL={fist:[1,1.15,.75],drink:[.62,.85,.55],vape:[.8,1.05,.7],smoke:[.12,.3,.2],palm:[.16,.24,.18],pinch:[.75,.7,.45],flat:[.1,.15,.1]};
/* the six alley gadgets, each used its own way (o.mv, o.e: 0..1 through the 5.4 s of use, in step with play() in barprops.js):
   the lantern hangs from the fist and sweeps the dark, the beetle is wound with the other hand, the marble goes to the eye, the storm is
   shaken and thrust overhead, the balloon is pumped from below, the suitcase lid is lifted and slammed. g: how it's gripped,
   v: a little further off and higher in first person, so both hands fit in view */
const GAD={jar:{g:'hang',c:'fist'},beetle:{g:'palm',c:'palm',v:[.0,.05,-.09]},prism:{g:'stem',c:'pinch',y:-.052,r:.012},storm:{g:'stem',c:'drink',y:0,r:.028},balloon:{g:'stem',c:'fist',y:-.04,r:.014,v:[.12,.05]},suitcase:{g:'palm',c:'flat',v:[.14,.05]}};
const gwin=(e,a,b,c,d)=>sm(Math.min(1,Math.max(0,((e||0)-a)/(b-a))))*(1-sm(Math.min(1,Math.max(0,((e||0)-c)/(d-c)))));
function gadPose(L,B,o,s,at,ax){const e=o.e||0,q=Math.sin;_gU.copy(_U);_gN.copy(_U);ax(_gD,-.6,0,.75);
  if(o.mv==='jar'){const a=e*13;at(_gC.copy(_gA),.13+.13*q(a)*s,-.14+.24*s,.3+.12*s);ax(_gU,-.2*Math.cos(a)*s,1,.07*q(a*1.7)*s);ax(_gD,-.3,.1,.95);_gN.copy(_U).negate()}
  else if(o.mv==='beetle'){const c=gwin(e,.5,.58,.9,1);at(_gC.copy(_gA),.13-.09*s+.03*q(e*40)*c,-.1+.12*s+.012*Math.abs(q(e*80))*c,.32+.04*s);ax(_gN,.16*q(e*40)*c,1,.1*c)}
  else if(o.mv==='prism'){const k=gwin(e,.1,.26,.78,.92)*s;at(_gC.copy(_gA),.18-.06*s,-.08+.1*s,.32);_gW.copy(_gM).addScaledVector(_U,.055).addScaledVector(_F,.15).addScaledVector(_R,.035);_gC.lerp(_gW,k);const t=.55*q(e*22)*k;ax(_gD,-.6-.2*k+t*.5,0,.75+t*.3);_gN.crossVectors(_gD,_gU).normalize()}
  else if(o.mv==='storm'){const k=gwin(e,.1,.16,.46,.52),t=gwin(e,.52,.62,.9,.98)*s;at(_gC.copy(_gA),.17+.05*t,-.06+.12*s+.055*q(e*150)*k+.42*t,.32-.12*t);ax(_gU,.45*k*q(e*150+1),1,.35*k-.1*t);ax(_gD,-.5,0,.86);_gD.addScaledVector(_gU,-_gD.dot(_gU)).normalize();_gN.crossVectors(_gD,_gU).normalize()}
  else if(o.mv==='balloon'){at(_gC.copy(_gA),.09,-.1+.14*s,.33);ax(_gD,-.6,0,.8);_gN.crossVectors(_gD,_gU).normalize()}
  else{at(_gC.copy(_gA),.13-.08*s,-.14+.09*s,.33);ax(_gD,-.45,0,.9)}}
/* the other hand, once the thing is in place: tgt = where the fingers go */
const _hD2=new T.Vector3(),_hN2=new T.Vector3(),_hT2=new T.Vector3(),_hW2=new T.Vector3(),_hP2=new T.Vector3(),_hX2=new T.Vector3();
function gadHand2(L,B,o,w){const e=o.e||0,ax=(v,x,y,z)=>v.set(0,0,0).addScaledVector(_R,x).addScaledVector(_U,y).addScaledVector(_F,z).normalize();let k=0,c='pinch',reach=.105;_hT2.copy(_gC);
  if(o.mv==='beetle'){k=gwin(e,.03,.1,.48,.56);const a=e*56;_hT2.addScaledVector(_U,o.fp?.125:.09).addScaledVector(_R,.012*Math.cos(a)).addScaledVector(_F,.012*Math.sin(a));ax(_hD2,.8+.12*Math.cos(a),o.fp?-.12:-.6,.5+.12*Math.sin(a));o.fp?ax(_hN2,.1,-1,.1):ax(_hN2,.5,-.2,-.8)}
  else if(o.mv==='balloon'){k=gwin(e,.02,.09,.82,.92);const p=e<.8?Math.abs(Math.sin(e*18))*.018:0;_hT2.addScaledVector(_U,-(.09+p)*1.25);ax(_hD2,.75,.1,.65);_hN2.copy(_U);c='drink';reach=.082}
  else if(o.mv==='suitcase'){k=Math.max(gwin(e,.0,.05,.4,.52),gwin(e,.76,.84,.97,1));const a=Math.min(1,e*2.6)*1.7*(e>.86?Math.max(0,(1-e)/.14):1);_hT2.addScaledVector(_F,.056-.112*Math.cos(a)).addScaledVector(_U,-.012+.112*Math.sin(a)).addScaledVector(_R,-.045);ax(_hD2,.6,.25,.75);ax(_hN2,.1,e>.7?-1:-.35,e>.7?.1:.9);c='flat';reach=.12}
  k*=w*sm(L.hold.s||0);if(k<.01)return;const G=gripBones(L,B,'n');if(!G)return;_hN2.addScaledVector(_hD2,-_hN2.dot(_hD2)).normalize();
  _hW2.copy(_hT2).addScaledVector(_hD2,-reach);_hP2.copy(_R).multiplyScalar(-.7).addScaledVector(_U,-1);handTo(B,'n',_hW2,_hP2,k);
  _hX2.crossVectors(_hD2,_hN2);_m1.makeBasis(_hD2,_hN2,_hX2);_m2.makeBasis(G.f,G.n,_hW2.crossVectors(G.f,G.n));_qA.setFromRotationMatrix(_m1).multiply(_qB.setFromRotationMatrix(_m2).invert());G.hd.parent.updateWorldMatrix(true,false);G.hd.parent.getWorldQuaternion(_qB).invert();G.hd.quaternion.slerp(_qB.multiply(_qA),k);
  G.hd.updateWorldMatrix(true,false);const C=CURL[c];for(const f in G.by)G.by[f].forEach((b,j)=>{if(!b)return;const q=G.rest.get(b);_qA.copy(b.quaternion);if(q)b.quaternion.copy(q);b.updateWorldMatrix(true,false);
    if(f==='thumb'){if(c!=='flat')j===0?rotW(b,_hD2,-.6):rotW(b,_hX2,.4)}else rotW(b,_hX2,C[j]);if(k<1){_qB.copy(b.quaternion);b.quaternion.copy(_qA).slerp(_qB,k)}})}
const armBack=L=>{if(L.ua0){L.ua0[0].position.copy(L.ua0[1]);L.ua0=null}};
function holdTick(L){const H=L.hold,w=H.w,s=sm(H.s||0),md=H.mode||'drink',o=H.o||{},top=o.top??.05,r=o.r??.03;if(w<.002)return;const B=rxBones(L);if(!B.s3||!B.la.p[0])return;armBack(L);
  L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);const K=L.wide?1.18:1,bu=(L.bust||0)*.5;
  if(md==='drink'&&s>.01){const lv=o.lv??1;rot(B.neck,_R,-(.05+.12*(1-lv))*s*w);rot(B.head,_R,-(.04+.1*(1-lv))*s*w)}else if(s>.01)rot(B.head,_R,(md==='gad'?({jar:.04,prism:-.02,storm:.2-.55*gwin(o.e,.52,.62,.9,.98),suitcase:.24})[o.mv]??.18:.05)*s*w);
  if(!A.mouth({userData:{lf:L}},_gM))return;B.s3.getWorldPosition(_gA);
  const at=(v,x,y,z)=>v.addScaledVector(_R,x*K).addScaledVector(_U,y).addScaledVector(_F,z+bu),ax=(v,x,y,z)=>v.set(0,0,0).addScaledVector(_R,x).addScaledVector(_U,y).addScaledVector(_F,z).normalize();
  // where the thing goes
  if(md==='drink'||md==='vape'){const lv=md==='vape'?.55:o.lv??1,q=.6+.75*(1-lv);ax(_gU,md==='vape'?-.12:.04,1,md==='vape'?-.18:.06);ax(_gB,0,Math.cos(q),-Math.sin(q));_gU.lerp(_gB,s).normalize();
    at(_gC.copy(_gA),.185,-.03,.27);ax(_gB,0,Math.cos(q),-Math.sin(q));_gP.copy(_F).multiplyScalar(-1).addScaledVector(_gB,_F.dot(_gB)).normalize();_gW.copy(_gM).addScaledVector(_F,.006).addScaledVector(_gB,-top).addScaledVector(_gP,md==='vape'?0:-r);
    _gC.lerp(_gW,s);_gC.addScaledVector(_F,.05*Math.sin(s*Math.PI));ax(_gD,-.4-.25*s,0,.92-.16*s);_gD.addScaledVector(_gU,-_gD.dot(_gU)).normalize();_gN.crossVectors(_gD,_gU).normalize()}
  else if(md==='smoke'){ax(_gU,.3,.86,.34);if(o.fp)ax(_gB,.1,.5,.85);else ax(_gB,.2,-.16,.94);_gU.lerp(_gB,s).normalize();at(_gC.copy(_gA),.25,.0,.24);_gW.copy(_gM).addScaledVector(_gB,top-.004);_gW.y-=.006;_gC.lerp(_gW,s);_gC.addScaledVector(_F,.04*Math.sin(s*Math.PI));
    ax(_gD,-.5-.2*s,.12+.6*s,.85-.8*s);_gD.addScaledVector(_gU,-_gD.dot(_gU)).normalize();_gN.copy(_gU).multiplyScalar(-1)}
  else gadPose(L,B,o,s,at,ax);
  if(o.fp){const e=o.fp,u=_gB.crossVectors(_R,e.d).negate().normalize(),gd=md==='gad',near=gd?.1:.17;   // first person: held where you can see it
    if(gd){_gP.copy(_gA).addScaledVector(_R,.1*K).addScaledVector(_U,.08).addScaledVector(_F,.36+bu);_gP.subVectors(_gC,_gP).multiplyScalar(.7);const y=_gP.dot(_U),x=_gP.dot(_R);if(y>.13)_gP.addScaledVector(_U,.13-y);_gP.addScaledVector(_R,Math.max(-.07,Math.min(.03,x))-x)}
    _gW.copy(e.p).addScaledVector(e.d,.46-.2*s*(gd?.2:1)).addScaledVector(_R,gd?.07:.2-.14*s).addScaledVector(u,-near+(md==='smoke'?.05:0)+(gd?-.03:.05)*s);if(md==='smoke'||md==='vape')_gW.copy(e.p).addScaledVector(e.d,.33-.05*s).addScaledVector(_R,.1-.05*s).addScaledVector(u,-.1);if(gd){const v=GAD[o.mv].v;_gW.add(_gP);if(v)_gW.addScaledVector(e.d,v[0]*s).addScaledVector(u,v[1]*s).addScaledVector(_R,(v[2]||0)*s)}_gC.copy(_gW)}
  (H.c||(H.c=new T.Vector3())).copy(_gC);(H.up||(H.up=new T.Vector3())).copy(_gU);(H.n||(H.n=new T.Vector3())).copy(_gN);if(md==='vape')H.up.multiplyScalar(-1);
  if(md==='smoke'||md==='vape'){gripHold(L,B,H,o,md,w);return}
  // the wrist beside it, elbow down and out
  const G=gripBones(L,B),k=(L.styS0?L.m.scale.y/L.styS0:1);if(md==='smoke')_gW.copy(_gC).addScaledVector(_gU,-(top*.42)).addScaledVector(_gD,-.128*k);else if(md==='gad'){const g=GAD[o.mv];if(g.g==='palm')_gW.copy(_gC).addScaledVector(_gN,-(o.low??.04)-.022).addScaledVector(_gD,-.088*k);else if(g.g==='hang')_gW.copy(_gC).addScaledVector(_gU,.125).addScaledVector(_U,.02).addScaledVector(_gD,-.08*k);else _gW.copy(_gC).addScaledVector(_gU,g.y).addScaledVector(_gD,-.078*k).addScaledVector(_gN,-(g.r+.017))}else _gW.copy(_gC).addScaledVector(_gD,-.078*k).addScaledVector(_gN,-(r+.017+(o.off||0)));if(md==='vape')_gW.addScaledVector(_gU,-.034);
  _gP.copy(_R).multiplyScalar(.55).addScaledVector(_U,-1).addScaledVector(_F,-.05);handTo(B,'p',_gW,_gP,w);if(!G)return;
  // the palm
  _m1.makeBasis(_gD,_gN,_gX.crossVectors(_gD,_gN));_m2.makeBasis(G.f,G.n,_gX.crossVectors(G.f,G.n));_qA.setFromRotationMatrix(_m1).multiply(_qB.setFromRotationMatrix(_m2).invert());G.hd.parent.updateWorldMatrix(true,false);G.hd.parent.getWorldQuaternion(_qB).invert();G.hd.quaternion.slerp(_qB.multiply(_qA),w);
  // the fingers: from open, each joint closes toward the palm
  G.hd.updateWorldMatrix(true,false);_gX.crossVectors(_gD,_gN).normalize();const c=o.off?CURL.fist:md==='gad'?CURL[GAD[o.mv].c]:CURL[md],thin=o.off?0:md==='drink'?Math.max(0,(.034-r)*16):0;
  for(const f of['index','middle','ring','pinky']){const two=md==='smoke'&&(f==='ring'||f==='pinky');G.by[f].forEach((b,j)=>{if(!b)return;const q=G.rest.get(b);_qA.copy(b.quaternion);if(q)b.quaternion.copy(q);b.updateWorldMatrix(true,false);rotW(b,_gX,two?[1.15,1.25,.8][j]:c[j]+thin*.8);if(w<1){_qB.copy(b.quaternion);b.quaternion.copy(_qA).slerp(_qB,w)}})}
  G.by.thumb.forEach((b,j)=>{if(!b)return;const q=G.rest.get(b);_qA.copy(b.quaternion);if(q)b.quaternion.copy(q);b.updateWorldMatrix(true,false);if(c!==CURL.palm){if(j===0)rotW(b,_gD,(md==='smoke'?.5:.75));else rotW(b,_gX,md==='smoke'?.45:.32)}if(w<1){_qB.copy(b.quaternion);b.quaternion.copy(_qA).slerp(_qB,w)}})
  if(md==='gad')gadHand2(L,B,o,w)}
/* smokes and vapes: the fingers close to the thickness of the thing (worked out once per hand and thing), the arm brings that spot to where the
   thing should be, and the thing is then put where the fingers really are. So it can't leave the hand, even where the arm doesn't reach */
function gripFing(G,md,f,a,w){_gX.crossVectors(_gD,_gN).normalize();
  const set=(b,...tw)=>{if(!b)return;const q=G.rest.get(b);_qA.copy(b.quaternion);if(q)b.quaternion.copy(q);b.updateWorldMatrix(true,false);for(let i=0;i<tw.length;i+=2)rotW(b,tw[i],tw[i+1]);if(w<1){_qB.copy(b.quaternion);b.quaternion.copy(_qA).slerp(_qB,w)}};
  for(const n of['index','middle','ring','pinky'])G.by[n].forEach((b,j)=>{const k=n==='index'?0:n==='middle'?1:n==='ring'?2:3;
    if(md==='smoke')k<2?set(b,_gX,[[.16,.34,.2],[.24,.36,.22]][k][j],_gN,j?0:(k?-1:1)*f):set(b,_gX,[[.95,1.05,.6],[1.1,1.15,.65]][k-2][j]);
    else set(b,_gX,(k<2?[.78,.72,.42][j]*f:[.95,1.05,.6][j]*Math.min(1.15,f+.12*(k-1))))});
  G.by.thumb.forEach((b,j)=>md==='smoke'?set(b,...(j?[_gX,.4]:[_gD,.45])):set(b,...(j?[_gX,.18]:[_gD,a])))}
const gripGap=(G,md)=>gripSpot(G,md,_gP)?_sG:9,GRIPY={cig:-.012,cigar:-.018,vape:.027,mod:.04},GRIPT={cig:.0245,cigar:.035,vape:.034,mod:.044};let _sG=0;
function gripHold(L,B,H,o,md,w){const G=gripBones(L,B),k=GRIPY[o.k||o.mv]!=null?o.k||o.mv:(md==='smoke'?'cig':'vape'),gy=GRIPY[k];if(!G)return;
  const palm=()=>{_m1.makeBasis(_gD,_gN,_gX.crossVectors(_gD,_gN));_m2.makeBasis(G.f,G.n,_gX.crossVectors(G.f,G.n));_qA.setFromRotationMatrix(_m1).multiply(_qB.setFromRotationMatrix(_m2).invert());G.hd.parent.updateWorldMatrix(true,false);G.hd.parent.getWorldQuaternion(_qB).invert();G.hd.quaternion.slerp(_qB.multiply(_qA),w);G.hd.updateWorldMatrix(true,true)};
  const arm=()=>{_gP.copy(_R).multiplyScalar(.55).addScaledVector(_U,-1).addScaledVector(_F,-.05);handTo(B,'p',_gW,_gP,w);palm()};
  _gW.copy(_gC).addScaledVector(_gD,-.13);arm();
  const key='gf_'+k;if(!L[key]&&w>.98){let best=9;for(let f=md==='smoke'?-.25:.5;f<=(md==='smoke'?.35:1.35);f+=.05)for(const a of md==='smoke'?[0]:[.3,.5,.7,.9,1.1]){gripFing(G,md,f,a,1);G.hd.updateWorldMatrix(true,true);const g=gripGap(G,md),c=Math.abs(g-GRIPT[k])+(md==='smoke'?0:.5*_sL);if(c<best){best=c;L[key]=[f,a,c]}}}
  const q=L[key]||[md==='smoke'?.05:.85,.7];gripFing(G,md,q[0],q[1],w);const sp=gripSpot(G,md,_gA);if(!sp)return;
  _gX.copy(H.up).multiplyScalar(gy);_gW.copy(_gC).add(_gX).sub(sp).add(G.hd.getWorldPosition(_gB));arm();gripFing(G,md,q[0],q[1],w);gripSpot(G,md,_gA);
  // first person draws only the arm: what it can't reach (a small body, a lifted view) its shoulder comes along for
  if(o.fp){_gB.copy(_gC).add(_gX.copy(H.up).multiplyScalar(gy)).sub(_gA);const u=B.ua.p[0];if(_gB.length()>.004){if(!L.ua0)L.ua0=[u,u.position.clone()];_gX.set(0,0,0);u.parent.worldToLocal(_gX);u.parent.worldToLocal(_gB);u.position.add(_gB.sub(_gX));u.updateWorldMatrix(true,true);gripSpot(G,md,_gA)}}
  H.c.copy(_gA).addScaledVector(H.up,-gy);if(md==='vape'){_gB.copy(_sA).sub(_sB);_gB.addScaledVector(H.up,-_gB.dot(H.up)).normalize();H.n.crossVectors(H.up,_gB)}}
let _sL=0;
// where the fingers really are once the hand is posed: smoke = the gap between the first two fingers, just past their middle knuckles;
// vape = between the thumb's pad and the pads of the first two fingers
const _sA=new T.Vector3(),_sB=new T.Vector3(),_sC=new T.Vector3(),_sD=new T.Vector3();
const padOf=(b,out,k)=>{const p=b[1].getWorldPosition(_sD),q=b[2].getWorldPosition(out);return out.addScaledVector(p.sub(q),-k)};
function gripSpot(G,md,out){G.hd.updateWorldMatrix(true,true);const i=G.by.index,m=G.by.middle,t=G.by.thumb;if(!i[2]||!m[2]||!t[2])return null;
  if(md==='smoke'){i[1].getWorldPosition(_sA).lerp(i[2].getWorldPosition(_sB),.4);m[1].getWorldPosition(_sB).lerp(m[2].getWorldPosition(_sC),.3);_sG=_sA.distanceTo(_sB);return out.copy(_sA).add(_sB).multiplyScalar(.5)}
  padOf(i,_sA,.45);padOf(m,_sB,.45);_sA.add(_sB).multiplyScalar(.5);padOf(t,_sB,.45);_sG=_sA.distanceTo(_sB);_sL=Math.abs(_sC.copy(_sA).sub(_sB).dot(_gU));return out.copy(_sA).add(_sB).multiplyScalar(.5)}
// tests/tsmoke.js: how far (cm) the held thing's own axis is from that spot, and its mouth end from the lips
A.gripCheck=g=>{const L=g&&g.userData.lf,H=L&&L.hold;if(!H||!H.c||!/smoke|vape/.test(H.mode))return null;const G=gripBones(L,rxBones(L)),p=gripSpot(G,H.mode,new T.Vector3()),m=A.mouth(g),d=p.clone().sub(H.c),al=d.dot(H.up),e=H.c.clone().addScaledVector(H.up,-(H.o.top||.05));
  const k=GRIPY[H.o.k]!=null?H.o.k:(H.mode==='smoke'?'cig':'vape');return{gap:100*(_sG-GRIPT[k]),fingers:100*d.addScaledVector(H.up,-al).length(),along:100*al,lips:100*e.distanceTo(m)}};
A.hold=(g,w,s,mode,o)=>{const L=g&&g.userData.lf;if(!L)return;if(!(w>0)){armBack(L);L.hold=null;return}const H=L.hold||(L.hold={});H.w=w;H.s=s;H.mode=mode;H.o=o;};
// where the lips are (model space): the packs give the eyes; the lips are 63 mm (her) or 67 mm (him) below and ahead of them
const MO=G=>{const e=G.fit?.eye,lm=G.lm;const w=G===D.f;return e?[e[1]-(w?.063:.067),e[2]+(w?.021:.016)]:[(lm.noseY||lm.head+.06)-.035,(lm.noseZ||.1)-.012]};
A.mouth=(g,out)=>{const L=g&&g.userData.lf;if(!L||!L.m)return null;const B=rxBones(L),G=L.G||D[L.fem?'f':'m'],lm=G.lm;if(!B.head)return null;B.head.updateWorldMatrix(true,false);
  return(out||new T.Vector3()).set(0,...MO(G)).applyMatrix4(G.headInv).applyMatrix4(B.head.matrixWorld)};
A.hand=(g,sd='p')=>{const L=g&&g.userData.lf;if(!L||!L.m)return null;const B=rxBones(L),la=B.la[sd][0];if(!la)return null;let h=null;la.traverse(b=>{if(!h&&b!==la&&b.isBone&&/hand/i.test(b.name))h=b});return h};

function fallback(g,o){if(!o.fallback)return;const old=o.fallback();for(const c of [...old.children])g.add(c);const keep={role:g.userData.role};Object.assign(g.userData,old.userData,keep)}

/* ---------- dealers at work: a living idle, a head that looks at people, and work moves for each game ----------
   All posed on the skeleton after the idle clip, about the body's own axes (as the bar moves are), eased in and out.
   LFAV.gesture(g, kind, dir) plays one move; LFAV.look(g, worldPos|null) sets who she looks at. dealer-life.js picks them. */
const GX={turn:1,deal:.95,shuffle:2.3,collect:1.35,pay:1.15,spin:1.5,stick:1.4,clap:1.5,shrug:1.7,talk:2.6,fidget:1.8,hair:1.6};
A.gesture=(g,kind,dir)=>{const L=g&&g.userData.lf;if(!L||L.rq||!GX[kind]||L.rx)return false;const now=performance.now();
  if(L.gx&&L.gx.k!=='deal'&&kind==='deal'&&now-L.gx.t0<L.gx.d*1000*.8)return false;   // let a shuffle or payout finish before the next card
  L.gx={k:kind,t0:now,d:GX[kind],dir:Math.max(-1,Math.min(1,dir||0))};return true};
A.look=(g,p)=>{const L=g&&g.userData.lf;if(L)L.lookAt=p?(L.lookAt||new T.Vector3()).copy(p):null};
/* a seated player looking around (first person at the tables): yaw from the body's facing (+ = toward its left, +x), pitch down.
   null eases back to facing forward. The turn is shared out from the lower spine to the head and eased here, so updates that
   arrive a few times a second over the network still read as a smooth turn (turnTick, laid on after the clips each frame) */
A.turn=(g,y,p)=>{const L=g&&g.userData.lf;if(!L)return;if(y==null||!Number.isFinite(y)){L.tw=0;return}L.tw=1;L.tY=Math.max(-1.9,Math.min(1.9,y));L.tP=Number.isFinite(p)?p:0};
const _tU=new T.Vector3(),_tR=new T.Vector3(),_tA=new T.Vector3(),TURN_Y=[['s1',.08],['s2',.12],['s3',.18],['neck',.27],['head',.35]],TURN_P=[['s2',.06],['s3',.12],['neck',.36],['head',.46]];
function turnTick(L,dt){const on=L.tw?1:0,k=1-Math.exp(-dt*9);L.tk=(L.tk||0)+(on-(L.tk||0))*k;
  L.ty=(L.ty||0)+((on?L.tY:0)-(L.ty||0))*k;L.tp=(L.tp||0)+((on?L.tP:0)-(L.tp||0))*k;if(!on&&L.tk<.003&&Math.abs(L.ty)<.003){L.tk=L.ty=L.tp=0;return}
  const B=rxBones(L);if(!B.head)return;L.m.getWorldQuaternion(_q0);_tU.set(0,1,0).applyQuaternion(_q0);_tR.set(1,0,0).applyQuaternion(_q0);
  // the sitting clip already leans the head a little forward: keep the look-down share in a natural range, the camera can go further
  const y=L.ty,p=Math.max(-.45,Math.min(.62,L.tp));let cum=0;const yc={};
  for(const[b,f]of TURN_Y){cum+=f;yc[b]=cum;rot(B[b],_tU,y*f)}
  for(const[b,f]of TURN_P){_tA.copy(_tR).applyAxisAngle(_tU,y*yc[b]);rot(B[b],_tA,p*f)}}
// snap a character back to her plain idle: no reaction, move, clip or lace layer, facing forward, base loops running
A.reset=g=>{const L=g&&g.userData.lf;if(!L)return false;L.gl=null;if(L.wk)L.wk.uWk.value.x=0;L.rx=null;L.gx=null;L.lookAt=null;
  if(L.em)emEnd(g,L);if(L.one){L.one.stop();L.one=null}L.user=false;L.m.rotation.set(0,0,0);L.m.position.set(0,0,0);
  for(const k of L.base||[]){const a=L.act[k];if(a){a.reset();a.setLoop(T.LoopRepeat,Infinity);a.play()}}L.rest=0;L.nextG=performance.now()+4000;return true};
A.gxBusy=g=>{const L=g&&g.userData.lf;return!!(L&&(L.gx||L.rx))};
const _lv=new T.Vector3();
function lifeTick(g,L,now,dt){const B=rxBones(L);if(!B.head)return;const Q=L.rx||L.em;const t=now/1000+(L.ph||(L.ph=Math.random()*50));
  L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  const calm=L.calm=Math.min(1,Math.max(0,(L.calm??1)+(Q?-dt*3:dt*2)));
  // the library idle stands half turned (right shoulder back): square her shoulders to the table and keep the head facing forward
  {const q=sm(L.sq=Math.min(1,Math.max(0,(L.sq??0)+(Q?-dt*3:dt*3))));rot(B.s2,_U,.15*q);rot(B.s3,_U,.15*q);rot(B.neck,_U,-.3*q)}
  // she is never quite still: a slow sway through the waist, the shoulders answering it (kept while she works, so the whole body goes with the hands)
  {const a=Math.sin(t*.62)*calm,c=Math.sin(t*.41+1.3)*calm;rot(B.s1,_F,.026*a);rot(B.s3,_F,-.03*a);rot(B.s2,_U,.035*c);rot(B.neck,_U,-.02*c)}
  // breathing (about 15 a minute) lifts the chest and shoulders a touch
  const br=Math.sin(t*Math.PI*2*.25);rot(B.s3,_R,-.018*br*calm);rot(B.cl.p[0],_F,.012*br*calm);rot(B.cl.n[0],_F,-.012*br*calm);
  // weight moves to the other hip every 7 to 13 seconds
  if(now>(L.hipT||0)){L.hipT=now+7000+Math.random()*6000;if(L.relax.hip)L.relax.hip=-L.relax.hip}
  // ready stance: hands resting lightly in front, near the table edge
  if(L.gx&&!Q&&now-L.gx.t0>=L.gx.d*1000)L.gx=null;   // over: straight back to the stance, in this same frame
  if(!Q){AW=L.rest=Math.min(1,(L.rest||0)+dt*1.5);if(!L.gx){apose(B,'p',null,null,0,0);apose(B,'n',null,null,0,0)}}else L.rest=0;
  if(!Q){for(const s of['p','n'])fingers(L,B,s,'rest',1);if(L.gx)gxTick(g,L,B,now);for(const s of['p','n'])fingersGo(L,B,s,dt,t)}
  // head: slow small movements, and a turn toward whoever she is looking at (head and neck share it)
  let yaw=(.06*Math.sin(t*.31)+.03*Math.sin(t*.73))*calm,pit=(.03*Math.sin(t*.23+1)+.02*Math.sin(t*.61))*calm;
  if(L.lookAt&&!Q){_lv.copy(L.lookAt);L.m.worldToLocal(_lv);const hy=(L.hy0||1.55);const ty=Math.atan2(_lv.x,Math.max(.2,_lv.z)),tp=Math.atan2(hy-Math.max(_lv.y,.6),Math.hypot(_lv.x,_lv.z));
    yaw+=Math.max(-.8,Math.min(.8,ty));pit+=Math.max(-.15,Math.min(.3,tp*.6))}
  if(L.gx&&!Q){const k=L.gx.k;if(k==='deal'||k==='pay')yaw=yaw*.4-L.gx.dir*.35;if(k==='spin')yaw=yaw*.3-.42*win((now-L.gx.t0)/1000,.05,.4,1.1,1.5);if(k==='shuffle'||k==='stick'||k==='collect')pit+=.18}
  L.hy=(L.hy||0)+(yaw-(L.hy||0))*Math.min(1,dt*4);L.hp=(L.hp||0)+(pit-(L.hp||0))*Math.min(1,dt*4);
  rot(B.neck,_U,L.hy*.4);rot(B.head,_U,L.hy*.6);rot(B.neck,_R,L.hp*.4);rot(B.head,_R,L.hp*.6)}
/* arm poses for the work moves, [forward, out, bend, across] per arm (left = p, right = n), solved on the real skeleton so the
   hands land where they should (deck at her waist, cards out over the felt, hands meeting to clap, fingers at her ear) */
const AP={rest:[[.55,0,.13,.27],[.25,.49,.12,1.06]],deck:[[.41,.42,.12,1.05],null],reach:[null,[.53,.65,.12,.93]],reachR:[null,[-.08,.76,.12,1.27]],reachL:[null,[.64,.63,.12,1.27]],
  shuf:[[.7,0,.12,.54],[.41,.51,.17,1.19]],wide:[[.77,0,.12,-.16],[-.03,.75,.12,1.22]],inn:[[.61,0,.12,.5],[.36,.48,.12,1.15]],stick:[[.88,0,.12,.35],[.39,.78,.12,1.21]],
  talk:[[.59,.29,.3,.56],[.11,.58,.88,1.21]],fid:[[.26,0,.85,1.11],[.4,0,.6,.55]],
  spinA:[null,[.09,.74,.12,.93]],spinB:[null,[.55,.66,.12,1.1]],shrug:[[-.07,.45,.9,.61],[.83,.15,.43,-.6]]};
const _a=[0,0,0,0];let AW=1;   // overall weight: her arms ease into the stance after a bar move or an emote
// pose one arm: blend from her resting hands to pose a (and on to pose b by k), by e
function apose(B,side,a,b,k,e,add){const r=AP.rest[side==='p'?0:1],A0=a&&AP[a][side==='p'?0:1]||r,B0=b&&AP[b][side==='p'?0:1]||A0;
  for(let i=0;i<4;i++){const g=A0[i]+(B0[i]-A0[i])*(k||0);_a[i]=r[i]+(g-r[i])*e+(add?add[i]||0:0)}
  armPose(B,side,side==='p'?1:-1,_a[0]*AW,_a[1]*AW,_a[2]*AW,_a[3]*AW)}
/* the work moves put her hands where the work is: each hand runs along a smooth path of points (metres, in front of her, x to her left),
   the arm follows by its own lengths, and the wrist and fingers turn with it. The points stay above every table's rail (tests/tbride_node.js) */
/* fingers: a grip per pose, [knuckle, middle, tip] for index, middle, ring and little finger, the thumb [across the palm, bend, tip], and sp: how far
   they spread (minus: together). A move only says which grip its hand is going to (fingers); fingersGo then moves every finger there on its own
   time, the index first and the little finger last, so a hand opens and closes the way a real one does */
const GRIP={rest:{f:[[.22,.32,.18],[.3,.4,.22],[.37,.46,.25],[.42,.5,.26]],t:[.28,.12,.15],sp:-.45},
  deck:{f:[[.42,.78,.4],[.6,.95,.5],[.64,.98,.52],[.62,.92,.5]],t:[.62,-.05,.1],sp:-.8},        // the deck lies in the palm, the thumb along its top
  pinch:{f:[[.72,.5,.18],[.8,.58,.22],[.92,.82,.42],[1,.92,.5]],t:[.85,.2,.12],sp:-.8},          // a card or a chip between thumb and first two fingers
  flat:{f:[[.04,.1,.05],[.03,.08,.05],[.06,.1,.06],[.1,.14,.08]],t:[.1,.05,.05],sp:-.2},
  cup:{f:[[.3,.4,.24],[.36,.46,.28],[.42,.5,.3],[.48,.54,.32]],t:[.45,.15,.15],sp:-.75},         // the edge of the hand gathers chips
  stack:{f:[[.5,.62,.3],[.55,.68,.34],[.6,.72,.36],[.66,.76,.38]],t:[.9,.3,.2],sp:-.85},         // round a stack of chips
  riffle:{f:[[.62,.95,.3],[.52,.6,.3],[.56,.64,.32],[.6,.7,.34]],t:[.8,.35,.1],sp:-.8},          // index knuckle on the deck, thumb lifting its edge
  stick:{f:[[.8,1.05,.6],[.9,1.15,.65],[.95,1.18,.66],[.98,1.15,.64]],t:[.75,.4,.3],sp:-.85},    // round the stick
  open:{f:[[-.02,.14,.08],[.1,.22,.12],[.18,.3,.16],[.26,.36,.2]],t:[.0,.05,.05],sp:.25}},       // an easy open palm
  FK=['index','middle','ring','pinky'],FRATE=[21,18,15.5,13.5],FSP=[1,.25,-.45,-1],_fQ=new T.Quaternion(),_fR=new T.Quaternion(),_fV=new T.Vector3(),_fM=new T.Matrix4(),_fN=new T.Matrix4(),_fA=new T.Vector3(),_fB=new T.Vector3(),_fC=new T.Vector3();
function fingAx(G){
  if(!G.fx){G.fx=[];_fA.crossVectors(G.f,G.n).normalize();   // the axes they fold and spread about, once per bone in its parent's own frame
    const up=_fB.copy(G.by.index[0].position).sub(G.by.pinky[0].position).dot(_fC.crossVectors(G.n,G.f))>0?1:-1;
    for(const k in G.by){let q=new T.Quaternion();G.by[k].forEach((b,i)=>{const r=(G.rest.get(b)||b.quaternion).clone(),iq=q.clone().invert();G.fx.push([b,r,_fA.clone().applyQuaternion(iq),(k==='thumb'?G.f:G.n).clone().applyQuaternion(iq),FK.indexOf(k),i,up]);q=q.multiply(r)})}}}
function fingers(L,B,side,pose,w){const G=gripBones(L,B,side);if(!G||w<.002)return;const C=GRIP[pose],W=G.want||(G.want=new Float32Array(16));w=Math.min(1,w);
  for(let k=0;k<4;k++)for(let j=0;j<3;j++)W[k*3+j]+=(C.f[k][j]-W[k*3+j])*w;for(let j=0;j<3;j++)W[12+j]+=(C.t[j]-W[12+j])*w;W[15]+=(C.sp-W[15])*w}
function fingersGo(L,B,side,dt,t){const G=gripBones(L,B,side);if(!G||!G.want)return;const S=G.now||(G.now=Float32Array.from(G.want));
  for(let i=0;i<16;i++)S[i]+=(G.want[i]-S[i])*(1-Math.exp(-dt*(i<12?FRATE[i/3|0]*(1-.12*(i%3)):i<15?17:12)));
  fingAx(G);const sd=side==='p'?1:-1;
  for(const[b,r,ax,az,k,i,up]of G.fx){if(!b||i>2)continue;_fQ.identity();
    if(k<0){if(i===0)_fQ.setFromAxisAngle(az,sd*S[12]);else _fQ.setFromAxisAngle(ax,S[12+i])}
    else{_fQ.setFromAxisAngle(ax,S[k*3+i]+.025*Math.sin(t*.8+i+k*1.7));if(i===0)_fQ.premultiply(_fR.setFromAxisAngle(az,up*FSP[k]*S[15]*.13))}
    b.quaternion.slerp(_fQ.multiply(r),AW)}}
function gxPath(P,t){const n=P.length;if(t<=P[0][0])return _fV.set(P[0][1],P[0][2],P[0][3]);if(t>=P[n-1][0])return _fV.set(P[n-1][1],P[n-1][2],P[n-1][3]);
  let i=0;while(t>P[i+1][0])i++;const a=P[i],b=P[i+1],h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u,o=[0,0,0];
  for(let c=1;c<4;c++){const ma=i?(b[c]-P[i-1][c])/(b[0]-P[i-1][0]):0,mb=i+2<n?(P[i+2][c]-a[c])/(P[i+2][0]-a[0]):0;o[c-1]=(2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*h*ma+(3*u2-2*u3)*b[c]+(u3-u2)*h*mb}return _fV.set(o[0],o[1],o[2])}
// one hand to a point p, fingers along fd, palm toward pd (all in her own frame), by w
function gxHand(L,B,side,p,fd,pd,w){if(w<.002)return;const s=side==='p'?1:-1;_hT.copy(p);L.m.localToWorld(_hT);_hQ.set(s*.75,-.75,-.25).applyQuaternion(_q0h);handTo(B,side,_hT,_hQ,w);
  const G=gripBones(L,B,side);if(!G)return;_fA.set(...fd).normalize().applyQuaternion(_q0h);_fB.set(...pd).applyQuaternion(_q0h);_fB.addScaledVector(_fA,-_fB.dot(_fA)).normalize();_fM.makeBasis(_fA,_fB,_fC.crossVectors(_fA,_fB));
  _fA.copy(G.f);_fB.copy(G.n);_fN.makeBasis(_fA,_fB,_fC.crossVectors(_fA,_fB)).transpose();_fQ.setFromRotationMatrix(_fM.multiply(_fN));
  G.hd.parent.updateWorldMatrix(true,false);G.hd.parent.getWorldQuaternion(_q1).invert();G.hd.quaternion.slerp(_q1.multiply(_fQ),w)}
const _q0h=new T.Quaternion();
// one move runs into the next (or is cut short) without a jump: the arms, wrists, fingers and spine cross over in a quarter of a second,
// half a second into and out of an emote and the bartender's moves
function gxBlend(L,B,now){if(!B.head)return;const C=L.rx||L.em||L.gx;
  const S=L.xb||(L.xb=[B.s1,B.s2,B.s3,...['p','n'].flatMap(s=>{const G=gripBones(L,B,s);return[B.cl[s][0],B.ua[s][0],B.la[s][0],G&&G.hd,...(G?Object.values(G.by).flat():[])]})].filter(Boolean));
  if(C!==L.gxp){L.xd=L.rx||L.em||L.rxp?480:260;L.gxp=C;L.rxp=!!(L.rx||L.em);if(L.xl){L.xf=now;L.xs=L.xl.map(q=>q.clone())}}
  if(L.xf&&L.xs){const k=sm((now-L.xf)/L.xd);if(k>=1)L.xf=0;else S.forEach((b,i)=>{_fQ.copy(b.quaternion);b.quaternion.copy(L.xs[i]).slerp(_fQ,k)})}
  if(!L.xl)L.xl=S.map(b=>b.quaternion.clone());else S.forEach((b,i)=>L.xl[i].copy(b.quaternion))}
function gxTick(g,L,B,now){const X=L.gx,t=(now-X.t0)/1000,D=X.d;
  const e=win(t,0,Math.min(.3,D*.25),D-Math.min(.35,D*.3),D),dir=X.dir,lean=v=>rot(B.s1,_R,v),bx=Math.max(0,(L.bust||0)-.05);   // bx: a fuller bust keeps her forearms further out in front
  const rest=()=>{apose(B,'p',null,null,0,0);apose(B,'n',null,null,0,0)},H=(s,P,fd,pd,w=e)=>{L.m.getWorldQuaternion(_q0h);
    // the wrist trails the way the hand is moved and catches up when the arm slows down
    const a=gxPath(P,t-.03),x=a.x,y=a.y,z=a.z,b=gxPath(P,t-.11);let vx=(x-b.x)/.08,vy=(y-b.y)/.08,vz=(z-b.z)/.08;const v=Math.hypot(vx,vy,vz),k=.17/(1+v*.35);
    gxHand(L,B,s,gxPath(P,t),[fd[0]-vx*k,fd[1]-cl(vy*k*1.3,-.4,.1),fd[2]-vz*k*.6],pd,w*AW)},F=(s,p,w=e)=>fingers(L,B,s,p,w);
  if(t<0){rest();return}
  switch(X.k){
  case 'deal':{   // the deck rests in her left hand; the right draws the top card, carries it out to the seat and lets it go with a flick of the wrist
    const out=win(t,.16,.46,.56,D),fl=win(t,.36,.5,.56,.8),x=-.05+dir*.4,z=.6-.09*Math.abs(dir);lean(.09*out);rot(B.s2,_U,dir*.16*out);rot(B.s3,_U,dir*.08*out);rest();
    H('p',[[0,.12,1.12,.3],[.16,.125,1.115,.31],[.46,.14,1.12,.28],[D,.12,1.12,.3]],[-.55,.05,.85],[-.55,.75,-.1]);F('p','deck');
    H('n',[[0,-.06,1.13,.31],[.17,-.045,1.215,.33],[.46,x,1.19,z],[.56,x+dir*.02,1.19,z+.01],[D,-.08,1.13,.32]],[dir*.5+.5*(1-out),-.3-.12*(1-out)+.45*fl,1],[.2*(1-out),-1,.1]);F('n','pinch',win(t,.02,.12,.4,.5));F('n','open',win(t,.44,.52,.66,D));break}
  case 'turn':{   // leans over the card box, slips her fingers under the pair and rolls it face up
    const up=win(t,.06,.32,.55,D),ro=win(t,.3,.52,.6,.82),x=dir*.34;lean(.14*up);rot(B.s2,_U,dir*.2*up);rot(B.head,_R,.08*up);rest();
    H('n',[[0,-.08,1.12,.32],[.32,x-.07,1.275,.54],[.56,x-.05,1.275,.53],[D,-.08,1.13,.32]],[.2+dir*.3,-.2,1],[1.1*ro,-1+1.1*ro,0],up);H('p',[[0,.1,1.12,.32],[.32,x+.09,1.18,.5],[.56,x+.08,1.18,.5],[D,.1,1.13,.32]],[-.2+dir*.3,-.3,1],[-.4,-1,0],up*.8);
    F('n','flat',win(t,.04,.18,.26,.36));F('n','pinch',win(t,.26,.36,.6,.74));F('n','open',win(t,.62,.72,.8,D));F('p','cup',up);break}
  case 'shuffle':{   // both halves in front of her: riffle twice, push them together, square the deck
    const rf=win(t,.3,.42,.7,.82)+win(t,.95,1.07,1.35,1.47),rp=Math.sin(t*Math.PI*2*7)*rf,sq=win(t,1.5,1.6,1.95,2.05),tap=Math.abs(Math.sin((t-1.5)*Math.PI*2.2))*sq,w=.128-.012*rf-.012*sq;lean(.05*e);rest();
    for(const[s,k]of[['p',1],['n',-1]]){const P=[[0,.1*k,1.12,.32],[.3,.1*k,1.15,.38],[.45,w*k,1.16,.39],[.75,w*k,1.15,.39],[.88,.16*k,1.17,.38],[1.08,w*k,1.16,.39],[1.4,w*k,1.15,.39],[1.6,.118*k,1.16,.38],[2,.118*k,1.16,.38],[D,.1*k,1.12,.32]];
      H(s,P.map(p=>[p[0],p[1],p[2]+.02*tap,p[3]]),[-.75*k,-.2+.06*rp,.8],[-.55*k,-.8,.1+.12*rp]);F(s,'cup');F(s,'riffle',Math.min(1,rf*(.8+.2*rp)));F(s,'flat',sq*.55)}break}
  case 'collect':{   // both hands out wide over the felt, then a level sweep that draws the chips back to her
    const go=win(t,.02,.4,.8,D);lean(.13*go);rot(B.head,_R,.05*go);rest();
    for(const[s,k]of[['p',1],['n',-1]])H(s,[[0,.12*k,1.12,.32],[.4,.4*k,1.21,.5],[.62,.3*k,1.21,.55],[.88,.12*k,1.2,.49],[D,.11*k,1.12,.33]],[-.15*k-.7*k*win(t,.42,.7,.95,D),-.2,1],[-.75*k*win(t,.38,.55,.95,D),-1,0]);
    for(const s of['p','n']){F(s,'open',win(t,.08,.3,.42,.58));F(s,'cup',win(t,.4,.6,1.05,D))}break}
  case 'pay':{   // takes a stack from the bank, slides it out to the winner, fingertips last, and a small nod
    const push=win(t,.24,.55,.68,D),x=-.04+dir*.42,z=.6-.09*Math.abs(dir);lean(.1*push);rot(B.s2,_U,dir*.16*push);rot(B.head,_R,.09*win(t,.5,.66,.74,D));rest();
    H('n',[[0,-.07,1.13,.32],[.22,-.04,1.19,.44],[.55,x,1.215,z],[.68,x+dir*.01,1.215,z+.015],[D,-.08,1.13,.32]],[dir*.5,-.35+.3*win(t,.5,.62,.75,1),1],[0,-1,.1]);F('n','stack',win(t,.04,.2,.52,.66));F('n','open',win(t,.56,.7,.85,D));break}
  case 'spin':{   // turns to the wheel, sweeps it round with a follow-through, and watches it go
    const go=win(t,.02,.4,.95,D);rot(B.s1,_U,-.1*go);rot(B.s2,_U,-.22*go);rot(B.s3,_U,-.1*go);lean(.06*go);rest();
    H('n',[[0,-.1,1.12,.32],[.42,-.44,1.19,.36],[.56,-.42,1.18,.46],[.78,-.16,1.2,.6],[.95,-.05,1.25,.55],[D,-.1,1.13,.32]],[-.6+1.1*sm((t-.42)/.4),-.2,1],[.9*win(t,.4,.52,.8,1),-1,0]);F('n','cup',win(t,.1,.35,.5,.62));F('n','open',win(t,.55,.72,1,D));break}
  case 'stick':{   // both hands on the dice stick: out over the layout, a small turn, and home
    const out=win(t,.12,.48,.72,1.2);lean(.13*out);rest();const tw=.05*win(t,.48,.6,.7,.85);
    H('n',[[0,-.08,1.13,.33],[.48,-.045+tw,1.2,.58],[.72,-.045-tw,1.2,.58],[D,-.08,1.13,.33]],[.25,-.25,1],[.5,-.9,0]);H('p',[[0,.1,1.12,.31],[.48,.085,1.17,.41],[.72,.085,1.17,.41],[D,.1,1.12,.31]],[-.35,-.25,1],[-.5,-.9,0]);F('n','stick');F('p','stick');break}
  case 'clap':{   // a few small claps at chest height and a smiling nod
    const g=win(t,.3,.45,1,1.2),c=1-Math.abs(Math.sin(t*Math.PI*2*1.6))*g,bu=Math.max(0,(L.bust||0)-.05);rest();
    for(const[q,k]of[['p',1],['n',-1]]){H(q,[[0,(.031+.06*c)*k,1.19+.012*k,.4+bu],[D,(.031+.06*c)*k,1.19+.012*k,.4+bu]],[-.12*k,.5,.85],[-k,0,.1]);F(q,'flat')}rot(B.head,_R,.06*Math.sin(t*6)*e);break}
  case 'shrug':{   // shoulders up, open palms, head tipped
    const sh=win(t,.25,.55,1.1,1.5);rot(B.cl.p[0],_F,.14*sh);rot(B.cl.n[0],_F,-.14*sh);apose(B,'p','shrug',null,0,e);apose(B,'n','shrug',null,0,e);rot(B.head,_F,.12*sh);F('p','open',sh);F('n','open',sh);break}
  case 'talk':{   // easy hand gestures while she chats
    const a=Math.sin(t*Math.PI*2*.9),b=Math.sin(t*Math.PI*2*1.3+1);apose(B,'n','talk',null,0,e,[.08*a,.06*b,.15*a,0]);apose(B,'p','talk',null,0,e*.6,[0,0,.1*b,0]);F('n','open',e*(.75+.25*a));F('p','open',e*.4);rot(B.head,_F,.05*a*e);break}
  case 'fidget':{   // straightens her top, then smooths it down
    const k=win(t,.3,.6,1.2,1.5);apose(B,'p','fid',null,0,e,[0,0,.25*k,0]);apose(B,'n','fid',null,0,e,[0,0,.25*k,0]);rot(B.head,_R,.12*k);F('p','pinch',k*.7);F('n','pinch',k*.7);break}
  case 'hair':{   // smooths her veil (or her hair) where it falls over her right shoulder
    const k=win(t,.25,.6,1.05,1.45);rest();H('n',[[0,-.1,1.12,.32],[.55,-.215,1.45,.2],[1.02,-.2,1.34,.23],[D,-.1,1.12,.32]],[.1,.35+.6*k,.9-.75*k],[.55*k,-1+k,-.8*k]);F('n','flat',k);rot(B.head,_F,-.1*k);rot(B.head,_U,-.12*k);break}}}

/* ---------- Delphine behind her bar ----------
   Her body is posed from her own rest pose every frame, not from a clip: each move only says where her hands, spine and eyes should be, and
   every one of those runs on a damped spring, so any move flows into any other (or is cut short) without a jump. Points are metres in her own
   frame: x to her left, y up from the boards she stands on, z toward the customer. DLC is the counter's top, DLZ its near edge.
   Her hands really hold what they work with: A.dlProps gives the place of each thing (src/js/ui/delphine.js draws them).
   LFAV.react(g, kind) plays a move of DLM; LFAV.look says who she looks at; LFAV.talk moves her mouth, and her head and hands keep time with it. */
const DLC=A.DLC=.99,DLZ=.26;
const DLB=['sh','dip','ln','lt','tw','sp','sn','hy','hp','hr','gz'],DLN=DLB.length,DLK=19;   // body channels; per hand: point 3, fingers 3, palm 3, elbow 3, curls 5, spread, quick
const DLD={hip:4.4,lean:5,point:2.6,open:2.8,shrug:2.5,wag:2.7,fold:5.4,nails:5,roll:2.6,laugh:2.9,cheer:3.4,polish:6.4,wipe:5.6,toss:2.6,pour:4.6,serve:3.2,shake:5.4,gun:4.6,tube:4,fan:3.6};
for(const k in DLD)if(RX[k])RX[k].d=DLD[k]*1000;else RX[k]={d:DLD[k]*1000};
A.dlLen=k=>DLD[k]||0;
const _dQ=new T.Quaternion(),_dP=new T.Vector3(),_dF=new T.Vector3(),_dN=new T.Vector3(),_dU=new T.Vector3(),_dW=new T.Vector3();
// what one frame asks for: K.b body, K.p and K.n her left and right hand
const dlK={b:{},p:new Float32Array(DLK),n:new Float32Array(DLK),pr:null,face:null};
const CU={rest:[.3,.2,.26,.28,.3],flat:[.05,.06,.05,.08,.12],grip:[1,.95,1.02,1.05,1.05],soft:[.2,.3,.42,.55,.65],point:[.8,.05,1.25,1.3,1.3],pinch:[.8,.75,.7,.5,.4],cup:[.35,.5,.55,.6,.6],fist:[1.1,1.3,1.35,1.35,1.3]};
function dlH(s,x,y,z,f,d,c,pole){const h=dlK[s],k=s==='p'?1:-1;h[0]=x;h[1]=y;h[2]=z;h[3]=f[0];h[4]=f[1];h[5]=f[2];h[6]=d[0];h[7]=d[1];h[8]=d[2];
  h[9]=pole?pole[0]:k*.65;h[10]=pole?pole[1]:-.8;h[11]=pole?pole[2]:-.3;const C=CU[c||'rest'];for(let i=0;i<5;i++)h[12+i]=C[i]}
// a hand closed round something upright: the thing's middle at x,y,z, its top toward u, her fingers toward f
function dlG(s,x,y,z,u,f,c){const k=s==='p'?-1:1,d=[k*(u[1]*f[2]-u[2]*f[1]),k*(u[2]*f[0]-u[0]*f[2]),k*(u[0]*f[1]-u[1]*f[0])];dlH(s,x-f[0]*.08-d[0]*.042,y-f[1]*.08-d[1]*.042,z-f[2]*.08-d[2]*.042,f,d,c||'grip')}
const dlHip=(s,b)=>{const k=s==='p'?1:-1;dlH(s,k*.262,.955,.03+(b||0),[-k*.3,-.35,.9],[-k,-.15,-.1],'soft',[k,.1,-.75])};
const dlTop=(s,x,z,yaw)=>{const k=s==='p'?1:-1;dlH(s,k*x,DLC+.052,z,[-k*(yaw??.3),-.13,1],[-k*.12,-1,0],'rest',[k*.9,-.45,-.45])};
const dlUnder=s=>{const k=s==='p'?1:-1;dlH(s,k*.27,.8,.07,[0,-.9,.45],[-k,-.2,0],'cup')};
/* how she stands when nothing is going on; she settles into another one every 9 to 17 seconds */
const DLS=[
  b=>{dlTop('p',.25,.33);dlTop('n',.25,.33);b.ln=.13;b.hp=-.06},
  b=>{dlTop('p',.27,.335);dlHip('n');b.sh=-1;b.ln=.06;b.tw=-.05;b.hr=.05},
  b=>{dlH('p',.1,1.045,.33,[-1,-.05,.35],[0,-1,.1],'soft');dlH('n',-.09,1.085,.345,[1,-.12,.2],[0,-1,-.05],'soft');b.sh=.5;b.ln=.04},
  b=>{dlHip('p');dlTop('n',.27,.335);b.sh=1;b.ln=.06;b.tw=.05;b.hr=-.05}];
const dlU=[0,1,0];
const DLM={
  hip(t,D,b){dlHip('n');if(t<D-.5)dlH('p',.3,1.12,.3,[.55,.1,.8],[-.2,.9,.2],'soft');if(t>1.9)dlTop('p',.27,.335);b.sh=-1.5;b.ln=.02;b.tw=-.1;b.hr=.13;b.hp=-.05+.1*win(t,1.3,1.5,1.7,2);return{brow:.95,smirk:.5,squint:.25}},
  lean(t,D,b){dlTop('p',.2,.42,.55);dlTop('n',.2,.42,.55);b.ln=.36;b.hp=-.27;b.sh=.4*Math.sin(t*.9);b.hr=.08*Math.sin(t*1.1+1);return{smirk:.55,squint:.22,brow:.5*win(t,1.2,1.5,2.6,3)}},
  point(t,D,b){const j=win(t,.45,.55,.6,.8)+win(t,.95,1.05,1.1,1.35);dlTop('p',.26,.335);if(t<D-.7){dlH('n',-.13,1.27+.02*j,.4+.05*j,[.12,.02-.16*j,1],[.75,-.6,0],'point');dlK.n[18]=1}b.ln=.12;b.sh=.4;b.tw=.1;b.hp=.05*j-.03;return{smirk:.75,brow:.5,smile:.25}},
  open(t,D,b){const o=t>.4;for(const[s,k]of[['p',1],['n',-1]])if(t<D-.6)dlH(s,k*(o?.35:.13),o?1.2:1.13,o?.33:.35,[k*(o?.75:-.3),.12,.75],[k*-.25,1,.3],'soft');b.hp=-.08;b.ln=.05;b.hr=.06*Math.sin(t*2);return{smile:.75,brows:.35}},
  shrug(t,D,b){const h=t>.2&&t<1.6;if(t<1.75)for(const[s,k]of[['p',1],['n',-1]])dlH(s,k*.31,1.2,.26,[k*.9,.1,.55],[0,1,.2],'soft',[k*.35,-1,-.2]);b.sp=b.sn=h?.17:0;b.hr=h?.15:0;b.hp=h?-.03:0;return h?{brows:.9,purse:.35,side:.4}:{smirk:.5}},
  wag(t,D,b){const w=Math.sin(t*Math.PI*2*1.9)*win(t,.3,.5,1.7,2);if(t<D-.65){dlH('n',-.17+.035*w,1.36,.29,[.28*w,1,.1],[.1,0,1],'point',[-.6,-.9,0]);dlK.n[18]=1}dlHip('p');b.sh=1;b.hy=-.11*w;b.hr=-.06*w;b.hp=.03;return{brow:.85,purse:.45,squint:.25}},
  fold(t,D,b){if(t<D-.55){dlH('n',.0,1.115,.3,[1,.08,-.12],[0,-.25,-1],'soft',[-.8,-.6,.1]);dlH('p',-.01,1.165,.34,[-1,.02,-.12],[0,-.35,-1],'soft',[.8,-.6,.1])}b.sh=.9;b.ln=-.02;b.hr=-.12;b.hp=-.05+.13*win(t,2.6,2.8,3.1,3.4);return{brow:.8*win(t,.6,.9,4,4.6),squint:.32,smirk:.2,side:.55*win(t,1.3,1.5,2.3,2.6)}},
  nails(t,D,b){const u=t>2.6&&t<3.9;if(t<D-.7)dlH('n',-.1+.012*Math.sin(t*4.4),1.27,.3,[.45,.85,.15],[.1,-.1,1],t%1.5<.75?'soft':'flat',[-.7,-.8,.1]);dlHip('p');b.sh=1;b.gz=u?1:.1;b.hp=u?-.02:.27;b.hy=u?0:-.14;b.hr=.08;return u?{brow:1,smirk:.55,squint:.3}:{purse:.3,squint:.4}},
  roll(t,D,b){const a=sm(t/1.4),q=Math.sin(a*Math.PI);b.gz=1-.8*q;b.hy=.2*Math.sin(a*Math.PI*2);b.hp=-.16*q;b.hr=.1*q;b.sp=b.sn=.06*q;return{roll:win(t,.12,.45,1.05,1.4),side:.8*Math.cos(a*Math.PI)*q,brows:.3,purse:.5*win(t,1.1,1.4,1.9,2.3)}},
  laugh(t,D,b){const h=win(t,.05,.3,1.9,2.6),z=Math.abs(Math.sin(t*Math.PI*2*2.3))*h;if(t<2.15)dlH('p',.075,1.265,.265,[-1,.22,-.1],[0,-.1,-1],'flat',[.8,-.6,.35]);const sl=win(t,.85,1,1.05,1.3);dlTop('n',.25,.35);dlK.n[1]+=.13*sl;if(sl>.05)dlK.n[18]=1;b.hp=-.24*h+.04*z;b.ln=-.03+.06*z;b.sp=b.sn=.07*z;b.hr=.07*h;return{smile:1,open:.3+.3*z,squint:.35,brows:.25}},
  cheer(t,D,b){const up=t>1.35&&t<2.5,c=Math.abs(Math.sin(t*Math.PI*2*1.7));if(t<D-.6)for(const[s,k]of[['p',1],['n',-1]]){if(up)dlH(s,k*.3,1.62+.02*Math.sin(t*9),.2,[k*.15,1,.1],[-k*.4,0,1],'flat',[k,-.2,.1]);else dlH(s,k*(.03+.09*c),1.25,.36,[-k*.12,.75,.7],[-k,0,0],'flat');dlK[s][18]=1}b.sh=.7*Math.sin(t*5.3);b.hp=-.1;b.hr=.06*Math.sin(t*5.3);return{smile:1,open:.2,brows:.5}},
  polish(t,D,b){const lk=t>3.6&&t<4.9,go=win(t,1.1,1.4,3.3,3.6),a=t*Math.PI*2*1.15;let pr=null;
    if(t<.8){dlUnder('n');if(t>.12)dlH('p',-.13,1.36,.13,[-.7,.35,-.5],[-.2,-.3,-1],'cup',[.6,-.5,.6])}
    else if(t<5.55){const y=lk?1.42:1.19,z=lk?.34:.31;dlG('n',-.08,y,z,lk?[.25,1,.1]:[.3,1,.12],[.35,-.1,1],'cup');dlG('p',.0+.022*Math.cos(a)*go,y+.055+.012*Math.sin(a*2)*go-(lk?.02:0),z+.03+.022*Math.sin(a)*go,[-.25+.35*Math.sin(a)*go,1,.2],[-.6,-.1,.8],'cup');dlK.p[18]=go}
    else{dlUnder('n');dlH('p',-.13,1.37,.12,[-.7,.35,-.5],[-.2,-.3,-1],'cup',[.6,-.5,.6])}
    if(t>.62&&t<5.95)pr={glass:'n'};if(t>.55&&t<6)(pr||(pr={})).cloth='p';dlK.pr=pr;
    b.sh=.5;b.gz=t>2.2&&t<3.4?1:.15;b.hp=lk?-.12:t>2.2&&t<3.4?0:.17;b.hy=lk?-.1:0;b.hr=lk?.12:.03;return lk?{squint:.5,purse:.2}:{smirk:.4,squint:.1}},
  wipe(t,D,b){const w=win(t,1,1.3,D-1.3,D-1),a=(t-1)*2.7;let x=.12-.3*Math.cos(a*.5)*w,z=.42+.075*Math.sin(a*2)*w;
    if(t<.75)dlH('p',-.13,1.36,.13,[-.7,.35,-.5],[-.2,-.3,-1],'cup',[.6,-.5,.6]);else if(t<D-1){dlH('p',x+.05,DLC+.05,z,[-.35+.3*x,-.12,1],[0,-1,0],'rest',[.9,-.4,-.4]);dlK.p[18]=.6}else if(t<D-.35)dlH('p',-.13,1.37,.12,[-.7,.35,-.5],[-.2,-.3,-1],'cup',[.6,-.5,.6]);
    dlTop('n',.26,.33);b.ln=.17+.08*w;b.tw=-.12*Math.cos(a*.5)*w;b.lt=.03*Math.cos(a*.5)*w;const up=win(t,2.4,2.7,3.8,4.1);b.gz=up;b.hp=.2*w*(1-up);b.hy=-.15*Math.cos(a*.5)*w*(1-up);if(t>.55&&t<D-.55)dlK.pr={cloth:'p'};return{squint:.12,smirk:.3+.3*up}},
  toss(t,D,b){const f=t>.6&&t<1;if(t<1.35){dlH('p',f?-.12:-.14,f?1.42:1.3,f?.1:.19,[-.7,.4,-.5],[-.2,-.3,-1],'cup',[.6,-.5,.6]);dlK.p[18]=1}b.hp=-.12*win(t,.7,1,1.6,2.1);b.hr=-.08;b.hy=.12*win(t,.2,.5,1.1,1.6);b.sh=1;return{smirk:.8,brow:.5}},
  pour(t,D,b){const X=.05,Z=.44,sl=sm((t-3.35)/.6),tl=win(t,1.35,1.75,2.55,2.9),set=t>1.05;
    if(t<.6){dlUnder('p');dlUnder('n')}
    else{ // left: brings the glass up, keeps two fingers on it; right: the bottle, tipped so its mouth is over the glass, then a small twist
      if(t<3)dlG('p',X+(set?.012:.05),DLC+(set?.075:.19),set?Z:.36,dlU,[-.5,-.05,.86],'cup');
      if(t<3){const c=Math.cos(1.95*tl),s=Math.sin(1.95*tl),u=[s,c,0],mx=X-.012,my=DLC+.26;dlG('n',t<1.2?-.2:tl>.02?mx-s*.17-.1*(1-tl):-.13,t<1.2?1.2:my+.02*(1-tl)-c*.14*tl-.03,Z-.02,u,[0,0,1])}
      else if(t<3.25){dlG('n',-.26,DLC+.11,.4,dlU,[.1,0,1])}
      else if(t<4.15)dlH('n',X-.05,DLC+.075,Z-.115+.15*sl,[.25,-.1,1],[.45,-.8,.1],'cup')}
    dlK.pr=t<.42?null:t<1.15?{glass:'p',bottle:t<3.1?'n':0}:{glass:{at:[X,DLC,Z+.15*sl],u:t>4.45?1:0},bottle:t<3.12?'n':{at:[-.26,DLC,.4]},flow:t>1.62&&t<2.68?1:0};
    b.gz=t>3?1:.2;b.hp=t<.7?.12:t<3?.2:.03+.1*win(t,3.9,4.05,4.1,4.3);b.hr=.06;b.sh=-.4;b.ln=.1+.08*(t>3.2?sl:tl);return t>3.2?{smile:.5,brow:.4}:{squint:.2,smirk:.35}},
  serve(t,D,b){const Z=.4,sl=sm((t-1.35)/.65);if(t<.5)dlUnder('n');else if(t<2.35)dlG('n',-.02,DLC+(t<.85?.2:.075),t<.85?.33:Z+.19*sl,dlU,[.3,-.08,.95],t>1.95?'rest':'cup');dlTop('p',.26,.33);
    dlK.pr=t<.36?null:t<1.15?{glass:'n'}:{glass:{at:[-.02,DLC,Z+.19*sl]}};b.ln=.1+.14*win(t,1.2,1.8,2.1,2.8);b.sh=.5;b.gz=t<1?.3:1;b.hp=t<.9?.14:.02+.1*win(t,1.95,2.1,2.15,2.4);b.hr=t>1.6?.08:0;return t>1.2?{smile:.45,brow:.6,smirk:.3}:{squint:.15,smirk:.3}},
  shake(t,D,b){const h=win(t,.75,1.05,2.65,2.9),q=Math.sin(t*Math.PI*2*3.5)*h,Z=.42,sl=sm((t-4.3)/.6);
    if(t<.5){dlUnder('p');dlUnder('n')}
    else if(t<2.8){const u=[-.42,.88,.2],o=.07*q,x=-.14+u[0]*o,y=1.36+u[1]*o,z=.3+.05*q;dlG('n',x-.03,y+.055,z,u,[.75,.1,.66]);dlG('p',x+.035,y-.055,z,u,[-.75,.1,.66]);dlK.p[18]=dlK.n[18]=h}
    else if(t<3.15)dlG('n',-.25,DLC+.09,.4,dlU,[.2,0,1]);
    else if(t<3.65)dlUnder('p');else if(t<4.95)dlG('p',.05,DLC+(t<4?.18:.075),t<4?.34:Z+.17*sl,dlU,[-.35,-.08,.93],t>4.8?'rest':'cup');
    dlK.pr=t<.4?null:Object.assign({shaker:t<3?'n':{at:[-.25,DLC,.4]}},t<3.5?null:{glass:t<4.15?'p':{at:[.05,DLC,Z+.17*sl]}});
    b.tw=.12*h;b.hr=.1*h;b.sp=b.sn=.03*q;b.sh=.5*Math.sin(t*4.2)*h;b.ln=t>4?.2:.05;b.gz=t>3.2&&t<4.1?.2:1;b.hp=t>3.2&&t<4.1?.16:0;return t<3?{smirk:.8,brow:.5}:{smile:.5,brow:.5}},
  gun(t,D,b){const Z=.42,sl=sm((t-3)/.6);if(t<.55)dlUnder('n');else if(t<2.5)dlG('n',-.2,1.27,.36,[-.12,.98,.1],[.96,.12,.26]);else if(t<3.9)dlG('n',-.06,DLC+.09,Z+.16*sl,[.96,.28,0],[0,-.1,1],t>3.6?'rest':'grip');dlTop('p',.26,.335);
    dlK.pr=t<.4?null:{marker:t<2.85?'n':{at:[-.06,DLC+.035,Z+.16*sl],lie:1}};b.ln=t>2.6?.2:.06;b.hr=.1*win(t,1,1.4,2.2,2.6);b.gz=t<.8?.2:1;b.hp=t<.7?.14:0;b.sh=.6;return t<2.6?{brow:.9,smirk:.6}:{smile:.5,smirk:.4}},
  tube(t,D,b){const Z=.42,sl=sm((t-2.5)/.6);if(t<.5)dlUnder('n');else if(t<2){const f=.12*Math.sin(t*7)*win(t,.9,1.1,1.5,1.8);dlG('n',-.13,1.25,.38,[.2+f,1,0],[.5,0,.86])}else if(t<3.35)dlG('n',-.04,DLC+.075,Z+.16*sl,dlU,[.3,-.05,.95],t>3.1?'rest':'cup');dlTop('p',.26,.335);
    dlK.pr=t<.4?null:{tube:t<2.4?'n':{at:[-.04,DLC,Z+.16*sl]}};b.ln=t>2.1?.2:.06;b.gz=t<.8?.2:1;b.hp=t<.7?.14:0;b.hr=.08;b.sh=.6;return{smirk:.6,brow:.6,smile:.2}},
  fan(t,D,b){const s=Math.sin(t*Math.PI*2*2.7);if(t<D-.65){dlH('n',-.19,1.4,.25,[.75,.6,.1+.28*s],[.35,-.2,-1],'flat',[-.8,-.6,.1]);dlK.n[18]=1}dlHip('p');b.sh=1;b.hp=-.1;b.hr=.1;return{brows:.45,open:.14,smile:.3,roll:.3*win(t,1,1.3,2,2.3)}}};
/* her hands while she talks with nothing else to do: one shape for a second or two, then another */
const DLT=[(b,m)=>{dlH('n',-.2,1.16+.05*m,.38,[-.15,.18,1],[.35,.9,.2],'soft')},(b,m)=>{dlH('n',-.17,1.2+.04*m,.36,[.15,.35,1],[.75,-.5,0],'pinch');b.tw=.05},(b,m)=>{dlH('p',.22,1.15+.05*m,.38,[.25,.15,1],[-.3,.9,.2],'soft');b.tw=.06},
  (b,m)=>{for(const[s,k]of[['p',1],['n',-1]])dlH(s,k*.23,1.14+.05*m,.36,[k*.3,.15,1],[-k*.4,.85,.2],'soft')},()=>{}];
const dlSp=(x,v,i,to,st,dt)=>{const w=2/st,q=w*dt,e=1/(1+q+.48*q*q+.235*q*q*q),c=x[i]-to,m=(v[i]+w*c)*dt;v[i]=(v[i]-w*m)*e;x[i]=to+(c+m)*e};
function dlInit(L){const B=rxBones(L),S=L.dl={x:new Float32Array(DLN+2*DLK),v:new Float32Array(DLN+2*DLK),st:0,sT:0,go:0,mo:0,beat:0,bv:0,tk:0,tT:0,ph:Math.random()*40,all:[],t:{p:0,n:0},o:{p:[new T.Quaternion(),new T.Quaternion()],n:[new T.Quaternion(),new T.Quaternion()]}};
  L.m.traverse(b=>{if(b.isBone&&!/index|middle|ring|pinky|thumb/.test(b.name)){const r=L.rq.get(b);if(r)S.all.push([b,r[0],r[1],new T.Quaternion()])}});return S}
// her hand to its point; the forearm takes half of the turn of the wrist, as it does in life
function dlHand(L,B,s,x,o,k){const G=gripBones(L,B,s),la=B.la[s][0];if(!G)return;_hT.set(x[o],x[o+1],x[o+2]);L.m.localToWorld(_hT);_hQ.set(x[o+9],x[o+10],x[o+11]).normalize().applyQuaternion(_q0h);handTo(B,s,_hT,_hQ,1);
  if(!G.fnq){_fN.makeBasis(G.f,G.n,_fC.crossVectors(G.f,G.n)).transpose();G.fnq=new T.Quaternion().setFromRotationMatrix(_fN)}
  const aim=()=>{_fQ.copy(_q0h).multiply(L.dl.o[s][1]).multiply(G.fnq);G.hd.parent.updateWorldMatrix(true,false);G.hd.parent.getWorldQuaternion(_q1).invert();return _q1.multiply(_fQ)};
  // the turn about the forearm that the wrist would have to make
  const q=_dQ.copy(aim()).multiply(_q2.copy(L.rq.get(G.hd)[0]).invert());_dU.copy(G.hd.position).normalize();let tw=2*Math.atan2(q.x*_dU.x+q.y*_dU.y+q.z*_dU.z,q.w);if(tw>Math.PI)tw-=2*Math.PI;if(tw<-Math.PI)tw+=2*Math.PI;
  tw=L.dl.t[s]+=(Math.max(-2.2,Math.min(2.2,tw))*.55-L.dl.t[s])*k;la.quaternion.multiply(_q2.setFromAxisAngle(_dU,tw));G.hd.quaternion.copy(aim());
  fingAx(G);
  const C=x;for(const[b,r,ax,,fk,i]of G.fx){if(!b||i>2)continue;const n=fk+1,a=n?C[o+12+n]*[.85,1.15,.75][i]:C[o+12]*[.25,.4,.4][i];b.quaternion.setFromAxisAngle(ax,a).multiply(r)}}
function dlTick(g,L,now,dt){const B=rxBones(L),S=L.dl||dlInit(L),b=dlK.b,x=S.x,v=S.v;if(!S.all.length)return;const first=!S.go;S.go=1;dt=Math.min(dt,.25);
  const X=L.rx&&DLM[L.rx.k]?L.rx:null;let t=X?(now-X.t0)/1000:0;if(X&&t>=X.d/1000)L.rx=null;const on=L.rx&&X,tt=now/1000+S.ph;
  // what she hears herself say: loudness from the recording, or made up from the clock when only the bubble is up
  const bub=g.userData.chat||g.userData.bub&&now<(g.userData.bubE||g.userData.bubT-3500),syn=bub&&!g.userData.vo?Math.max(0,Math.sin(tt*9.3)*(.6+.4*Math.sin(tt*3.1))):0,mo=Math.max(L.mo||0,syn*.8),spk=S.spk=(S.spk||0)+((mo>.05||bub?1:0)-(S.spk||0))*Math.min(1,dt*3);
  if(mo>.42&&S.mo<.24&&now>(S.bt||0)){S.bt=now+320;S.bv+=1.5*mo}S.mo+=(mo-S.mo)*Math.min(1,dt*14);S.bv-=(S.beat*110+S.bv*14)*dt;S.beat+=S.bv*dt*5;const bt=Math.max(-1,Math.min(1.2,S.beat));
  if(now>S.sT){S.sT=now+9000+Math.random()*8000;let n;do n=Math.floor(Math.random()*DLS.length);while(n===S.st&&!first);S.st=n}
  for(const k of DLB)b[k]=0;b.gz=1;dlK.pr=null;dlK.p[17]=dlK.n[17]=dlK.p[18]=dlK.n[18]=0;let F=null;DLS[S.st](b);
  if(on){const D=X.d/1000;F=DLM[X.k](t,D,b)}
  else if(spk>.3){if(now>S.tT){S.tT=now+1100+Math.random()*1300;let n;do n=Math.floor(Math.random()*DLT.length);while(n===S.tk);S.tk=n}DLT[S.tk](b,S.mo)}
  if(on&&F){L.fc.want=F;L.fc.until=now+120}
  // always alive: breath, small drifts, the beat of her own speech
  const br=Math.sin(tt*1.6),s1=Math.sin,sp=spk*(on?.6:1);b.sh+=.18*s1(tt*.43);b.hy+=.045*s1(tt*.31)+.025*s1(tt*.77)+.05*sp*s1(tt*1.9);b.hp+=.02*s1(tt*.53+1)+.075*bt*spk;b.hr+=.02*s1(tt*.37+2)+.05*sp*s1(tt*1.3+.6);b.ln+=.02*sp*s1(tt*1.1);
  dlK.p[1]+=.0015*br-(dlK.p[1]>DLC+.1?.02*bt*spk:0);dlK.n[1]+=.0015*br-(dlK.n[1]>DLC+.1?.02*bt*spk:0);
  // her eyes go to you first, then her head
  if(L.lookAt&&b.gz>.02){_lv.copy(L.lookAt);L.m.worldToLocal(_lv);const y=Math.atan2(_lv.x-x[0]*.03,Math.max(.25,_lv.z)),p=Math.atan2(1.5-_lv.y,Math.hypot(_lv.x,_lv.z));b.hy+=b.gz*Math.max(-.95,Math.min(.95,y));b.hp+=b.gz*Math.max(-.3,Math.min(.3,p*.8))}
  L.fc.gx=Math.max(-.8,Math.min(.8,(b.hy-(x[7]||0))*2.2));
  for(let i=0;i<DLN;i++){if(first){x[i]=b[DLB[i]]}else dlSp(x,v,i,b[DLB[i]],i>=7&&i<10?(i===8&&spk>.3?.12:.2):i===5||i===6?.1:.3,dt)}
  for(const[s,o]of[['p',DLN],['n',DLN+DLK]]){const h=dlK[s],q=.17-.07*h[18],O=S.o[s],far=Math.hypot(h[0]-x[o],h[1]-x[o+1],h[2]-x[o+2]),cl=far>2.7*q?2.7*q/far:1;   // no faster than an arm moves
    for(let i=0;i<17;i++)if(first)x[o+i]=h[i];else if(i<3||i>8)dlSp(x,v,o+i,i<3?x[o+i]+(h[i]-x[o+i])*cl:h[i],i<3?q:i<12?.17:.1,dt);
    // which way the hand points turns the short way round, eased at both ends
    _dF.set(h[3],h[4],h[5]).normalize();_dN.set(h[6],h[7],h[8]);_dN.addScaledVector(_dF,-_dN.dot(_dF)).normalize();_dQ.setFromRotationMatrix(_fM.makeBasis(_dF,_dN,_fC.crossVectors(_dF,_dN)));
    if(first){O[0].copy(_dQ);O[1].copy(_dQ)}else{const k=1-Math.exp(-dt*2.2/q);O[0].slerp(_dQ,k);O[1].slerp(O[0],k)}_dF.set(1,0,0).applyQuaternion(O[1]);
    // the way there is an arc, round the front of her own body and over the counter's edge, fingertips included
    let hx=x[o],hy=x[o+1]+Math.min(.05,.035*Math.hypot(v[o],v[o+2])),hz=x[o+2];const ax=Math.abs(hx)/.235;if(ax<1)hz=Math.max(hz,hz+(.01+.235*(1-ax*ax)-hz)*sm((hy-.85)/.08)*(1-sm((hy-1.33)/.1)));
    // (still low: up first, close to her, then out over the top)
    let tz=hz+Math.max(0,_dF.z)*.17,lo=DLC+.032-Math.min(hy+_dF.y*.17,hy-.03);if(lo>0&&tz>DLZ-.03){const bk=(tz-DLZ+.03)*sm((lo-.03)/.09);hz-=bk;tz-=bk;hy+=Math.min(lo,.07)*sm((tz-DLZ+.06)/.09)}const Z=S[s];if(!Z||first)S[s]=[hx,hy,hz];else{const k=1-Math.exp(-dt*32);Z[0]+=(hx-Z[0])*k;Z[1]+=(hy-Z[1])*k;Z[2]+=(hz-Z[2])*k}}
  const Q=n=>x[DLB.indexOf(n)],wt=S.w=Math.min(1,(S.w??1)+dt*3);
  if(wt<1)for(const a of S.all)a[3].copy(a[0].quaternion);
  for(const[bn,r,p]of S.all){bn.quaternion.copy(r);if(bn===B.pel)bn.position.copy(p)}
  L.m.getWorldQuaternion(_q0);_q0h.copy(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  const sh=Q('sh'),ln=Q('ln'),lt=Q('lt'),tw=Q('tw');
  // weight on one leg: hips over it, that hip up, the other knee soft, shoulders tipped back the other way
  B.pel.updateWorldMatrix(true,false);_fv.setFromMatrixPosition(B.pel.matrixWorld).addScaledVector(_R,.034*sh).addScaledVector(_U,-.006*Math.abs(sh)).addScaledVector(_F,-.1*Math.max(0,ln)*.5);B.pel.parent.worldToLocal(_fv);B.pel.position.copy(_fv);
  rot(B.pel,_F,.052*sh);rot(B.pel,_U,-.04*sh);for(const s of['p','n']){rot(B.th[s][0],_F,-.052*sh+.036*sh);const k=Math.max(0,s==='p'?-sh:sh)*.1;rot(B.th[s][0],_R,-k);rot(B.ca[s][0],_R,2*k);rot(B.ft[s][0],_R,-k)}
  rot(B.s1,_F,-.036*sh+lt*.4);rot(B.s2,_F,-.034*sh+lt*.6);rot(B.s1,_R,ln*.42);rot(B.s2,_R,ln*.34);rot(B.s3,_R,ln*.24-.014*br);rot(B.s2,_U,tw*.5+.02*sh);rot(B.s3,_U,tw*.5+.02*sh);
  rot(B.cl.p[0],_F,Q('sp')+.01*br);rot(B.cl.n[0],_F,-Q('sn')-.01*br);
  const hy=Q('hy')-tw,hp=Q('hp')-ln*.75,hr=Q('hr');rot(B.neck,_U,hy*.42);rot(B.neck,_R,hp*.42);rot(B.neck,_F,hr*.4);rot(B.head,_U,hy*.58);_dW.copy(_R).applyAxisAngle(_U,hy);rot(B.head,_dW,hp*.58);_dW.copy(_F).applyAxisAngle(_U,hy);rot(B.head,_dW,hr*.6);
  for(const[s,o]of[['p',DLN],['n',DLN+DLK]]){const k=[x[o],x[o+1],x[o+2]];x[o]=S[s][0];x[o+1]=S[s][1];x[o+2]=S[s][2];dlHand(L,B,s,x,o,first?1:1-Math.exp(-dt*9));x[o]=k[0];x[o+1]=k[1];x[o+2]=k[2]}
  if(wt<1){const k=sm(wt);for(const a of S.all){_fQ.copy(a[0].quaternion);a[0].quaternion.copy(a[3]).slerp(_fQ,k)}}
  S.pr=dlK.pr;if(L.twl===undefined)L.twl=L.m.getObjectByName('Towel')||null;if(L.twl)L.twl.visible=!(S.pr&&S.pr.cloth)}
/* where everything she handles is right now: [{n, p, q, flow}] in the world. In a hand it follows the palm, on the counter it stands upright */
A.dlProps=g=>{const L=g&&g.userData.lf,S=L&&L.dl,P=S&&S.pr,out=[];if(!P||L.rx&&!DLM[L.rx.k])return out;const B=rxBones(L);L.m.getWorldQuaternion(_q0h);
  for(const n in P){const h=P[n];if(!h||n==='flow')continue;const o={n,p:new T.Vector3(),q:new T.Quaternion(),hand:typeof h==='string'};
    if(o.hand){const G=gripBones(L,B,h);if(!G)continue;G.hd.updateWorldMatrix(true,false);G.hd.getWorldQuaternion(_q1);_dF.copy(G.f).applyQuaternion(_q1);_dN.copy(G.n).applyQuaternion(_q1);_dU.crossVectors(_dF,_dN).multiplyScalar(h==='p'?-1:1).normalize();
      G.hd.getWorldPosition(o.p).addScaledVector(_dF,n==='cloth'?.07:.08).addScaledVector(_dN,n==='cloth'?.03:.042);_dW.crossVectors(_dU,_dF).normalize();_fM.makeBasis(_dW,_dU,_dF);o.q.setFromRotationMatrix(_fM)}
    else{o.p.set(...h.at);L.m.localToWorld(o.p);o.q.copy(_q0h);if(h.lie)o.q.multiply(_q2.setFromAxisAngle(_dW.set(0,1,0),1.25)).multiply(_q2.setFromAxisAngle(_dW.set(0,0,1),-1.5))}
    if(n==='bottle')o.flow=P.flow?1:0;out.push(o)}return out};

/* the character creator's turntable: drag to turn, focus on the body or the face, a soft floor spot. o.frame(t,dt) runs each frame */
A.preview=(canvas,o={})=>{
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.toneMapping=T.ACESFilmicToneMapping;R.outputColorSpace=T.SRGBColorSpace;
  const S=new T.Scene();S.add(new T.HemisphereLight(0xffe6cc,0x2a1612,1.9));const k=new T.DirectionalLight(0xffe0c0,3.6);k.position.set(1.5,3,3);S.add(k);const rim=new T.DirectionalLight(0xff6a5a,1.6);rim.position.set(-2,2,-2.5);S.add(rim);
  const fill=new T.DirectionalLight(0xc8d8ff,.9);fill.position.set(-2.5,1.4,2.5);S.add(fill);
  {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');if(x){const gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(242,193,78,.55)');gr.addColorStop(.45,'rgba(140,60,40,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const fl=new T.Mesh(new T.PlaneGeometry(1.9,1.9),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.y=.002;S.add(fl)}}
  const cam=new T.PerspectiveCamera(28,1,.05,20);
  const VIEWS={body:[new T.Vector3(0,1.0,4.4),new T.Vector3(0,.9,0)],face:[new T.Vector3(0,1.62,1.25),new T.Vector3(0,1.56,0)],hair:[new T.Vector3(0,1.66,1.6),new T.Vector3(0,1.6,0)],legs:[new T.Vector3(0,.6,2.6),new T.Vector3(0,.5,0)]};
  let g=null,raf=0,last=performance.now(),spin=0,alive=true,yaw=0,yawT=0,user=0,hgt=1,view='body';const cp=VIEWS.body[0].clone(),ct=VIEWS.body[1].clone();
  const size=()=>{const w=canvas.clientWidth||200,h=canvas.clientHeight||300;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};size();
  let drag=null;canvas.style.touchAction='none';
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y0:yawT};canvas.setPointerCapture?.(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;yawT=drag.y0+(e.clientX-drag.x)*.012;user=performance.now()});
  const up=()=>{drag=null};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  const loop=()=>{if(!alive)return;raf=requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
    if(!drag&&now-user>4000){spin+=dt*.5;yawT=Math.sin(spin)*.55}
    yaw+=(yawT-yaw)*Math.min(1,dt*8);
    const V=VIEWS[view]||VIEWS.body,kk=Math.min(1,dt*5),sy=view==='body'?1:hgt;cp.lerp(_v.set(V[0].x,V[0].y*sy,V[0].z),kk);ct.lerp(_v.set(V[1].x,V[1].y*sy,V[1].z),kk);cam.position.copy(cp);cam.lookAt(ct);
    if(g){g.rotation.y=yaw;A.anim(g,0,dt,null)}try{o.frame?.(now/1000,dt,g)}catch(e){}R.render(S,cam)};raf=requestAnimationFrame(loop);
  return{scene:S,get g(){return g},
    set(look){if(g){S.remove(g);g.traverse(x=>{if(x.material&&x.material.dispose)x.material.dispose()})}g=new T.Group();g.userData={};const sd=[...look].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;A.fill(g,{role:null,seed:sd,look,col:null});S.add(g);
      const X=lkDecode(look);hgt=X?(X.g==='f'?.94:1)*(.93+X.ht*.0175):1;return g},
    view(v){view=v},turn(d){yawT+=d;user=performance.now()},
    stop(){alive=false;cancelAnimationFrame(raf);R.dispose()},size}};

A.fill=(g,o)=>{if(A.ok)build(g,o);else if(A.fail)fallback(g,o);else A.wait.push([g,o])};

const _v=new T.Vector3(),_cf={t:0,d:new T.Vector3(),m:new T.Matrix4(),f:new T.Frustum(),s:new T.Sphere(new T.Vector3(),1.3)};
/* the dealers' joints glide: whatever the clips, gestures and looks ask for is followed with a few hundredths of a second of give, so nothing
   snaps or ticks. The asked-for pose is put back before the next frame builds on it */
function glideIn(L){const S=L.gl;if(S)for(const e of S)e[0].quaternion.copy(e[1])}
function glideOut(L,dt){let S=L.gl;if(!S){S=L.gl=[];L.m.traverse(b=>{if(b.isBone&&!/^(sleeve|veil|fveil)/.test(b.name))S.push([b,b.quaternion.clone(),b.quaternion.clone(),/hand|index|middle|ring|pinky|thumb|arm|clavicle/.test(b.name)?.013:.035])});return}
  for(const e of S){e[1].copy(e[0].quaternion);e[2].slerp(e[1],1-Math.exp(-dt/e[3]));e[0].quaternion.copy(e[2])}}
A.anim=(g,speed,dt,cam)=>{const L=g.userData.lf,G=L&&L.G&&L.G.vb&&(window.__hdTier??1)>=0;if(!G)return anim1(g,speed,dt,cam);glideIn(L);const a=L.acc||0,n=L.lod;anim1(g,speed,dt,cam);if(L.lod!==n&&L.lod%3||L.gone)for(const e of L.gl||[])e[0].quaternion.copy(e[2]);else glideOut(L,Math.min(.1,dt+a))};
function anim1(g,speed,dt,cam){
  const L=g.userData.lf;if(!L)return;const now=performance.now();if(L.sty&&A.floats(g))speed=0;   // on a cloud: no steps, just gliding
  let far=false;if(cam){g.getWorldPosition(_v);const d2=_v.distanceToSquared(cam.position),pf=window.__lfPerf;far=d2>(pf?.far2||400);
    // Lowest and Low: people behind the camera or outside the view animate at a third of the rate too
    if(!far&&pf?.slow&&d2>9){if(_cf.t!==now){_cf.t=now;cam.getWorldDirection(_cf.d);_cf.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_cf.f.setFromProjectionMatrix(_cf.m)}
      _cf.s.center.set(_v.x,_v.y+.9,_v.z);far=!_cf.f.intersectsSphere(_cf.s);if(!far){_v.sub(cam.position);far=_v.dot(_cf.d)<-1.5}}
    const f=d2<30;if(f!==L.faceOn){L.faceOn=f;for(const x of L.face)x.visible=f;if(L.coil&&!L.lowC)L.coil.visible=f}
    const nr=d2<(pf?.near1||10)?0:d2<(pf?.near2||30)?1:2;if(nr!==L.nr){L.nr=nr;for(const k in L.lp){const[x,p]=L.lp[k];x.geometry=PP.at(p,nr)}}}   // three distances (P.at in people.js)
  if(far&&(L.lod=(L.lod+1)%3))return void(L.acc=(L.acc||0)+dt);
  dt+=L.acc||0;L.acc=0;
  const run=speed>3.2,mv=speed>.25,talking=!L.rx&&(g.userData.chat||g.userData.bub&&now<g.userData.bubT-3500);
  const want={idle:mv?0:talking?0:1,walk:mv&&!run?1:0,jog:run?1:0,talk:!mv&&talking?1:0},k=Math.min(1,dt*7);
  for(const n in want)L.w[n]+=(want[n]-L.w[n])*k;
  const a=L.act,one=L.one,oneW=one?one.getEffectiveWeight():0;
  const rest=1-oneW;
  // seated at a table: the sitting loops take over from idle and walk
  const sw=L.sitW=(L.sitW||0)+((L.sit?1:0)-(L.sitW||0))*Math.min(1,dt*6),up=1-sw;
  if(sw>.001){for(const[k,w]of[['Sitting_Idle_Loop',1-L.w.talk],['Sitting_Talking_Loop',L.w.talk]]){const ac=a[k];if(!ac)continue;if(!ac.isRunning())ac.play();ac.setEffectiveWeight(sw*rest*w)}}
  else for(const k of['Sitting_Idle_Loop','Sitting_Talking_Loop'])if(a[k]?.isRunning()&&a[k]!==one)a[k].stop();
  if(a.Idle_Loop)a.Idle_Loop.setEffectiveWeight(L.w.idle*rest*up);
  if(a[L.walkK]){a[L.walkK].setEffectiveWeight(L.w.walk*(L.user?rest:1)*up);a[L.walkK].timeScale=Math.max(.6,Math.min(1.6,speed/1.4))*(g.userData.back?-1:1)}
  if(a.Jog_Fwd_Loop){const j=a.Jog_Fwd_Loop,rs=a.Run_Walk_Sync,jw=L.w.jog*(L.user?rest:1)*up;
    // with the walk mixed in the stride is about 2.9 m per loop, so 3.08 m/s at normal speed keeps the feet from sliding
    j.setEffectiveWeight(jw*(rs?RUN_J:1));j.timeScale=rs?Math.max(.8,Math.min(1.6,speed/3.08)):Math.max(.8,Math.min(1.4,speed/3.6));if(g.userData.back)j.timeScale*=-1;
    if(rs){const dj=j.getClip().duration,dw=rs.getClip().duration;rs.setEffectiveWeight(jw*(1-RUN_J));rs.timeScale=j.timeScale*dw/dj;rs.time=j.time/dj*dw}}
  if(a.Idle_Talking_Loop)a.Idle_Talking_Loop.setEffectiveWeight(L.w.talk*rest*up);
  // staff: the occasional gesture over the table (dealing, gathering chips)
  if(g.userData.role&&!L.rq&&g.userData.role!=='dealer'&&!mv&&!one&&now>L.nextG){const k2=g.userData.role==='dealer'?(Math.random()<.6?'Interact':'Idle_Talking_Loop'):'PickUp_Table';const ac=a[k2];
    if(ac){ac.reset();ac.setLoop(k2==='Idle_Talking_Loop'?T.LoopRepeat:T.LoopOnce,1);ac.clampWhenFinished=false;ac.setEffectiveWeight(0);ac.play();L.one=ac;L.oneT=now;L.oneD=Math.min(ac.getClip().duration,k2==='Idle_Talking_Loop'?4:3)*1000}
    L.nextG=now+6000+Math.random()*9000}
  if(one&&L.user){if(mv&&!L.userStop)L.userStop=now;const fin=now-L.oneT,end=L.userStop?(now-L.userStop)/250:fin>L.oneD-250?(fin-(L.oneD-250))/250:0,w=Math.min(1,fin/250)*Math.max(0,1-end);
    one.setEffectiveWeight(w);if(end>=1){one.stop();L.one=null;L.user=false;g.userData.anEnded=true}}
  else if(one){const t=(now-L.oneT)/L.oneD,w=t<.15?t/.15:t>.8?Math.max(0,(1-t)/.2):1;one.setEffectiveWeight(w);if(t>=1){one.stop();L.one=null}}
  for(const k of L.base)if(a[k]&&!a[k].isRunning()){a[k].reset();a[k].setLoop(T.LoopRepeat,Infinity);a[k].clampWhenFinished=false;a[k].play()}
  if(L.eq){for(const[b,q]of L.eq)b.quaternion.copy(q);L.eq=null;L.rb.pel.position.copy(L.ep)}   // undo last frame's emote (emTick)
  if(L.kq){for(const[b,q]of L.kq)b.quaternion.copy(q);L.kq=null;L.rb.pel.position.copy(L.kR.pp)}   // undo last frame's kart pose (kartPose)
  if(L.pq){for(const[b,q]of L.pq)b.quaternion.copy(q);L.pq=null;L.rb.pel.position.copy(L.pp)}   // and the paintball stance (pbPose)
  if(L.aq){for(const[b,q]of L.aq)b.quaternion.copy(q);L.aq=null;L.rb.pel.position.copy(L.ap)}   // and a hop (airPose)
  if(L.hu)hjUndo(L);   // and a stance of The Job (hjPose)
  if(L.sfix)for(const[b,q]of L.sfix)b.quaternion.copy(q);   // the mixer only writes what changed: take last frame's seated turns back first
  L.sfix=null;L.mix.update(dt);
  if(L.kart&&(L.sitW||0)>.01)kartPose(L,L.sitW);
  // the library's idle is a fighter's stance: open the fists, drop the arms closer to the body, bring the feet in
  const own=L.rq&&(!L.rx||DLM[L.rx.k])&&!one,rw=own?0:Math.min(1,(L.w.idle+L.w.talk*.6)*(1-oneW))*up;
  if(L.relax&&rw>.01){for(const [b,q] of L.relax.fing)b.quaternion.slerp(q,.7*rw);
    for(const [b,q,k] of L.relax.tor)b.quaternion.slerp(q,k*rw);   // upright: the library idle leans from the hips
    L.m.getWorldQuaternion(_q0);_ax.set(0,0,1).applyQuaternion(_q0);
    if(!L.relax.dl&&L.relax.head){_ax.set(1,0,0).applyQuaternion(_q0);rotW(L.relax.head,_ax,-.13*rw);for(const b of L.relax.fore)if(b)rotW(b,_ax,.42*rw);_ax.set(0,0,1).applyQuaternion(_q0)}   // eyes ahead, not on the floor
    if(!L.relax.dl)for(const [b,sd] of L.relax.clav)if(b)rotW(b,_ax,-sd*(L.fem?.05:.09)*rw);   // shoulders dropped, not held up
    for(const [b,sd] of L.relax.arms)if(b)rotW(b,_ax,-sd*(L.relax.dl?.16:L.fem?.10:b===L.relax.rt?.06:.11)*rw);
    const dl=L.relax.dl;L.lw=dl?Math.max(0,Math.min(1,(L.lw??1)+(L.rx?-4:2)*dt)):1;const lr=!L.relax.bk&&L.lw>0&&L.relax.legR.length===8&&L.relax.ft.length===4,y0=lr?footLow(L):0;if(lr)relaxLegs(L,rw*L.lw,now,dt);
    for(const [b,sd] of L.relax.legs)if(b)rotW(b,_ax,-sd*(lr?.03+.055*(1-L.lw):dl?.085:.05)*rw);
    if(lr)groundFeet(L,y0);
    if(dl){L.hipC=L.hipC??L.relax.hip;L.hipC+=((L.rx||L.em?0:L.relax.hip)-L.hipC)*Math.min(1,dt*(L.rx?4:1.2));const h=L.hipC*rw;if(L.relax.pel)rotW(L.relax.pel,_ax,.05*h);if(L.relax.sp2)rotW(L.relax.sp2,_ax,-.04*h)}}
  // seated: in a skirt the knees go together, and men's hands rest on their thighs, not in them
  if((L.skirt||!L.fem)&&L.relax&&!L.kart&&!g.userData.role){const w=Math.max(L.sitW||0,one&&/^Sitting_/.test(one.getClip().name)?one.getEffectiveWeight():0);
    if(w>.01){L.m.getWorldQuaternion(_q0);L.sfix=[];const tn=(b,a)=>{if(b){L.sfix.push([b,b.quaternion.clone()]);rotW(b,_ax,a)}};
      if(!L.fem){_ax.set(1,0,0).applyQuaternion(_q0);L.fa=L.fa||['l','r'].map(n=>L.m.getObjectByName('lowerarm_'+n));for(const b of L.fa)tn(b,-.14*w)}
      if(L.skirt){_ax.set(0,1,0).applyQuaternion(_q0);for(const [b,sd] of L.relax.legs)tn(b,-sd*.2*w)}}}
  if(own)dlTick(g,L,now,dt);
  else{if(L.dl)L.dl.w=0;if(L.relax&&L.relax.dl)lifeTick(g,L,now,dt);
  if(L.rx)rxTick(g,L,now)}
  if(L.em)emTick(g,L,now,mv);
  if(!own&&L.relax&&L.relax.dl)gxBlend(L,rxBones(L),now);
  // dealers blink both eyes every few seconds (now and then a double blink), using the wink lids; a wink takes precedence
  if(L.wk){const W=L.wk.uWk.value;if(!L.bkT||now>L.bkT+450){L.bkT=now+1800+Math.random()*4200;L.bk2=Math.random()<.18}
    const b=k=>{const x=(now-k)/1000;return x<0||x>.16?0:x<.06?x/.06:1-(x-.06)/.1};W.x=Math.max(b(L.bkT),L.bk2?b(L.bkT+260):0);W.y=W.x>0?0:1}
  if(L.fk)ppFace(L,now,dt,talking);else if(L.mor)faceTick(L,now,dt,talking);
  if(L.sty&&!L.pb&&!L.kart)styTick(L,now,dt,speed);
  if(L.hold&&!L.pb)holdTick(L);
  if(L.air)airPose(L);
  if(L.pb)pbPose(L,g);else if(L.hs)hjPose(L,g,dt,now);
  if(L.tw||L.tk)turnTick(L,dt);
  if(L.vb)brideTick(g,L,now,dt)};
const _q0=new T.Quaternion(),_q1=new T.Quaternion(),_q2=new T.Quaternion(),_ax=new T.Vector3();
const RUN_J=.48;   // the jog's share of the run (the rest is the walk in step): about 16 cm off the ground at most and a 14 cm bounce, from 32 and 24
const _fv=new T.Vector3(),_rx=new T.Vector3();
function footLow(L){let y=1e9;for(const b of L.relax.ft){b.updateWorldMatrix(true,false);_fv.setFromMatrixPosition(b.matrixWorld);if(_fv.y<y)y=_fv.y}return y}
// players' relaxed stance, laid over the idle clip by w: straight legs from the rig's rest pose, and every 9 to 16 s the weight moves to
// the other leg, whose knee softens a little (thigh forward, shin back) for an easy, natural stand
function relaxLegs(L,w,now,dt){const R=L.relax;if(now>R.wlT){R.wlT=now+9000+Math.random()*7000;R.wl=-R.wl}
  R.wlc=(R.wlc??R.wl)+(R.wl-(R.wlc??R.wl))*Math.min(1,dt*1.5);
  for(const[b,q]of R.legR)b.quaternion.slerp(q,w*.95);
  L.m.getWorldQuaternion(_q0);_rx.set(1,0,0).applyQuaternion(_q0);
  // the rig's rest pose has ten degrees of bend in the knees: people stand on straight legs. The resting leg gives a little, its heel up a touch
  const kn=(i,k)=>{const th=R.legR[i?4:0][0],ca=R.legR[i?5:1][0],ft=R.legR[i?6:2][0];rotW(th,_rx,(.075-.10*k)*w);rotW(ca,_rx,(-.145+.17*k)*w);rotW(ft,_rx,(.07-.03*k)*w)};kn(0,Math.max(0,R.wlc));kn(1,Math.max(0,-R.wlc))}
// keep the lowest point of the feet where the clip had it (straightening the legs would push them into the floor)
function groundFeet(L,y0){const p=L.relax.pel;if(!p||!p.parent)return;const d=y0-footLow(L);if(Math.abs(d)<1e-4)return;
  p.updateWorldMatrix(true,false);_fv.setFromMatrixPosition(p.matrixWorld);_fv.y+=d;p.parent.worldToLocal(_fv);p.position.copy(_fv)}
function rotW(b,axis,ang){b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(_q1);_q2.setFromAxisAngle(axis,ang);
  const d=_q1.clone().invert().multiply(_q2).multiply(_q1);b.quaternion.premultiply(d)}
/* ==== The Job: poses (src/js/heist) ====
   LFAV.hj(g, k) lays a stance over the walk and idle clips, in the paintball stance's place and never with it. k is read every frame:
     w   weapon class 'pistol' | 'smg' | 'rifle' | 'shotgun' | null        m   the weapon (a child of g; forward is its -Z, up +Y, origin at the top of the grip)
     gr, gl  where the right and left palm go, in the weapon's space: [x,y,z, qx,qy,qz,qw]. The turn is from a hand held out along the barrel,
             knuckles forward (-Z), thumb up (+Y), palm facing the weapon (right hand: -X, left hand: +X). Left out: the class's own.
     sh  height of the sight line over the origin, bt: how far back the butt is, mz: [x,y,z] of the muzzle (all in the weapon's space; left out: the class's own)
     st  'aim' | 'ready' | 'hip' | 'run' | 'holster' | 'reload' | 'throw' | 'bag' | 'drag' | 'radio' | 'handsup' | 'cower' | 'kneel' | 'tied' | 'prone' |
         'phone' | 'panic' | 'down' | 'revive' | 'dead' | 'carried' | 'free'       (left out: 'ready' with a weapon, 'free' without)
     p   aim up (radians), tw: chest turned from the hips, cr: crouch 0..1, ln: lean -1..1, mv: moving 0..1 (as in the paintball stance)
     t   reload and throw: progress 0..1; dead: seconds since death        v   dead: 0 on the back, 1 face down, 2 on the side, 3 crumpled; tied: 0 kneeling, 1 sitting
     dir dead and hit: where the shot came from, an angle from straight ahead (radians, + = from their left) or [x, z] in the body's frame; hd: 1 = a head shot
     aim 0..1: bag and down with a pistol: raise it          bag: the duffel (a child of g; long axis its Z, origin in its middle)
     hit {part: 'head'|'body'|'arm'|'leg', dir, t: seconds since the hit}: a quarter-second flinch on top of anything
     rag: st 'rag' with j (fifteen joints in the world) and rg (from LFAV.hjRagCap): the bones follow a ragdoll
     talk 0..1: hand to the shoulder mic over any stance that leaves the left hand free
   Changes of stance blend over 0.22 s (the big ones, to the floor and back, over up to 0.6 s). LFAV.hj(g, null) blends back out.
   Whatever lies or kneels is put on the floor by its lowest point (the light copies of its own meshes), so nothing sinks or floats. */
const HJ_N=47,HJ_SL={holster:.36,kneel:.45,tied:.5,cower:.35,prone:.6,down:.5,revive:.4,dead:.16,carried:.3},HJ_FB={rag:1,kneel:1,tied:1,cower:1,prone:1,down:1,dead:1,carried:1};
const _j=[...Array(34)].map(()=>new T.Vector3()),_jq=[...Array(8)].map(()=>new T.Quaternion()),_jE=new T.Euler(),_jM=new T.Matrix4(),_jMi=new T.Matrix4();
const [jA,jB,jC,jD,jE,jG,jH,jP,jT,jX,jY,jZ,jgP,jgF,jgU,jgR,jEye,jcR,jcU,jcF,jSR,jSL,jaF,jaU,jaL,jW,jO,jN1,jN2,jF1,jF2,jQ1,jQ2,jQ3]=_j;
const HJ_NONE={st:'none'};
// the class's own grips: palm x,y,z, fingers (wrist to knuckles), palm normal; sight height, butt, muzzle
const HJ_W={pistol:{r:[.015,-.05,.014, 0,-.3,-.954, -1,0,0],l:[-.024,-.058,.0, .12,-.52,-.85, 1,0,.1],sh:.03,bt:0,mz:[0,.018,-.16],mag:[0,-.125,.03]},
  smg:{r:[.016,-.05,.014, 0,-.3,-.954, -1,0,0],l:[-.004,-.03,-.185, .7,.2,-.68, 0,1,0],sh:.062,bt:.24,mz:[0,.03,-.3],mag:[0,-.15,-.075]},
  rifle:{r:[.016,-.05,.014, 0,-.3,-.954, -1,0,0],l:[-.004,-.014,-.275, .7,.2,-.68, 0,1,0],sh:.066,bt:.3,mz:[0,.034,-.52],mag:[0,-.14,-.085]},
  shotgun:{r:[.016,-.046,.02, 0,-.45,-.893, -1,0,0],l:[-.004,-.012,-.33, .7,.2,-.68, 0,1,0],sh:.045,bt:.3,mz:[0,.03,-.62],mag:[0,-.05,-.2]}};
A.hj=(g,k)=>{const L=g&&g.userData.lf;if(!L||!L.sk||!L.relax)return false;L.hj=k||null;if(k&&!L.hs)hjInit(L);return true};
A.hjLen={dead:1.6};   // after this many seconds a dead body lies still: LFAV.anim need not be called for it any more
A.hjEye=(g,out)=>{const L=g&&g.userData.lf,F=L&&L.fit&&L.fit.eyes;if(!F||!L.rb&&!rxBones(L).head)return null;const h=L.rb.head;h.updateWorldMatrix(true,false);return(out||new T.Vector3()).fromArray(F.p).applyMatrix4(h.matrixWorld)};
A.hjMuzzle=(g,out)=>{const L=g&&g.userData.lf,k=L&&L.hj,m=k&&k.m,W=k&&HJ_W[k.w];if(!m||!W||!m.parent)return null;const o=out||{p:new T.Vector3(),d:new T.Vector3()},z=k.mz||W.mz;m.updateWorldMatrix(true,false);
  o.p.set(z[0],z[1],z[2]).applyMatrix4(m.matrixWorld);o.d.set(0,0,-1).transformDirection(m.matrixWorld);return o};
/* which way to fall: a shot from the front throws them on their back (0), from behind on their face (1), from the side onto the other side (2), a head shot drops them where they stand (3) */
A.hjFall=(dir,head)=>{if(head)return 3;const a=hjAng(dir),c=Math.cos(a);return c>.5?0:c<-.5?1:2};
const hjAng=d=>Array.isArray(d)?Math.atan2(d[0],d[1]):+d||0;
function hjInit(L){const n=L.sk.bones.length,B=rxBones(L),R0=kartRest(L),hd=s=>handBone(B.la[s][0]),sc=L.m.scale.x,bl=n=>{let b=null;L.m.traverse(o=>{if(o.isBone&&o.name===n)b=o});return b};
  const S=L.hs={key:'',st:'none',pst:'none',t0:-1e9,dur:220,has:0,T:Math.random()*9,n,from:new Float32Array(n*4+3),out:new Float32Array(n*4+3),und:new Float32Array(n*4+3),gun:0,gp:new T.Vector3(),gq:new T.Quaternion(),gp0:new T.Vector3(),gq0:new T.Quaternion(),
    P:new Float32Array(HJ_N),P2:new Float32Array(HJ_N),P3:new Float32Array(HJ_N),aw:{p:0,n:0},ht:{p:new Float32Array(10),n:new Float32Array(10)},h0:{p:new Float32Array(10),n:new Float32Array(10)},hh:{p:0,n:0},fy:0,low:0,R0,gc:0,gk:'',pole:{p:new T.Vector3(),n:new T.Vector3()},cw:{p:new Float32Array(11),n:new Float32Array(11)},cu:{p:0,n:0},hh0:{p:0,n:0},g0:0,gs:0,hold:0};
  const G=L.G,lm=G.K.lm;S.u=sc*lm.pel/.95;S.sc=sc;S.l1=(lm.el-lm.sh)*sc;S.l2=(lm.hand-lm.el)*sc;S.hdB={p:hd('p'),n:hd('n')};S.ball=[bl('ball_l'),bl('ball_r')];S.tip=[['thumb_03_l','index_03_l','middle_03_l'],['thumb_03_r','index_03_r','middle_03_r']].map(a=>a.map(bl).filter(Boolean));
  S.fb=[B.pel,B.s1,B.s2,B.s3,B.neck,B.head,...['p','n'].flatMap(s=>[B.cl[s][0],B.ua[s][0],B.la[s][0],S.hdB[s],B.th[s][0],B.ca[s][0],B.ft[s][0]]),...S.ball].filter(Boolean);
  const pf=L.fit||{};S.palm={p:pf['palm_'+(S.hdB.p&&/_l$/.test(S.hdB.p.name)?'l':'r')]?.p||[0,.05,.01],n:pf['palm_'+(S.hdB.n&&/_l$/.test(S.hdB.n.name)?'l':'r')]?.p||[0,.05,.01]};
  S.cls=Uint8Array.from(L.sk.bones.map(b=>/^(pelvis|spine_01)/.test(b.name)?1:/^(spine_02|spine_03|clavicle)/.test(b.name)?2:/^(neck|Head)/.test(b.name)?3:0));S.lw=new Float32Array(4);S.tl=0;S.th=0;
  S.bmI=L.bm.elements.every((v,i)=>Math.abs(v-(i%5?0:1))<1e-6);return S}
const hjGet=(L,a)=>{const bs=L.sk.bones;for(let i=0;i<bs.length;i++)bs[i].quaternion.toArray(a,i*4);L.rb.pel.position.toArray(a,bs.length*4)};
const hjPut=(L,a)=>{const bs=L.sk.bones;for(let i=0;i<bs.length;i++)bs[i].quaternion.fromArray(a,i*4);L.rb.pel.position.fromArray(a,bs.length*4)};
function hjUndo(L){hjPut(L,L.hu);L.hu=null}
const bv=(o,x,y,z)=>o.set(0,0,0).addScaledVector(_R,x).addScaledVector(_U,y).addScaledVector(_F,z);
const wpos=(b,o)=>b.getWorldPosition(o);
// a bone's own right, up and forward as they are now (from how far it has turned from its rest)
function hjFrame(R0,b,r,u,f){b.getWorldQuaternion(_jq[0]).multiply(_jq[1].copy(R0.q.get(b)).invert());r&&r.set(1,0,0).applyQuaternion(_jq[0]);u&&u.set(0,1,0).applyQuaternion(_jq[0]);f&&f.set(0,0,1).applyQuaternion(_jq[0])}
/* a two-bone limb along d1 then d2 (world), the joint between them hinged the way it bends in the rest pose (h: the hinge there), so nothing is wrung */
function hjLimb(R0,a,b,c,d1,d2,hx,hy,hz){a.getWorldPosition(_hS);b.getWorldPosition(_hE);jT.copy(_hS).add(d1);aimW(a,_hS,null,_hE,jT,1);
  jX.crossVectors(d1,d2);const s=jX.length()/(d1.length()*d2.length()+1e-9);
  if(s>.12&&(hx||hy||hz)&&R0.q.has(a)){a.getWorldQuaternion(_jq[0]).multiply(_jq[1].copy(R0.q.get(a)).invert());jY.set(hx,hy,hz).applyQuaternion(_jq[0]);jZ.copy(d1).normalize();
    jY.addScaledVector(jZ,-jY.dot(jZ)).normalize();jX.addScaledVector(jZ,-jX.dot(jZ)).normalize();const an=Math.atan2(jZ.dot(jH.crossVectors(jY,jX)),jY.dot(jX));rotW(a,jZ,an*sm((s-.12)/.25))}
  b.getWorldPosition(_hE);c.getWorldPosition(_hH);jT.copy(_hE).add(d2);aimW(b,_hE,null,_hH,jT,1)}
function hjIK(R0,a,b,c,tgt,pole,hx,hy,hz){a.getWorldPosition(_hS);b.getWorldPosition(_hE);c.getWorldPosition(_hH);const l1=_hS.distanceTo(_hE),l2=_hE.distanceTo(_hH);_hD.subVectors(tgt,_hS);const d=Math.max(.02,Math.min(_hD.length(),(l1+l2)*.997)),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _hD.normalize();_hP.copy(pole).addScaledVector(_hD,-pole.dot(_hD)).normalize();jQ1.copy(_hD).multiplyScalar(x).addScaledVector(_hP,h);jQ2.copy(_hD).multiplyScalar(d).sub(jQ1);hjLimb(R0,a,b,c,jQ1,jQ2,hx,hy,hz)}
const hjArm=(S,B,s,tgt,pole)=>hjIK(S.R0,B.ua[s][0],B.la[s][0],S.hdB[s],tgt,pole,0,s==='p'?-1:1,0);
/* a hand turned so its fingers run along F and its palm faces N (world); the forearm takes half of the twist. Then the fingers: c closes them, tr keeps the first one straighter */
function hjHand(L,S,B,s,F,N){const G=gripBones(L,B,s);if(!G)return;const hd=G.hd,la=B.la[s][0];jA.copy(F).normalize();jB.copy(N).addScaledVector(jA,-N.dot(jA)).normalize();
  _m1.makeBasis(jA,jB,jC.crossVectors(jA,jB));_m2.makeBasis(G.f,G.n,jD.crossVectors(G.f,G.n));_qA.setFromRotationMatrix(_m1).multiply(_qB.setFromRotationMatrix(_m2).invert());
  hd.getWorldQuaternion(_qB);la.getWorldPosition(_hE);hd.getWorldPosition(_hH);jD.subVectors(_hH,_hE).normalize();_jq[2].copy(_qA).multiply(_qB.invert());let tw=2*Math.atan2(_jq[2].x*jD.x+_jq[2].y*jD.y+_jq[2].z*jD.z,_jq[2].w);if(tw>Math.PI)tw-=2*Math.PI;if(tw<-Math.PI)tw+=2*Math.PI;
  rotW(la,jD,Math.max(-1.3,Math.min(1.3,tw*.5)));hd.parent.getWorldQuaternion(_qB).invert();hd.quaternion.copy(_qB.multiply(_qA))}
function hjFing(L,B,s,c,tr){const G=gripBones(L,B,s);if(!G)return;const sd=s==='p'?1:-1;G.hd.getWorldQuaternion(_jq[3]);jA.copy(G.f).applyQuaternion(_jq[3]);jB.copy(G.n).applyQuaternion(_jq[3]);jC.crossVectors(jA,jB).normalize();
  for(const f in G.by)G.by[f].forEach((b,j)=>{if(!b)return;const r=G.rest.get(b);if(r)b.quaternion.copy(r);if(f==='thumb'){if(j===0)rotW(b,jA,sd*.5*c);else rotW(b,jC,.3*c)}else rotW(b,jC,([.85,1.1,.75][j]||0)*c*(f==='index'?1-(tr||0):1))})}
/* the lowest point of the body over its group's floor, from the far copies of its own meshes (a few hundred points) */
function hjLow(L,g,S){g.updateWorldMatrix(true,false);L.m.updateMatrixWorld(true);const sk=L.sk;sk.update();const M=sk.boneMatrices,be=S.bmI?null:L.bm.elements,C=S.cls,lw=S.lw.fill(1e9);let low=1e9;
  for(const k in L.lp){if(k==='hair'||k==='brows')continue;const[ms,pr]=L.lp[k];if(!ms.visible||!pr||!pr.far)continue;const ge=pr.far,P=ge.attributes.position.array,J=ge.attributes.skinIndex.array,W=ge.attributes.skinWeight.array;
    let V=pr.hjv;if(!V){const ix=ge.index.array,m=new Uint8Array(P.length/3),o=[];for(let i=0;i<ix.length;i++)if(!m[ix[i]]){m[ix[i]]=1;o.push(ix[i])}V=pr.hjv=Uint16Array.from(o)}
    for(let q=0;q<V.length;q++){const i=V[q];let x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(be){const X=be[0]*x+be[4]*y+be[8]*z+be[12],Y=be[1]*x+be[5]*y+be[9]*z+be[13];z=be[2]*x+be[6]*y+be[10]*z+be[14];x=X;y=Y}
      let wy=0,ws=0,bw=0,bb=0;for(let c=0;c<4;c++){const w=W[i*4+c];if(!w)continue;const j=J[i*4+c],o=j*16;wy+=w*(M[o+1]*x+M[o+5]*y+M[o+9]*z+M[o+13]);ws+=w;if(w>bw){bw=w;bb=j}}if(ws>0){wy/=ws;if(wy<low)low=wy;const c=C[bb];if(wy<lw[c])lw[c]=wy}}}
  const y0=g.matrixWorld.elements[13];for(let i=0;i<4;i++)lw[i]-=y0;return low-y0}
function hjLift(L,d){const p=L.rb.pel;p.getWorldPosition(_fv);_fv.y+=d;p.parent.worldToLocal(_fv);p.position.copy(_fv)}
/* ---- poses of the whole body: 44 numbers. Where the hips are (x, z), how they are turned (yaw, pitch forward, lean, roll about the spine), the spine (forward, twist, side),
   the head (nod, turn, tilt), each leg (thigh and shin as directions in the body's frame: x left, y up, z forward; then the foot: toes down by so much, 9 = flat on the floor),
   each arm (upper arm and forearm as directions, how far the hand is closed), how much each limb is laid on the floor (arms L R, legs L R; a leg below 0: its foot is set on the floor, the knee staying up), and lie: the body is lying, so hips, shoulders and head all come to rest on the floor */
function hjK(o){const P=new Float32Array(HJ_N),s=(i,a)=>{if(a)for(let j=0;j<a.length;j++)P[i+j]=a[j]};
  s(12,[.08,-1,.02, .03,-1,-.04, 9]);s(19,[-.08,-1,.02, -.03,-1,-.04, 9]);s(26,[.14,-.98,.02, .08,-.95,.22, .25]);s(33,[-.14,-.98,.02, -.08,-.95,.22, .25]);
  s(0,o.p);s(2,o.e);s(6,o.s);s(9,o.h);s(12,o.lL);s(19,o.lR);s(26,o.aL);s(33,o.aR);s(40,o.fl);P[46]=o.lie||0;for(let i=0;i<2;i++)if(P[18+i*7]>=8){P[18+i*7]=0;P[44+i]=1}return P}
const hjMir=(P,o)=>{o.set(P);for(let i=0;i<7;i++){o[12+i]=P[19+i];o[19+i]=P[12+i];o[26+i]=P[33+i];o[33+i]=P[26+i]}o[40]=P[41];o[41]=P[40];o[42]=P[43];o[43]=P[42];o[44]=P[45];o[45]=P[44];for(const i of[0,2,4,5,7,8,10,11,12,15,19,22,26,29,33,36])o[i]=-o[i];return o};
// between keys [[t, P], ...]: a smooth curve through them (no stop at a key, no jump in speed)
function hjCurve(K,t,o){const n=K.length;if(t<=K[0][0])return o.set(K[0][1]);if(t>=K[n-1][0])return o.set(K[n-1][1]);let i=0;while(K[i+1][0]<t)i++;
  const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(n-1,i+2)],h=c[0]-b[0],x=(t-b[0])/h,x2=x*x,x3=x2*x,m0=h/(c[0]-a[0]||h),m1=h/(d[0]-b[0]||h);
  for(let j=0;j<HJ_N;j++){const p0=b[1][j],p1=c[1][j],t0=(p1-a[1][j])*m0*(a===b?0:1),t1=(d[1][j]-p0)*m1*(c===d?0:1);o[j]=(2*x3-3*x2+1)*p0+(x3-2*x2+x)*t0+(-2*x3+3*x2)*p1+(x3-x2)*t1}return o}
function hjBody(L,g,S,B,P,opt){const R0=S.R0,u=S.u;for(const b of S.fb)b.quaternion.copy(kLoc(R0,b));
  for(const s of['p','n'])hjFing(L,B,s,P[s==='p'?32:39],0);
  // the hips
  _jq[4].setFromEuler(_jE.set(P[3],P[2],P[4],'YXZ')).multiply(_jq[5].setFromAxisAngle(_jE0,P[5]));_jq[6].copy(_q0).multiply(_jq[4]);
  B.pel.parent.getWorldQuaternion(_jq[7]).invert();B.pel.quaternion.copy(_jq[7]).multiply(_jq[6]).multiply(R0.q.get(B.pel));
  g.getWorldPosition(jP);jP.addScaledVector(_R,P[0]*u).addScaledVector(_F,P[1]*u).addScaledVector(_U,opt&&opt.y!=null?opt.y:S.fy||.9*u);B.pel.parent.worldToLocal(jP);B.pel.position.copy(jP);
  jA.set(1,0,0).applyQuaternion(_jq[6]);jB.set(0,1,0).applyQuaternion(_jq[6]);jC.set(0,0,1).applyQuaternion(_jq[6]);
  rot(B.s1,jA,P[6]*.3);rot(B.s2,jA,P[6]*.35);rot(B.s3,jA,P[6]*.35);for(const b of[B.s1,B.s2,B.s3]){rot(b,jB,P[7]/3);rot(b,jC,P[8]/3)}
  hjFrame(R0,B.s3,jcR,jcU,jcF);rot(B.neck,jcR,P[9]*.4);rot(B.head,jcR,P[9]*.6);rot(B.neck,jcU,P[10]*.4);rot(B.head,jcU,P[10]*.6);rot(B.head,jcF,P[11]);
  ['p','n'].forEach((s,i)=>{const o=12+i*7,th=B.th[s][0],ca=B.ca[s][0],ft=B.ft[s][0];if(!th||!ca||!ft)return;bv(jQ1,P[o],P[o+1],P[o+2]);bv(jQ2,P[o+3],P[o+4],P[o+5]);hjLimb(R0,th,ca,ft,jQ1,jQ2,1,0,0);
    hjFrame(R0,ca,jX,null,null);rot(ft,jX,P[o+6]);const fw=Math.max(0,Math.min(1,P[44+i]));
    if(fw>.001){ft.parent.getWorldQuaternion(_jq[7]).invert();_jq[5].setFromAxisAngle(_jE0,Math.atan2(P[o],Math.abs(P[o+2])+.4)*.6);_jq[7].multiply(_q0).multiply(_jq[5]).multiply(R0.q.get(ft));ft.quaternion.slerp(_jq[7],fw)}});
  ['p','n'].forEach((s,i)=>{const o=26+i*7,ua=B.ua[s][0],la=B.la[s][0],hd=S.hdB[s];if(!ua||!la||!hd)return;bv(jQ1,P[o],P[o+1],P[o+2]);bv(jQ2,P[o+3],P[o+4],P[o+5]);hjLimb(R0,ua,la,hd,jQ1,jQ2,0,i?1:-1,0)})}
const _jE0=new T.Vector3(0,1,0);
/* a foot set on the floor where it is, the knee staying up (w: how much) */
function hjPlant(S,g,th,ca,ft,w){if(w<.01)return;const y0=g.matrixWorld.elements[13];th.getWorldPosition(jN1);ca.getWorldPosition(jN2);ft.getWorldPosition(jG);_jq[4].copy(th.quaternion);_jq[5].copy(ca.quaternion);_jq[6].copy(ft.quaternion);
  jP.copy(jN2).sub(jH.copy(jN1).add(jG).multiplyScalar(.5));if(jP.lengthSq()<1e-4)jP.copy(_U);jH.subVectors(jG,jN1);const yaw=Math.atan2(jH.dot(_R),jH.dot(_F));jG.y=y0+.062*S.u;hjIK(S.R0,th,ca,ft,jG,jP,1,0,0);
  ft.parent.getWorldQuaternion(_jq[7]).invert();ft.quaternion.copy(_jq[7]).multiply(_q0).multiply(_jq[3].setFromAxisAngle(_jE0,yaw)).multiply(S.R0.q.get(ft));
  if(w<1){_qA.copy(th.quaternion);th.quaternion.slerpQuaternions(_jq[4],_qA,w);_qA.copy(ca.quaternion);ca.quaternion.slerpQuaternions(_jq[5],_qA,w);_qA.copy(ft.quaternion);ft.quaternion.slerpQuaternions(_jq[6],_qA,w)}}
/* a limb laid on the floor: each joint at its own height over it, the limb keeping its heading (w: how much) */
function hjLay(S,g,a,b,c,r1,r2,w,hx,hy,hz){if(w<.01)return;const y0=g.matrixWorld.elements[13];a.getWorldPosition(_hS);b.getWorldPosition(_hE);c.getWorldPosition(_hH);const l1=_hS.distanceTo(_hE),l2=_hE.distanceTo(_hH);
  const lay=(o,p,q,l,r)=>{o.subVectors(q,p);const y=Math.max(-1,Math.min(1,(y0+r-p.y)/l)),h=Math.hypot(o.x,o.z)||1e-6,k=Math.sqrt(1-y*y)/h;o.set(o.x*k,y,o.z*k)};
  lay(jQ1,_hS,_hE,l1,r1);jQ3.copy(_hS).addScaledVector(jQ1,l1);lay(jQ2,jQ3,_hH,l2,r2);
  jN1.subVectors(_hE,_hS).normalize().lerp(jQ1,w).normalize();jN2.subVectors(_hH,_hE).normalize().lerp(jQ2,w).normalize();hjLimb(S.R0,a,b,c,jN1,jN2,hx,hy,hz)}
const HJ_P={stand:hjK({}),
  kneel:hjK({aL:[.8,.3,.1, -.5,.8,-.2, .2],aR:[-.8,.3,.1, .5,.8,-.2, .2],e:[0,.02,0,0],s:[.05,0,0],h:[.22,0,0],lL:[.1,-1,.05, .02,-.1,-1, 1.15],lR:[-.1,-1,.05, -.02,-.1,-1, 1.15]}),
  tied:hjK({e:[0,.14,0,0],s:[.32,0,0],h:[.5,0,0],lL:[.13,-.42,.9, .0,-.03,-1, 1.25],lR:[-.13,-.42,.9, 0,-.03,-1, 1.25]}),
  tied1:hjK({p:[0,-.12],e:[0,-.18,0,0],s:[.62,0,0],h:[.5,0,0],lL:[.15,.52,.84, .03,-.82,.57, 9],lR:[-.15,.5,.85, -.03,-.8,.6, 9]}),
  cower:hjK({p:[0,-.1],e:[0,.5,0,0],s:[1.0,0,0],h:[.25,0,0],lL:[.2,.14,.97, 0,-.93,-.36, 9],lR:[-.2,.14,.97, 0,-.93,-.36, 9]}),
  prone:hjK({lie:1,p:[0,-.12],e:[0,1.5708,0,0],s:[-.06,0,0],h:[-.08,.8,0],aL:[.7,-.1,.7, -.5,.1,.85, .2],aR:[-.7,-.1,.7, .5,.1,.85, .2],lL:[.14,-.03,-.99, .1,-.02,-1, 1.25],lR:[-.14,-.03,-.99, -.1,-.02,-1, 1.25],fl:[0,0,1,1]}),
  down:hjK({fl:[0,0,1,-1],p:[0,-.1],e:[0,-.95,0,.3],s:[.62,0,0],h:[.42,-.1,0],aL:[.75,-.3,-.6, -.4,.0,.9, .3],lL:[.25,-.07,.96, .1,-.08,.99, .3],lR:[-.16,.5,.85, -.04,-.85,.52, 9],aR:[-.3,-.75,.58, .55,-.3,.78, .4]}),
  carried:hjK({e:[0,1.45,0,0],s:[1.1,0,.05],h:[.5,0,0],lL:[.08,-.92,-.38, .05,-.99,.1, .6],lR:[-.1,-.95,-.3, -.05,-.98,.2, .6],aL:[.15,-.6,.78, .05,-.9,.4, .2],aR:[-.15,-.65,.75, -.1,-.92,.38, .2]})};
/* the falls: each a row of poses through which the body goes, the lowest point of it always on the floor. 0 thrown on the back, 1 forward on the face,
   2 over onto the left side (mirrored for the right), 3 the legs give way and it folds up where it stood */
const HJ_D=[
 [[0,HJ_P.stand],
  [.2,hjK({p:[0,-.04],e:[0,-.1,0,0],s:[-.12,0,0],h:[-.2,0,0],lL:[.1,-.93,.36, .05,-.88,-.47, 9],lR:[-.1,-.95,.3, -.05,-.9,-.43, 9],aL:[.3,-.9,.3, .2,-.75,.6, .2],aR:[-.3,-.9,.3, -.2,-.75,.6, .2]})],
  [.46,hjK({p:[0,-.22],e:[0,-.5,0,0],s:[.3,0,0],h:[.3,0,0],lL:[.14,.25,.96, .08,-.95,-.3, 9],lR:[-.16,.2,.97, -.08,-.93,-.34, 9],aL:[.45,-.6,.66, .3,-.35,.89, .15],aR:[-.45,-.6,.66, -.3,-.35,.89, .15]})],
  [.72,hjK({p:[0,-.42],e:[0,-1.35,0,0],s:[.15,0,0],h:[.25,0,0],lL:[.16,.38,.9, .08,-.93,.3, 0],lR:[-.2,.26,.94, -.1,-.85,.5, 0],aL:[.6,-.2,.77, .45,.1,.89, .1],aR:[-.6,-.15,.78, -.35,.15,.92, .1]})],
  [.88,hjK({p:[0,-.45],e:[0,-1.62,0,0],s:[-.05,0,0],h:[-.2,.1,0],lL:[.15,.2,.97, .1,-.5,.86, .2],lR:[-.25,.22,.94, -.1,-.75,.65, .1],aL:[.75,-.05,.66, .6,.05,.8, .15],aR:[-.7,-.05,.7, -.3,.05,.95, .15]})],
  [1.18,hjK({lie:1,p:[0,-.46],e:[0,-1.5708,0,.06],s:[-.04,.05,0],h:[-.1,.5,0],lL:[.15,-.06,.99, .12,-.03,.99, .5],lR:[-.3,.16,.94, -.05,-.3,.95, .2],aL:[.8,-.15,.58, .62,-.05,.78, .3],aR:[-.75,-.2,.63, -.2,-.02,.98, .3],fl:[1,1,1,-1]})]],
 [[0,HJ_P.stand],
  [.2,hjK({p:[0,.03],e:[0,.18,0,0],s:[.3,0,0],h:[.3,0,0],lL:[.1,-.9,.42, .05,-.85,-.52, 9],lR:[-.1,-.92,.38, -.05,-.88,-.48, 9],aL:[.25,-.9,.35, .15,-.6,.78, .2],aR:[-.25,-.9,.35, -.15,-.6,.78, .2]})],
  [.45,hjK({p:[0,.12],e:[0,.5,0,0],s:[.35,0,0],h:[.2,0,0],lL:[.12,-.98,.15, .04,-.12,-.99, 1],lR:[-.12,-.98,.18, -.04,-.14,-.99, 1],aL:[.3,-.6,.74, .15,-.35,.92, .15],aR:[-.3,-.6,.74, -.15,-.35,.92, .15]})],
  [.72,hjK({p:[0,.42],e:[0,1.4,0,0],s:[.1,0,0],h:[-.3,.3,0],lL:[.13,-.15,-.98, .08,.12,-.99, 1.1],lR:[-.13,-.15,-.98, -.1,.3,-.95, 1.1],aL:[.6,-.2,.77, .25,-.1,.96, .15],aR:[-.65,-.25,.7, -.3,-.1,.95, .15]})],
  [.88,hjK({p:[0,.45],e:[0,1.62,0,0],s:[.02,0,0],h:[-.1,.6,0],lL:[.13,-.05,-.99, .1,.02,-1, 1.2],lR:[-.14,-.05,-.99, -.12,.08,-.99, 1.2],aL:[.68,-.15,.72, .1,-.06,.99, .2],aR:[-.8,-.15,.55, -.45,-.06,.89, .2]})],
  [1.18,hjK({lie:1,p:[0,.45],e:[0,1.5708,0,-.05],s:[0,-.06,0],h:[0,.85,0],lL:[.13,-.03,-.99, .1,-.02,-1, 1.25],lR:[-.2,-.03,-.98, -.3,-.02,-.95, 1.25],aL:[.72,-.12,.68, -.15,-.04,.99, .3],aR:[-.9,-.12,.4, -.6,-.04,.8, .3],fl:[1,1,1,1]})]],
 [[0,HJ_P.stand],
  [.2,hjK({p:[.04,0],e:[0,0,-.18,0],s:[0,0,-.15],h:[0,0,.2],lL:[.16,-.9,.4, .08,-.85,-.5, 9],lR:[-.02,-.93,.36, .02,-.9,-.44, 9],aL:[.5,-.8,.3, .3,-.8,.5, .2],aR:[-.3,-.9,.3, -.1,-.75,.65, .2]})],
  [.46,hjK({p:[.25,0],e:[0,.1,-.75,0],s:[.2,0,.2],h:[.1,0,.3],lL:[.3,-.55,.78, -.2,-.8,-.55, 0],lR:[.05,-.75,.66, -.25,-.85,-.45, 0],aL:[.7,-.6,.4, .6,-.5,.62, .15],aR:[-.2,-.8,.55, .2,-.6,.77, .15]})],
  [.72,hjK({p:[.5,0],e:[0,.1,-1.45,.1],s:[.2,0,.1],h:[.1,0,.25],lL:[-.75,-.05,.66, -.7,-.03,-.71, .4],lR:[-.6,.15,.78, -.85,-.1,-.5, .4],aL:[.3,-.2,.93, .7,-.1,.7, .15],aR:[-.1,-.3,.95, .4,-.5,.77, .15]})],
  [.88,hjK({p:[.54,0],e:[0,.05,-1.62,.2],s:[.22,0,-.1],h:[.15,0,-.3],lL:[-.78,-.04,.62, -.72,-.02,-.69, .5],lR:[-.57,-.02,.82, -.86,-.08,-.5, .5],aL:[.2,-.12,.97, .66,-.05,.75, .2],aR:[-.2,-.45,.87, .38,-.55,.74, .2]})],
  [1.18,hjK({lie:1,p:[.55,0],e:[0,0,-1.5708,.28],s:[.25,0,-.2],h:[.2,0,-.55],lL:[-.8,-.04,.6, -.72,-.02,-.69, .5],lR:[-.55,-.1,.83, -.86,-.08,-.5, .5],aL:[.15,-.12,.98, .65,-.05,.76, .3],aR:[-.25,-.55,.8, .35,-.55,.76, .3],fl:[1,0,1,.9]})]],
 [[0,HJ_P.stand],
  [.17,hjK({e:[0,.05,0,0],s:[.25,0,0],h:[.45,0,.1],lL:[.2,-.75,.63, .1,-.7,-.7, 9],lR:[-.2,-.78,.6, -.1,-.72,-.68, 9],aL:[.2,-.97,.1, .1,-.98,.15, .3],aR:[-.2,-.97,.1, -.1,-.98,.15, .3]})],
  [.4,hjK({p:[0,-.05],e:[0,-.05,.05,0],s:[.5,0,.1],h:[.6,0,.15],lL:[.28,-.2,.94, .1,-.35,-.93, 1],lR:[-.28,-.25,.93, -.1,-.3,-.95, 1],aL:[.25,-.95,.2, .1,-.9,.4, .3],aR:[-.25,-.95,.2, -.1,-.9,.4, .3]})],
  [.72,hjK({p:[.05,-.25],e:[0,-.9,.2,-.2],s:[.2,0,0],h:[.2,.2,0],lL:[.2,.2,.96, -.2,-.6,-.77, .8],lR:[-.5,.05,.86, -.4,-.35,-.85, .8],aL:[.5,-.6,.6, .3,-.4,.86, .2],aR:[-.6,-.55,.58, -.45,-.4,.8, .2]})],
  [.9,hjK({p:[.08,-.36],e:[0,-1.6,0,-.3],s:[-.04,.15,0],h:[-.15,-.4,0],lL:[-.2,.14,.97, -.55,-.12,-.82, .9],lR:[-.68,.05,.73, -.55,-.06,-.83, .9],aL:[.42,-.2,.88, -.3,.2,.93, .25],aR:[-.8,-.15,.55, -.65,-.1,.75, .25]})],
  [1.18,hjK({lie:1,p:[.08,-.38],e:[0,-1.5708,0,-.3],s:[-.04,.2,0],h:[-.1,-.5,0],lL:[-.25,.12,.96, -.6,-.12,-.79, .9],lR:[-.7,.03,.71, -.55,-.05,-.83, .9],aL:[.38,-.15,.92, -.7,.3,.65, .3],aR:[-.85,-.15,.5, -.7,-.05,.7, .3],fl:[0,1,0,0]})]]];
for(const K of HJ_D)K.push([K[K.length-1][0]+.5,K[K.length-1][1]]);
function hjFlinch(L,S,B,k){const h=k.hit;if(!h||!(h.t>=0)||h.t>.4)return;const e=1.35*(h.t<.05?h.t/.05:Math.pow(1-(h.t-.05)/.35,2)),a=hjAng(h.dir),sx=Math.sin(a),sd=sx>=0?'p':'n',q=sx>=0?1:-1;
  bv(jA,-sx,0,-Math.cos(a));jB.crossVectors(_U,jA).normalize();   // pushed along jA: turning about jB tips the top of the body that way
  if(h.part==='head'){rot(B.neck,jB,.16*e);rot(B.head,jB,.3*e);rot(B.s3,jB,.07*e);rot(B.head,_U,-q*.12*e)}
  else if(h.part==='arm'){rot(B.cl[sd][0],_U,q*.22*e);rot(B.ua[sd][0],_U,q*.45*e);rot(B.s3,_U,q*.16*e);rot(B.s2,jB,.05*e)}
  else if(h.part==='leg'){rot(B.th[sd][0],_R,-.34*e);rot(B.ca[sd][0],_R,.62*e);rot(B.ft[sd][0],_R,-.26*e);rot(B.s1,_F,q*.08*e);rot(B.s1,_R,.1*e);B.pel.position.y-=.035*e/(S.sc||1)}
  else{rot(B.s2,jB,.12*e);rot(B.s3,jB,.13*e);rot(B.s3,_U,q*.2*e);rot(B.head,jB,-.1*e);rot(B.cl.p[0],_F,.08*e);rot(B.cl.n[0],_F,-.08*e)}}
// the hands on (or over) the head: up and back from the middle of the head, so far apart
function hjOnHead(L,S,B,up,back,ap,px,py,pz,cu){hjFrame(S.R0,B.head,jcR,jcU,jcF);B.head.getWorldPosition(jW);const sc=S.sc;
  for(const s of['p','n']){const q=s==='p'?1:-1;jG.copy(jW).addScaledVector(jcU,up*sc).addScaledVector(jcF,-back*sc).addScaledVector(jcR,q*ap*sc);jP.copy(_R).multiplyScalar(q*px).addScaledVector(_U,py).addScaledVector(_F,pz);hjArm(S,B,s,jG,jP);
    jF1.copy(jcR).multiplyScalar(-q*.75).addScaledVector(jcU,.5).addScaledVector(jcF,-.2);jF2.copy(jcU).multiplyScalar(-.7).addScaledVector(jcF,.6).addScaledVector(jcR,-q*.2);hjHand(L,S,B,s,jF1,jF2);hjFing(L,B,s,cu,0)}}
function hjFull(L,g,S,B,k,st,dt){const R0=S.R0,u=S.u,T=S.T,P=S.P;let t=0,moving=0;if(L.em)emEnd(g,L);
  if(st==='dead'){t=Math.max(0,k.t||0);const v=Math.max(0,Math.min(3,k.v|0)),K=HJ_D[v],a=hjAng(k.dir),mir=Math.sin(a)>1e-4;hjCurve(K,t,S.P2);hjCurve(K,t-.07,S.P3);for(let i=26;i<40;i++)S.P2[i]=S.P3[i];hjCurve(K,t-.04,S.P3);for(let i=9;i<12;i++)S.P2[i]=S.P3[i];
    if(mir)hjMir(S.P2,P);else P.set(S.P2);const wr=x=>Math.atan2(Math.sin(x),Math.cos(x)),yd=Math.max(-.7,Math.min(.7,v===0?wr(a):v===1?wr(a+Math.PI):v===2?wr(a+Math.PI-(mir?-1:1)*Math.PI/2):0))*sm(t/.45);
    if(yd){_q0.premultiply(_jq[4].setFromAxisAngle(_U,yd));_R.set(1,0,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0)}moving=t<A.hjLen.dead+.25}
  else P.set(HJ_P[st==='tied'&&(k.v|0)===1?'tied1':st]);
  if(st==='cower'){const q=Math.sin(T*23)*.012+Math.sin(T*31)*.008;P[6]+=q;P[9]+=q*2}
  if(S.gk!==S.key){S.tl=S.th=0}
  const still=!moving&&S.gc>0&&S.gk===S.key;S.gc=still?S.gc-1:8;S.gk=S.key;
  hjBody(L,g,S,B,P,st==='carried'?{y:0}:null);
  if(st==='down'){   // the back leans until the shoulder is one upper arm over the floor, so the elbow can take the weight
    if(S.dn==null){let lo=-1.4,hi=-.55;const want=S.l1*.9+.05*u;for(let i=0;i<7;i++){const m=(lo+hi)/2;P[3]=m;hjBody(L,g,S,B,P,{y:.11*u});B.ua.p[0].getWorldPosition(jG);if(jG.y-g.matrixWorld.elements[13]>want)hi=m;else lo=m}S.dn=(lo+hi)/2}
    P[3]=S.dn;hjBody(L,g,S,B,P,null)}
  // lying: tipped about the hips until hips and shoulders both rest, then the head let down (found over a few frames, kept after)
  const lie=Math.max(0,Math.min(1,P[46]));
  if(lie>.01){B.pel.getWorldPosition(jG);B.neck.getWorldPosition(jH);jH.sub(jG);const lv=Math.hypot(jH.x,jH.z);if(lv>.12){jH.y=0;jH.normalize();jZ.crossVectors(_U,jH);S.tx=lv;rot(B.pel,jZ,S.tl*lie);rot(B.neck,jZ,S.th*lie*.5);rot(B.head,jZ,S.th*lie*.5)}}
  // hands where they belong on the body, then the floor under its lowest point, then what lies on the floor laid down, and the floor again
  const y0=g.matrixWorld.elements[13];let again=0;
  if(st==='kneel')hjOnHead(L,S,B,.075,.085,.07,.95,.1,-.25,.25);
  else if(st==='cower')hjOnHead(L,S,B,.1,.03,.085,.8,-.5,.3,.3);
  else if(st==='prone')hjOnHead(L,S,B,.07,.09,.075,1,.25,0,.2);
  else if(st==='tied'){hjFrame(R0,B.pel,jcR,jcU,jcF);B.pel.getWorldPosition(jW);for(const s of['p','n']){const q=s==='p'?1:-1;jG.copy(jW).addScaledVector(jcU,.1*u).addScaledVector(jcF,-.125*u).addScaledVector(jcR,q*.032*u);jP.copy(jcR).multiplyScalar(q*.8).addScaledVector(jcF,-.6);hjArm(S,B,s,jG,jP);
      jF1.copy(jcU).multiplyScalar(-.8).addScaledVector(jcR,-q*.5).addScaledVector(jcF,-.2);jF2.copy(jcF).multiplyScalar(1).addScaledVector(jcR,-q*.3);hjHand(L,S,B,s,jF1,jF2);hjFing(L,B,s,.55,0)}}
  else if(st==='down'&&(k.w!=='pistol'||!k.m)){hjFrame(R0,B.s1,jcR,jcU,jcF);B.s1.getWorldPosition(jW);jG.copy(jW).addScaledVector(jcF,.125*u).addScaledVector(jcR,-.04*u).addScaledVector(jcU,.03*u);jP.copy(jcR).multiplyScalar(-.8).addScaledVector(jcU,-.5);hjArm(S,B,'n',jG,jP);
    jF1.copy(jcR).multiplyScalar(.9).addScaledVector(jcU,-.3);hjHand(L,S,B,'n',jF1,jF2.copy(jcF).negate());hjFing(L,B,'n',.3,0)}
  if(st!=='carried'&&!still){const la=hjLow(L,g,S),lw=S.lw,lc=Math.min(lw[1],lw[2],lw[3]),d=-(la+(lc-la)*lie);hjLift(L,d);S.fy=(S.fy||.9*u)+d;   // lying: the trunk and the head decide, the limbs are laid down after. S.fy: the hips' height; S.f2: what laying the limbs adds
    if(lie>.5&&S.tx){const e=(lw[2]-lw[1])/S.tx,h=lw[3]<1e8?(lw[3]-Math.min(lw[1],lw[2]))/(.16*u):0;S.tl=Math.max(-.6,Math.min(.6,S.tl+.7*e));S.th=Math.max(-.7,Math.min(.7,S.th+.6*h));if(Math.abs(e)>.006||Math.abs(h)>.02)S.gc=8}}
  ['p','n'].forEach((s,i)=>{if(P[40+i]>.01){hjLay(S,g,B.ua[s][0],B.la[s][0],S.hdB[s],.05*u,.032*u,P[40+i],0,i?1:-1,0);again=1}if(P[42+i]>.01){hjLay(S,g,B.th[s][0],B.ca[s][0],B.ft[s][0],.065*u,.05*u,P[42+i],1,0,0);again=1;
      const bl=S.ball[i],ft=B.ft[s][0];if(bl){ft.getWorldPosition(jG);bl.getWorldPosition(jH);const need=y0+.03*u-jH.y;if(need>0){jH.sub(jG);const ln=jH.length();jZ.crossVectors(jH,_U);if(jZ.lengthSq()>1e-6){jZ.normalize();rotW(ft,jZ,Math.min(1.2,Math.asin(Math.min(1,need/ln)))*P[42+i])}}}}else if(P[42+i]<-.01){hjPlant(S,g,B.th[s][0],B.ca[s][0],B.ft[s][0],Math.min(1,-P[42+i]));again=1}});
  if(st==='down'){   // the left elbow on the floor, the forearm along it
    const ua=B.ua.p[0],la=B.la.p[0],hd=S.hdB.p;ua.getWorldPosition(_hS);const h=Math.max(-1,Math.min(1,(y0+.05*u-_hS.y)/S.l1)),r=Math.sqrt(1-h*h);bv(jN1,.75,0,-.66).multiplyScalar(r).addScaledVector(_U,h);
    bv(jN2,-.42,0,.9).normalize().addScaledVector(_U,-.06);hjLimb(R0,ua,la,hd,jN1,jN2,0,-1,0);bv(jF1,-.4,0,.9);hjHand(L,S,B,'p',jF1,jF2.copy(_U).negate());hjFing(L,B,'p',.35,0);again=1}
  if((again||lie>.01)&&st!=='carried'){if(!still){const d=-hjLow(L,g,S);S.f2=d>0?d:d*(1-lie)}hjLift(L,S.f2||0)}else S.f2=0;
  hjFlinch(L,S,B,k);
  if(st==='down'&&k.w==='pistol'&&k.m){const a=k.aim==null?1:k.aim,p=k.p||0,tw=k.tw||0;B.ua.n[0].getWorldPosition(jSR);const c=Math.cos(tw),s=Math.sin(tw);jaF.copy(_F).multiplyScalar(c).addScaledVector(_R,s);jaL.copy(_R).multiplyScalar(c).addScaledVector(_F,-s);
    jH.copy(jaF);jaF.multiplyScalar(Math.cos(p)).addScaledVector(_U,Math.sin(p));jaU.copy(_U).multiplyScalar(Math.cos(p)).addScaledVector(jH,-Math.sin(p));
    jgP.copy(jSR).addScaledVector(jaF,(S.l1+S.l2)*(.55+.4*a)).addScaledVector(jaL,.06*u).addScaledVector(_U,-.16*u*(1-a));jgF.copy(jaF).addScaledVector(_U,-.5*(1-a)).normalize();jgU.copy(jaU);S.gs=1;S.hold=1;S.pole.n.copy(jaL).multiplyScalar(-.7).addScaledVector(_U,-.7)}}
const hjWin=(t,a,b,c,d)=>sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)));
// a hand's place on the weapon → the world: o = [pos, fingers, palm normal] from a grip (9 numbers) or the caller's [x,y,z, quaternion]
function hjAnch(k,W,s,M,P,F,N){const a=s==='n'?k.gr:k.gl,d=s==='n'?W.r:W.l;if(a&&a.length>=7){_jq[2].set(a[3],a[4],a[5],a[6]).normalize();P.set(a[0],a[1],a[2]);F.set(0,0,-1).applyQuaternion(_jq[2]);N.set(s==='n'?-1:1,0,0).applyQuaternion(_jq[2])}
  else{P.set(d[0],d[1],d[2]);F.set(d[3],d[4],d[5]);N.set(d[6],d[7],d[8])}P.applyMatrix4(M);F.transformDirection(M);N.transformDirection(M)}
const hjBasis=(M,p,f,u)=>{jZ.copy(f).normalize().negate();jX.crossVectors(u,jZ).normalize();jY.crossVectors(jZ,jX);return M.makeBasis(jX,jY,jZ).setPosition(p)};
function hjUpper(L,g,S,B,k,st,W,dt){const R0=S.R0,u=S.u,cr=k.cr||0,kk=k.kick||0,p=(k.p||0)+.07*kk,tw=k.tw||0,ln=k.ln||0,t=Math.max(0,Math.min(1,k.t||0)),w=W?k.w:null,long=W&&w!=='pistol',T=S.T,aim=st==='aim',rdy=st==='ready',run=st==='run'||st==='hip',rev=st==='revive';
  const c1=rev?1:cr,mv=rev?0:k.mv||0;
  if(c1>.01&&L.relax.ft.length===4){const y0=footLow(L),q=(a,b)=>(a+(b-a)*mv)*c1;   // as in the paintball stance: still, down on one knee; on the move, both knees deep
    rot(B.th.p[0],_F,.09*c1);rot(B.th.p[0],_R,q(-1.8,-1.25));rot(B.ca.p[0],_R,q(1.86,1.95));rot(B.ft.p[0],_R,q(-.06,-.7));rot(B.th.n[0],_F,-.08*c1);rot(B.th.n[0],_R,q(-.86,-1.25));rot(B.ca.n[0],_R,q(2.34,1.95));rot(B.ft.n[0],_R,q(-.6,-.7));groundFeet(L,y0)}
  // the back and the head
  let fw={aim:.1,ready:.06,run:.14,hip:.14,reload:.1,bag:.08,drag:.58,revive:.62,handsup:-.03,panic:-.05,radio:.03}[st]||0,xt=0,bl=long?(aim?-.22:rdy?-.12:0):0;const pk=aim?1:0,tk=Math.max(st==='radio'?1:0,Math.min(1,k.talk||0));
  if(st==='throw'){const a=hjWin(t,0,.3,.36,.5),b=hjWin(t,.36,.56,.7,.95);xt=-.42*a+.3*b;fw=-.1*a+.22*b}
  rot(B.s1,_R,fw+(rev?.1:.36*cr)-.05*kk);rot(B.s1,_F,ln*.3+(st==='bag'&&!k.bag2?.07:0));rot(B.s2,_F,ln*.24);for(const b of[B.s1,B.s2,B.s3])rot(b,_U,(tw+bl+xt)/3);
  rot(B.s2,_R,-p*.3*pk-.12*cr);rot(B.s3,_R,-p*.35*pk-.1*cr);rot(B.neck,_R,-p*(pk?.15:.25)-.08*cr-fw*.25);rot(B.head,_R,-p*(pk?.2:.35)-.06*cr-fw*.3+(rev||st==='drag'?.5:0));rot(B.head,_U,-bl-xt*.7);
  if(st==='reload'){const a=hjWin(t,.08,.25,.7,.9);rot(B.head,_R,.28*a);rot(B.neck,_R,.1*a)}
  hjFlinch(L,S,B,k);
  // the aim's own forward, left and up; shoulders; chest
  const c=Math.cos(tw),s=Math.sin(tw);jaF.copy(_F).multiplyScalar(c).addScaledVector(_R,s);jaL.copy(_R).multiplyScalar(c).addScaledVector(_F,-s);jO.copy(jaF);   // jO: level forward
  jaF.multiplyScalar(Math.cos(p)).addScaledVector(_U,Math.sin(p));jaU.copy(_U).multiplyScalar(Math.cos(p)).addScaledVector(jO,-Math.sin(p));
  B.ua.n[0].getWorldPosition(jSR);B.ua.p[0].getWorldPosition(jSL);hjFrame(R0,B.s3,jcR,jcU,jcF);B.s3.getWorldPosition(jW);const bu=(L.bust||(L.fem?.03:0));
  const at=(o,b,x,y,z)=>o.copy(b).addScaledVector(jaL,x*u).addScaledVector(_U,y*u).addScaledVector(jO,z*u),dir=(o,x,y,z)=>o.set(0,0,0).addScaledVector(jaL,x).addScaledVector(_U,y).addScaledVector(jO,z).normalize();
  const free=(sd,tg,pole,F,N,cu,wt)=>{const ua=B.ua[sd][0],la=B.la[sd][0],hd=S.hdB[sd];if(wt<.01)return;if(wt<1){_jq[4].copy(ua.quaternion);_jq[5].copy(la.quaternion);_jq[6].copy(hd.quaternion)}hjArm(S,B,sd,tg,pole);if(F)hjHand(L,S,B,sd,F,N);if(cu!=null)hjFing(L,B,sd,cu,0);
    if(wt<1){ua.quaternion.slerpQuaternions(_jq[4],ua.quaternion.clone(),wt);la.quaternion.slerpQuaternions(_jq[5],la.quaternion.clone(),wt);hd.quaternion.slerpQuaternions(_jq[6],hd.quaternion.clone(),wt)}};
  S.pole.n.copy(jaL).multiplyScalar(-.55).addScaledVector(_U,-.85);S.pole.p.copy(jaL).multiplyScalar(.45).addScaledVector(_U,-.9);
  let hold=0,gs=0;
  const slung=()=>{if(!w)return;gs=1;if(long){jgP.copy(jW).addScaledVector(jcF,-.135*u).addScaledVector(jcU,.04*u).addScaledVector(jcR,-.03*u);jgF.copy(jcR).multiplyScalar(.42).addScaledVector(jcU,-.9).addScaledVector(jcF,-.06).normalize();jgU.copy(jcR).multiplyScalar(.9).addScaledVector(jcU,.42)}
    else{const th=B.th.n[0],ca=B.ca.n[0];th.getWorldPosition(jG);ca.getWorldPosition(jH);jgF.subVectors(jH,jG).normalize();hjFrame(R0,th,jA,null,jC);jgP.copy(jG).addScaledVector(jgF,.15*u).addScaledVector(jA,-.098*u).addScaledVector(jC,.01*u);jgU.copy(jC)}};
  if(!w){}
  else if(aim){A.hjEye(g,jEye);gs=1;hold=3;jgF.copy(jaF);jgU.copy(jaU);const sh=k.sh??W.sh;
    if(long){rot(B.cl.n[0],_F,-.2);rot(B.neck,_R,.2);rot(B.head,_R,-.1);rot(B.head,jaF,.17);A.hjEye(g,jEye);jgP.copy(jEye).addScaledVector(jaF,.15*u).addScaledVector(jaU,.02*u-sh).addScaledVector(jaL,-.04*u);S.pole.n.copy(jaL).multiplyScalar(-.42).addScaledVector(_U,-.9);S.pole.p.copy(jaL).multiplyScalar(.22).addScaledVector(_U,-.97)}
    else{jG.copy(jEye).addScaledVector(jaU,-sh).sub(jSR);const b=jG.dot(jaF),rr=(S.l1+S.l2)*.93+.05*u,r=-b+Math.sqrt(Math.max(.01,b*b-jG.lengthSq()+rr*rr));jgP.copy(jEye).addScaledVector(jaU,-sh).addScaledVector(jaF,r);S.pole.n.copy(jaL).multiplyScalar(-.7).addScaledVector(_U,-.7);S.pole.p.copy(jaL).multiplyScalar(.7).addScaledVector(_U,-.7)}}
  else if(rdy){gs=1;hold=3;const a=.61;
    if(long){at(jG,jSR,.045,-.03,.055);dir(jgF,.2,-Math.sin(a),Math.cos(a));dir(jgU,-.1,Math.cos(a),Math.sin(a));jgP.copy(jG).addScaledVector(jgF,(k.bt??W.bt))}
    else{at(jgP,jW,0,-.2,.27+bu);dir(jgF,0,-Math.sin(a),Math.cos(a));dir(jgU,0,Math.cos(a),Math.sin(a))}}
  else if(run){gs=1;const b=Math.sin(T*10.5)*.012*mv;
    if(long){hold=3;at(jgP,jW,-.1,-.14+b,.2+bu);dir(jgF,.62,.72,.28);dir(jgU,-.3,.1,1);S.pole.n.copy(jaL).multiplyScalar(-.8).addScaledVector(_U,-.5).addScaledVector(jO,-.3);S.pole.p.copy(jaL).multiplyScalar(.6).addScaledVector(_U,-.7)}
    else{hold=1;at(jgP,jSR,.03,-.27+b*2,.25);dir(jgF,.05,.6,.8);dir(jgU,0,.8,-.6)}}
  else if(st==='reload'){gs=1;hold=1;
    if(long){at(jgP,jW,-.07,-.1,.27+bu);dir(jgF,.22,.33,.92);dir(jgU,-.38,.88,-.2)}else{at(jgP,jW,-.03,-.03,.3+bu);dir(jgF,.15,.6,.78);dir(jgU,-.35,.75,-.5)}
    // the other hand: off the weapon, the empty magazine out, to the pouch, the full one in, the bolt, and back
    hjBasis(_jM,jgP,jgF,jgU);hjAnch(k,W,'p',_jM,jN1,jF1,jF2);const mg=W.mag,pt=[jN1,jQ3.set(mg[0],mg[1],mg[2]).applyMatrix4(_jM),jG.set(mg[0],mg[1]-.07,mg[2]+.01).applyMatrix4(_jM),null,jE.set(long?-.04:0,long?.02:.035,long?-.03:.03).applyMatrix4(_jM)];
    if(long){B.s2.getWorldPosition(jH);pt[3]=jH.addScaledVector(jcF,(.15+bu)*u).addScaledVector(jcR,.1*u).addScaledVector(jcU,-.02*u)}else{hjFrame(R0,B.pel,jA,jB,jC);B.pel.getWorldPosition(jH);pt[3]=jH.addScaledVector(jA,.17*u).addScaledVector(jB,.08*u).addScaledVector(jC,.06*u)}
    const sq=[[0,0],[.14,1],[.22,2],[.42,3],[.52,3],[.72,2],[.8,1],[.9,4],[1,0]];let i=0;while(i<sq.length-2&&sq[i+1][0]<t)i++;const e=sm((t-sq[i][0])/(sq[i+1][0]-sq[i][0]));jN2.copy(pt[sq[i][1]]).lerp(pt[sq[i+1][1]],e);
    const wm=1-hjWin(t,0,.14,.9,1);dir(jA,-.3,.75,.6);dir(jB,-.9,0,-.3);jF1.lerp(jA,wm).normalize();jF2.lerp(jB,wm).normalize();S.cu.p=1;S.cw.p.set([jN2.x,jN2.y,jN2.z,jF1.x,jF1.y,jF1.z,jF2.x,jF2.y,jF2.z,.55+.3*(1-wm),0])}
  else if(st==='throw'){gs=1;hold=2;if(long){at(jgP,jW,.1,-.3,.2+bu);dir(jgF,-.1,-.55,.8);dir(jgU,0,.83,.55)}else{at(jgP,jSL,.02,-.3,.22);dir(jgF,0,-.5,.85);dir(jgU,0,.85,.5)}}
  else if(st==='bag'){gs=1;if(long){at(jgP,jW,.02,-.2,.17+bu);dir(jgF,.5,-.85,.05);jgU.copy(jO)}
    else{hold=2;const a=Math.min(1,k.aim||0);at(jgP,jSL,.05,-.42,.2);jG.copy(jSL).addScaledVector(jaF,(S.l1+S.l2)*.94).addScaledVector(jaL,-.1*u);jgP.lerp(jG,a);dir(jgF,0,-.8,.6).lerp(jaF,a).normalize();dir(jgU,0,.6,.8).lerp(jaU,a).normalize()}}
  else if(st==='radio'||st==='free'&&0){gs=1;hold=1;if(long){at(jgP,jSR,.02,-.36,.16);dir(jgF,.1,-.85,.5);dir(jgU,0,.5,.85)}else{at(jgP,jSR,-.02,-.5,.1);dir(jgF,0,-.95,.3);dir(jgU,0,.3,.95)}}
  else slung();
  // hands that are not on the weapon
  if(st==='throw'){const a=sm(t/.34),b=sm((t-.34)/.24),cc=sm((t-.58)/.24),wt=hjWin(t,0,.12,.8,1);at(jG,jSR,-.14,.2,-.26);at(jH,jSR,-.04,.34,.48);jG.lerp(jH,b);at(jH,jSR,.12,-.14,.44);jG.lerp(jH,cc);at(jH,jSR,-.05,-.3,.2);jH.lerp(jG,a);
    jP.copy(jaL).multiplyScalar(-.9).addScaledVector(_U,-.3+.5*b).addScaledVector(jO,-.3);dir(jA,0,.6-1.2*cc,.8);dir(jB,.2,-.6,.75);free('n',jH,jP,jA,jB,.75*(1-b),wt)}
  else if(st==='bag'){at(jG,jSR,.0,.15,.17);jP.copy(jaL).multiplyScalar(-.5).addScaledVector(_U,-.85).addScaledVector(jO,.2);dir(jA,.2,.75,-.6);dir(jB,.3,-.2,-.93);free('n',jG,jP,jA,jB,.95,1);
    if(k.bag2){at(jG,jSL,.16,-.5,.02);jP.copy(jaL).multiplyScalar(.6).addScaledVector(_U,-.5).addScaledVector(jO,-.5);dir(jA,.12,-.98,.05);dir(jB,-1,-.1,0);free('p',jG,jP,jA,jB,1.1,1)}}   // the second hangs from the left hand
  else if(st==='drag'){B.pel.getWorldPosition(jH);for(const sd of['p','n']){const q=sd==='p'?1:-1;at(jG,jH,q*.11,-.5,.46);jP.copy(jaL).multiplyScalar(q*.8).addScaledVector(_U,.2).addScaledVector(jO,-.5);dir(jA,0,-.8,.6);dir(jB,-q*.9,0,.3);free(sd,jG,jP,jA,jB,.9,1)}}
  else if(rev){g.getWorldPosition(jH);const b=Math.max(0,Math.sin(T*11.5))*.045;for(const sd of['p','n']){const q=sd==='p'?1:-1;at(jG,jH,q*.035,.33-b,.5);jP.copy(jaL).multiplyScalar(q*.9).addScaledVector(_U,.2).addScaledVector(jO,-.3);dir(jA,-q*.25,-.75,.6);dir(jB,0,-.6,-.8);free(sd,jG,jP,jA,jB,.25,1)}}
  else if(st==='phone'){hjFrame(R0,B.head,jA,jB,jC);B.head.getWorldPosition(jH);jG.copy(jH).addScaledVector(jA,-.115*S.sc).addScaledVector(jB,.0*S.sc).addScaledVector(jC,.0);jP.copy(jaL).multiplyScalar(-.5).addScaledVector(_U,-.8).addScaledVector(jO,.35);
    jF1.copy(jB).multiplyScalar(.85).addScaledVector(jC,-.45);jF2.copy(jA);rot(B.head,jC,.07);free('n',jG,jP,jF1,jF2,.55,1)}
  else if(st==='handsup'||st==='panic'){const pn=st==='panic';for(const sd of['p','n']){const q=sd==='p'?1:-1,tr=Math.sin(T*(19+q*2))*.012+Math.sin(T*29+q)*.008,wv=pn?Math.sin(T*8.5+q*1.3):0;
      jN1.copy(jcR).multiplyScalar(q*(pn?.6:.86)).addScaledVector(jcU,pn?.55+.15*wv:-.12+tr).addScaledVector(jcF,.3);jN2.copy(jcR).multiplyScalar(q*(pn?-.05+.2*wv:.1)).addScaledVector(jcU,.95).addScaledVector(jcF,.2+tr*2+(pn?.25*wv:0));
      hjLimb(R0,B.ua[sd][0],B.la[sd][0],S.hdB[sd],jN1,jN2,0,-q,0);jF1.copy(jcU).addScaledVector(jcF,.15);hjHand(L,S,B,sd,jF1,jcF);hjFing(L,B,sd,.12+(pn?.1:0),0)}
    rot(B.cl.p[0],_F,.1);rot(B.cl.n[0],_F,-.1);rot(B.head,_R,.08)}
  // the shoulder mic
  if(tk>.01&&!(hold&2&&st!=='ready'&&st!=='holster')){if(tk>.5)hold&=~2;jG.copy(jW).addScaledVector(jcU,.14*u).addScaledVector(jcR,.125*u).addScaledVector(jcF,(.085+bu*.3)*u);jP.copy(jaL).multiplyScalar(.75).addScaledVector(_U,-.65);
    jF1.copy(jcR).multiplyScalar(-.8).addScaledVector(jcU,.55);free('p',jG,jP,jF1,jF2.copy(jcF).negate(),.6,tk);rot(B.head,jcU,.3*tk);rot(B.head,jcF,-.14*tk);rot(B.head,jcR,.12*tk)}
  S.gs=gs;S.hold=hold}
/* ---- a ragdoll (src/js/heist/hjrag.js) ---- hjRagCap: where the fifteen joints are in the pose the person is seen in now (world, into J), and how pelvis, chest and head
   sit on them; hjRagPose: every bone follows the joints. A bone keeps its turn to its parent and is only swung to where it has to point, so nothing jumps and nothing is wrung */
const HJ_RQ=[...Array(4)].map(()=>new T.Quaternion());
function hjRagB(J,a,b,lo,hi,q){jA.set(J[a*3]-J[b*3],J[a*3+1]-J[b*3+1],J[a*3+2]-J[b*3+2]).normalize();jB.set(J[hi*3],J[hi*3+1],J[hi*3+2]);if(lo<0)jB.sub(jC.set((J[0]+J[3])/2,(J[1]+J[4])/2,(J[2]+J[5])/2));else jB.sub(jC.set(J[lo*3],J[lo*3+1],J[lo*3+2]));
  jB.addScaledVector(jA,-jB.dot(jA)).normalize();jC.crossVectors(jA,jB);return q.setFromRotationMatrix(_jM.makeBasis(jA,jB,jC))}
A.hjRagCap=(g,J)=>{const L=g&&g.userData.lf;if(!L||!L.sk||!L.relax)return null;if(!L.hs)hjInit(L);const S=L.hs,B=rxBones(L);if(!S||!B.pel||!B.head||!B.s2||!S.hdB.p||!S.hdB.n)return null;g.updateWorldMatrix(true,false);L.m.updateWorldMatrix(false,true);
  const at=(i,b)=>{b.getWorldPosition(jG);jG.toArray(J,i*3)};['p','n'].forEach((s,i)=>{at(i,B.th[s][0]);at(3+i,B.ua[s][0]);at(7+i,B.la[s][0]);at(9+i,S.hdB[s]);at(11+i,B.ca[s][0]);at(13+i,B.ft[s][0])});at(2,B.s2);at(5,B.neck);
  hjFrame(S.R0,B.head,null,jcU,jcF);B.head.getWorldPosition(jG);jG.addScaledVector(jcU,.11*S.u).addScaledVector(jcF,.015*S.u).toArray(J,18);
  const bs=L.sk.bones,R={u:S.u,q:new Float32Array(bs.length*4),op:new T.Quaternion(),oc:new T.Quaternion(),pp:new T.Vector3(),ht:new T.Vector3().copy(jG)};B.head.worldToLocal(R.ht);for(let i=0;i<bs.length;i++)bs[i].quaternion.toArray(R.q,i*4);
  hjRagB(J,0,1,-1,2,HJ_RQ[0]).invert();B.pel.getWorldQuaternion(HJ_RQ[1]);R.op.copy(HJ_RQ[0]).multiply(HJ_RQ[1]);B.pel.getWorldPosition(R.pp).sub(jG.set((J[0]+J[3])/2,(J[1]+J[4])/2,(J[2]+J[5])/2)).applyQuaternion(HJ_RQ[0]);
  hjRagB(J,3,4,2,5,HJ_RQ[0]).invert();B.s3.getWorldQuaternion(HJ_RQ[1]);R.oc.copy(HJ_RQ[0]).multiply(HJ_RQ[1]);return R};
/* turn a hand or foot at its joint until this far point of it is so high above the floor */
function hjUp(b,far,y,w=1){b.getWorldPosition(jG);far.getWorldPosition(jH);jH.sub(jG);const ln=jH.length(),a0=Math.asin(Math.max(-1,Math.min(1,jH.y/ln))),a1=Math.asin(Math.max(-1,Math.min(1,(y-jG.y)/ln)));if(a1<=a0)return;jZ.crossVectors(jH,_U);if(jZ.lengthSq()>1e-6)rotW(b,jZ.normalize(),(a1-a0)*w)}
function hjRagPose(L,k){const ease=Math.min(1,(k.rg.n=(k.rg.n||0)+1)/16),S=L.hs,B=rxBones(L),R=k.rg,J=k.j,bs=L.sk.bones,P=(o,i)=>o.fromArray(J,i*3),wq=(b,q)=>{b.parent.getWorldQuaternion(HJ_RQ[3]).invert();b.quaternion.copy(HJ_RQ[3]).multiply(q)};for(let i=0;i<bs.length;i++)bs[i].quaternion.fromArray(R.q,i*4);
  hjRagB(J,0,1,-1,2,HJ_RQ[0]);jG.copy(R.pp).applyQuaternion(HJ_RQ[0]).add(jH.set((J[0]+J[3])/2,(J[1]+J[4])/2,(J[2]+J[5])/2));B.pel.parent.updateWorldMatrix(true,false);B.pel.parent.worldToLocal(jG);B.pel.position.copy(jG);wq(B.pel,HJ_RQ[0].multiply(R.op));
  // the spine shares what lies between pelvis and chest
  const want=hjRagB(J,3,4,2,5,HJ_RQ[0]).multiply(R.oc);for(const[b,f]of[[B.s1,.34],[B.s2,.5]]){B.s3.getWorldQuaternion(HJ_RQ[1]).invert();HJ_RQ[2].copy(want).multiply(HJ_RQ[1]);if(HJ_RQ[2].w<0)HJ_RQ[2].set(-HJ_RQ[2].x,-HJ_RQ[2].y,-HJ_RQ[2].z,-HJ_RQ[2].w);HJ_RQ[1].identity().slerp(HJ_RQ[2],f);b.getWorldQuaternion(HJ_RQ[2]);wq(b,HJ_RQ[1].multiply(HJ_RQ[2]))}wq(B.s3,want);
  P(jP,6);for(const[b,w]of[[B.neck,.45],[B.head,1]]){B.head.updateWorldMatrix(true,false);jH.copy(R.ht).applyMatrix4(B.head.matrixWorld);b.getWorldPosition(jG);aimW(b,jG,null,jH,jP,w)}
  ['p','n'].forEach((s,i)=>{for(const[a,b,j]of[[B.ua[s][0],B.la[s][0],7],[B.la[s][0],S.hdB[s],9],[B.th[s][0],B.ca[s][0],11],[B.ca[s][0],B.ft[s][0],13]]){a.getWorldPosition(jG);b.getWorldPosition(jH);aimW(a,jG,null,jH,P(jP,j+i),1);a.quaternion.toArray(R.q,bs.indexOf(a)*4)}   // carried on from frame to frame: a leg may end up the other way round
    hjFing(L,B,s,.3,0);   // open hands
    // fingers and toes don't go through the floor
    const hd=S.hdB[s];for(const f of S.tip[i])f.getWorldPosition(jB).y<.02*S.u&&hjUp(hd,f,.02*S.u,ease);
    const bl=S.ball[i],ft=B.ft[s][0];if(bl)hjUp(ft,bl,.05*S.u,ease)});
  for(const b of S.fb){const i=bs.indexOf(b);if(i>=0)b.quaternion.toArray(R.q,i*4)}}
function hjPose(L,g,dt,now){const B=rxBones(L),S=L.hs;if(!S||!B.pel||!B.s3||!B.head)return;const k=L.hj||HJ_NONE,W=HJ_W[k.w]||null,bs=L.sk.bones;
  hjGet(L,S.und);L.hu=S.und;L.m.getWorldQuaternion(_q0);_R.set(1,0,0).applyQuaternion(_q0);_U.set(0,1,0).applyQuaternion(_q0);_F.set(0,0,1).applyQuaternion(_q0);
  const st=L.hj?(k.st==='rag'&&!k.rg?'dead':k.st)||(W?'ready':'free'):'none',key=st+(k.w||'')+(st==='dead'||st==='tied'?k.v|0:''),m=W&&k.m&&k.m.parent?k.m:null;S.T+=dt;
  if(key!==S.key){if(S.has){S.from.set(S.out);S.t0=now;S.dur=(st==='rag'?.02:st==='dead'?HJ_SL.dead:Math.max(HJ_SL[st]||0,HJ_SL[S.st]||0)||.22)*1000;S.gp0.copy(S.gp);S.gq0.copy(S.gq);S.g0=S.gun;S.h0.p.set(S.ht.p);S.h0.n.set(S.ht.n);S.hh0.p=S.hh.p;S.hh0.n=S.hh.n}S.key=key;S.pst=S.st;S.st=st}
  if(!S.has){S.from.set(S.und);S.t0=now;S.dur=220;S.has=1}   // the first frame: in from the clip's pose
  const fb=HJ_FB[st]?1:0,w=S.has?sm(Math.min(1,(now-S.t0)/S.dur)):1;S.hold=0;S.gs=0;S.cu.p=S.cu.n=0;
  if(st!=='none'){if(st==='rag')hjRagPose(L,k);else if(fb)hjFull(L,g,S,B,k,st,dt);else hjUpper(L,g,S,B,k,st,W,dt)}
  if(w<1){const a=S.from;for(let i=0;i<bs.length;i++){_qA.fromArray(a,i*4).slerp(bs[i].quaternion,w);bs[i].quaternion.copy(_qA)}jP.fromArray(a,bs.length*4).lerp(B.pel.position,w);B.pel.position.copy(jP);
    const gw=fb?(st==='carried'||st==='rag'?0:Math.min(1,w*4)):HJ_FB[S.pst]&&S.pst!=='carried'?1-w:0;if(gw>0)hjLift(L,-hjLow(L,g,S)*gw)}
  // the weapon, then the hands that hold it
  if(m&&S.gs){hjBasis(_jM,jgP,jgF,jgU);g.updateWorldMatrix(true,false);_jM.premultiply(_m2.copy(g.matrixWorld).invert());_jM.decompose(m.position,m.quaternion,jH);m.scale.set(1,1,1);
    if(w<1&&S.g0){m.position.lerpVectors(S.gp0,m.position,w);_qA.copy(S.gq0).slerp(m.quaternion,w);m.quaternion.copy(_qA)}S.gp.copy(m.position);S.gq.copy(m.quaternion);S.gun=1;m.updateMatrix();m.matrixWorld.multiplyMatrices(g.matrixWorld,m.matrix);
    _jMi.copy(m.matrixWorld).invert();
    for(const s of['n','p']){const bit=s==='n'?1:2,cu=S.cu[s],on=cu||S.hold&bit?1:0,H=S.ht[s];S.aw[s]+=(on-S.aw[s])*Math.min(1,dt*(on?11:8));if(!on&&w<1)S.aw[s]=Math.min(S.aw[s],Math.max(0,1-w*2.6));
      if(on){if(cu){const c=S.cw[s];jN1.set(c[0],c[1],c[2]);jF1.set(c[3],c[4],c[5]);jF2.set(c[6],c[7],c[8]);H[9]=c[9]}else{hjAnch(k,W,s,m.matrixWorld,jN1,jF1,jF2);H[9]=.92}
        jN1.applyMatrix4(_jMi);jF1.transformDirection(_jMi);jF2.transformDirection(_jMi);
        if(w<1&&S.hh0[s]){const o=S.h0[s];jG.fromArray(o,0);jN1.copy(jG.lerp(jN1,w));jG.fromArray(o,3);jF1.copy(jG.lerp(jF1,w)).normalize();jG.fromArray(o,6);jF2.copy(jG.lerp(jF2,w)).normalize();H[9]=o[9]+(H[9]-o[9])*w}
        jN1.toArray(H,0);jF1.toArray(H,3);jF2.toArray(H,6);S.hh[s]=1}
      const aw=S.aw[s]*(on&&w<1&&!S.hh0[s]?(HJ_FB[S.pst]?sm((w-.62)/.38):sm((w-.1)/.9)):1);if(aw<.01||!S.hh[s]){if(!on&&aw<.01)S.hh[s]=0;continue}
      jN1.fromArray(H,0).applyMatrix4(m.matrixWorld);jF1.fromArray(H,3).transformDirection(m.matrixWorld);jF2.fromArray(H,6).transformDirection(m.matrixWorld);
      const ua=B.ua[s][0],la=B.la[s][0],hd=S.hdB[s],G=gripBones(L,B,s);if(!G)continue;if(aw<1){_jq[4].copy(ua.quaternion);_jq[5].copy(la.quaternion);_jq[6].copy(hd.quaternion)}
      // where the wrist is when the palm is there: the hand's turn first
      jA.copy(jF1).normalize();jB.copy(jF2).addScaledVector(jA,-jF2.dot(jA)).normalize();_m2.makeBasis(jA,jB,jC.crossVectors(jA,jB));_jM.makeBasis(G.f,G.n,jD.crossVectors(G.f,G.n));_qA.setFromRotationMatrix(_m2).multiply(_qB.setFromRotationMatrix(_jM).invert());
      const pl=S.palm[s];jG.set(pl[0],pl[1],pl[2]).multiplyScalar(S.sc).applyQuaternion(_qA);jN2.copy(jN1).sub(jG);
      hjArm(S,B,s,jN2,S.pole[s]);hjHand(L,S,B,s,jF1,jF2);hjFing(L,B,s,H[9],s==='n'&&!cu?.55:0);
      if(aw<1){_qA.copy(ua.quaternion);ua.quaternion.slerpQuaternions(_jq[4],_qA,aw);_qA.copy(la.quaternion);la.quaternion.slerpQuaternions(_jq[5],_qA,aw);_qA.copy(hd.quaternion);hd.quaternion.slerpQuaternions(_jq[6],_qA,aw)}}}
  else{S.gun=0;S.aw.p=S.aw.n=0;S.hh.p=S.hh.n=0}
  // the duffel: on the right shoulder with free hands, slung across the back while a gun is up; a second one hangs from the left hand
  const bPut=(o,y,f)=>{jB.copy(y).addScaledVector(f,-y.dot(f)).normalize();_jM.makeBasis(jC.crossVectors(jB,f),jB,f).setPosition(jG);g.updateWorldMatrix(true,false);_jM.premultiply(_m2.copy(g.matrixWorld).invert());_jM.decompose(o.position,o.quaternion,jH);o.scale.set(1,1,1)};
  if(k.bag&&k.bag.parent&&(st==='aim'||st==='ready'||st==='hip'||st==='run'||st==='reload')){hjFrame(S.R0,B.s3,jcR,jcU,jcF);B.s3.getWorldPosition(jG);jG.addScaledVector(jcF,-.27*S.u).addScaledVector(jcU,-.06*S.u);jA.copy(jcR).multiplyScalar(-.78).addScaledVector(jcU,.62).normalize();bPut(k.bag,jD.copy(jcF).negate(),jA)}
  if(st==='bag'&&k.bag2&&k.bag2.parent&&S.hdB.p){hjFrame(S.R0,B.pel,jcR,jcU,jcF);S.hdB.p.getWorldPosition(jG);jG.y-=.27*S.u;jA.copy(jcF);jA.y=0;jA.normalize();bPut(k.bag2,jD.set(0,1,0),jA)}
  const bg=st==='bag'&&k.bag&&k.bag.parent?k.bag:null;if(bg){hjFrame(S.R0,B.s3,jcR,jcU,jcF);B.ua.n[0].getWorldPosition(jG);jG.addScaledVector(jcU,.165*S.u).addScaledVector(jcF,-.07*S.u).addScaledVector(jcR,-.09*S.u);
    jA.copy(jcF).multiplyScalar(.93).addScaledVector(jcU,.36).normalize();jB.copy(jcU).addScaledVector(jA,-jcU.dot(jA)).normalize();_jM.makeBasis(jC.crossVectors(jB,jA),jB,jA).setPosition(jG);g.updateWorldMatrix(true,false);_jM.premultiply(_m2.copy(g.matrixWorld).invert());_jM.decompose(bg.position,bg.quaternion,jH);bg.scale.set(1,1,1)}
  hjGet(L,S.out);S.has=1;if(st==='none'&&w>=1)L.hs=null}
/* ==== end The Job: poses ==== */
/* ==== The Job: gear (src/js/heist) ====
   LFAV.hjGearLoad(light) fetches chars/hj/gear2.json (light: gear2_l.json, for Lowest and Low) once; a Promise of true or false.
   LFAV.hjGear(g, spec) dresses a person of g3d/people.js for The Job, over nothing of their own: their clothes are swapped for the
   uniform's (the same garments everybody wears, recoloured) and the gear goes on as ONE more skinned mesh with one shared material.
   spec = null or {u:'none'} gives them back their own clothes, hair and hat state. Otherwise
     u       'guard' | 'police' | 'swat' | 'swat2' | 'staff' | 'manager' | 'driller' | 'hacker' | 'muscle' | 'lookout'
     helmet  1 or 0: the uniform's head gear on or off (default: on for guard and police (cap) and swat, swat2 (helmet); the crew has none: their
             heads stay free for a mask of pbMaskOn). On a crew uniform helmet:1 puts on the plain helmet
     mask    1: a plain black balaclava (default: swat and swat2 only, in their own colour)
     tint    a colour for the carrier, vest or rig (default: the uniform's own; swat picks black, ranger green or coyote by seed)
     seed    any number: picks between the uniform's small variations so a squad doesn't look cloned
   Returns false until LFAV.hjGearLoad has brought the file in (call it first, then this again) and for anybody it can't dress (the Veiled Bride, the old
   procedural people); a failed file leaves the person as they were. Works beside LFAV.suit (take the race suit off first) and LFAV.hj. */
const HJ_U={
  guard:{t:['shirt',0xdfe1e4],b:['slacks',0x17181c],s:['low',0x0c0c0e],p:['vest','belt'],hd:'cap',c:0x17181c,lb:'SECURITY'},
  police:{t:['shirt',0x1c2748],b:['slacks',0x131a30],s:['boot',0x0c0c0e],p:['vest','belt','holster'],hd:'cap',c:0x131a33,lb:'POLICE'},
  swat:{t:['long',0x1b1c20],b:['slacks',0x1b1c20],s:['boot',0x0b0b0c],p:['carrier','belt','holster','gloves','knees'],hd:'helmet',bal:1,c:[0x1a1b1e,0x474d36,0x86704c],lb:'TACTICAL'},
  swat2:{t:['long',0x464a42],b:['slacks',0x3a3e38],s:['boot',0x0b0b0c],p:['carrier','carrier2','belt','holster','gloves','knees'],hd:'visor',bal:1,c:[0x3d4238,0x4a4d50],lb:'TACTICAL'},
  staff:{t:['shirt',0xf0eee8],b:['slacks',0x121214],s:['low',0x0c0c0e],p:['coat'],c:0x5a1522,lb:'STAFF'},
  manager:{t:['suit',0x16171c,'jacket'],b:['slacks',0x16171c],s:['low',0x0c0c0e],p:[],c:0x16171c,lb:'MANAGER'},
  driller:{t:['long',0x33363b],b:['jeans',0x23272e],s:['boot',0x1a1512],p:['rig','belt','gloves'],c:[0x3b3e36,0x2a2b2e],lb:'CREW'},
  hacker:{t:['hoodie',0x1d1f25],b:['jeans',0x15171c],s:['sneak',0x18181a],p:['gloves'],c:0x1d1f25,lb:'CREW'},
  muscle:{t:['long',0x191a1d],b:['slacks',0x1c1d20],s:['boot',0x0b0b0c],p:['carrier','belt','holster','gloves'],c:[0x7d6846,0x1a1b1e],lb:'CREW'},
  lookout:{t:['jacket',0x2b2723],b:['jeans',0x1a1d24],s:['sneak',0x18181a],p:['gloves'],c:0x2b2723,lb:'CREW'}};
A.hjUniforms=Object.keys(HJ_U);
A.hjGearLoad=light=>PP.hjLoad?Promise.all([PP.hjLoad(!!light),PP.ofLoad(!!light)]).then(r=>r[0]):Promise.resolve(false);
/* uniforms that are a whole outfit of their own once its files are in; own: what of the person's body stays in sight */
const HJ_OF={swat:{k:'swat',p:['swat_kit','swat_helmet'],tint:[0xffffff,0xd8dbe0]},swat2:{k:'swat',p:['swat_kit','swat_helmet','swat_nvg'],tint:[0x8f9298]},police:{k:'cop',p:['cop_top','cop_pants','cop_shoes','cop_hat'],own:['t_long','b_slacks','s_low'],gear:['belt','holster'],tint:[0xffffff]}};
A.hjGear=(g,sp)=>{const L=g&&g.userData.lf;if(!L||!L.px||!L.lp||!L.lp.cloth)return false;const U=sp&&sp.u&&sp.u!=='none'?HJ_U[sp.u]:null,x=L.px,K=L.G.K;
  if(!U){if(L.hg){if(L.hgm)L.hgm.visible=false;if(L.ofm){L.ofm.visible=false;L.hideBody=0;L.lp.body[0].visible=L.lp.cloth[0].visible=true}wear(L,'body',x.body0);wear(L,'cloth',x.cloth0);if(L.hair&&L.hg.hair!=null)L.hair.visible=L.hg.hair;if(L.hg.tk)A.tuck(g,null);L.hg=null}return !sp||sp.u==='none'||!sp.u}
  if(!PP.hj)return false;   // not fetched yet (LFAV.hjGearLoad), or the file failed: they stay as they are
  const sd=(sp.seed|0)>>>0,pick=a=>Array.isArray(a)?a[sd%a.length]:a,hm=sp.helmet==null?!!U.hd:!!sp.helmet,bal=sp.mask==null?!!U.bal:!!sp.mask,tint=sp.tint!=null?sp.tint:pick(U.c),hd=hm?U.hd||'helmet':'';
  const key=[sp.u,hd,bal?1:0,tint,sd%6].join('|');if(L.hg&&L.hg.key===key)return true;
  const of=PP.of&&HJ_OF[sp.u];if(of){const T0=of.tint[sd%of.tint.length],pr=PP.outfit(K.g,of.p),mt=PP.ofMat(of.k,T0);if(pr){if(!L.hg)L.hg={hair:L.hair?L.hair.visible:null};L.hg.key=key;L.hg.u=sp.u;L.hg.of=1;L.lp.cloth[0].visible=false;const bd=L.lp.body[0];
    if(!L.ofm){L.ofm=skin(L,'hjoutfit',pr,mt);L.ofm.castShadow=L.ofm.receiveShadow=true}else{wear(L,'hjoutfit',pr);L.ofm.material=mt}L.ofm.visible=true;
    if(of.own){bd.visible=true;wear(L,'body',PP.body(K,x.vs,of.own.filter(k=>K.pc[k])));const gr=of.gear&&PP.hjGear(K.g,x.vs,of.gear,Array.from({length:8},()=>C(0x141416)),U.lb);if(gr){if(!L.hgm){L.hgm=skin(L,'hjgear',gr,PP.hjMat());L.hgm.castShadow=true}else wear(L,'hjgear',gr);L.hgm.visible=true}
      if(L.hair)L.hair.visible=L.hg.hair!==false;const H=PP.hj[K.g].head;A.tuck(g,{y:H.c[1]+.036,rx:H.r[0]+.006,rz:H.r[2]+.006,z:H.c[2],sl:.22,m:1});L.hg.tk=1}
    else{bd.visible=false;if(L.lp.brows)L.lp.brows[0].visible=false;if(L.hair)L.hair.visible=false;if(L.hgm)L.hgm.visible=false;L.hideBody=1}return true}}
  if(L.ofm){L.ofm.visible=false;L.hideBody=0;L.lp.body[0].visible=true}
  const has=k=>K.pc[k]?k:null,tk=has('t_'+U.t[0])||has('t_'+(U.t[2]||'long'))||has('t_long'),bk=has('b_'+U.b[0])||has('b_slacks'),sk=has('s_'+U.s[0])||has('s_low'),sc=C(U.s[1]);
  const list=[{k:bk,c:C(U.b[1]),r:.86},{k:tk,c:C(U.t[1]),r:.86},{k:sk,c:sc,s:sc.clone().multiplyScalar(.5),r:.5,top:sk==='s_boot'?.03:0}].filter(e=>e.k);
  const main=C(tint),parts=U.p.slice();if(bal)parts.push('balaclava');if(hd==='cap')parts.push('cap');else if(hd){parts.push('helmet');parts.push(hd==='visor'?'visor':'goggles')}
  if(sp.u==='swat'&&sd%3===2){const i=parts.indexOf('goggles');if(i>=0)parts.splice(i,1)}
  const dark=C(0x17181a),cols=[main,main.clone().multiplyScalar(.8),dark,C(0xffffff),C(0x8a8478),C(0x141416),C(0x39424c),hd==='cap'?C(U.c):main];
  if(hd==='cap'||U.hd==='cap'){cols[0]=main}if(sp.mask)cols[8]=C(0x101114);   // a mask asked for is plain black, whatever the uniform's colour
  const pr=PP.hjGear(K.g,x.vs,parts,cols,U.lb);
  if(!L.hg)L.hg={hair:L.hair?L.hair.visible:null};L.hg.key=key;L.hg.u=sp.u;
  wear(L,'cloth',PP.cloth(K,x.vs,list));wear(L,'body',PP.body(K,x.vs,list.map(e=>e.k),bal&&!!pr));L.lp.cloth[0].visible=true;
  if(pr){if(!L.hgm){L.hgm=skin(L,'hjgear',pr,PP.hjMat());L.hgm.castShadow=L.hgm.receiveShadow=true}else wear(L,'hjgear',pr);L.hgm.visible=true}else if(L.hgm)L.hgm.visible=false;
  // hair: gone under a helmet or a balaclava, pressed under a cap's rim
  const H=PP.hj[K.g].head;if(L.hair){L.hair.visible=!(bal||hd==='helmet'||hd==='visor')&&L.hg.hair!==false}
  if(hd==='cap'&&H){A.tuck(g,{y:H.c[1]+.036,rx:H.r[0]+.006,rz:H.r[2]+.006,z:H.c[2],sl:.22,m:1});L.hg.tk=1}else if(L.hg.tk){A.tuck(g,null);L.hg.tk=0}
  return true};
/* ==== end The Job: gear ==== */
})();
