/* The Boys Casino: peer-to-peer stand-in for the Claude artifact runtime, used only on the free web host.
   On the host there is no window.claude, so this file gives the game the same `room` and `user` calls it uses
   inside Claude, carried over WebRTC with Trystero (MIT, lib/trystero-multi.js) and free public Nostr relays and MQTT brokers
   for finding each other. No accounts. Inside Claude (window.claude already there) it does nothing.
   Turn it on elsewhere with ?p2p in the address (local testing). ?room=name picks a private lobby. */
(function(){
  'use strict';
  if(window.claude)return;
  const q=new URLSearchParams(location.search);
  if(!(/\.github\.io$/.test(location.hostname)||q.has('p2p')))return;
  window.LF_HOSTED=true;
  // Owner badge. A browser unlocked with the developer code (Settings > Developer in the game, which saves lf_dev = the
  // code's hash) sends sha256(hash + its Trystero user id); the others check it and only then treat that player as the
  // owner (the game's OWNER id). Trystero's user id is tied to that browser's own key, so a badge can't be reused by another player.
  const OWNER_ID='u_83GGUWeot29gIZJauBw1pw',DEV_H='b7cdd2ad1f6f7f0f18fc16d2c41ff2d59e92c6a565476bce1d880b7683a0a5f4';
  const hex=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const ownVerify=async(userId,sig)=>{try{return typeof sig==='string'&&sig.length===64&&sig===await hex(DEV_H+':'+userId)}catch{return false}};
  let devOn=false;try{devOn=localStorage.getItem('lf_dev')===DEV_H;localStorage.removeItem('lf_owner')}catch{}
  const APP='the-boys-casino-p2p-v1';
  const ROOM=((q.get('room')||'main').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,32))||'main';
  /* Relays used only to find each other (the game itself goes peer to peer). Trystero's default picks 5 of its 30 relays by
     hashing the app id, and for this app those are 5 small relays: if they go down or refuse the signals, nobody meets.
     Every browser now uses those 5 plus 8 big, long-running public relays, all at once (any one shared relay is enough).
     ?relay=ws://localhost:7777 (comma list) replaces it, for tests. */
  const RELAYS=(q.get('relay')||'').split(',').filter(u=>/^wss:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(u)||/^ws:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(u));
  if(!RELAYS.length)RELAYS.push('wss://relay.dwadziesciajeden.pl','wss://no.str.cr','wss://relay.notoshi.win','wss://nostr.overmind.lol','wss://relay.masize.com',   // the 5 the game used until build 107
    'wss://relay.damus.io','wss://nos.lol','wss://relay.primal.net','wss://relay.snort.social','wss://nostr.mom','wss://relay.nostr.net','wss://offchain.pub','wss://nostr-pub.wellorder.net');
  /* Second, independent way to find each other: public MQTT brokers (lib/trystero-multi.js runs both at once, either is enough).
     Nostr relays may limit or refuse a browser that reloads a lot, and then friends reopened the page over and over without meeting.
     ?mqtt=ws://localhost:8888 for tests; a test's ?relay= alone turns the brokers off. */
  const okWs=u=>/^wss:\/\/[a-z0-9.-]+(:\d+)?(\/[a-z]*)?$/i.test(u)||/^ws:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(u);
  const BROKERS=(q.get('mqtt')||'').split(',').filter(okWs);
  if(!BROKERS.length&&!q.get('relay'))BROKERS.push('wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://public:public@public.cloud.shiftr.io');
  const CFG={appId:APP,relayConfig:{nostr:RELAYS,mqtt:BROKERS,warnOnRelayFailure:false}};
  // how many relays this browser reaches right now (the HUD warns when it's none)
  let relayOpen=-1;
  // friends we found but couldn't open a direct connection to (peerId -> when): their network or ours blocks it, unlike not finding anyone
  // (counted from the second failure: one failure is also what a friend refreshing mid-connect looks like)
  const blocked=new Map(),fails=new Map();
  window.LF_P2P=Object.freeze({room:ROOM,blocked:()=>{const n=Date.now();for(const[k,t]of blocked)if(n-t>180000)blocked.delete(k);return blocked.size},relayed:()=>relayed.size,relays:()=>({open:relayOpen,total:RELAYS.length+BROKERS.length})});
  const TOPIC=/^[a-z][a-z0-9_.-]{0,47}$/, NAME=/^[a-z0-9][a-z0-9_.-]{0,47}$/;
  const err=(code,message)=>Object.assign(new Error(message||code),{code});
  const bytes=v=>new TextEncoder().encode(JSON.stringify(v)).length;
  const later=f=>Promise.resolve().then(f);
  let libP=null;const lib=()=>libP??=(window.__P2PLIB?Promise.resolve(window.__P2PLIB):import('./lib/trystero-multi.js?v=115'));

  /* Relay link: when two browsers find each other but their networks refuse a direct connection (no TURN server here), the game
     itself travels over the same public servers they met on, so everyone on the link still ends up together.
     It sits in front of the lobby's Trystero room (same makeAction / onPeerJoin / onPeerLeave calls): each friend is either
     direct or relayed, and moves to direct as soon as that works. Everything relayed is encrypted with a key made from the lobby
     name and signed with the browser's own identity key (the one Trystero's user id is made from), so nobody can speak for
     someone else. MQTT brokers carry it; Nostr relays only when two people share no broker.
     Frames: {i:from, s:number, k:kind, d:data, o:to}; kinds h (hello, every 5 s), x (bye), or an action name. */
  const HELLO=5000,GONE=17000,WAIT=q.has('relayfirst')?0:4000;
  /* The encryption work, run in a worker: a PC drawing 3 frames a second would otherwise wait a frame for each of its steps.
     seal(frame) -> text for the server; open(text) -> {f:frame, p:sender's key, uid} or null. Self-contained: its source is the worker's source. */
  const relayCrypto=(top,secret,key,pub)=>{
    const te=new TextEncoder(),td=new TextDecoder(),b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const EC={name:'ECDSA',namedCurve:'P-256'},SG={name:'ECDSA',hash:'SHA-256'},sha=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(t)));
    const uidOf=async pub=>{const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';let v=BigInt(0),o='';const B=BigInt(62);for(const b of await sha('trystero:uid:v1:'+pub))v=v*BigInt(256)+BigInt(b);for(let i=0;i<22;i++){o=A[Number(v%B)]+o;v/=B}return o};
    const aes=sha(secret).then(k=>crypto.subtle.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt'])),keys=new Map();
    return{
      async seal(f){const m=JSON.stringify(f),g=new Uint8Array(await crypto.subtle.sign(SG,key,te.encode(top+m))),iv=crypto.getRandomValues(new Uint8Array(12)),
        c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes,te.encode(JSON.stringify([pub,b64(g),m])))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)},
      async open(raw){try{const u=un64(raw),[p,g,m]=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},await aes,u.subarray(12))));
        let K=keys.get(p);if(!K){if(!/^[\w-]{43}\.[\w-]{43}$/.test(p))return null;const[x,y]=p.split('.');K={k:await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x,y},EC,false,['verify']),uid:await uidOf(p)};if(keys.size>200)keys.clear();keys.set(p,K)}
        return await crypto.subtle.verify(SG,K.k,un64(g),te.encode(top+m))?{f:JSON.parse(m),p,uid:K.uid}:null}catch{return null}}}};
  // the worker: does jobs one after another (so messages stay in order) and ticks once a second, which a hidden tab doesn't slow down
  const relayWorker=(args,tick)=>{
    let W=null;const wait=new Map();let n=0;
    try{W=new Worker(URL.createObjectURL(new Blob(['let C,q=Promise.resolve();onmessage=e=>{const[n,k,a]=e.data;if(!n){C=('+relayCrypto+')(...a);return}q=q.then(()=>C[k](a)).then(r=>postMessage([n,r]),()=>postMessage([n,null]))};setInterval(()=>postMessage(0),1000)'])))
      ;W.onmessage=e=>{if(!e.data)return tick();const[i,r]=e.data,f=wait.get(i);wait.delete(i);f?.(r)};W.onerror=e=>console.warn('p2p relay worker',e.message);W.postMessage([0,0,args])}
    catch(e){console.warn('p2p relay: no worker',e?.message);W=null}
    if(W)return{job:(k,a)=>new Promise(y=>{wait.set(++n,y);W.postMessage([n,k,a])}),stop:()=>W.terminate()};
    const C=relayCrypto(...args),t=setInterval(tick,1000);let q=Promise.resolve();
    return{job:(k,a)=>q=q.then(()=>C[k](a)).catch(()=>null),stop:()=>clearInterval(t)}};
  // the identity key Trystero keeps in this browser; without it (private window) a key for this visit only
  const idKey=async uid=>{try{const db=await new Promise((y,n)=>{const r=indexedDB.open('trystero_identity_v1');r.onsuccess=()=>y(r.result);r.onerror=n;r.onupgradeneeded=()=>r.transaction.abort()});
      const rec=await new Promise((y,n)=>{const r=db.transaction('identities').objectStore('identities').get(APP);r.onsuccess=()=>y(r.result);r.onerror=n});db.close();
      if(rec?.userId===uid)return{key:rec.privateKey,pub:rec.signPubJwk.x+'.'+rec.signPubJwk.y}}catch{}
    const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']),j=await crypto.subtle.exportKey('jwk',k.publicKey);return{key:k.privateKey,pub:j.x+'.'+j.y}};
  const relayed=new Map();   // peerId -> {uid, pub, last, on (servers it listens on), ...}, everyone reached through the servers now
  function relayLink(T,tr,rid,self){
    // returns at once: whoever connects directly while the keys are being made must not be missed. The relay part starts in the background (setup).
    const base=APP+'/'+rid;let top,mine,all,cry,bye;const pipes=new Map(),direct=new Set(),known=new Map(),dead=new Set(),hs=new Map();
    let onJ=()=>{},onL=()=>{},seq=0,off=false,every=()=>{};
    const seal=f=>cry.job('seal',f);
    const usable=()=>[...pipes.values()].filter(p=>p.up&&p.open());
    // the one server a friend is sent through: the first (fixed order, brokers first) that both of us listen on
    const route=v=>usable().find(p=>v.on.includes(p.url))||usable()[0];
    const say=(k,d,to)=>{const f={i:self.peerId,s:++seq,k,d};if(to)f.o=to;
      if(off)return;let ps;
        if(k==='h'){const u=usable(),mq=u.filter(p=>p.mqtt);ps=!mq.length||[...known.values()].some(v=>v.nostr)?u:mq}   // hello on every broker; on Nostr only if someone needs it
        else ps=[...new Set((to?[relayed.get(to)]:[...relayed.values()]).filter(Boolean).map(route))].filter(Boolean);
        if(!ps.length)return;const t=to?top+'/'+to:all;seal(f).then(s=>{if(s&&!off)for(const p of ps)try{p.pub(t,s,k!=='h'&&k!=='pr')}catch{}})};
    let soon=0;const hello=()=>say('h',{b:usable().map(p=>p.url),v:[...relayed.keys()]}),helloSoon=()=>{if(!soon)soon=setTimeout(()=>{soon=0;hello()},150+Math.random()*250)};
    const link=(id,v)=>{if(relayed.has(id)||direct.has(id)||off)return;relayed.set(id,v);console.info('p2p: relayed link to',id);onJ({peerId:id,userId:v.uid});helloSoon()};
    const drop=id=>{known.delete(id);if(relayed.delete(id))onL({peerId:id})};
    const seen=new Set();
    const take=r=>{if(off||!r)return;const{f,p,uid}=r,id=f?.i;   // verified: f was signed by the owner of key p
      if(typeof id!=='string'||id.length>40||id===self.peerId||!Number.isSafeInteger(f.s)||(f.o&&f.o!==self.peerId)||dead.has(id)||direct.has(id))return;
      if(seen.has(id+f.s))return;
      seen.add(id+f.s);if(seen.size>4000)for(const z of seen){seen.delete(z);if(seen.size<=3000)break}
      if(f.k==='x'){if(known.get(id)?.pub===p){dead.add(id);drop(id)}return}
      let v=known.get(id);if(v&&v.pub!==p)return;   // a peer id stays with the first key that used it
      const now=Date.now();if(!v){if(known.size>=64)return;known.set(id,v={uid,pub:p,first:now,last:now,on:[],pr:0});helloSoon()}
      v.last=now;
      if(f.k==='h'){v.on=Array.isArray(f.d?.b)?f.d.b.filter(x=>typeof x==='string').slice(0,24):[];const my=usable();v.nostr=!my.some(p=>p.mqtt&&v.on.includes(p.url));
        if(!relayed.has(id)&&(now-v.first>=WAIT||f.d?.v?.includes?.(self.peerId)))link(id,v);return}
      if(!relayed.has(id)){if(!f.o)return;link(id,v)}   // spoken to directly: they already count on this link
      if(f.k==='pr'){if(f.s<v.pr)return;v.pr=f.s}
      hs.get(f.k)?.(f.d,{peerId:id,userId:v.uid})};
    const hear=raw=>{if(!off&&typeof raw==='string'&&raw.length<=90000)cry.job('open',raw).then(take).catch(e=>console.error(e))};
    const plug=()=>{for(const p of T.getPipes?.()||[])if(!pipes.has(p.url)){pipes.set(p.url,p);Promise.all([p.sub(all,hear),p.sub(mine,hear)]).then(()=>{p.up=true;helloSoon()}).catch(()=>{pipes.delete(p.url)})}};
    let n=0,oldBye='',oldN=0;every=()=>{if(off)return;plug();if(oldBye&&oldN<3){const u=usable();if(u.length){oldN++;for(const p of u)try{p.pub(all,oldBye,true)}catch{}}}const now=Date.now();
      for(const[id,v]of known){if(now-v.last>GONE)drop(id);else if(!relayed.has(id)&&!direct.has(id)&&now-v.first>=WAIT)link(id,v)}
      if(++n%(HELLO/1000)===0)hello()};
    // the goodbye is made ahead of time: a closing page can't wait for encryption
    const sayBye=()=>{if(bye)for(const p of usable())if(p.mqtt||relayed.size)try{p.pub(all,bye)}catch{}};
    addEventListener('pagehide',e=>{if(!e.persisted)sayBye()});
    const setup=async()=>{
    const id=await idKey(self.userId);top='tbc1/'+(await hex(base+'/topic')).slice(0,24);mine=top+'/'+self.peerId;all=top+'/all';if(off)return;
    cry=relayWorker([top,base+'/key',id.key,id.pub],()=>every());plug();bye=await seal({i:self.peerId,s:Number.MAX_SAFE_INTEGER,k:'x'});
    // after a refresh the closing page's goodbye often never left: this page sends it, so the old self doesn't stand around for GONE.
    // A held lock means that tab is still open (a duplicated tab copies sessionStorage), so then nothing is sent.
    let old=null;try{old=JSON.parse(sessionStorage.getItem('lf_rbye'));sessionStorage.setItem('lf_rbye',JSON.stringify([top,self.peerId,bye]))}catch{}
    const lk=navigator.locks;if(lk){lk.request('tbc-'+self.peerId,()=>new Promise(()=>{})).catch(()=>{});
      if(Array.isArray(old)&&old[0]===top)lk.request('tbc-'+old[1],{ifAvailable:true},l=>{if(l)oldBye=old[2]}).catch(()=>{})}
    };setup().catch(e=>console.warn('p2p relay off',e));
    return{
      makeAction(k){const a=tr.makeAction(k);let t=0,last=0,cur;
        // lobby presence repeats up to 15 times a second; over the public servers send only the newest, 6 a second (1 on Nostr)
        const slow=d=>{cur=d;if(t)return;const gap=[...relayed.values()].some(v=>v.nostr)?1000:160;t=setTimeout(()=>{t=0;last=Date.now();if(relayed.size)say(k,cur)},Math.max(0,gap-(Date.now()-last)))};
        return{send(d,o){const to=o?.target;if(to&&relayed.has(to)){say(k,d,to);return Promise.resolve()}if(!to&&relayed.size)k==='pr'?slow(d):say(k,d);return a.send(d,o)},
          onMessage(f){hs.set(k,f);a.onMessage((d,c)=>{f(d,c)})}}},
      onPeerJoin(f,early){onJ=f;const h=c=>{direct.add(c.peerId);relayed.delete(c.peerId);known.delete(c.peerId);f(c)};tr.onPeerJoin(h);for(const c of early||[])if(!direct.has(c.peerId)&&tr.getPeers?.()[c.peerId])h(c)},
      onPeerLeave(f){onL=f;tr.onPeerLeave(c=>{direct.delete(c.peerId);if(!relayed.has(c.peerId))f(c)})},
      leave(){off=true;sayBye();setTimeout(()=>cry?.stop(),500);relayed.clear();return tr.leave()}};
  }

  // The lobby (ROOM) is one Trystero room; join(name) gives a table room with the same calls, carried over the lobby's connections.
  async function makeRoom(T,cfg,rid,isLobby){
    const tr=T.joinRoom(cfg,rid),early=[];tr.onPeerJoin(c=>early.push(c));   // early: whoever connects before the listeners below are set
    const si=await tr.getSelf();   // p2p: prefix, so no peer can claim the owner's id without the badge
    const self={peerId:si.peerId,userId:si.userId,by:devOn?OWNER_ID:'p2p:'+si.userId,sig:devOn?await hex(DEV_H+':'+si.userId):null};
    const owners=new Set(),tried=new Map();   // peerIds whose owner signature checked out; peerId -> userId already checked
    const nt=isLobby?relayLink(T,tr,rid,self):tr;   // direct links, or through the servers for whoever can't connect directly
    const ev=nt.makeAction('ev'),pr=nt.makeAction('pr');
    const me={peer:self.peerId,by:self.by,isMe:true,sameTab:true,kind:'viewer',guest:false};
    const peers=new Map();           // peerId -> frozen Peer
    let mine={},snap=Object.freeze([]),dirty=true,conn=false,left=false;
    const topicL=new Map(),peersL=new Set(),connL=new Set();
    let subHi=()=>{},subBye=()=>{},subOwner=()=>{};   // table rooms carried over this room (below)
    let pend={joined:new Map(),left:new Map(),updated:new Map()},raf=0;
    const freezeP=(base,presence,updatedAt)=>Object.freeze({...base,presence:Object.freeze(presence),updatedAt});
    const sender=(peerId,userId)=>{const by=owners.has(peerId)?OWNER_ID:userId?'p2p:'+userId:null;return{peer:peerId,by,isMe:!!by&&by===self.by,sameTab:false,kind:'viewer',guest:false}};
    peers.set(me.peer,freezeP(me,{},Date.now()));
    const list=()=>{if(dirty){snap=Object.freeze([...peers.values()]);dirty=false}return snap};
    const flush=()=>{raf=0;if(left)return;const ch={peers:list(),joined:Object.freeze([...pend.joined.values()]),left:Object.freeze([...pend.left.values()]),updated:Object.freeze([...pend.updated.values()])};
      pend={joined:new Map(),left:new Map(),updated:new Map()};if(!ch.joined.length&&!ch.left.length&&!ch.updated.length)return;for(const f of[...peersL])try{f(ch)}catch(e){console.error(e)}};
    const queue=()=>{if(!raf)raf=(typeof requestAnimationFrame==='function'&&!(typeof document!=='undefined'&&document.hidden)?requestAnimationFrame:setTimeout)(flush)};
    const put=(p,kind)=>{peers.set(p.peer,p);dirty=true;if(kind==='joined'||pend.joined.has(p.peer))pend.joined.set(p.peer,p);else pend.updated.set(p.peer,p);queue()};
    // presence: full object, at most ~15 sends a second, re-sent to each newcomer
    let pt=0,plast=0;
    const sendP=to=>pr.send(self.sig?{...mine,_os:self.sig}:mine,to?{target:to}:undefined).catch(()=>{});
    const schedP=()=>{if(pt)return;const w=Math.max(0,66-(Date.now()-plast));pt=setTimeout(()=>{pt=0;plast=Date.now();sendP()},w)};
    nt.onPeerJoin(c=>{if(left)return;blocked.delete(c.peerId);if(!peers.has(c.peerId))put(freezeP(sender(c.peerId,c.userId),{},Date.now()),'joined');sendP(c.peerId);subHi(c.peerId)},early);
    nt.onPeerLeave(c=>{if(!left)subBye(c.peerId);owners.delete(c.peerId);tried.delete(c.peerId);const p=peers.get(c.peerId);if(!p||left)return;peers.delete(c.peerId);dirty=true;pend.joined.delete(c.peerId);pend.updated.delete(c.peerId);pend.left.set(c.peerId,p);queue()});
    pr.onMessage((d,c)=>{if(left||!d||typeof d!=='object'||Array.isArray(d))return;const os=d._os;if('_os' in d){d={...d};delete d._os}
      const old=peers.get(c.peerId);put(freezeP(sender(c.peerId,c.userId),d,Date.now()),old?'updated':'joined');
      if(typeof os==='string'&&!owners.has(c.peerId)&&tried.get(c.peerId)!==c.userId){tried.set(c.peerId,c.userId);
        ownVerify(c.userId,os).then(ok=>{if(!ok||left)return;const p=peers.get(c.peerId);if(!p)return;owners.add(c.peerId);put(freezeP(sender(c.peerId,c.userId),p.presence,Date.now()),'updated');subOwner(c.peerId)})}});
    ev.onMessage((d,c)=>{if(left||!d||typeof d.t!=='string')return;const s=topicL.get(d.t);if(!s)return;const m=Object.freeze({...sender(c.peerId,c.userId),topic:d.t,data:d.d});for(const f of[...s])try{f(m)}catch(e){console.error(e)}});
    const setConn=v=>{if(conn===v)return;conn=v;for(const f of[...connL])try{f(v)}catch(e){console.error(e)}};
    // connected = at least one relay open (before, any finished attempt counted, so a dead network still showed Live)
    if(isLobby&&T.getRelaySockets){const chk=()=>{if(left)return;let n=0;try{for(const w of Object.values(T.getRelaySockets()||{}))if(w&&w.readyState===1)n++}catch{}
        relayOpen=n;setConn(n>0)};const t0=Date.now();const loop=()=>{if(left)return;chk();setTimeout(loop,relayOpen>0||Date.now()-t0>20000?4000:1000)};setTimeout(loop,500)}
    else Promise.resolve(tr.ready).then(()=>setConn(true),()=>setConn(true));
    tr.onError?.(e=>{console.warn('p2p',e?.code,e?.message);if(e?.code==='peer-connect-failed'&&e.peerId&&!peers.has(e.peerId)){const n=(fails.get(e.peerId)||0)+1;fails.set(e.peerId,n);if(n>1)blocked.set(e.peerId,Date.now())}});
    const api={
      emit(topic,data){if(left)return Promise.reject(err('invalid_argument','left'));if(typeof topic!=='string'||!TOPIC.test(topic))return Promise.reject(err('invalid_argument','bad topic'));
        let n;try{n=bytes(data===undefined?null:data)}catch{return Promise.reject(err('invalid_argument','not JSON'))}if(n>4096)return Promise.reject(err('invalid_argument','data too big (4 KiB)'));
        const s=topicL.get(topic);if(s){const m=Object.freeze({...me,topic,data});setTimeout(()=>{for(const f of[...s])try{f(m)}catch(e){console.error(e)}},0)}
        ev.send({t:topic,d:data===undefined?null:data}).catch(()=>{});return Promise.resolve()},
      on(topic,fn,onErr){if(typeof fn!=='function')throw new TypeError('handler');if(!topicL.has(topic))topicL.set(topic,new Set());const s=topicL.get(topic),w=m=>fn(m);s.add(w);return()=>s.delete(w)},
      presence(patch){if(left)return Promise.reject(err('invalid_argument','left'));if(!patch||typeof patch!=='object')return Promise.reject(err('invalid_argument','patch'));
        const next={...mine};for(const k of Object.keys(patch)){if(patch[k]===null)delete next[k];else next[k]=patch[k]}
        try{if(bytes(next)>4096)return Promise.reject(err('invalid_argument','presence too big (4 KiB)'))}catch{return Promise.reject(err('invalid_argument','not JSON'))}
        mine=next;put(freezeP(me,JSON.parse(JSON.stringify(mine)),Date.now()),'updated');schedP();return Promise.resolve()},
      peers:list,
      onPeers(fn,onErr){const w=c=>fn(c);peersL.add(w);setTimeout(()=>{if(peersL.has(w))fn({peers:list(),joined:list(),left:Object.freeze([]),updated:Object.freeze([])})},0);return()=>peersL.delete(w)},
      connected:()=>conn,
      onConnection(fn,onErr){const w=v=>fn(v);connL.add(w);later(()=>{if(connL.has(w))fn(conn)});return()=>connL.delete(w)},
      sendToClaudeSession:()=>Promise.reject(err('claude_unavailable')),
      canSendToClaudeSession:()=>Promise.resolve('off')
    };
    if(isLobby){
      /* Table rooms (join(name)) ride on the lobby's own connections: one more action, 'sb', tagged with the room's name.
         Until build 109 each table opened a whole Trystero room of its own, so people already standing together had to find each
         other again through the relays; when that was slow or failed, each one sat at a private copy of the table.
         Messages: {n:room, p:presence} (here, with this presence), {n, l:1} (left), {n, t:topic, d:data} (event, sent only to that room's people). */
      const sb=nt.makeAction('sb'),rooms=new Map(),mem=new Map();   // mem: room name -> Map(peerId -> presence), kept for every table so whoever sits down sees at once who is there
      const uids=new Map(),memOf=n=>{let m=mem.get(n);if(!m)mem.set(n,m=new Map());return m};
      subHi=id=>{for(const s of rooms.values())sb.send({n:s.name,p:s.mine()},{target:id}).catch(()=>{})};
      subBye=id=>{uids.delete(id);for(const[n,m]of mem)if(m.delete(id))rooms.get(n)?.gone(id)};
      subOwner=id=>{for(const[n,m]of mem)if(m.has(id))rooms.get(n)?.seen(id,false)};
      sb.onMessage((d,c)=>{if(left||!d||typeof d!=='object'||typeof d.n!=='string'||!NAME.test(d.n))return;const id=c.peerId;uids.set(id,c.userId);
        if(!mem.has(d.n)&&mem.size>=64)return;
        const m=memOf(d.n),s=rooms.get(d.n);
        if(d.l){if(m.delete(id))s?.gone(id);return}
        if(d.p&&typeof d.p==='object'&&!Array.isArray(d.p)){const nu=!m.has(id);m.set(id,d.p);s?.seen(id,nu);return}
        if(typeof d.t==='string'&&m.has(id))s?.event(d.t,d.d,id)});
      const subRoom=name=>{
        const m=memOf(name),ps=new Map(),tl=new Map(),pl=new Set(),offs=new Set();let my={},out=false,ch=null,ft=0,pt=0,plast=0;
        const mk=id=>freezeP(sender(id,uids.get(id)),m.get(id)||{},Date.now());
        ps.set(me.peer,freezeP(me,{},Date.now()));for(const id of m.keys())ps.set(id,mk(id));
        const all=()=>Object.freeze([...ps.values()]);
        const note=(k,p)=>{ch??={joined:new Map(),left:new Map(),updated:new Map()};if(k==='left'){ch.joined.delete(p.peer);ch.updated.delete(p.peer)}if(k==='updated'&&ch.joined.has(p.peer))k='joined';ch[k].set(p.peer,p);
          if(!ft)ft=setTimeout(()=>{ft=0;const c=ch;ch=null;if(out||!c)return;const v={peers:all(),joined:Object.freeze([...c.joined.values()]),left:Object.freeze([...c.left.values()]),updated:Object.freeze([...c.updated.values()])};for(const f of[...pl])try{f(v)}catch(e){console.error(e)}},16)};   // a timer, not a frame: a table host in a background tab must keep up
        const fire=(t,data,who)=>{for(const f of[...(tl.get(t)||[])])try{f(Object.freeze({...who,topic:t,data}))}catch(e){console.error(e)}};
        const sayP=()=>{if(pt||out)return;pt=setTimeout(()=>{pt=0;plast=Date.now();if(!out)sb.send({n:name,p:my}).catch(()=>{})},Math.max(0,66-(Date.now()-plast)))};
        const S={name,mine:()=>my,seen(id,nu){const p=mk(id);ps.set(id,p);note(nu?'joined':'updated',p)},gone(id){const p=ps.get(id);if(p){ps.delete(id);note('left',p)}},event(t,d,id){fire(t,d,sender(id,uids.get(id)))}};
        rooms.set(name,S);sb.send({n:name,p:my}).catch(()=>{});
        const bad=(t,data)=>{if(out)return'left';if(typeof t!=='string'||!TOPIC.test(t))return'bad topic';try{return bytes(data===undefined?null:data)>32768?'data too big (32 KiB)':''}catch{return'not JSON'}};
        S.api=Object.freeze({name,
          emit(t,data){const e=bad(t,data);if(e)return Promise.reject(err('invalid_argument',e));const d=data===undefined?null:data;
            setTimeout(()=>{if(!out)fire(t,d,me)},0);for(const id of m.keys())sb.send({n:name,t,d},{target:id}).catch(()=>{});return Promise.resolve()},
          on(t,fn){if(typeof fn!=='function')throw new TypeError('handler');if(!tl.has(t))tl.set(t,new Set());const s=tl.get(t),w=x=>fn(x);s.add(w);return()=>s.delete(w)},
          presence(patch){if(out)return Promise.reject(err('invalid_argument','left'));if(!patch||typeof patch!=='object')return Promise.reject(err('invalid_argument','patch'));
            const nx={...my};for(const k of Object.keys(patch)){if(patch[k]===null||patch[k]===undefined)delete nx[k];else nx[k]=patch[k]}
            try{if(bytes(nx)>16384)return Promise.reject(err('invalid_argument','presence too big'))}catch{return Promise.reject(err('invalid_argument','not JSON'))}
            my=JSON.parse(JSON.stringify(nx));const p=freezeP(me,{...my},Date.now());ps.set(me.peer,p);note('updated',p);sayP();return Promise.resolve()},
          peers:all,
          onPeers(fn){const w=c=>fn(c);pl.add(w);setTimeout(()=>{if(pl.has(w))fn({peers:all(),joined:all(),left:Object.freeze([]),updated:Object.freeze([])})},0);return()=>pl.delete(w)},
          connected:()=>true,   // the peers here are already connected; a relay going down doesn't matter any more
          onConnection(fn){const w=v=>fn(v);later(()=>{if(!out)w(true)});return()=>{}},
          leave(){if(!out){out=true;clearTimeout(pt);clearTimeout(ft);if(rooms.get(name)===S)rooms.delete(name);sb.send({n:name,l:1}).catch(()=>{});tl.clear();pl.clear()}return Promise.resolve()}});
        return S};
      api.join=name=>{if(left)return Promise.reject(err('invalid_argument','left'));if(typeof name!=='string'||!NAME.test(name))return Promise.reject(err('invalid_argument','bad name'));
        if(rooms.has(name))return Promise.resolve(rooms.get(name).api);if(rooms.size>=16)return Promise.reject(err('limit_reached'));return Promise.resolve(subRoom(name).api)};
    }
    if(isLobby&&tr.addStream){
      /* lounge TV casts (src/js/world/tv-cast.js): media over the same peer connections. tvStream sends a stream to one peer,
         tvUnstream stops it, onTvStream hears friends' streams, tvTune caps the bitrate and frame rate of what we send. */
      api.tvStream=(stream,peerId,meta)=>relayed.has(peerId)?Promise.reject(err('relayed','no direct connection')):Promise.resolve(tr.addStream(stream,{target:peerId,metadata:meta||{}})).catch(e=>{console.warn('tv cast',e?.message);throw e});
      api.tvUnstream=(stream,peerId)=>{try{tr.removeStream(stream,peerId?{target:peerId}:{})}catch(e){console.warn('tv cast stop',e?.message)}};
      api.onTvStream=fn=>tr.onPeerStream((stream,c)=>{if(!left)try{fn(stream,c?.peerId,c?.metadata)}catch(e){console.error(e)}});
      api.tvTune=async(stream,peerId,o)=>{const pc=tr.getPeers?.()[peerId]?.connection;if(!pc?.getSenders)return 0;let n=0;
        const ids=new Set(stream.getTracks().map(t=>t.id));
        for(const s of pc.getSenders()){if(!s.track||!ids.has(s.track.id))continue;try{const P=s.getParameters();if(!P.encodings?.length)P.encodings=[{}];
          if(s.track.kind==='video'){P.encodings[0].maxBitrate=o.br;P.encodings[0].maxFramerate=o.fps;P.encodings[0].scaleResolutionDownBy=o.scale||1;P.degradationPreference='maintain-framerate'}else P.encodings[0].maxBitrate=96000;
          await s.setParameters(P);n++}catch(e){console.warn('tv cast tune',e?.message)}}return n};
    }
    api.selfBy=self.by;
    api.leave=()=>{if(left)return Promise.resolve();left=true;clearTimeout(pt);peersL.clear();topicL.clear();connL.clear();return Promise.resolve(nt.leave()).catch(()=>{})};
    return api;
  }

  const nss={};
  window.claude=Object.freeze({use(name){
    if(name==='room')return nss.room??=lib().then(T=>makeRoom(T,CFG,ROOM,true)).then(r=>{const by=r.selfBy;delete r.selfBy;return Object.freeze(r)}).catch(e=>{console.warn('p2p off',e);return null});
    if(name==='user')return nss.user??=window.claude.use('room').then(r=>{const by=r?.peers().find(p=>p.sameTab)?.by;return by?Object.freeze({id:async()=>by,me:async()=>({name:'',color:null}),profiles:async()=>({}),canEdit:async()=>false}):null});
    return Promise.resolve(null);
  }});
})();
