// Saves jobs in this browser. One localStorage key per record, so two open tabs do not overwrite each other.
// A copy served from a folder ending in -test keeps its own data, so trying things there never touches the real app.
// Opened from a customer link: that one house gets its own storage, apart from any jobs on this device.
const GUEST=(()=>{if(!location.hash.startsWith('#c='))return null;const m=/^#c=([\w-]{16,32})\.([\w-]{22})\.([\w-]{8,300})$/.exec(location.hash);if(!m)return{id:'bad',bad:true};try{const u=new URL(atob(m[3].replace(/-/g,'+').replace(/_/g,'/')));if(u.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(u.hostname))return{id:m[1],k:m[2],url:u.origin}}catch{}return{id:'bad',bad:true}})();
addEventListener('hashchange',()=>location.reload());
const TESTING=/-test\//.test(location.pathname), KEY=(TESTING?'ghctest':'ghc')+(GUEST?'-g-'+GUEST.id:'');
const PRE=KEY+':', listeners=new Set(); let storeOK=true;
const mem={};
function readAll(){try{for(const k in mem)delete mem[k];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE))try{mem[k.slice(PRE.length)]=JSON.parse(localStorage.getItem(k))}catch{}}}catch{storeOK=false}}
function allPaths(job){return Object.keys(mem).filter(k=>k.startsWith('jobs/'+job+'/items/'))}
function put(path,d){if(d===null){localStorage.removeItem(PRE+path);delete mem[path]}else{localStorage.setItem(PRE+path,JSON.stringify(d));mem[path]=d}listeners.forEach(l=>path.startsWith(l.p+'/')&&l.go())}
const localDB={
  doc:p=>({set:async d=>put(p,d),delete:async()=>put(p,null)}),
  collection:p=>({onSnapshot(next){const l={p,on:true,go(){if(l.wait)return;l.wait=true;queueMicrotask(()=>{l.wait=false;if(!l.on)return;const n=p.split('/').length+1;
    next({docs:Object.keys(mem).filter(k=>k.startsWith(p+'/')&&k.split('/').length===n).sort().map(k=>({id:k.split('/').pop(),data:()=>mem[k]}))})})}};
    listeners.add(l);l.go();return()=>{l.on=false;listeners.delete(l)}}})};
readAll();
addEventListener('storage',e=>{if(e.key===null||e.key.startsWith(PRE)){readAll();listeners.forEach(l=>l.go())}});
try{localStorage.setItem(KEY+'-try','1');localStorage.removeItem(KEY+'-try')}catch{storeOK=false}
