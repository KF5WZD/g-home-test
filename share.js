// Customer links. A job's 3D house and choices are locked on this device before they are stored online. The key travels only in the link,
// after the #, which browsers never send anywhere, so whoever runs the storage cannot read what is kept there. Plans are never uploaded.
const U8=s=>new TextEncoder().encode(s), b64u=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''), unb64u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), rnd=n=>b64u(crypto.getRandomValues(new Uint8Array(n)));
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const Share={
  PIECE:4*1048576,
  // Only a plain https address, or this computer while testing.
  address(t){t=String(t||'').trim();if(!/^https?:\/\//i.test(t))t='https://'+t;try{const u=new URL(t);return u.username||u.search||!(u.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(u.hostname))||!u.hostname.includes('.')&&u.hostname!=='localhost'?'':u.origin}catch{return''}},
  async open(id,k){const base=await crypto.subtle.importKey('raw',unb64u(k),'HKDF',false,['deriveBits','deriveKey']),h=i=>({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(0),info:U8(i)});
    return{id,aes:await crypto.subtle.deriveKey(h('ghc data'),base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),token:hex(await crypto.subtle.deriveBits(h('ghc reply'),base,256))}},
  // The name is part of the lock, so one stored piece cannot be passed off as another.
  async seal(L,name,data){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:U8(L.id+'/'+name)},L.aes,data);return new Blob([iv,c]).arrayBuffer()},
  async unseal(L,name,buf){try{return await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(buf,0,12),additionalData:U8(L.id+'/'+name)},L.aes,new Uint8Array(buf,12))}catch{throw Error('locked')}},
  // Fails with one of: offline, key, gone, full, setup, big.
  async call(url,path,o={}){let r;try{r=await fetch(url+path,{...o,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})}catch{throw Error('offline')}
    if(r.ok||r.status===304)return r;throw Error({401:'key',404:'gone',410:'gone',413:'big',500:'setup',503:'full'}[r.status]||'offline')},
  async sha(t){return hex(await crypto.subtle.digest('SHA-256',U8(t)))},
  async sendHouse(url,auth,L,buf,tell){const v=Date.now().toString(36),n=Math.ceil(buf.byteLength/this.PIECE);
    for(let i=0;i<n;i++){tell(Math.round(100*i/n));const b=await this.seal(L,`h/${v}/${i}/${n}`,buf.slice(i*this.PIECE,(i+1)*this.PIECE));for(let t=0;;t++)try{await this.call(url,`/j/${L.id}/h/${v}/${i}`,{method:'PUT',headers:auth,body:b});break}catch(e){if(t>1||!/offline|full/.test(e.message))throw e;await new Promise(r=>setTimeout(r,1500*(t+1)))}}
    return{v,n}},
  async getHouse(url,L,{v,n},tell){const l=[];for(let i=0;i<n;i++){tell(Math.round(100*i/n));for(let t=0;;t++)try{l.push(await this.unseal(L,`h/${v}/${i}/${n}`,await(await this.call(url,`/j/${L.id}/h/${v}/${i}`)).arrayBuffer()));break}catch(e){if(t>1||e.message==='locked')throw e;await new Promise(r=>setTimeout(r,1500*(t+1)))}}
    return new Blob(l).arrayBuffer()}
};
const WHY={offline:'No connection to the online storage. Try again when you are online.',key:'The online storage did not accept the setup key. Check it under More.',gone:'That link is no longer in the online storage.',full:'The online storage is full or busy. Turn off links you no longer need, or try again later.',setup:'The online storage is not finished being set up. Check the steps for STORE and SETUP_KEY.',big:'That was too large for the online storage.'};
