// House plans: PDFs, photos and sketches, kept in this browser with the job they belong to. Nothing here is ever sent anywhere.
const PLANKIND = {set:'Full plan set',floor:'Floor plan',elev:'Elevations',front:'Front',back:'Back',left:'Left side',right:'Right side',roof:'Roof',site:'Site plan',other:'Other'};
const Plans = {
  max:60*1048576,
  open(){return this.db??=new Promise((ok,no)=>{const r=indexedDB.open(PRE.slice(0,-1)+'-plans',1);r.onupgradeneeded=()=>r.result.createObjectStore('plans',{keyPath:'id'}).createIndex('job','job');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'))}).catch(e=>{this.db=null;throw e})},
  async tx(mode,f){const db=await this.open();return new Promise((ok,no)=>{const t=db.transaction('plans',mode),q=f(t.objectStore('plans'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error||q?.error)})},
  async list(job){return (await this.tx('readonly',s=>s.index('job').getAll(job))).sort((a,b)=>a.added-b.added)},
  put(p){return this.tx('readwrite',s=>s.put(p))},
  del(id){return this.tx('readwrite',s=>s.delete(id))},
  async clear(job){for(const p of await this.list(job))await this.del(p.id)},
  // Go by what is inside the file, not by its name.
  sniff(buf){const b=new Uint8Array(buf,0,Math.min(1024,buf.byteLength)),s=String.fromCharCode(...b);
    if(s.includes('%PDF-'))return'application/pdf';if(b[0]===0xFF&&b[1]===0xD8)return'image/jpeg';if(s.slice(1,4)==='PNG')return'image/png';if(s.slice(0,4)==='RIFF'&&s.slice(8,12)==='WEBP')return'image/webp';
    if(s.slice(4,8)==='ftyp'&&/heic|heix|mif1|msf1|hevc/.test(s.slice(8,24)))return'image/heic';return''},
  guess(n){n=n.toLowerCase();return/elev/.test(n)?'elev':/floor|layout/.test(n)?'floor':/front/.test(n)?'front':/rear|back/.test(n)?'back':/left/.test(n)?'left':/right/.test(n)?'right':/roof/.test(n)?'roof':/site|plot|survey/.test(n)?'site':'floor'},
  // Checks a file and makes its small picture. Throws a message a person can act on.
  async make(buf,name,job,extra={}){
    if(buf.byteLength>this.max)throw Error('is over 60 MB. Try a smaller copy');
    const type=this.sniff(buf);if(!type)throw Error('is not a PDF or a photo. Ask for the plans as a PDF');
    const p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),job,name:String(name||'Plan').slice(0,120),type,size:buf.byteLength,kind:this.guess(String(name)),rot:0,added:Date.now(),buf,...extra};
    const d=await this.doc(p);try{p.pages=d.pages;if(d.pages>1&&!extra.kind)p.kind='set';const c=await d.canvas(1,p.rot,520*520,520);p.thumb=c.toDataURL('image/jpeg',.8)}finally{d.close()}
    return p},
  lib(){return this.pdf??=import('./pdf-4.10.38.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc='./pdf-worker-4.10.38.min.mjs';return m}).catch(()=>{this.pdf=null;throw Error('needs a connection the first time a PDF is opened')})},
  // One way to draw any plan, whether it is a PDF page or a photo.
  async doc(p){
    if(p.type==='application/pdf'){const L=await this.lib();let d;
      try{d=await L.getDocument({data:new Uint8Array(p.buf.slice(0)),isEvalSupported:false,enableXfa:false}).promise}catch(e){throw Error(e?.name==='PasswordException'?'is locked with a password. Save an unlocked copy first':'could not be read. The PDF may be damaged')}
      return{pages:d.numPages,vector:true,close:()=>d.destroy(),
        async size(n,rot){const g=await d.getPage(n),v=g.getViewport({scale:1,rotation:(g.rotate+rot)%360});return[v.width,v.height]},
        async canvas(n,rot,area,side){const g=await d.getPage(n),r=(g.rotate+rot)%360,v=g.getViewport({scale:1,rotation:r}),k=Math.min(side/Math.max(v.width,v.height),Math.sqrt(area/(v.width*v.height)));return this.part(n,rot,k,0,0,Math.round(v.width*k),Math.round(v.height*k))},
        async part(n,rot,scale,x,y,w,h){const g=await d.getPage(n),c=document.createElement('canvas');c.width=w;c.height=h;const t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,w,h);await g.render({canvasContext:t,viewport:g.getViewport({scale,rotation:(g.rotate+rot)%360,offsetX:-x,offsetY:-y})}).promise;return c}}}
    const u=URL.createObjectURL(new Blob([p.buf],{type:p.type})),im=new Image();im.src=u;
    try{await im.decode()}catch{URL.revokeObjectURL(u);throw Error(p.type==='image/heic'?'is an iPhone HEIC photo this browser cannot open. Save it as a JPG first':'could not be opened. The photo may be damaged')}
    return{pages:1,vector:false,close:()=>URL.revokeObjectURL(u),async canvas(n,rot,area,side){const W=im.naturalWidth,H=im.naturalHeight,t=rot%180!==0,k=Math.min(1,side/Math.max(W,H),Math.sqrt(area/(W*H))),w=Math.round(W*k),h=Math.round(H*k),c=document.createElement('canvas');c.width=t?h:w;c.height=t?w:h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.imageSmoothingQuality='high';x.drawImage(im,-w/2,-h/2,w,h);return c}}},
  toText(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=32766)s+=btoa(String.fromCharCode(...b.subarray(i,i+32766)));return s},
  fromText(t){const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer}
};
// Full-screen reader: pinch, wheel or double-tap to zoom, drag to move. PDFs are redrawn sharp at any zoom.
class PlanReader {
  constructor(el){this.el=el;this.pts=new Map;const on=(t,f)=>el.addEventListener(t,f.bind(this),{passive:false});on('pointerdown',this.down);on('pointermove',this.move);on('pointerup',this.up);on('pointercancel',this.up);on('wheel',e=>{e.preventDefault();const b=el.getBoundingClientRect();this.zoom(Math.exp(-e.deltaY*(e.ctrlKey?.012:.0022)),e.clientX-b.left,e.clientY-b.top)});on('gesturestart',e=>e.preventDefault());this.ro=new ResizeObserver(()=>this.cv&&this.fit());this.ro.observe(el)}
  async show(doc,page,rot){const n=this.n=(this.n||0)+1;const c=await doc.canvas(page,rot,12e6,4096);if(n!==this.n)return;this.doc=doc;this.page=page;this.rot=rot;this.cv=c;c.className='pg';this.el.replaceChildren(c);this.fit()}
  fit(){const b=this.el.getBoundingClientRect(),c=this.cv;this.k0=Math.min(b.width/c.width,b.height/c.height);this.z=1;this.x=(b.width-c.width*this.k0)/2;this.y=(b.height-c.height*this.k0)/2;this.place()}
  place(){const b=this.el.getBoundingClientRect(),w=this.cv.width*this.k0*this.z,h=this.cv.height*this.k0*this.z;this.x=w<=b.width?(b.width-w)/2:Math.min(0,Math.max(b.width-w,this.x));this.y=h<=b.height?(b.height-h)/2:Math.min(0,Math.max(b.height-h,this.y));this.cv.style.transform=`translate(${this.x}px,${this.y}px) scale(${this.k0*this.z})`;this.el.querySelector('.tile')?.remove();clearTimeout(this.t);if(this.doc.vector)this.t=setTimeout(()=>this.sharp(),260)}
  async sharp(){const b=this.el.getBoundingClientRect(),r=Math.min(3,devicePixelRatio||1),k=this.k0*this.z;if(k*r<=1.15||this.pts.size)return;const n=this.n,key=[this.x,this.y,this.z].join(),[pw]=await this.doc.size(this.page,this.rot),l=Math.max(0,this.x),t=Math.max(0,this.y),w=Math.min(b.width,this.x+this.cv.width*k)-l,h=Math.min(b.height,this.y+this.cv.height*k)-t;if(w<2||h<2)return;
    const c=await this.doc.part(this.page,this.rot,this.cv.width*k*r/pw,(l-this.x)*r,(t-this.y)*r,Math.round(w*r),Math.round(h*r));if(n!==this.n||key!==[this.x,this.y,this.z].join())return;c.className='tile';c.style.cssText=`left:${l}px;top:${t}px;width:${w}px;height:${h}px`;this.el.append(c)}
  zoom(f,cx,cy){if(!this.cv)return;const b=this.el.getBoundingClientRect();cx??=b.width/2;cy??=b.height/2;const z=Math.max(1,Math.min(16,this.z*f)),q=z/this.z;this.x=cx-(cx-this.x)*q;this.y=cy-(cy-this.y)*q;this.z=z;this.place()}
  down(e){if(e.button||!this.cv)return;this.pts.set(e.pointerId,[e.clientX,e.clientY]);try{this.el.setPointerCapture(e.pointerId)}catch{}this.tap=this.pts.size===1?[e.clientX,e.clientY]:null}
  move(e){const p=this.pts.get(e.pointerId);if(!p)return;const b=this.el.getBoundingClientRect(),dx=e.clientX-p[0],dy=e.clientY-p[1];if(this.tap&&Math.hypot(e.clientX-this.tap[0],e.clientY-this.tap[1])<7)return;this.tap=null;
    if(this.pts.size===2){const o=[...this.pts].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(p[0]-o[0],p[1]-o[1]),c=Math.hypot(e.clientX-o[0],e.clientY-o[1]);this.x+=dx/2;this.y+=dy/2;this.zoom(c/Math.max(8,a),(e.clientX+o[0])/2-b.left,(e.clientY+o[1])/2-b.top)}else{this.x+=dx;this.y+=dy;this.place()}p[0]=e.clientX;p[1]=e.clientY}
  up(e){if(!this.pts.delete(e.pointerId))return;if(this.tap&&e.type==='pointerup'){const b=this.el.getBoundingClientRect(),now=e.timeStamp;if(now-(this.last||0)<350){this.z>1.2?this.fit():this.zoom(3,e.clientX-b.left,e.clientY-b.top);this.last=0}else this.last=now}this.tap=null;if(!this.pts.size&&this.cv)this.place()}
  close(){this.n=(this.n||0)+1;clearTimeout(this.t);this.cv=null;this.pts.clear();this.el.replaceChildren()}
}
