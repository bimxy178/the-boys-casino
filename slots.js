/* The Boys Casino slot machines: four original games, each modelled on a common kind of real slot.
   - Ruby Sevens: classic 3-reel, 5 lines, blanks on the reels, a doubling wild
   - Starfall: 5-reel video slot, 20 lines, wild, scatter-triggered free spins with all wins doubled
   - Gold Rush 243: 5x3 "243 ways" (any position on adjacent reels), wilds on reels 2-4, free spins that add wilds
   - Lucky Lanterns: 5x3, 25 lines, lanterns carry cash values; 6+ lanterns start Hold & Spin (3 respins, reset on
     every new lantern, fill the screen for the Grand jackpot)
   The math lives here with no DOM, so the same code is simulated offline to set the payouts (about 95% return).
   The whole spin (base game plus any feature) is decided up front, so the owner's trainer x-ray can show it. */
(function(root){
'use strict';
const S={};
const seeded=seed=>{let s=seed>>>0||1;return()=>(s=(s*16807)%2147483647)/2147483647};
function strip(counts,seed,gap){const a=[];for(const[k,n]of Object.entries(counts))for(let i=0;i<n;i++)a.push(k);const r=seeded(seed);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  // keep specials from bunching up next to each other
  for(let pass=0;pass<4;pass++)for(let i=0;i<a.length;i++){const n=a[(i+1)%a.length];if(a[i]===n&&/^(W|SC|LANT|R7|B7)$/.test(a[i])){const j=(i+2+Math.floor(r()*(a.length-3)))%a.length;[a[(i+1)%a.length],a[j]]=[a[j],a[(i+1)%a.length]]}}
  if(gap){const b=[];for(const x of a)b.push(x,'-');return b}return a}
const L20=[[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],
  [2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[0,2,2,2,0]];
const L25=[...L20,[2,0,0,0,2],[0,0,2,0,0],[2,2,0,2,2],[1,0,2,0,1],[1,2,0,2,1]];
const L5=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];
const view=(m,stops)=>m.strips.map((s,r)=>[0,1,2].map(k=>s[(stops[r]+k)%s.length]));
const spinStops=(m,rng)=>m.strips.map(s=>Math.floor(rng()*s.length));
// left-to-right line evaluation with a substituting wild; scatters never take part
function lineEval(syms,pays,wild,scat){let first=null;for(const s of syms){if(s===scat)break;if(s!==wild){first=s;break}}
  let w=0;for(const s of syms){if(s===wild)w++;else break}
  let n=0;if(first)for(const s of syms){if(s===first||s===wild)n++;else break}
  const ps=first&&pays[first]?pays[first][n]||0:0,pw=pays[wild]?pays[wild][w]||0:0;
  if(pw>0&&pw>=ps)return{sym:wild,n:w,x:pw};if(ps>0)return{sym:first,n,x:ps};return null}
function linesWins(m,grid,lineBet,mult=1){const wins=[];m.lines.forEach((ln,i)=>{const syms=ln.map((row,r)=>grid[r][row]);const e=lineEval(syms,m.pays,m.wild,m.scat);
    if(e)wins.push({line:i,sym:e.sym,n:e.n,cells:ln.slice(0,e.n).map((row,r)=>[r,row]),amt:e.x*lineBet*mult})});return wins}
const scale=(pays,k)=>{for(const a in pays)for(const n in pays[a])pays[a][n]=Math.round(pays[a][n]*k*2)/2;return pays};
const scatCells=(grid,sc)=>{const c=[];grid.forEach((col,r)=>col.forEach((s,k)=>{if(s===sc)c.push([r,k])}));return c};

/* ---------- Ruby Sevens (classic 3-reel) ---------- */
{const m={id:'ruby',name:'Ruby Sevens',kind:'classic',reels:3,lines:L5,wild:'W',
  strips:[strip({W:1,R7:2,B7:3,B3:4,B2:5,B1:6,CH:4},11,true),strip({W:1,R7:2,B7:3,B3:4,B2:5,B1:6,CH:4},23,true),strip({W:1,R7:2,B7:3,B3:4,B2:5,B1:6,CH:4},37,true)],
  table:[['W',null,1000],['R7',null,250],['B7',null,125],['B3',null,64],['ANY7',['R7','B7'],38],['B2',null,32],['B1',null,13],['ANYBAR',['B3','B2','B1'],6],['CH',null,25]],
  cherry:[0,2,6]};
 const chL=s=>{let c=0;for(const v of s){if(v==='CH')c++;else break}return c};
 m.lineEval=function(s){const nw=s.filter(x=>x==='W').length;if(nw===3)return{sym:'W',x:1000,n:3};if(s.includes('-')){const c=chL(s);return c?{sym:'CH',x:m.cherry[c]||0,n:c,part:1}:null}
   let best=null;for(const[k,grp,x]of m.table){if(k==='W')continue;const ok=s.every(v=>v==='W'||(grp?grp.includes(v):v===k));if(ok){const xx=x*Math.pow(2,nw);if(!best||xx>best.x)best={sym:k,x:xx,n:3,wild:nw}}}
   if(best)return best;const c=chL(s);return c?{sym:'CH',x:m.cherry[c]||0,n:c,part:1}:null};
 m.spin=function(bet,rng){const stops=spinStops(m,rng),grid=view(m,stops),lb=bet/5,wins=[];
   m.lines.forEach((ln,i)=>{const s=ln.map((row,r)=>grid[r][row]),e=m.lineEval(s);if(e&&e.x>0)wins.push({line:i,sym:e.sym,n:e.n,cells:ln.map((row,r)=>[r,row]).filter((c,r)=>!e.part||r<e.n),amt:e.x*lb})});
   const total=wins.reduce((a,w)=>a+w.amt,0);return{m:m.id,bet,stops,grid,wins,total}};
 S.ruby=m}

/* ---------- Starfall (5-reel video, 20 lines, free spins) ---------- */
{const base={W:2,SC:2,CO:3,PL:4,MO:5,GE:6,A:8,K:9,Q:10,J:11,T:12},fsb={W:3,SC:2,CO:4,PL:4,MO:5,GE:6,A:8,K:9,Q:10,J:10,T:11};
 const m={id:'star',name:'Starfall',kind:'lines',reels:5,lines:L20,wild:'W',scat:'SC',
  strips:[0,1,2,3,4].map(r=>strip(r===0?{...base,W:0}:base,101+r*7)),fstrips:[0,1,2,3,4].map(r=>strip(r===0?{...fsb,W:0}:fsb,501+r*7)),
  pays:scale({W:{3:50,4:250,5:1000},CO:{3:30,4:100,5:400},PL:{3:20,4:75,5:250},MO:{3:15,4:50,5:150},GE:{3:10,4:30,5:100},A:{3:6,4:20,5:75},K:{3:5,4:15,5:60},Q:{3:4,4:12,5:50},J:{3:3,4:10,5:40},T:{3:3,4:8,5:30}},4.85),
  scatPay:{3:2,4:10,5:50},fsAward:{3:10,4:12,5:15},fsMult:2};
 const one=(bet,rng,strips,mult)=>{const mm={...m,strips},stops=spinStops(mm,rng),grid=view(mm,stops),wins=linesWins(m,grid,bet/20,mult),sc=scatCells(grid,'SC');
   if(sc.length>=3)wins.push({scat:1,sym:'SC',n:sc.length,cells:sc,amt:m.scatPay[Math.min(5,sc.length)]*bet*mult});return{stops,grid,wins,win:wins.reduce((a,w)=>a+w.amt,0),sc:sc.length}};
 m.spin=function(bet,rng){const b=one(bet,rng,m.strips,1),out={m:m.id,bet,stops:b.stops,grid:b.grid,wins:b.wins,total:b.win};
   if(b.sc>=3){let left=m.fsAward[Math.min(5,b.sc)],cnt=0;const spins=[];while(left>0&&cnt<100){left--;cnt++;const f=one(bet,rng,m.fstrips,m.fsMult);if(f.sc>=3){f.re=10;left+=10}spins.push(f)}
     out.fs={n:m.fsAward[Math.min(5,b.sc)],spins,total:spins.reduce((a,f)=>a+f.win,0)};out.total+=out.fs.total}
   return out};
 S.star=m}

/* ---------- Gold Rush 243 (ways to win) ---------- */
{const base={W:2,SC:4,NU:3,PI:4,LA:5,HO:6,CA:6,A:8,K:9,Q:10,J:10,T:11};
 const m={id:'gold',name:'Gold Rush 243',kind:'ways',reels:5,wild:'W',scat:'SC',
  strips:[0,1,2,3,4].map(r=>{const c={...base};if(r===0||r===4)c.W=0;if(r===1||r===3)c.SC=0;return strip(c,301+r*11)}),
  pays:scale({NU:{3:25,4:75,5:300},PI:{3:20,4:60,5:200},LA:{3:15,4:40,5:150},HO:{3:10,4:30,5:100},CA:{3:10,4:25,5:80},A:{3:5,4:15,5:50},K:{3:5,4:12,5:40},Q:{3:4,4:10,5:30},J:{3:3,4:8,5:25},T:{3:3,4:8,5:20}},5.85),
  coins:50,scatPay:{3:3},fsN:8,fsWilds:2};
 m.ways=function(grid,bet){const wins=[];for(const sym in m.pays){let ways=1,n=0;const cells=[];for(let r=0;r<5;r++){const hit=[];grid[r].forEach((s,k)=>{if(s===sym||s==='W')hit.push([r,k])});if(!hit.length)break;ways*=hit.length;n++;cells.push(...hit)}
     if(n>=3&&m.pays[sym][n])wins.push({sym,n,ways,cells,amt:m.pays[sym][n]*ways*bet/m.coins})}return wins};
 const one=(bet,rng,extra)=>{const stops=spinStops(m,rng),grid=view(m,stops);let add=[];
   if(extra){const pool=[];for(let r=1;r<=3;r++)for(let k=0;k<3;k++)if(grid[r][k]!=='SC'&&grid[r][k]!=='W')pool.push([r,k]);for(let i=0;i<extra&&pool.length;i++){const c=pool.splice(Math.floor(rng()*pool.length),1)[0];grid[c[0]][c[1]]='W';add.push(c)}}
   const wins=m.ways(grid,bet),sc=scatCells(grid,'SC');if(sc.length>=3)wins.push({scat:1,sym:'SC',n:sc.length,cells:sc,amt:m.scatPay[3]*bet});return{stops,grid,wins,win:wins.reduce((a,w)=>a+w.amt,0),sc:sc.length,add}};
 m.spin=function(bet,rng){const b=one(bet,rng,0),out={m:m.id,bet,stops:b.stops,grid:b.grid,wins:b.wins,total:b.win};
   if(b.sc>=3){let left=m.fsN,cnt=0;const spins=[];while(left>0&&cnt<60){left--;cnt++;const f=one(bet,rng,m.fsWilds);if(f.sc>=3){f.re=m.fsN;left+=m.fsN}spins.push(f)}
     out.fs={n:m.fsN,spins,total:spins.reduce((a,f)=>a+f.win,0)};out.total+=out.fs.total}
   return out};
 S.gold=m}

/* ---------- Lucky Lanterns (Hold & Spin) ---------- */
{const base={W:2,LANT:13,KO:3,IN:4,FA:5,LO:6,A:8,K:9,Q:10,J:10,T:11};
 const m={id:'lant',name:'Lucky Lanterns',kind:'hold',reels:5,lines:L25,wild:'W',scat:'LANT',
  strips:[0,1,2,3,4].map(r=>strip(r===0?{...base,W:0}:base,701+r*13)),
  pays:scale({W:{3:40,4:150,5:600},KO:{3:30,4:100,5:300},IN:{3:20,4:70,5:200},FA:{3:15,4:50,5:150},LO:{3:10,4:30,5:100},A:{3:6,4:20,5:60},K:{3:5,4:15,5:50},Q:{3:4,4:12,5:40},J:{3:3,4:10,5:30},T:{3:3,4:8,5:25}},4.7),
  vals:[[1,300],[2,240],[3,160],[5,110],[8,60],[10,45],[15,25],[25,8],['MINI',8],['MINOR',2.5],['MAJOR',.4]],
  jack:{MINI:15,MINOR:40,MAJOR:150,GRAND:1000},trig:6,pLand:.081};
 const vw=m.vals.reduce((a,v)=>a+v[1],0);
 m.val=rng=>{let x=rng()*vw;for(const[v,w]of m.vals){x-=w;if(x<0)return v}return 1};
 m.worth=(v,bet)=>(typeof v==='number'?v:m.jack[v])*bet;
 m.spin=function(bet,rng){const stops=spinStops(m,rng),grid=view(m,stops),vals={};
   grid.forEach((col,r)=>col.forEach((s,k)=>{if(s==='LANT')vals[r*3+k]=m.val(rng)}));
   const wins=linesWins(m,grid,bet/25),out={m:m.id,bet,stops,grid,vals,wins,total:wins.reduce((a,w)=>a+w.amt,0)};
   const nL=Object.keys(vals).length;
   if(nL>=m.trig){const held={...vals},steps=[];let left=3;
     while(left>0&&Object.keys(held).length<15){const nw=[];for(let i=0;i<15;i++)if(held[i]==null&&rng()<m.pLand){const v=m.val(rng);held[i]=v;nw.push([i,v])}
       if(nw.length)left=3;else left--;steps.push({nw,left})}
     const grand=Object.keys(held).length===15;let tot=Object.values(held).reduce((a,v)=>a+m.worth(v,bet),0);if(grand)tot+=m.jack.GRAND*bet;
     out.hold={start:{...vals},steps,held,grand,total:tot};out.total+=tot}
   return out};
 S.lant=m}

S.ORDER=['ruby','star','gold','lant'];
S.spin=(id,bet,rng)=>S[id].spin(bet,rng||Math.random);
// trainer: draw spins until one fits the chosen kind of result (never more than a few thousand tries)
S.force=(id,bet,kind,rng)=>{rng=rng||Math.random;let o=null;for(let i=0;i<20000;i++){o=S.spin(id,bet,rng);const x=o.total/bet;
    if(kind==='lose'?x===0:kind==='small'?x>0&&x<5:kind==='big'?x>=20:kind==='feature'?!!(o.fs||o.hold):kind==='mega'?x>=100:true)return o}return o};
if(typeof module!=='undefined'&&module.exports)module.exports=S;else root.SLOTS=S;
})(typeof window!=='undefined'?window:globalThis);
