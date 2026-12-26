/* People: the players', guests' and dealers' bodies, faces, clothes and hair (built by tools/people from MakeHuman's CC0 base mesh and
   the CC0 MakeHuman community packs, see CREDITS.md). One body mesh per gender; builds, faces, the five dealers and the expressions
   are small moves on top of it, so everybody shares one skeleton and every animation. A person is three or four draws:
     body    skin with the eyes in the same mesh; only the parts clothes leave bare are drawn
     clothes top, bottoms and shoes merged into one mesh, tinted per vertex, one material for the whole room
     hair    one strand atlas for every style
     brows   brows and lashes, close up only
   window.LFPP: load(), ready, G(gender) → pack, dress(pack, spec) → {body, cloth, hair, brows} (three.js meshes' geometry pairs and
   materials). g3d/avatar.js puts them on a skeleton. */
(()=>{
const T=window.THREE;if(!T)return;
const P=window.LFPP={packs:{},tex:{}},EXN=['blink','wink','smile','open','brows'];
/* ---------- unpacking ---------- */
function unpack(js){const s=atob(js.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);js.b=null;const at=(r,Ty)=>new Ty(u.buffer,r[0],r[1]),K={g:js.g,fit:js.fit,lm:js.lm,nodes:js.nodes,joints:js.joints,hairfit:js.hairfit,tile:js.eyeTile,pc:{},cache:new Map()};
  for(const k in js.pieces){const p=js.pieces[k],n=p.n,q=at(p.p,Uint16Array),nn=at(p.N,Int8Array),uu=at(p.u,Uint16Array),pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);
    for(let i=0;i<n*3;i++){pos[i]=p.lo[i%3]+q[i]*p.s[i%3];nor[i]=nn[i]/127}for(let i=0;i<n*2;i++)uv[i]=p.uo[i&1]+uu[i]*p.us[i&1];
    // seams: corners that share a place share a normal
    const rep=new Uint16Array(n),m=new Map();for(let i=0;i<n;i++){const h=q[i*3]*4294967296+q[i*3+1]*65536+q[i*3+2];let r=m.get(h);if(r===undefined)m.set(h,r=i);rep[i]=r}
    const d={};for(const v in p.d){const e=p.d[v];d[v]={s:e.s,i:e.i?at(e.i,Uint16Array):null,v:at(e.v,e.w===2?Int16Array:Int8Array)}}
    K.pc[k]={n,pos,nor,uv,rep,d,ji:at(p.j,Uint8Array),jw:at(p.w,Uint8Array),i:at(p.i,Uint16Array),f:at(p.f,Uint16Array),x:p.x?at(p.x,Uint8Array):null,h:p.h?at(p.h,Uint8Array):null,q:p.q?at(p.q,Uint8Array):null}}
  return K}
function add(out,pc,v,k=1){const d=pc.d[v];if(!d)return;const s=d.s*k,a=d.v;if(d.i)for(let j=0;j<d.i.length;j++){const o=d.i[j]*3;out[o]+=a[j*3]*s;out[o+1]+=a[j*3+1]*s;out[o+2]+=a[j*3+2]*s}else for(let j=0;j<a.length;j++)out[j]+=a[j]*s}
function normals(pc,pos){const N=new Float32Array(pc.n*3),t=pc.i,r=pc.rep;for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    for(let j=0;j<3;j++){const o=r[t[i+j]]*3;N[o]+=x;N[o+1]+=y;N[o+2]+=z}}
  for(let i=0;i<pc.n;i++){const o=r[i]*3,l=Math.hypot(N[o],N[o+1],N[o+2])||1;if(r[i]===i){N[o]/=l;N[o+1]/=l;N[o+2]/=l}else{N[i*3]=N[o];N[i*3+1]=N[o+1];N[i*3+2]=N[o+2]}}return N}
/* a piece moved to a mix of variants: {pos, nor}. The stored normals (from the full-detail model) turn by as much as the coarse ones do */
function shape(K,name,vs){const key='s|'+name+'|'+vs.join('+'),c=K.cache.get(key);if(c)return c;const pc=K.pc[name],use=vs.filter(v=>pc.d[v]);let o;
  if(!use.length)o={pos:pc.pos,nor:pc.nor};else{const pos=pc.pos.slice();for(const v of use)add(pos,pc,v);const n0=pc.n0||(pc.n0=normals(pc,pc.pos)),n1=normals(pc,pos),nor=new Float32Array(pc.n*3);
    for(let i=0;i<pc.n*3;i+=3){const x=pc.nor[i]+n1[i]-n0[i],y=pc.nor[i+1]+n1[i+1]-n0[i+1],z=pc.nor[i+2]+n1[i+2]-n0[i+2],l=Math.hypot(x,y,z)||1;nor[i]=x/l;nor[i+1]=y/l;nor[i+2]=z/l}o={pos,nor}}
  return keep(K,key,o)}
/* a small memory of finished shapes; the oldest go first (three.js uploads one again if somebody still wears it) */
function keep(K,key,o){K.cache.set(key,o);if(K.cache.size>160){const k=K.cache.keys().next().value,x=K.cache.get(k);K.cache.delete(k);x.near&&x.near.dispose();x.far&&x.far.dispose()}return o}
const FAR=new T.Sphere(new T.Vector3(0,.95,0),1.4);
function pair(at,ni,fi){const mk=ix=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new T.BufferAttribute(ix,1));g.boundingSphere=FAR.clone();return g};return{near:mk(ni),far:mk(fi)}}
const BA=(a,n,norm)=>new T.BufferAttribute(a,n,!!norm);
/* the expression moves as small per-vertex attributes, shared by everyone of that gender (weights: uniforms uEx, uEb) */
function exAttr(pc){if(pc.ex)return pc.ex;const o={},sc=[];EXN.forEach((e,i)=>{const d=pc.d['m_'+e],a=new Int8Array(pc.n*4);let s=0;if(d){const v=d.v;let mx=1;for(let j=0;j<v.length;j++)mx=Math.max(mx,Math.abs(v[j]));const k=127/mx;s=d.s*mx;const m=v.length/3;for(let j=0;j<m;j++){const t=(d.i?d.i[j]:j)*4;for(let c=0;c<3;c++)a[t+c]=Math.round(v[j*3+c]*k)}}o['aX'+i]=BA(a,4,true);sc.push(s)});return pc.ex={at:o,sc}}
const VX=`attribute vec4 aX0,aX1,aX2,aX3,aX4;uniform vec4 uEx;uniform float uEb,uXs[5];
vec3 lfEx(){return aX0.xyz*uXs[0]*uEx.x+aX1.xyz*uXs[1]*uEx.y+aX2.xyz*uXs[2]*uEx.z+aX3.xyz*uXs[3]*uEx.w+aX4.xyz*uXs[4]*uEb;}
`;
function filt(t,hid){const o=[];for(let i=0;i<t.length;i+=3)if(!(hid(t[i])&&hid(t[i+1])&&hid(t[i+2])))o.push(t[i],t[i+1],t[i+2]);return new Uint16Array(o)}
/* the skin with everything under the named garments left out */
P.body=(K,vs,wear)=>{const w=wear.filter(k=>K.pc[k]&&K.pc[k].h),key='b|'+vs.join('+')+'|'+w.join('+'),c=K.cache.get(key);if(c)return c;const pc=K.pc.body,s=shape(K,'body',vs),H=w.map(k=>K.pc[k].h),hid=v=>{for(const h of H)if(h[v>>3]>>(v&7)&1)return true;return false};
  // skin that runs under a hem sinks a few millimetres, so it can't show through the cloth
  let ps=s.pos;const Q=w.map(k=>K.pc[k].q).filter(Boolean);if(Q.length){ps=s.pos.slice();for(let i=0;i<pc.n;i++)for(const q of Q)if(q[i>>3]>>(i&7)&1){ps[i*3]-=s.nor[i*3]*.0055;ps[i*3+1]-=s.nor[i*3+1]*.0055;ps[i*3+2]-=s.nor[i*3+2]*.0055;break}}
  const at={position:BA(ps,3),...(s.at||(s.at={normal:BA(s.nor,3),uv:pc.uvA||(pc.uvA=BA(pc.uv,2)),skinIndex:pc.jA||(pc.jA=BA(pc.ji,4)),skinWeight:pc.wA||(pc.wA=BA(pc.jw,4,true)),...exAttr(pc).at}))};return keep(K,key,pair(at,filt(pc.i,hid),filt(pc.f,hid)))};
P.brows=(K,vs)=>{const key='w|'+vs.join('+'),c=K.cache.get(key);if(c)return c;const pc=K.pc.brows,s=shape(K,'brows',vs);return keep(K,key,pair({position:BA(s.pos,3),normal:BA(s.nor,3),uv:BA(pc.uv,2),skinIndex:BA(pc.ji,4),skinWeight:BA(pc.jw,4,true),...exAttr(pc).at},pc.i,pc.f))};
/* clothes: [{k: piece, c: colour, s: sole colour, r: roughness, in: drawn in by so many metres (a lining)}] merged into one mesh; vertex colour alpha carries the roughness */
P.cloth=(K,vs,list)=>{list=list.filter(g=>K.pc[g.k]);const key='c|'+vs.join('+')+'|'+list.map(g=>g.k+g.c.getHexString()+(g.s?g.s.getHexString():'')+(g.r??'')+(g.in||'')+(g.top||'')).join('+'),c0=K.cache.get(key);if(c0)return c0;
  let n=0,ni=0,nf=0;for(const g of list){const p=K.pc[g.k];n+=p.n;ni+=p.i.length;nf+=p.f.length}const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),ji=new Uint8Array(n*4),jw=new Uint8Array(n*4),col=new Float32Array(n*4),I=new Uint16Array(ni),F=new Uint16Array(nf);let o=0,a=0,b=0;
  for(const g of list){const p=K.pc[g.k],s=shape(K,g.k,vs),R=g.r??.86;pos.set(s.pos,o*3);if(g.in)for(let i=0;i<p.n*3;i++)pos[o*3+i]-=s.nor[i]*g.in;if(g.k[0]==='b'&&!g.in){const t=list.find(t=>t.k[0]==='t'&&t.k!=='t_crop'),h=t?K.lm.crotch+(K.g==='f'?.068:.058)-(/long|sweater|hoodie|jacket/.test(t.k)?.02:0):9;if(t)for(let i=0;i<p.n;i++){const w=Math.min(1,Math.max(0,(p.pos[i*3+1]-h)/.015))*.012;if(w)for(let c=0;c<3;c+=2)pos[(o+i)*3+c]-=s.nor[i*3+c]*w}}   // a waistband under a top sits closer than the top
    nor.set(s.nor,o*3);uv.set(p.uv,o*2);ji.set(p.ji,o*4);jw.set(p.jw,o*4);
    for(let i=0;i<p.n;i++){let c=g.c,k=1;if(p.x){if(g.hem)k=.8+.2*p.x[i]/255;else if(p.x[i]===1)c=g.s||g.c;else if(p.x[i]===2)c=g.k2||SOCK}const q=(o+i)*4;col[q]=c.r*k;col[q+1]=c.g*k;col[q+2]=c.b*k;col[q+3]=R}
    const top=g.in?K.lm.crotch+.012:g.top?K.lm.ankle+g.top:g.k[0]==='b'&&list.some(t=>t.k[0]==='t'&&t.k!=='t_crop')?K.lm.crotch+(K.g==='f'?.1:.09)+(list.some(t=>/^t_(polo|shirt|jacket)$/.test(t.k))?.06:0):9,put=(D,q,at)=>{for(let i=0;i<q.length;i+=3){const k=p.pos[q[i]*3+1]<top;for(let j=0;j<3;j++)D[at+i+j]=q[k?i+j:i]+o}};/* a lining: only what shows under the skirt; trousers: nothing far up under a top; boots: no shaft inside a trouser leg */put(I,p.i,a);put(F,p.f,b);a+=p.i.length;b+=p.f.length;o+=p.n}
  return keep(K,key,pair({position:BA(pos,3),normal:BA(nor,3),uv:BA(uv,2),skinIndex:BA(ji,4),skinWeight:BA(jw,4,true),color:BA(col,4)},I,F))};
const SOCK=new T.Color(0xe9e7e2);
P.hair=(K,id,vs)=>{const pc=K.pc['h_'+id];if(!pc)return null;const M=vs.map(v=>K.hairfit[v]).filter(Boolean),key='h|'+id+'|'+vs.join('+'),c=K.cache.get(key);if(c)return c;let pos=pc.pos;
  if(M.length){pos=pc.pos.slice();for(let i=0;i<pc.n*3;i+=3){const x=pc.pos[i],y=pc.pos[i+1],z=pc.pos[i+2];for(const m of M){pos[i]+=x*m[0]+y*m[3]+z*m[6]+m[9]-x;pos[i+1]+=x*m[1]+y*m[4]+z*m[7]+m[10]-y;pos[i+2]+=x*m[2]+y*m[5]+z*m[8]+m[11]-z}}}
  return keep(K,key,pair({position:BA(pos,3),normal:BA(pc.nor,3),uv:BA(pc.uv,2),skinIndex:BA(pc.ji,4),skinWeight:BA(pc.jw,4,true)},pc.i,pc.f))};
P.suit=(K,vs)=>{const key='u|'+vs.join('+'),c=K.cache.get(key);if(c)return c;const pc=K.pc.suit,s=shape(K,'suit',vs),y0=K.lm.ankle+.035,low=v=>pc.pos[v*3+1]<y0;return keep(K,key,pair({position:BA(s.pos,3),normal:BA(s.nor,3),uv:BA(pc.uv,2),skinIndex:BA(pc.ji,4),skinWeight:BA(pc.jw,4,true)},filt(pc.i,low),filt(pc.f,low)))};
/* the race suit (chars/ps2_f.json, ps_m.json and their fold pictures; tools/people/racesuit.py): overall, collar, belt, gloves and boots in one
   mesh, fetched the first time anybody near wears one. Until it's here the plain suit above stands in. */
P.gearOf={};P.gear=K=>P.gearOf[K.g]||(P.gearOf[K.g]=Promise.all([fetch('chars/ps2_'+K.g+'.json').then(r=>{if(!r.ok)throw Error('suit '+r.status);return r.json()}),hq()?new Promise(ok=>new T.TextureLoader().load('chars/ps2_'+K.g+'.jpg',t=>{t.flipY=false;t.anisotropy=4;ok(t)},undefined,()=>ok(null))):null]).then(([j,t])=>{const x=unpack(j);K.pc.ps=x.pc.ps;K.psT=t;K.psW=j.waist;K.psF=j.fit;return true}).catch(e=>{console.warn(e?.message||e);return false}));
P.raceSuit=(K,vs)=>{const pc=K.pc.ps,key='r|'+vs.join('+'),c=K.cache.get(key);if(!pc||c)return c||null;const s=shape(K,'ps',vs);return keep(K,key,pair({position:BA(s.pos,3),normal:BA(s.nor,3),uv:BA(pc.uv,2),skinIndex:BA(pc.ji,4),skinWeight:BA(pc.jw,4,true),lfR:BA(pc.x,1)},pc.i,pc.f))};
/* its cloth: main, accent and trim colours in one of four cuts (uS.x), or an animated skin (uS.y, g3d/skinfx.js); seams, zip, stitched
   shoulders, gloves and boots by region (lfR: 0 cloth, 1 collar, 2 belt and tabs, 3 glove, 4 palm, 5 boot, 6 sole) */
P.suitMat=K=>{const L=K.lm,N=K.psT,m=new T.MeshStandardMaterial({roughness:.8,metalness:0,envMapIntensity:.35,side:T.DoubleSide,...(N?{normalMap:N,normalScale:new T.Vector2(1.15,-1.15)}:{})});
  const u=m.userData.u={uM:{value:new T.Color()},uA:{value:new T.Color()},uT:{value:new T.Color()},uS:{value:new T.Vector4()},uSfT:window.SKFX?SKFX.T:{value:0},uQ:{value:new T.Vector4(L.neck,L.sh,L.hand,L.sp3)},uW:{value:new T.Vector4(K.psW,L.crotch,L.knee,L.ankle)},
    uPt:{value:null},uPo:{value:0},uX:{value:[new T.Color(),new T.Color(),new T.Color()]},uFl:{value:[...K.psF.leg.map(q=>new T.Vector2(...q)),...K.psF.arm.map(q=>new T.Vector2(...q))]},uFt:{value:new T.Vector3(...K.psF.tor)}};   // uPt: the paint of a racing crate suit (src/js/ui/racepaint.js), uFl, uFt: the middles of legs, arms and body it is wrapped round
  m.customProgramCacheKey=()=>'lfrs2'+(N?'n':'');
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float lfR;varying float vR;varying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vR=lfR;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying float vR;varying vec3 vB;uniform vec3 uM,uA,uT;uniform vec4 uS,uQ,uW;uniform float uSfT,uPo;uniform sampler2D uPt;uniform vec2 uFl[6];uniform vec3 uX[3];uniform vec3 uFt;vec3 rsG=vec3(0.);float rsR=.8;
`+(window.SKFX?SKFX.glsl:'float sfxYn=.5;vec3 sfxAx=vec3(0.);vec3 sfx(int i,vec3 p,float a,float t,vec3 A,vec3 B,vec3 C,inout float g){return A;}')+`
float rsL(float d,float w){float a=fwidth(d);return (1.-smoothstep(w,w+a,abs(d)))*min(1.,w*2.5/(a+1e-5));}   // a line of half width w that fades instead of shimmering far away
float rsE(float d){float a=fwidth(d)+.0002;return smoothstep(-a,a,d);}
vec2 rsV(vec2 a,vec2 b,vec2 c,float t){return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}
// where a point of the suit is on the painted sheet: front | back | sleeves | legs
vec2 rsP(vec3 p,float arm,float leg){float s=p.x>0.?1.:-1.,ax=abs(p.x);
  if(arm>.5){float t=clamp((ax-uQ.y)/(uQ.z-uQ.y),0.,1.);vec2 c=rsV(uFl[3],uFl[4],uFl[5],t);float a=atan(p.z-c.y,p.y-c.x)/6.2832;return vec2((s>0.?.5:.625)+.125*clamp(.5-s*a,.004,.996),t);}
  if(leg>.5){float t=clamp((uW.y-.02-p.y)/(uW.y-.02-uW.w),0.,1.);vec2 c=rsV(uFl[0],uFl[1],uFl[2],t);float a=atan(p.z-c.y,ax-c.x)/6.2832;return vec2((s>0.?.75:.875)+.125*clamp(.5-s*a,.004,.996),t);}
  float t=clamp((uQ.x-p.y)/(uQ.x-uW.y+.02),0.,1.),zc=rsV(uFt.zz,uFt.yy,uFt.xx,t).x,z=(p.z-zc)/.105,x=p.x/.155,f=z>0.?1.:-1.;return vec2((f>0.?.125:.375)+.25*clamp(atan(f*x,abs(z))/3.393,-.498,.498),t);}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
{ vec3 p=vB;float ax=abs(p.x),arm=smoothstep(uQ.y+.005,uQ.y+.03,ax)*step(uQ.w-.03,p.y),leg=(1.-arm)*rsE(uW.y-.02-p.y),tors=(1.-arm)*(1.-leg),fr=step(0.,p.z);int k=int(uS.x+.5),r=int(vR+.5);
  float acc=0.,pipe=0.,seam=0.;vec3 dark=vec3(.0105,.0105,.012);
  float side=ax-(uQ.y-.052)-.03*smoothstep(uQ.w-.1,uQ.w-.3,p.y);
  if(k==0){float y=uQ.x-.045-p.y;acc=max(tors*rsE(side),max(leg*rsE(ax-uW.x*0.-(uQ.y-.022)),arm*rsE(p.y-(uQ.x-.079))));pipe=max(tors*rsL(side,.0028),arm*rsL(p.y-(uQ.x-.079),.0028));}   // side panels, outer legs, tops of the sleeves
  else if(k==1){float v=p.y-(uQ.w+.045-ax*.75);acc=max(tors*rsE(-v)*rsE(v+.10),leg*rsE(uW.z+.02-p.y));acc=max(acc,arm*rsE(ax-uQ.z+.17));pipe=max(tors*max(rsL(v-.012,.0035),rsL(v+.112,.0035)),leg*rsL(uW.z+.032-p.y,.0035));}   // a chevron round the chest, lower legs, forearms
  else if(k==2){float v=p.y-uW.x;acc=max(leg,tors*rsE(-v));acc=max(acc,arm*rsE(ax-uQ.y-.13));pipe=max(tors*rsL(v-.05,.006),arm*rsL(ax-uQ.y-.115,.006));}   // two-tone: the lower half and the sleeves
  else{acc=(1.-arm)*max(rsL(ax-.052,.017),leg*rsL(ax-uQ.y+.055,.013));pipe=tors*rsL(ax-.052,.0205)*(1.-acc);acc=max(acc,arm*rsL(p.z-.01,.014)*step(uQ.x-.12,p.y));}   // twin stripes
  acc=clamp(acc,0.,1.);vec3 c=mix(uM,uA,acc);c=mix(c,uT,clamp(pipe,0.,1.));rsR=.82;
  if(uS.y>.5){float sg=0.;vec3 q=(p-vec3(0.,.95,0.))*vec3(2.6,1.55,2.6);sfxYn=clamp(p.y/1.75,0.,1.);sfxAx=vec3(0.,-1.,0.);c=sfx(int(uS.y+.5),q,-q.y,uSfT,uX[0],uX[1],uX[2],sg);rsG=c*sg;rsR=.7;}
  if(uPo>.5){vec2 u=rsP(p,arm,leg),dx=dFdx(u),dy=dFdy(u);if(abs(dx.x)+abs(dy.x)>.03)dx=dy=vec2(.0006);vec4 q=textureGrad(uPt,u,dx,dy);if(uS.y<.5)c=uM;c=c*(1.-q.a)+q.rgb;rsG*=1.-q.a;rsR=.62;}
  if(r==0){ // seams, a zip under a stitched flap, padded shoulders, a cloth diamond on the chest
    seam=max(rsL(p.x-.013,.0006)*fr*tors,max(rsL(ax-uQ.y-.02,.0009)*step(uQ.w-.03,p.y),rsL(p.y-uW.z-.075,.0008)*leg));seam=max(seam,rsL(p.y-uW.z+.085,.0008)*leg);
    float sd=step(uQ.x-.115,p.y)*step(.075,ax)*step(ax,uQ.y+.05);seam=max(seam,sd*.6*rsL(fract(ax*62.)-.5,.045));
    vec2 b=vec2(p.x-.072,p.y-uQ.w-.052)*vec2(1.,.82);float dm=abs(b.x)+abs(b.y);float dq=fr*tors*(1.-rsE(dm-.0205));if(uS.y<.5&&uPo<.5){c=mix(c,uT,dq);c=mix(c,uA,fr*tors*(1.-rsE(dm-.0135)));}
    float wv=.95+.05*sin(p.x*2600.)*sin(p.y*2600.)*(1.-smoothstep(.0004,.0012,fwidth(p.y)));c*=wv;}
  else if(r==1){c=mix(c,uA,.0);c=mix(uA,uT,rsL(p.y-uQ.x-.021+.010*fr,.0035));rsG=vec3(0.);}
  else if(r==2){c=uA*.9+.004;float e=rsL(p.y-uW.x,.0125);c=mix(uT*.85,c,p.y>uQ.w||arm>.5?1.:e);rsG=vec3(0.);rsR=.6;}
  else if(r==3){float g=rsE(uQ.z+.004-ax);c=mix(dark*1.35,uM,g*.96);c=mix(c,uT,g*rsL(ax-uQ.z+.046,.004));float kn=rsE(ax-uQ.z-.05)*rsE(uQ.z+.078-ax);c=mix(c,uA*.8,kn*step(.0,p.y-uQ.w)*.9);rsG=vec3(0.);rsR=.62;}
  else if(r==4){c=dark*.8;rsG=vec3(0.);rsR=.78;}
  else if(r==5){c=dark*1.5;float h=p.y-uW.w;c=mix(c,uA,rsE(h-.052));c=mix(c,uM,rsL(p.z-.02-(h)*.9,.0085)*rsE(h+.045));c=mix(c,uT*.9,rsL(p.z-.034-(h)*.9,.002)*rsE(h+.045));float lc=step(.02,p.z)*step(-.055,h)*step(h,.05)*rsL(fract(p.z*62.)-.5,.16)*0.;c+=lc*.1;rsG=vec3(0.);rsR=.5;}
  else if(r==6){c=mix(vec3(.62,.61,.58),dark,uS.z>.5?0.:rsE(.0065-p.y));rsG=vec3(0.);rsR=.7;}
  c*=1.-.55*seam;
  #ifdef USE_NORMALMAP
  if(r==0){float o=texture2D(normalMap,vNormalMapUv).b;c*=mix(1.,.35+.65*o,.85);}
  #endif
  diffuseColor.rgb=c;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=rsR;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=rsG;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n#ifdef USE_NORMALMAP_TANGENTSPACE\nif(vR>.5)normal=normalize(vNormal)*(gl_FrontFacing?1.:-1.);\n#endif')
    .replace('mapN = texture2D( normalMap, vNormalMapUv ).xyz','mapN = texture2D( normalMap, vNormalMapUv ).xyz')};return m};

/* ---------- materials ---------- */
const hq=()=>(window.__hdTier??1)>0,LUM='vec3(.2126,.7152,.0722)';
/* skin: her or his own tone over a light or a dark photo-like texture, lips, freckles, cropped hair on the scalp, brows, beard, eye colour */
P.skinMat=(K,s)=>{const X=P.tex,dark=s.skin.r*.2126+s.skin.g*.7152+s.skin.b*.0722<.17,own=s.tex,map=own||(dark?X[K.g+'_d']:X[K.g+'_l']),mo={map,roughness:.56,metalness:0,envMapIntensity:.45};
  const m=hq()?new T.MeshPhysicalMaterial(Object.assign(mo,{sheen:1,sheenRoughness:.55,sheenColor:new T.Color(.13,.07,.055)})):new T.MeshStandardMaterial(mo),L=K.lm,B=s.beard|0,x=K.pc.body.ex||exAttr(K.pc.body);
  const u=m.userData.pu={uSkin:{value:s.skin},uMean:{value:own?s.skin:new T.Color().setRGB(...P.MEAN[K.g+(dark?'d':'l')],T.SRGBColorSpace)},uK:{value:X[K.g+'_k']},uBd:{value:X.m_b||X[K.g+'_k']},uBk:{value:new T.Vector4(B===1||B===2?1:0,B===3?1:0,B===4?1:B===2?-1:0,own?1:0)},
    uHair:{value:s.hair},uHk:{value:new T.Vector4(s.scalp??.6,s.brow??.55,s.lipA||0,s.frk||0)},uLip:{value:s.lip},uIris:{value:s.iris||new T.Color(0,0,0)},uIk:{value:s.iris?1:0},uT:{value:new T.Vector4(...K.tile)},uCh:{value:s.chain||new T.Color(0,0,0)},uCk:{value:new T.Vector4(L.neck,s.chain?1:0,K.fit.eye[1],K.fit.eye[2])},
    uEx:{value:s.ex||new T.Vector4()},uEb:s.eb||{value:0},uXs:{value:x.sc}};
  m.customProgramCacheKey=()=>'lfpp1'+(hq()?'s':'');
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;'+VX).replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;transformed+=lfEx();');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vB;uniform vec3 uSkin,uMean,uHair,uLip,uIris,uCh;uniform vec4 uBk,uHk,uT,uCk;uniform float uIk;uniform sampler2D uK,uBd;float lfEye=0.,lfCh=0.,lfHr=0.,lfLp=0.;
float lfHs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`).replace('#include <map_fragment>',`#include <map_fragment>
{ vec3 tx=diffuseColor.rgb;vec2 e=(vMapUv-uT.xy)/uT.zw;
  if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){lfEye=1.;float d=length(e-.5),ir=(1.-smoothstep(.135,.16,d))*smoothstep(.045,.06,d);diffuseColor.rgb=mix(tx,uIris*(.25+dot(tx,${LUM})*5.),ir*uIk);diffuseColor.rgb*=1.3-.45*smoothstep(.14,.42,d);}
  else{ vec4 k=texture2D(uK,vMapUv);
    if(uBk.w<.5){float lw=dot(uMean,${LUM});vec3 a=uSkin*dot(tx,${LUM})/lw,b=min(tx*uSkin/uMean,vec3(1.));tx=mix(a,b,.7);
      tx=mix(tx,uLip*(.45+.6*dot(texture2D(map,vMapUv).rgb,${LUM})/lw),k.r*uHk.z);
      if(uHk.w>0.){vec2 fq=vB.xy*430.;vec2 ff=fract(fq)-.5;float fm=(1.-smoothstep(.034,.066,abs(vB.x)))*(1.-smoothstep(.012,.03,abs(vB.y-uCk.z+.03)))*step(uCk.w-.06,vB.z);tx*=1.-vec3(.18,.28,.32)*step(lfHs(floor(fq)),.2)*(1.-smoothstep(.15,.4,length(ff)))*fm*uHk.w;}}
    lfLp=k.r;
    float st=.8+.4*lfHs(floor(vMapUv*900.)),sc=k.g*uHk.x*st;
    vec4 bd=texture2D(uBd,vMapUv);float br=clamp(bd.r*uBk.x+bd.g*uBk.y+bd.b*uBk.z,0.,1.)*st;
    lfHr=clamp(max(max(sc,br*.86),k.b*uHk.y),0.,1.);tx=mix(tx,uHair*.75,lfHr);
    lfCh=uCk.y*(1.-smoothstep(.0011,.0021,abs(vB.y-uCk.x-.018+.05*smoothstep(-.02,.06,vB.z)*(1.-smoothstep(0.,.07,abs(vB.x))))))*step(abs(vB.x),.09);tx=mix(tx,uCh,lfCh);
    diffuseColor.rgb=tx;} }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.1,lfEye);roughnessFactor=mix(roughnessFactor,.38,lfLp*.8);roughnessFactor=mix(roughnessFactor,.8,lfHr);roughnessFactor=mix(roughnessFactor,.3,lfCh);`).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,1.,lfCh);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.07*smoothstep(uCk.x+.02,uCk.x+.07,vB.y);   // a soft fill on the face under the overhead lamps')};
  return m};
P.browMat=(K,s)=>{const m=new T.MeshStandardMaterial({color:s.hair.clone().lerp(new T.Color(0x0c0807),.35),roughness:.85,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,map:P.tex.brow,envMapIntensity:.3}),u={uEx:{value:s.ex||new T.Vector4()},uEb:s.eb||{value:0},uXs:{value:(K.pc.brows.ex||exAttr(K.pc.brows)).sc},uBw:{value:new T.Vector2(K.g==='f'?0:1,s.browA??.85)}};
  m.customProgramCacheKey=()=>'lfpb1';m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+VX).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=lfEx();');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uBw;').replace('#include <map_fragment>','{vec4 t=texture2D(map,vMapUv);float l=step(.5,vMapUv.x);diffuseColor.a=mix(t.r,t.g,uBw.x)*mix(uBw.y,1.,l);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.004,.004),l);}')};return m};
P.hairMat=c=>{const m=new T.MeshStandardMaterial({map:P.tex.hair,color:c,roughness:.7,metalness:0,envMapIntensity:.5,side:T.DoubleSide,alphaTest:.38});m.customProgramCacheKey=()=>'lfph3';
  // under a hat: above its rim the hair is left out, just below it the hair is pressed in (LFAV.tuck sets these)
  const u=m.userData.tk={uTk:{value:new T.Vector4(0,1,1,0)},uTz:{value:new T.Vector2()},uTq:{value:new T.Matrix4()}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uTk;uniform vec2 uTz;uniform mat4 uTq;varying float vTk;').replace('#include <begin_vertex>',`#include <begin_vertex>
vTk=-1.;if(uTk.w>2.5){   // a goggle mask: under its shell the hair lies flat, and the strap presses a groove round the back
vec3 h=(uTq*vec4(transformed,1.)).xyz;h.z-=uTz.x;vec3 p=(h-vec3(0.,uTk.x,0.))/.182;vec2 c=vec2(p.x,p.z+.08);float f=smoothstep(-.64,-.42,p.z)*smoothstep(-1.02,-.80,p.y)*(1.-smoothstep(.74,1.04,p.y)),r=length(c/vec2(.50,.645)),a=1.+(1.-f)*1.6;
float e=abs(p.y-.05-.06*(p.z+.1)),r2=length(vec2(p.x,p.z+.1)/vec2(.545,.635)),b=1.+max(0.,e-.10)*2.4+max(0.,p.z-.05)*4.;float k=min(1.,min(a/max(r,.001),b/max(r2,.001)));vec2 q=(c*k-c)*.182;transformed.xz+=q;}
else if(uTk.w>.5){vec3 h=(uTq*vec4(transformed,1.)).xyz;h.z-=uTz.x;float e=h.y-uTk.x-h.z*uTz.y,r=length(h.xz/uTk.yz),a=1.+(uTk.w>1.5?max(0.,abs(e)-.012)*8.:max(0.,-e)*7.);if(r>a)transformed.xz+=h.xz*(a/r-1.);if(uTk.w<1.5)vTk=e;}`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTk;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vTk>.006)discard;').replace('#include <map_fragment>','vec2 lfH=texture2D(map,vMapUv).rg;diffuseColor.rgb*=.25+1.9*lfH.r*lfH.r+.55*lfH.r;diffuseColor.a*=lfH.g;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.35-.6*lfH.r,.3,1.);')};return m};
let CM=null;
P.clothMat=()=>{if(CM)return CM;const m=CM=new T.MeshStandardMaterial({map:P.tex.cloth,normalMap:P.tex.clothN,vertexColors:true,roughness:1,metalness:0,envMapIntensity:.4,side:T.DoubleSide});m.name='lfCloth';m.customProgramCacheKey=()=>'lfpc1';m.dispose=()=>{};   // one material for the whole room
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vColor.a;')};return m};

/* ---------- loading ---------- */
P.MEAN={fl:[.847,.682,.565],fd:[.416,.243,.173],ml:[.898,.694,.557],md:[.341,.216,.153]};
const DL=['bj','pk','rl','ba','cp'];
P.load=(base,t)=>{const j=u=>fetch(base+u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()}),X=P.tex;
  return Promise.all([j('pf.json'),j('pm.json'),t('pf_l.jpg',1),t('pf_d.jpg',1),t('pf_k.jpg'),t('pm_l.jpg',1),t('pm_d.jpg',1),t('pm_k.jpg'),t('pm_b.jpg'),t('p_cloth.jpg'),t('p_cloth_n.jpg'),t('p_hair.jpg'),t('p_brow.jpg'),...DL.map(k=>t('pd_'+k+'.jpg',1))])
  .then(([f,m,fl,fd,fk,ml,md,mk,mb,cl,cn,h,b,...dl])=>{DL.forEach((k,i)=>X['d_'+k]=dl[i]);Object.assign(X,{f_l:fl,f_d:fd,f_k:fk,m_l:ml,m_d:md,m_k:mk,m_b:mb,cloth:cl,clothN:cn,hair:h,brow:b});P.packs.f=unpack(f);P.packs.m=unpack(m);return P.packs})};
/* ---------- The Job: gear (tools/heist/people/gear.py -> chars/hj/gear.json, gear_l.json for Lowest and Low) ---------- */
P.hj=null;let HJP=null,HJM=null;
P.hjLoad=light=>HJP||(HJP=fetch('chars/hj/gear'+(light?'_l':'')+'.json').then(r=>{if(!r.ok)throw Error('gear '+r.status);return r.json()}).then(async js=>{
  const inf=async z=>{const s=atob(z),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const b=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());let o='';for(let i=0;i<b.length;i+=32768)o+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(o)};
  const X={cells:js.cells,light:!!light};for(const g of['f','m']){js[g].b=await inf(js[g].z);js[g].z=null;X[g]=unpack(js[g]);X[g].head=js[g].head}
  X.tex=await new Promise(ok=>new T.TextureLoader().load(js.atlas,t=>{t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;ok(t)},undefined,()=>ok(null)));P.hj=X;return true}).catch(e=>{console.warn(e?.message||e);return false}));
/* pieces of gear as one mesh: parts = piece names, cols = eight colours by slot (see gear.py), label = the word on the patches */
P.hjGear=(g,vs,parts,cols,label)=>{const X=P.hj,K=X&&X[g];if(!K)return null;parts=parts.filter(k=>K.pc[k]);if(!parts.length)return null;const key='hj|'+vs.join('+')+'|'+parts.join('+')+'|'+cols.map(c=>c.getHexString()).join('')+label,c0=K.cache.get(key);if(c0)return c0;
  let n=0,ni=0,nf=0;for(const k of parts){const p=K.pc[k];n+=p.n;ni+=p.i.length;nf+=X.light?p.i.length:p.f.length}const Ix=n>65535?Uint32Array:Uint16Array,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),ji=new Uint8Array(n*4),jw=new Uint8Array(n*4),col=new Float32Array(n*3),lt=new Float32Array(n*4),I=new Ix(ni),F=new Ix(nf);
  let o=0,a=0,b=0;const C=X.cells,lab=C[label]||C.none;
  for(const k of parts){const p=K.pc[k],s=shape(K,k,vs),f=X.light?p.i:p.f;pos.set(s.pos,o*3);nor.set(s.nor,o*3);uv.set(p.uv,o*2);ji.set(p.ji,o*4);jw.set(p.jw,o*4);
    for(let i=0;i<p.n;i++){const x=p.x[i],t=x>>3,c=cols[x&7],r=t===15?((x&7)===4?C.badge:lab):C['t'+t]||C.t0,q=(o+i)*4;col[(o+i)*3]=c.r;col[(o+i)*3+1]=c.g;col[(o+i)*3+2]=c.b;lt[q]=r[0];lt[q+1]=r[1];lt[q+2]=t===15?-r[2]:r[2];lt[q+3]=r[3]}
    for(let i=0;i<p.i.length;i++)I[a++]=p.i[i]+o;for(let i=0;i<f.length;i++)F[b++]=f[i]+o;o+=p.n}
  return keep(K,key,pair({position:BA(pos,3),normal:BA(nor,3),uv:BA(uv,2),skinIndex:BA(ji,4),skinWeight:BA(jw,4,true),color:BA(col,3),lfT:BA(lt,4)},I,F))};
/* its one material: a tile of the atlas repeats inside its cell (lfT = the cell; a patch, with a negative width, is drawn once) */
P.hjMat=()=>{if(HJM)return HJM;const m=HJM=new T.MeshStandardMaterial({map:P.hj&&P.hj.tex,vertexColors:true,roughness:.84,metalness:0,envMapIntensity:.35,side:T.DoubleSide});m.name='lfHjGear';m.customProgramCacheKey=()=>'lfhj1';m.dispose=()=>{};
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 lfT;varying vec4 vLfT;varying vec2 vLfU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLfT=lfT;\n#ifdef USE_MAP\nvLfU=uv;\n#endif');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vLfT;varying vec2 vLfU;').replace('#include <map_fragment>','#ifdef USE_MAP\n{vec2 sz=abs(vLfT.zw),f=vLfT.z<0.?vec2(clamp(vLfU.x,0.,1.),1.-clamp(vLfU.y,0.,1.)):fract(vLfU);diffuseColor*=textureGrad(map,vLfT.xy+f*sz,dFdx(vLfU)*sz,dFdy(vLfU)*sz);}\n#endif')};return m};
P.unpack=unpack;   // for a model of its own on the same skeleton (the Veiled Bride, g3d/avatar.js)
/* the skeleton as three.js bones with one plain body mesh on it (what g3d/avatar.js clones per person) */
P.rig=K=>{const sc=new T.Group(),by={};for(const [i,n,p,t,q,s] of K.nodes){const b=by[i]=K.joints.includes(n)?new T.Bone():new T.Object3D();b.name=n;b.position.fromArray(t);b.quaternion.fromArray(q);b.scale.fromArray(s)}
  for(const [i,,p] of K.nodes)(by[p]||sc).add(by[i]);sc.updateMatrixWorld(true);const nm={};for(const [i,n] of K.nodes)nm[n]=by[i];
  const b=P.body(K,[],[]),m=new T.SkinnedMesh(b.near,new T.MeshBasicMaterial());m.name='body';sc.add(m);m.bind(new T.Skeleton(K.joints.map(n=>nm[n])),new T.Matrix4());return sc};
})();
