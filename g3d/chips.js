// chips: how an amount of chips looks on a table (original art), shared by blackjack, baccarat, roulette, craps and hold'em.
// mix() breaks an amount into real chip values. pile() lays the chips of one or several players down as one pile: each player's
// chips stay together, in that player's own set (X.chipMatsFor), every chip with its value printed on it and turned to face you.
// Chips of one value in one column are a single mesh, so a big pot costs a handful of draws, not a hundred.
(()=>{
'use strict';
const G=window.G3D=window.G3D||{},L=()=>window.LF3D;
// value and place in the material list (TS_DEN in table-skins.js)
const DEN=[[1e6,10],[1e5,9],[25e3,8],[5e3,7],[1e3,6],[500,4],[100,2],[25,5],[10,1],[5,0],[1,3]];
const T=.029,GAP=.158,TOP=40,geos={};   // chip height with its gap, column spacing, most chips of one value that are shown
function mix(n){n=Math.max(0,Math.floor(+n||0));const o=[];for(const[v,c]of DEN){const k=Math.floor(n/v);if(k){o.push([c,Math.min(k,TOP)]);n-=k*v}}return o}
const count=n=>mix(n).reduce((a,r)=>a+r[1],0);
function run(k){const X=L(),base=X.chipG,key=k+'';if(geos[key]?.base===base)return geos[key].g;
  const P=base.attributes.position,N=base.attributes.normal,U=base.attributes.uv,I=base.index.array,n=P.count,p=[],m=[],u=[],ix=[];
  for(let j=0;j<k;j++){const top=j===k-1,a=top?0:(j*2.399+k)%6.28,c=Math.cos(a),s=Math.sin(a),ox=top?0:Math.sin(j*7.1+k)*.003,oz=top?0:Math.cos(j*5.3+k)*.003;
    for(let i=0;i<n;i++){const x=P.getX(i),z=P.getZ(i),nx=N.getX(i),nz=N.getZ(i);p.push(x*c+z*s+ox,P.getY(i)+.014+j*T,z*c-x*s+oz);m.push(nx*c+nz*s,N.getY(i),nz*c-nx*s);u.push(U.getX(i),U.getY(i))}
    for(const i of I)ix.push(i+j*n)}
  const g=new X.THREE.BufferGeometry(),F=X.THREE.Float32BufferAttribute;g.setAttribute('position',new F(p,3));g.setAttribute('normal',new F(m,3));g.setAttribute('uv',new F(u,2));g.setIndex(ix);
  geos[key]={base,g};return g}
const setOf=pid=>{const X=L();return(pid&&X.chipMatsFor?.(pid))||X.chipMats};
// one player's chips as columns [[ci,count],...]: a column per value while that fits in `max` columns, else values share columns, big ones below
function cols(amt,max,high){const r=[];for(let[c,k]of mix(amt))for(;k>0;k-=high)r.push([c,Math.min(k,high)]);if(r.length<=max)return r.map(x=>[x]);
  const T0=Math.max(4,Math.ceil(r.reduce((a,x)=>a+x[1],0)/max)),out=[[]];let h=0;for(const x of r){if(h&&h+x[1]>T0&&out.length<max){out.push([]);h=0}out[out.length-1].push(x);h+=x[1]}return out}
/* own = [[player id, amount],...]. o.max columns per player, o.high chips of one value per column, o.row columns per row,
   o.ang direction of the row, o.tower = everything on one spot, stacked up (roulette), o.high then caps the whole column */
function pile(par,own,o={}){const X=L(),high=o.high||10,list=[];
  if(o.tower){let c=[],h=0;for(const[id,a]of own)for(let[ci,k]of mix(a))while(k>0){const n=Math.min(k,high-h);c.push([ci,n,id]);h+=n;k-=n;if(h>=high){list.push(c);c=[];h=0}}if(c.length)list.push(c)}
  else for(const[id,a]of own)for(const c of cols(a,o.max||3,high))list.push(c.map(x=>[x[0],x[1],id]));
  const row=o.row||list.length,ang=o.ang||0,ca=Math.cos(ang),sa=Math.sin(ang),rows=Math.ceil(list.length/row);
  list.forEach((c,i)=>{const r=Math.floor(i/row),inR=r===rows-1?list.length-r*row:row,a=(i%row-(inR-1)/2)*GAP,b=r*GAP*.95;let y=0;
    for(const[ci,k,id]of c){const M=setOf(id),m=new X.THREE.Mesh(run(k),M[ci%M.length]);m.position.set(a*ca-b*sa,y,a*sa+b*ca);m.rotation.y=Math.PI/2+(Math.random()-.5)*.5;m.castShadow=true;
      m.userData={chip:1,n:k,ci,own:id,y0:y};par.add(m);y+=k*T}});
  return par}
G.chips={DEN,mix,count,pile,setOf};
})();
