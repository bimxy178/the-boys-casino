/* ---------- animated skins (Dec 20): one shader library for kart paint, helmets and driver suits ----------
   window.SKFX = { glsl, T, N, patch(material, opts) }.
   glsl defines  vec3 sfx(int id, vec3 p, float al, float t, vec3 A, vec3 B, vec3 C, inout float gl)
     p  = object position in roughly unit-sized space (callers scale), y up
     al = the "along" coordinate (kart nose to tail, suit top to bottom) that moving patterns flow on
     A, B, C = the skin's three colours; gl comes back as how much of the colour glows (added as emissive)
   Every effect is a few lines of maths on the position and one shared time uniform (T, ticked here once per frame), so a
   skin costs no textures and no extra draw calls; one program serves every skin (the id is a uniform). */
(function(){'use strict';
const T={value:0};
const glsl=`
float sfxH(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float sfxH2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sfxN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(sfxH(i),sfxH(i+vec3(1,0,0)),f.x),mix(sfxH(i+vec3(0,1,0)),sfxH(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(sfxH(i+vec3(0,0,1)),sfxH(i+vec3(1,0,1)),f.x),mix(sfxH(i+vec3(0,1,1)),sfxH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sfxF(vec3 p){return sfxN(p)*.55+sfxN(p*2.03+7.1)*.3+sfxN(p*4.1+3.3)*.15;}
vec3 sfxHue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}
vec3 sfxPal3(vec3 A,vec3 B,vec3 C,float x){x=fract(x)*3.;return x<1.?mix(A,B,smoothstep(0.,1.,x)):x<2.?mix(B,C,smoothstep(1.,2.,x)):mix(C,A,smoothstep(2.,3.,x));}
float sfxLine(float v,float w){return 1.-smoothstep(0.,w,abs(fract(v)-.5)*2.);}
float sfxYn=.5;vec3 sfxAx=vec3(0.,0.,-1.);   // set by the caller before sfx(): height 0 (bottom) to 1 (top), and the "along" axis
vec3 sfx(int id,vec3 p,float al,float t,vec3 A,vec3 B,vec3 C,inout float gl){
 vec3 c=A;gl=0.;float yn=sfxYn;vec3 ux=normalize(cross(sfxAx,abs(sfxAx.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),vx=cross(sfxAx,ux);
 float ang=atan(dot(p,vx),dot(p,ux)),rad=length(p-sfxAx*dot(p,sfxAx));   // angle and distance around the along axis
 if(id==1){            // chameleon: the whole body drifts through the three colours, a soft wave running down it
  c=sfxPal3(A,B,C,t*.09+al*.12+sfxN(p*1.5)*.15);float sh=pow(.5+.5*sin(al*2.2-t*1.4+p.x),14.);c=mix(c,vec3(1.),sh*.35);gl=.06+sh*.25;
 }else if(id==2){      // rainbow road: hue bands sliding nose to tail
  c=sfxHue(al*.55-t*.35+p.y*.25)*.82+.08;c=mix(c,A,.15);gl=.32;
 }else if(id==3){      // pulse: dark body, neon lines breathing
  float l=max(sfxLine(al*2.5,.09),sfxLine(p.x*2.+.5,.07));float b=.55+.45*sin(t*2.6-al*1.5);
  c=mix(A,B,l*.85);gl=l*(.9+1.6*b);c=mix(c,C,l*b*.5);
 }else if(id==4){      // warp: light streaks racing back along the body in lanes
  float ln=floor(p.x*9.+p.y*5.),h=sfxH2(vec2(ln,3.)),s=fract(al*.7-t*(1.2+h*1.4)+h*7.);
  float st=smoothstep(0.,.03,s)*(1.-smoothstep(.03,.28+h*.2,s))*step(.35,h);
  c=mix(A,B,.15*sfxN(p*3.));c=mix(c,mix(B,C,h),st);gl=st*2.2;
 }else if(id==5){      // lava: cooled rock with glowing cracks that flow and throb
  float n=sfxF(p*2.6+vec3(0,-t*.18,t*.25));float cr=1.-smoothstep(.015,.07,abs(n-.5));
  float hot=smoothstep(.55,.75,n);c=mix(A,B,hot*.6);c=mix(c,C,cr);gl=cr*(1.5+.8*sin(t*2.+n*20.))+hot*.25;
 }else if(id==6){      // plasma: liquid colour fields rolling over each other
  float v=sin(p.x*5.+t)+sin(p.y*6.-t*1.3)+sin((al+p.x)*4.+t*.7)+sin(length(p.xy*5.+vec2(sin(t*.3),cos(t*.4)))*2.-t*1.6);
  c=sfxPal3(A,B,C,v*.18+t*.05);gl=.35;
 }else if(id==7){      // circuit: printed traces with pulses running along them
  vec2 q=vec2(p.x*5.+p.y*2.,al*5.);vec2 cl=floor(q),f=fract(q)-.5;float h=sfxH2(cl);
  float tr=h<.5?1.-smoothstep(.03,.07,abs(f.x)):1.-smoothstep(.03,.07,abs(f.y));float pad=1.-smoothstep(.1,.16,length(f-vec2(h-.5,.5-h)*.6));
  tr=max(tr*step(.18,h),pad*step(.82,h));float pu=pow(fract(al*.6-t*.7+h*.37),10.);
  c=mix(A,B*.7,tr);c=mix(c,C,tr*pu);gl=tr*(.35+3.*pu);
 }else if(id==8){      // storm: lightning arcs crawling over a thundercloud body
  float n=sfxN(p*3.2+vec3(t*1.7,t*.9,-t*1.3)),n2=sfxN(p*6.+vec3(-t*2.3,t,t*1.1));
  float a=1.-smoothstep(0.,.035,abs(n-.5)),a2=1.-smoothstep(0.,.025,abs(n2-.5));float fl=.55+.45*step(.4,sfxH2(vec2(floor(t*14.),1.)));
  c=mix(A,B*.3,sfxF(p*2.+t*.1));float e=max(a,a2*.7)*fl;c=mix(c,C,e);gl=e*3.;
 }else if(id==9){      // galaxy: drifting nebula with twinkling stars
  float n=sfxF(p*1.8+vec3(t*.04,0,-t*.06)),n2=sfxF(p*3.1-t*.05);float nb=smoothstep(.3,.75,n),nc=smoothstep(.5,.85,n2);c=mix(A,B,nb);c=mix(c,C,nc*.85);
  vec3 sc=floor(p*22.);float h=sfxH(sc),tw=.35+.65*pow(max(0.,sin(t*2.5+h*60.)),4.);float st=step(.9,h)*(1.-smoothstep(.1,.3,length(fract(p*22.)-.5)))*tw;
  c+=st*vec3(1.);gl=.25+nb*.35+nc*.6+st*2.5;
 }else if(id==10){     // hex scan: a honeycomb lit by a sweep that runs over it
  vec2 q=vec2(p.x+p.y*.4,al)*7.;vec2 r=vec2(1.,1.732),h1=mod(q,r)-r*.5,h2=mod(q-r*.5,r)-r*.5;vec2 g=dot(h1,h1)<dot(h2,h2)?h1:h2;vec2 id2=q-g;
  float e=max(abs(g.x)*.866+abs(g.y)*.5,abs(g.y));float edge=smoothstep(.40,.47,e);float sw=fract(t*.22)*6.-3.;float band=exp(-pow((al-sw)*2.2,2.));
  float fl=step(.7,sfxH2(floor(id2)))*(.5+.5*sin(t*3.+sfxH2(id2)*20.));
  c=mix(A,B,edge*.8);c=mix(c,C,(1.-edge)*max(band*.85,fl*.35));gl=edge*.5+(1.-edge)*(band*1.6+fl*.6);
 }else if(id==11){     // tide: deep water with light caustics dancing on it
  vec2 q=vec2(p.x+al*.3,al+p.y)*3.5;float k=0.;for(int i=0;i<3;i++){float fi=float(i);q+=vec2(sin(q.y*1.3+t*.8+fi),cos(q.x*1.1-t*.6+fi*2.));k+=1./(1.+20.*abs(sin(q.x+q.y)));}
  c=mix(A,B,.5+.5*sin(p.y*3.+t*.5));float kk=smoothstep(.35,1.2,k);c=mix(c,C,kk);gl=kk*1.3;
 }else if(id==12){     // code rain: columns of glyphs falling with bright heads
  float col=floor(p.x*16.+p.y*4.),h=sfxH2(vec2(col,9.)),y=al*10.;float sp=1.5+h*2.5;float tr=fract(-y*.06-t*sp*.1+h);
  float cell=step(.35,sfxH2(vec2(col,floor(y)+floor(t*6.+h*9.))));vec2 f=fract(vec2(p.x*16.+p.y*4.,y));float gm=step(.15,f.x)*step(f.x,.85)*step(.12,f.y)*step(f.y,.88);
  float hd=pow(tr,14.),tl=pow(tr,3.);c=mix(A,B,tl*cell*gm*.9);c=mix(c,C,hd*gm);gl=(tl*cell*.9+hd*2.5)*gm;
 }else if(id==13){     // chevrons racing backwards with lit edges
  float v=al*2.2+abs(p.x)*2.6-t*1.1;float s=step(.5,fract(v)),e=sfxLine(v*2.+.5,.12);c=mix(A,B,s);c=mix(c,C,e*.85);gl=e*1.3+s*.08;
 }else if(id==14){     // holo foil: iridescent colours sliding over silver
  float h=dot(p,vec3(.7,.9,.5))*1.2+sfxN(p*2.5)*.6+t*.12;c=mix(vec3(.85),sfxHue(h),.55)*mix(vec3(1.),A,.35);c=mix(c,B,.1);gl=.12;
 }else if(id==15){     // blaze: flames licking up the sides
  float lat=ang*1.3+al*.8;float n=sfxF(vec3(lat*2.2,yn*4.-t*1.7,t*.3)),n2=sfxN(vec3(lat*5.,yn*2.-t*2.6,1.));
  float f=(1.-yn)*1.25+(n-.5)*1.6+(n2-.5)*.9-.7;float m1=smoothstep(.0,.1,f),m2=smoothstep(.5,.85,f)*.75;
  c=mix(A,B,m1);c=mix(c,mix(B,C,.85),m2);float tip=m1*(1.-smoothstep(.12,.3,f));c=mix(c,C,tip*.35);gl=m1*.9+m2*1.2+tip*.4;
 }else if(id==16){     // aurora: slow curtains of light drifting over a night sky
  float lat=ang*1.4+al*.5;float r=sin(lat*2.+sin(yn*5.+t*.45)*1.3+t*.3)*.5+.5;float cu=pow(r,5.)*(.45+.55*sfxN(vec3(lat*4.,t*.6,yn*3.)))*smoothstep(.0,.5,yn);float cu2=pow(sin(lat*3.1-t*.37+yn*4.)*.5+.5,10.);
  c=mix(A,mix(B,C,.5+.5*sin(t*.5+al)),cu);c=mix(c,C,cu2*.7);gl=cu*1.7+cu2*1.2;
 }else if(id==17){     // checker flip: chequers flipping in a wave across the body
  vec3 q=floor(p*6.);float w=sin(t*2.2-(q.x+q.z+q.y)*.55);float s=mod(q.x+q.y+q.z,2.);float fl=step(0.,w);float sq=abs(s-fl);
  vec3 f=abs(fract(p*6.)-.5);float edge=smoothstep(.42,.49,max(f.x,max(f.y,f.z)));c=mix(A,B,sq);c=mix(c,C,edge*smoothstep(.6,1.,abs(w)));gl=edge*abs(w)*.9;
 }else if(id==18){     // glitch: clean paint that tears into colour blocks and scan lines
  vec3 b=floor(p*vec3(5.,11.,5.));float h=sfxH(b+floor(t*7.));float g=step(.86,h)*step(.6,sfxH2(vec2(floor(t*3.),2.)));
  float sl=.88+.12*step(.5,fract(p.y*60.+t*4.));c=A*sl;c=mix(c,h>.93?C:B,g);gl=g*1.8+.03;
 }else if(id==19){     // heartbeat: a cardiograph line sweeping along, the body pulsing with each beat
  float x=fract(al*.45-t*.55),y=(yn-.5)*3.;float ecg=x<.42?0.:x<.46?(x-.42)*25.:x<.5?1.-(x-.46)*50.:x<.54?-1.+(x-.5)*25.:0.;
  float ln=1.-smoothstep(.04,.12,abs(y-ecg*.8));float bt=fract(t*1.1);float pul=exp(-bt*9.)+exp(-max(0.,bt-.22)*9.)*.6*step(.22,bt);
  c=mix(A,C,pul*.35);c=mix(c,B,ln);gl=ln*2.+pul*.6;
 }else if(id==20){     // ooze: toxic drips sliding down over a glowing slime coat
  float lat=ang*2.6+p.x*.5;float cl=floor(lat),h=sfxH2(vec2(cl,5.));float fx=fract(lat)-.5;float y=yn*2.2+t*(.08+.12*h)+h*5.;float d=fract(y);
  float len=.35+.4*h;float w=(.07+.07*h)*mix(1.,1.6,smoothstep(len-.12,len,1.-d))*step(.3,h);   // a streak with a fat drop at its foot
  float drip=(1.-smoothstep(w-.02,w+.02,abs(fx)))*step(1.-len,1.-d)*smoothstep(1.,.92,1.-d+.0);float top=smoothstep(.78,.86,yn+(sfxN(vec3(lat*3.,t*.2,0.))-.5)*.12);
  float sl=sfxF(p*3.+vec3(0,t*.3,0));c=mix(A,B,smoothstep(.55,.7,sl)*.6);float g=max(drip,top);c=mix(c,C,g);gl=g*1.3+smoothstep(.55,.7,sl)*.3;
 }else if(id==21){     // shape-shift camo: blobs that crawl and morph
  float n=sfxF(p*3.+vec3(t*.12,-t*.08,t*.1));c=n<.42?A:n<.58?B:C;float e=1.-smoothstep(0.,.02,min(abs(n-.42),abs(n-.58)));c*=1.-e*.35;gl=.02;
 }else if(id==22){     // zebra: stripes that warp and wriggle
  float v=sin(al*11.+2.2*sin(p.y*5.+t*1.1)+1.8*sin(p.x*4.-t*.8));float s=smoothstep(-.12,.12,v);c=mix(A,B,s);c=mix(c,C,(1.-abs(v))*.25*(.5+.5*sin(t*2.)));gl=.05;
 }else if(id==23){     // scanner: bright scan lines sweeping up the body over a gradient
  float b=fract(yn*2.6-t*.45),b2=fract(yn*2.6-t*.45+.5);float ln=pow(b,22.)+pow(b2,40.)*.5;
  c=mix(A,B,smoothstep(.1,1.,yn)*.7);c=mix(c,C,ln);gl=ln*2.4+.05;
 }else if(id==24){     // ripple: rings spreading out from the middle
  float d=length(vec2(p.x,al*.7));float r=sin(d*15.-t*3.5);float cr=smoothstep(.75,1.,r);c=mix(A,B,.5+.5*r);c=mix(c,C,cr);gl=cr*1.2;
 }else if(id==25){     // scales: overlapping scales with a shimmer rolling over them
  vec2 q=vec2(p.x*9.+p.y*3.,al*9.);q.x+=step(1.,mod(floor(q.y),2.))*.5;vec2 f=fract(q)-vec2(.5,0.);float d=length(f*vec2(1.,1.25));
  float sh=.5+.5*sin(al*3.-t*2.+p.y*4.);c=mix(A,B,smoothstep(.2,.9,d)*.7+sh*.3);float ed=smoothstep(.45,.5,d)*(1.-smoothstep(.5,.56,d));c=mix(c,C,ed*.8+sh*.15);gl=ed*.6+sh*.2;
 }else if(id==26){     // glitter: metal flake with sparks winking all over it
  vec3 q=floor(p*38.);float h=sfxH(q),tw=pow(max(0.,sin(t*3.1+h*80.)),24.);float sp=tw*step(.55,h);
  c=mix(A,B,sfxN(p*4.+t*.05)*.5);c=mix(c,mix(B,C,h),sp);gl=sp*3.+.04;
 }else if(id==27){     // pop dots: polka dots swelling and shrinking in waves
  vec2 q=vec2(p.x*5.+p.y*2.,al*5.);vec2 cl=floor(q);float h=sfxH2(cl);float r=.18+.16*sin(t*2.6+h*6.28+cl.x*.6);float d=length(fract(q)-.5);
  float dot1=1.-smoothstep(r,r+.04,d);c=mix(A,mod(cl.x+cl.y,2.)<.5?B:C,dot1);gl=dot1*.7;
 }else if(id==28){     // marble: veins flowing slowly through polished stone, gold glints
  float n=sfxF(p*1.6+vec3(0,t*.05,t*.07));float v=abs(sin(p.x*2.2+al*1.5+n*7.)),v2=abs(sin(p.z*3.+al*2.7-n*9.+1.));float vein=max(1.-smoothstep(0.,.22,v),(1.-smoothstep(0.,.1,v2))*.6);c=mix(A,B*.9,smoothstep(.3,.8,n)*.18);
  c=mix(c,B,vein*.9);float gd=1.-smoothstep(0.,.03,abs(n-.6));c=mix(c,C,gd);gl=gd*1.2+vein*.05;
 }else if(id==29){     // liquid metal: molten gold rippling, highlights rolling across
  float n=sfxF(p*2.4+vec3(t*.2,-t*.15,t*.25));float b=sin(n*14.+t*1.5)*.5+.5;c=mix(A,B,b);c=mix(c,C,pow(b,8.)*.8);gl=pow(b,8.)*.5+.04;
 }else if(id==30){     // frost: ice crystals creeping in and melting away
  float n=sfxF(p*5.)+sfxN(p*14.)*.2;float k=.42+.22*sin(t*.5);float fr=smoothstep(k-.03,k+.03,n);float cr=1.-smoothstep(0.,.025,abs(n-k));float fb=1.-smoothstep(0.,.05,abs(fract(n*9.)-.5));fr=max(fr,fb*fr*.5);
  c=mix(A,B,fr);c=mix(c,C,cr);gl=cr*1.6+fr*.15;
 }else if(id==31){     // vortex: a spiral wound round the body, turning
  float s=sin(ang*3.+al*4.-t*2.4+rad*6.);c=sfxPal3(A,B,C,s*.3+.5+t*.04);float e=1.-smoothstep(0.,.15,abs(s));gl=e*.8+.08;
 }else if(id==32){     // barber: a three-colour helix running along
  float s=fract(ang/6.2832*2.+al*1.4-t*.6);c=s<.333?A:s<.666?B:C;float e=1.-smoothstep(0.,.03,min(min(abs(s-.333),abs(s-.666)),min(s,1.-s)));c=mix(c,vec3(1.),e*.5);gl=e*.6+.05;
 }else if(id==33){     // sunburst: rays turning round a hot core
  float a=atan(al,p.x),r=length(vec2(p.x,al));float ray=smoothstep(.2,.9,sin(a*10.+t*1.4))*(1.-smoothstep(.2,1.8,r));
  c=mix(A,B,ray);c=mix(c,C,exp(-r*3.)*(.7+.3*sin(t*3.)));gl=ray*.9+exp(-r*3.)*1.2;
 }else if(id==34){     // disco: mirror tiles flashing to the beat
  vec3 q=floor(p*9.);float h=sfxH(q);float beat=floor(t*2.2);float on=step(.72,sfxH(q+beat));vec3 f=abs(fract(p*9.)-.5);float gap=smoothstep(.44,.48,max(f.x,max(f.y,f.z)));
  c=mix(A,sfxPal3(A,B,C,h+beat*.13)*1.2,on);c=mix(c,A*.2,gap);gl=on*(1.-gap)*1.3*exp(-fract(t*2.2)*2.);
 }else if(id==35){     // nebula pulse: soft colour clouds that brighten in slow breaths
  float n=sfxF(p*2.2+vec3(t*.07,t*.05,0)),n2=sfxF(p*4.3-vec3(0,t*.09,t*.04));float br=.6+.4*sin(t*1.3+n*6.);
  c=mix(A,B,smoothstep(.4,.7,n));c=mix(c,C,smoothstep(.55,.8,n2)*br);gl=smoothstep(.55,.8,n2)*br*1.3+.1;
 }else if(id==36){     // equalizer: bars of light bouncing like a music meter
  float col=floor(ang*2.+al*3.),h=sfxH2(vec2(col,4.));float lv=.35+.45*abs(sin(t*(2.+h*3.)+h*9.))-.2;float y=yn;
  float seg=step(.25,fract(y*8.));float on=step(y,lv+.4)*seg;c=mix(A,mix(B,C,smoothstep(.3,.9,y)),on);gl=on*1.4;
 }
 return c;}
`;
// the shader effects by number (cases.js uses the names in item text)
const N=36;
function tick(now){T.value=now/1000;requestAnimationFrame(tick)}requestAnimationFrame(tick);
/* patch a MeshStandardMaterial so its (masked) colour comes from an effect. opts: {scale, al:[x,y,z] axis for "along",
   mask:'vc'|'all'|'attr'} ('attr' = a float attribute sfm on the geometry, 1 where the skin goes). Uniforms on m.userData.sfx:
   id, A, B, C, met, rough. Returns the uniforms. */
function patch(m,o={}){const U={sfId:{value:0},sfA:{value:new THREE.Color()},sfB:{value:new THREE.Color()},sfC:{value:new THREE.Color()},sfS:{value:o.scale||1},
    sfAx:{value:new THREE.Vector3(...(o.al||[0,0,-1])).normalize()},sfY:{value:new THREE.Vector2(...(o.yr||[-1,1]))},sfMet:{value:.2},sfRo:{value:.3},sfT:T};m.userData.sfx=U;const attr=o.mask==='attr';
  m.customProgramCacheKey=()=>'skfx'+(attr?'a':'')+(m.vertexColors?'v':'');
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSfP;'+(attr?'attribute float sfm;varying float vSfM;':''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvSfP=position;'+(attr?'vSfM=sfm;':''));
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSfP;'+(attr?'varying float vSfM;':'')+'uniform float sfId,sfS,sfMet,sfRo,sfT;uniform vec3 sfA,sfB,sfC,sfAx;uniform vec2 sfY;'+glsl+'\nvec3 sfGlow=vec3(0.);float sfMk=0.;')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(attr?'sfMk=step(.5,vSfM);':'sfMk=1.;')+
        'if(sfId>.5&&sfMk>.5){float g=0.;vec3 q=vSfP*sfS;sfxAx=sfAx;sfxYn=clamp((vSfP.y-sfY.x)/(sfY.y-sfY.x),0.,1.);vec3 cc=sfx(int(sfId+.5),q,dot(q,sfAx),sfT,sfA,sfB,sfC,g);diffuseColor.rgb=cc;sfGlow=cc*g;}else sfMk=0.;')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,sfRo,sfMk);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,sfMet,sfMk);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sfGlow;')};
  m.needsUpdate=true;return U}
// set the uniforms from a spec {fx, c:[A,B,C], mt, ro}
function set(U,sp){U.sfId.value=sp?sp.fx|0:0;if(!sp)return;U.sfA.value.set(sp.c[0]);U.sfB.value.set(sp.c[1]);U.sfC.value.set(sp.c[2]||sp.c[1]);U.sfMet.value=sp.mt??.2;U.sfRo.value=sp.ro??.3}
window.SKFX={glsl,T,N,patch,set};
})();
