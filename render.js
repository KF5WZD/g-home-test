// Photo-style views. Each one was rendered once in 3D and split into light, shine and texture layers,
// so any part can be given a new finish right in the browser.
const VIEWDATA = {"house": {"w": 1600, "h": 860, "parts": ["roof", "siding", "trim", "door", "wframe", "column", "gutter", "down", "fascia", "drip", "pceil", "cport", "pframe", "french", "sdoor"], "spec": [0.07, 0.035, 0.04, 0.05, 0.05, 0.035, 0.06, 0.06, 0.045, 0.06, 0.05, 0.035, 0.05, 0.05, 0.05], "max": {"B": 1, "L": 1, "G": 1}, "seen": {"roof": [117314, 120327, 118317, 101399, 61022, 22031, 3518, 52942, 109039, 142430, 152971, 154500, 153839, 148410, 128098, 88130, 29261, 4436, 26346, 77548, 109415, 118885, 118728, 116168], "siding": [60100, 59825, 66035, 86839, 114048, 123527, 118452, 127392, 119988, 106788, 105604, 97115, 85756, 80246, 85360, 102840, 118536, 114869, 110768, 89856, 68258, 54578, 55126, 56579], "trim": [24306, 24602, 26466, 29820, 33919, 33604, 35880, 41828, 37501, 32547, 27249, 23530, 21666, 23773, 26015, 27067, 29351, 22893, 24932, 26029, 26362, 24663, 23606, 24382], "door": [5091, 3018, 2464, 2258, 496, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 882, 2507, 3765, 3115, 5029], "wframe": [8751, 8349, 6861, 6151, 4952, 2958, 3324, 7169, 8336, 8528, 8083, 7612, 6965, 6389, 5389, 3285, 2187, 1439, 1490, 4648, 5232, 7026, 8026, 9136], "column": [17504, 18493, 16846, 13387, 7114, 7077, 125, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3607, 3599, 9890, 13808, 16751, 17964, 16679], "gutter": [6912, 6676, 6075, 4697, 2554, 304, 404, 4246, 7689, 9776, 10652, 10803, 10761, 10283, 8963, 6514, 2967, 301, 900, 3653, 5529, 6569, 6873, 6942], "down": [3133, 3259, 3656, 3570, 3245, 2206, 2758, 2558, 2273, 1956, 1652, 1604, 1627, 1613, 2197, 2419, 2577, 2286, 2392, 3081, 3729, 3427, 3187, 3102], "fascia": [12666, 13760, 17409, 21276, 25739, 26604, 24469, 23389, 18841, 14051, 11230, 10940, 10972, 11857, 15315, 19491, 22637, 22847, 23531, 23043, 19428, 15677, 13177, 12501], "drip": [5014, 5223, 6048, 7124, 8474, 9153, 9057, 8188, 6500, 4659, 3561, 3204, 3350, 3873, 5160, 6738, 7908, 8446, 8045, 7682, 6550, 5536, 5047, 4887], "pceil": [0, 0, 0, 50, 181, 97, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 153, 100, 25, 0, 0, 0], "cport": [7418, 4560, 3406, 1403, 0, 0, 0, 0, 1201, 3207, 4436, 6863, 11419, 15191, 21991, 33488, 41335, 41105, 40350, 37656, 29306, 20084, 14626, 12019], "pframe": [7322, 10224, 16621, 22648, 24688, 17479, 19334, 14719, 7854, 3139, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 635, 2412, 4291, 5568], "french": [802, 1241, 1253, 877, 1427, 720, 0, 1437, 2932, 3638, 4927, 5968, 5312, 3914, 3437, 2089, 698, 0, 0, 0, 0, 0, 0, 205], "sdoor": [2937, 3852, 4940, 5013, 3448, 0, 755, 880, 715, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 445, 776, 1294, 2036]}, "off": ["gutter", "down", "pframe", "sdoor"]}, "kitchen": {"w": 1600, "h": 860, "parts": ["cab", "island", "ctop", "itop", "splash", "grout", "wall", "ceil", "floor", "itrim", "iframe", "hood", "range", "fridge", "pendant", "pull", "faucet"], "spec": [0.045, 0.045, 0.05, 0.05, 0.055, 0.01, 0.02, 0.01, 0.05, 0.04, 0.04, 0.25, 0.5, 0.5, 0.5, 0.5, 0.5], "max": {"B": 1.2, "L": 2.3895983695983887, "G": 3.8830723762512207}, "off": ["fridge", "range", "hood", "faucet", "pull", "splash"]}};
const VIEWVER = '1.3.0', TURNS = 24;
const FINISH = { // finishes that are more than a flat color; everything else is treated as paint
  wood:['Natural cedar','Dark walnut','Natural oak','Hickory','Walnut','Butcher block','White oak','Natural hickory','Medium brown','Gray wash'],
  metal:['Stainless','Brushed brass','Bronze','Polished chrome'],
  marble:['Marble look','Soapstone'], granite:['Beige granite','Brown granite','Black granite'],
  fleck:['White quartz','Concrete gray','Polished concrete'], tile:['Slate tile','Cream tile']
};
const kindOf = (part,name) => { for (const k in FINISH) if (FINISH[k].includes(name)) return k==='tile'&&part!=='floor' ? 'paint' : k; return 'paint'; };
const LINEAR = Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
const TONE = Uint8ClampedArray.from({length:4097},(_,i)=>{let x=(i/4096)**2*3*1.3;x=Math.min(1,x*(1+x*.12)/(1+x*.42)*1.1);return Math.round(255*(x<.0031308?x*12.92:1.055*x**(1/2.4)-.055))});
// One picture, split into layers and packed at 16 bytes a pixel:
// base rgb, light rgb, shine rgb, wood, vein, fleck, first part, its share, second part, its share.
class Layered {
  constructor(meta){ this.d=meta; }
  async build(urls){
    const {w,h,parts}=this.d, N=w*h, cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const cx=cv.getContext('2d',{willReadFrequently:true}), a=this.a=new Uint8Array(N*16);
    const put=async(f,to,chan)=>{const im=new Image();im.src=urls[f];await im.decode();cx.clearRect(0,0,w,h);cx.drawImage(im,0,0);const p=cx.getImageData(0,0,w,h).data;for(let i=0;i<N;i++)for(let c=0;c<chan;c++)a[i*16+to+c]=p[i*4+c]};
    await put('base',0,3);await put('light',3,3);await put('shine',6,3);await put('wood',9,1);await put('vein',10,1);await put('fleck',11,1);
    await put('parts2',15,1);{const im=new Image();im.src=urls.parts;await im.decode();cx.clearRect(0,0,w,h);cx.drawImage(im,0,0);const p=cx.getImageData(0,0,w,h).data;for(let i=0;i<N;i++){a[i*16+12]=Math.round(p[i*4]/13);a[i*16+14]=Math.round(p[i*4+1]/13);a[i*16+13]=p[i*4+2]}}
    if(urls.own){ // what is behind removable parts: keep only those pixels
      const im=new Image();im.src=urls.own;await im.decode();cx.clearRect(0,0,w,h);cx.drawImage(im,0,0);const p=cx.getImageData(0,0,w,h).data,l=[];for(let i=0;i<N;i++)if(p[i*4]>9)l.push(i);
      const n=l.length,own=new Uint8Array(n),cov=new Uint8Array(n),fade=new Uint8Array(n),b=new Uint8Array(n*16);l.forEach((i,k)=>{own[k]=Math.round(p[i*4]/20)-1;cov[k]=Math.round(p[i*4+1]/80);fade[k]=p[i*4+2];b.set(a.subarray(i*16,i*16+16),k*16)});
      this.a=null;this.cut={idx:Uint32Array.from(l),own,cov,fade,b,max:this.d.max};return this}
    const lut=M=>Float32Array.from({length:256},(_,i)=>(i/255)**2.2*M); this.lb=lut(this.d.max.B);this.ll=lut(this.d.max.L);this.ls=lut(this.d.max.G);
    this.list();this.out=new ImageData(w,h); this.look=parts.map(()=>null); this.fresh=true; return this;
  }
  // Which pixels belong to each part.
  list(){
    const {w,h,parts}=this.d,N=w*h,a=this.a,n=new Uint32Array(parts.length);
    for(let j=0;j<a.length;j+=16){if(a[j+12]<n.length)n[a[j+12]]++;if(a[j+14]<n.length)n[a[j+14]]++}
    this.px=[...n].map(k=>new Uint32Array(k)); n.fill(0);
    for(let i=0,j=0;i<N;i++,j+=16){const p=a[j+12],q=a[j+14];if(p<n.length)this.px[p][n[p]++]=i;if(q<n.length)this.px[q][n[q]++]=i}
  }
  // Take parts off the picture. `gone` names them, `cut` holds what is behind them, `front` says what still stands in front (1 pendants, 2 island).
  strip(gone,cut=this.cut,front=0){
    const key=cut&&gone.length?cut.id+gone.join():'';if((this.sk||'')===key)return this;const a=this.a;
    if(this.was){for(let k=0;k<this.was.idx.length;k++)a.set(this.was.b.subarray(k*16,k*16+16),this.was.idx[k]*16);this.was=null}
    if(key){const on=cut.names.map(p=>gone.includes(p)),l=[];for(let k=0;k<cut.idx.length;k++)if(on[cut.own[k]]&&!(cut.cov[k]&front)&&(!cut.fade[k]||(a[cut.idx[k]*16+12]===cut.b[k*16+12]&&a[cut.idx[k]*16+14]===cut.b[k*16+14])))l.push(k);
      const was={idx:new Uint32Array(l.length),b:new Uint8Array(l.length*16)},M=this.d.max,tb=['B','L','G'].map(c=>Uint8ClampedArray.from({length:256},(_,i)=>i*(cut.max[c]/M[c])**(1/2.2)));
      l.forEach((k,n)=>{const i=cut.idx[k],j=i*16,q=k*16;was.idx[n]=i;was.b.set(a.subarray(j,j+16),n*16);const f=cut.fade[k]/252;for(let c=0;c<16;c++){const v=c<9?tb[c/3|0][cut.b[q+c]]:cut.b[q+c];a[j+c]=f&&c<12?v+(a[j+c]-v)*f+.5:v}});this.was=was}
    this.sk=key;this.list();this.fresh=true;return this}
  // choices: {part:[hex,kind]}. Parts without a choice show as plain, unpainted white.
  set(choices){
    const {parts,spec}=this.d, todo=[];
    parts.forEach((p,i)=>{const c=choices[p]||['#dedbd4','paint'],key=c.join();if(this.look[i]?.key!==key){const n=parseInt(c[0].slice(1),16),rgb=[n>>16,n>>8&255,n&255].map(v=>LINEAR[v]);this.look[i]={key,k:c[1],rgb,s:c[1]==='metal'?rgb.map(v=>v*.9):Array(3).fill(Math.min(.07,spec[i]))};todo.push(i)}});
    if(this.fresh){this.fresh=false;this.shade(null)} else for(const i of todo)this.shade(this.px[i]);
    return this;
  }
  shade(list){
    const {a,lb,ll,ls,look}=this, o=this.out.data, np=look.length, acc=[0,0,0], M=list?list.length:this.d.w*this.d.h;
    const add=(L,j,w)=>{const wd=a[j+9]/255,ve=a[j+10]/255,sp=a[j+11]/255;
      for(let c=0;c<3;c++){let d=L.rgb[c];
        if(L.k==='wood'){const y=.2126*L.rgb[0]+.7152*L.rgb[1]+.0722*L.rgb[2];d=(d*.86+y*.14)*(.42+.95*wd)*(1+(c===0?.2:c===2?-.24:0)*(wd-.5))}
        else if(L.k==='marble')d*=1.12*(1-.42*ve); else if(L.k==='granite')d*=.45+1.15*sp; else if(L.k==='fleck')d*=.93+.13*sp; else if(L.k==='tile')d*=(.9+.2*sp)*(1-.45*ve); else if(L.k==='metal')d*=.25;
        acc[c]+=w*(ll[a[j+3+c]]*d+ls[a[j+6+c]]*L.s[c])}};
    for(let n=0;n<M;n++){const i=list?list[n]:n,j=i*16,k=i*4;acc[0]=lb[a[j]];acc[1]=lb[a[j+1]];acc[2]=lb[a[j+2]];
      if(a[j+12]<np)add(look[a[j+12]],j,a[j+13]/255); if(a[j+14]<np)add(look[a[j+14]],j,a[j+15]/255);
      for(let c=0;c<3;c++)o[k+c]=TONE[Math.min(4096,Math.sqrt(acc[c]/3)*4096|0)]; o[k+3]=255}
  }
  draw(cv){ if(cv.width!==this.d.w||cv.height!==this.d.h){cv.width=this.d.w;cv.height=this.d.h} cv.getContext('2d').putImageData(this.out,0,0); }
  // The part at a point (0 to 1 across and down), or the closest one within reach.
  at(fx,fy,reach){ const {w,h}=this.d,a=this.a,np=this.look.length,x=fx*w|0,y=fy*h|0;reach=Math.ceil(reach*w);let best=null,bd=reach*reach+1;
    for(let v=Math.max(0,y-reach);v<=Math.min(h-1,y+reach);v++)for(let u=Math.max(0,x-reach);u<=Math.min(w-1,x+reach);u++){const d=(u-x)**2+(v-y)**2,p=a[(v*w+u)*16+12];if(p<np&&d<bd){bd=d;best=p}}
    return best===null?null:this.d.parts[best]; }
  outline(cv,part){ const {w,h}=this.d,a=this.a,k=this.d.parts.indexOf(part),t0=w>900?1:0;cv.width=w;cv.height=h;if(k<0)return;const im=new ImageData(w,h),d=im.data,on=i=>a[i*16+12]===k;
    for(const i of this.px[k]){if(!on(i))continue;const x=i%w;if(x>0&&x<w-1&&i>w&&i<w*(h-1)&&on(i-1)&&on(i+1)&&on(i-w)&&on(i+w))continue;
      for(let v=-t0;v<=t0;v++)for(let u=-t0;u<=t0;u++){const t=(i+v*w+u)*4;if(t>=0&&t<d.length){d[t]=d[t+1]=d[t+2]=255;d[t+3]=235}}}
    cv.getContext('2d').putImageData(im,0,0); }
}
// A pack is a small JSON header followed by picture files, so one download carries a whole view.
async function openPack(b,meta){
  const n=new DataView(b).getUint32(0,true);if(n>2e6)throw Error('bad pack');const hd=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let at=4+n;const out=[];
  if(!(hd.w>0&&hd.w<=2400&&hd.h>0&&hd.h<=1600))throw Error('bad pack');
  for(const fr of hd.frames){const u={};for(const [f,len,type] of fr.files){u[f]=URL.createObjectURL(new Blob([new Uint8Array(b,at,len)],{type:type==='image/png'?type:'image/webp'}));at+=len}
    const L=new Layered({...meta,w:hd.w,h:hd.h,max:{B:+fr.max.B,L:+fr.max.L,G:+fr.max.G}});out.push(async()=>{try{return await L.build(u)}finally{Object.values(u).forEach(URL.revokeObjectURL)}})}
  return out;
}
const SIDE=i=>String(i).padStart(2,'0');
// Raised views: tilt steps 0 to 5 are 0, 15, 30, 45, 60 and 78 degrees up. The house rests at steps 0, 3 and 5. Sharp pictures exist there for every
// other side; one small set ("sky") covers every side and step while it moves. Views are keyed step*100+side.
const REST=[0,3,5], SKYFILES=['sky',...[3,5].flatMap(u=>Array.from({length:TURNS/2},(_,i)=>`u${u}-${SIDE(i*2)}`))], FILE=k=>k<100?SIDE(k):`u${k/100|0}-${SIDE(k%100)}`;
// An outside view that can be turned. `read(name)` gives the bytes of one side ("00" to "23") or of the small turning set ("spin").
// Parts in meta.off can be taken off; packs "b00" to "b23" and "bspin" hold what is behind them.
const openCut=async(b,meta,k)=>Promise.all((await openPack(b,meta)).map(async f=>{const c=(await f()).cut;c.names=meta.off;c.id='c';return c}));
const turning=(meta,read,ahead)=>({turns:TURNS,meta,sky:!!meta.sky,full:new Map,small:[],up:new Map,wait:new Map,g:[],
  // The screen door goes along with the screens around it.
  drop(parts){this.g=(meta.off||[]).filter(p=>parts.includes(p)||(p==='sdoor'&&parts.includes('pframe')));if(this.g.length&&this.small.length)this.thin()},
  ok(L){return !!L&&(!this.g.length||!!L.cut||!!L.whole)},
  frame(i){const L=this.full.get(i),s=i<100?this.small[i]:this.up.get(i);if(s&&i<100&&this.cuts)s.cut??=this.cuts[i];const f=this.ok(L)?L:this.ok(s)?s:L||s;return i<100?f?.strip(this.g):f},
  thin(){return this.th??=read('bspin').then(b=>openCut(b,meta)).then(c=>{this.cuts=c}).catch(()=>{this.th=null})},
  async clear(i,L){if(i<100&&this.g.length&&!L.cut)try{L.cut=(await openCut(await read('b'+SIDE(i)),meta))[0]}catch{L.whole=true}return L},
  load(i=0){if(this.full.has(i))return this.clear(i,this.full.get(i));if(!this.wait.has(i))this.wait.set(i,read(FILE(i)).then(b=>openPack(b,meta)).then(f=>f[0]()).then(L=>this.clear(i,L)).then(L=>{this.full.set(i,L);for(const k of this.full.keys())if(this.full.size>3&&k!==i)this.full.delete(k);return L}).finally(()=>this.wait.delete(i)));return this.wait.get(i)},
  spin(){return this.sp??=(async()=>{const f=await openPack(await read('spin'),meta);for(let i=0;i<f.length;i++){this.small[i]=await f[i]();if(i%3===2)await new Promise(r=>setTimeout(r))}if(this.g.length)await this.thin()})().catch(()=>{this.sp=null})},
  // Gets the small raised set ready, nearest sides first. Resolves as soon as side i can tilt all the way up.
  lift(i){if(!this.sky)return Promise.reject();return this.lf??=new Promise((ok,no)=>{(async()=>{const f=await openPack(await read('sky'),meta),far=j=>Math.min((j-i+TURNS)%TURNS,(i-j+TURNS)%TURNS),l=[];
      for(let j=0;j<TURNS;j++)for(let u=1;u<6;u++)l.push([u,j]);l.sort((a,b)=>far(a[1])-far(b[1])||a[0]-b[0]);
      for(let n=0;n<l.length;n++){const [u,j]=l[n];this.up.set(u*100+j,await f[(u-1)*TURNS+j]());if(n===4)ok();if(n>4&&n%2)await new Promise(r=>setTimeout(r))}})().catch(e=>{this.lf=null;no(e)})})},
  fetchAll(){if(!ahead||this.all||navigator.connection?.saveData)return;this.all=true;(async()=>{for(let i=0;i<TURNS;i++)try{await read(SIDE(i))}catch{return}if(meta.sky)for(const f of SKYFILES)try{await read(f)}catch{return}})()}});
const webSide=async n=>{const r=await fetch(`house360-${n}.bin?v=${VIEWVER}`);if(!r.ok)throw Error(n);return r.arrayBuffer()};
const EXAMPLE = turning(VIEWDATA.house,webSide,true);
const HOUSE = { ext:EXAMPLE,
  // The kitchen has a picture for each mix of island and pendants. Everything else that can come off is patched from two more.
  kit:{turns:1,full:new Map,cuts:{},g:[],spin(){return Promise.resolve()},fetchAll(){},ok(L){return !!L},
    drop(parts){this.g=VIEWDATA.kitchen.off.filter(p=>parts.includes(p));this.v=(parts.includes('pendant')?'p':'')+(parts.includes('island')?'i':'');this.c=!this.g.length?'':this.g.includes('splash')?'a1':'a0'},
    frame(){const L=this.full.get(this.v);if(!L||(this.c&&!this.cuts[this.c]))return null;return L.strip(this.g,this.cuts[this.c],(this.v.includes('p')?0:1)|(this.v.includes('i')?0:2))},
    async bin(n){const r=await fetch(`render-kitchen-${n}.bin?v=1.7.0`);if(!r.ok)throw Error(n);return(await openPack(await r.arrayBuffer(),VIEWDATA.kitchen))[0]()},
    async load(){const v=this.v,c=this.c;if(!this.full.has(v)){let L;if(v)L=await this.bin(v);else{const u={};for(const f of['base','light','shine','wood','vein','fleck'])u[f]=`render-kitchen-${f}.webp`;for(const f of['parts','parts2'])u[f]=`render-kitchen-${f}.png`;L=await new Layered(VIEWDATA.kitchen).build(u)}this.full.clear();this.full.set(v,L)}
      if(c&&!this.cuts[c]){const x=(await this.bin(c)).cut;x.names=VIEWDATA.kitchen.off;x.id=c;this.cuts[c]=x}return this.full.get(v)}}
};
// A house made from a customer's own plans. It arrives as one file and is kept in this browser with the job.
const HouseFile = {
  open(){return this.db??=new Promise((ok,no)=>{const r=indexedDB.open(KEY+'-houses',1);r.onupgradeneeded=()=>r.result.createObjectStore('parts',{keyPath:'id'}).createIndex('job','job');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}).catch(e=>{this.db=null;throw e})},
  async tx(mode,f){const db=await this.open();return new Promise((ok,no)=>{const t=db.transaction('parts',mode),q=f(t.objectStore('parts'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error||q?.error)})},
  parse(buf){
    const td=new TextDecoder();if(buf.byteLength<100||td.decode(new Uint8Array(buf,0,8))!=='GHCHOUSE')throw Error('is not a 3D house file');
    const n=new DataView(buf).getUint32(8,true);if(n>2e6||12+n>buf.byteLength)throw Error('is damaged. Try getting a fresh copy');let hd;try{hd=JSON.parse(td.decode(new Uint8Array(buf,12,n)))}catch{throw Error('is damaged. Try getting a fresh copy')}
    if(hd.v!==1)throw Error('was made for a newer version of the app. Update the app first');
    const want=['plain','spin',...Array.from({length:TURNS},(_,i)=>SIDE(i))],known=[...VIEWDATA.house.parts,'stone','shutter','gdoor'],files={};let at=12+n;for(const [f,len] of hd.files||[]){files[f]=buf.slice(at,at+len);at+=len}
    if(at!==buf.byteLength||want.some(f=>!files[f]?.byteLength)||!Array.isArray(hd.parts)||hd.parts.length>18||hd.parts.some(p=>!known.includes(p)))throw Error('is damaged. Try getting a fresh copy');
    const off=Array.isArray(hd.off)&&files.bspin?.byteLength&&want.slice(2).every(f=>files['b'+f]?.byteLength)?hd.off.filter(p=>known.includes(p)):[];const tour=typeof readTour==='function'?readTour(hd.tour,files,[...known,...VIEWDATA.kitchen.parts,...(typeof ITEMS==='undefined'?[]:ITEMS.map(i=>i.part).filter(Boolean))]):null,sky=hd.sky===1&&SKYFILES.every(f=>files[f]?.byteLength);const spec=hd.parts.map((_,i)=>Math.max(0,Math.min(1,+hd.spec?.[i]||0))),seen={};for(const p of hd.parts)seen[p]=Array.from({length:TURNS},(_,i)=>+hd.seen?.[p]?.[i]||0);
    return{meta:{parts:hd.parts,spec,seen,...sky&&{sky:1},...off.length&&{off},...tour&&{tour}},made:/^\d{4}-\d\d-\d\d$/.test(hd.made)?hd.made:'',files}},
  async save(job,buf,name){const h=this.parse(buf);await(await openPack(h.files['00'],h.meta))[0]();await this.clear(job);
    await this.tx('readwrite',s=>{for(const f in h.files)s.put({id:job+'/'+f,job,buf:h.files[f]});return s.put({id:job+'/meta',job,meta:h.meta,made:h.made,name:String(name).slice(0,120),size:buf.byteLength})})},
  async load(job){const r=await this.tx('readonly',s=>s.get(job+'/meta'));if(!r)return null;const read=async n=>{const p=await this.tx('readonly',s=>s.get(job+'/'+n));if(!p)throw Error('missing');return p.buf};
    return{name:r.name,made:r.made,size:r.size,...r.meta.tour&&{tour:{...r.meta.tour,read}},view:turning(r.meta,read,false),plain:URL.createObjectURL(new Blob([await read('plain')],{type:'image/jpeg'}))}},
  async clear(job){const k=await this.tx('readonly',s=>s.index('job').getAllKeys(job));if(k.length)await this.tx('readwrite',s=>{for(const i of k)s.delete(i)})},
  // The same file back again, for a job backup.
  async bytes(job){const all=await this.tx('readonly',s=>s.index('job').getAll(job)),m=all.find(x=>x.id.endsWith('/meta'));if(!m)return null;const f=all.filter(x=>x!==m).map(x=>[x.id.slice(job.length+1),x.buf]),hd=new TextEncoder().encode(JSON.stringify({v:1,made:m.made,...m.meta,files:f.map(([n,b])=>[n,b.byteLength])})),len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,hd.length,true);
    return{name:m.name,buf:await new Blob(['GHCHOUSE',len,hd,...f.map(x=>x[1])]).arrayBuffer()}}
};
// Drag to turn, pinch or wheel to zoom, tap to pick a part.
class Viewer {
  constructor(el,k,o){ Object.assign(this,{el,k,o,H:HOUSE[k],z:1,x:0,y:0,ang:k==='ext'?o.angle||0:0,lv:k==='ext'&&HOUSE[k].sky?o.tilt||0:0,pts:new Map,vel:0});
    this.stage=el.querySelector('.stage');this.pic=el.querySelector('.pic');this.ol=el.querySelector('.ol');this.touch();
    const on=(t,f)=>this.stage.addEventListener(t,f.bind(this),{passive:false});on('pointerdown',this.down);on('pointermove',this.move);on('pointerup',this.up);on('pointercancel',this.up);on('wheel',this.wheel);on('gesturestart',e=>e.preventDefault());on('dblclick',e=>e.preventDefault());
    el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v==='l'||v==='r')this.turnTo(Math.round(this.ang)+(v==='l'?-2:2));if(v==='t')this.tiltTo(REST[(REST.indexOf(this.rest())+1)%3]);if(v==='in')this.zoom(1.5);if(v==='out')this.zoom(1/1.5)});
    this.H.drop(o.gone?.()||[]);this.label();if(this.H.ok(this.H.frame(this.key())))this.show();this.H.load(this.key()).then(()=>{this.show();this.H.spin();if(this.lv)this.H.lift(this.idx()).catch(()=>{})},()=>o.fail?.()); }
  live(){return this.el.isConnected}
  idx(){const n=this.H.turns;return((Math.round(this.ang)%n)+n)%n}
  key(){return Math.round(this.lv)*100+this.idx()}
  rest(l=this.lv){return REST.reduce((a,b)=>Math.abs(b-l)<Math.abs(a-l)?b:a)}
  label(l=this.rest()){const b=this.el.querySelector('[data-v=t]');if(b){b.hidden=!this.H.sky;b.textContent={0:'From above',3:'Straight down',5:'Ground level'}[l]}}
  touch(){this.stage.style.touchAction=this.o.whole||this.z>1.01?'none':'pan-y';this.el.classList.toggle('zoomed',this.z>1.01)}
  show(){ if(!this.live())return;const f=this.H.frame(this.key());if(!f)return;f.set(this.o.choices()).draw(this.pic);this.shown=f;this.el.classList.add('on') }
  settle(){ clearTimeout(this.t);const i=this.idx(),k=this.key();this.ang=i;this.o.onangle?.(i,Math.round(this.lv));this.t=setTimeout(()=>this.H.load(k).then(()=>{if(this.key()===k&&!this.anim)this.show()},()=>{}),90) }
  set(a,l=this.lv){const b=this.key();this.ang=a;this.lv=l;if(this.key()!==b){this.ol.classList.remove('show');this.show()}}
  // Raised views rest on every other side.
  turnTo(to,ms=420,lv=this.rest()){ cancelAnimationFrame(this.anim);if(lv)to=2*Math.round(to/2);const from=this.ang,l0=this.lv,t0=performance.now();this.label(lv);
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||!this.H.small.length){this.ang=to;this.lv=lv;this.show();return this.settle()}
    this.H.fetchAll();const step=t=>{const k=Math.min(1,(t-t0)/ms),q=1-(1-k)**3;this.set(from+(to-from)*q,l0+(lv-l0)*q);if(k<1)this.anim=requestAnimationFrame(step);else{this.anim=0;this.settle()}};this.anim=requestAnimationFrame(step) }
  tiltTo(lv,ms=800,to=this.ang){ if(!this.H.sky)return;const b=this.el.querySelector('[data-v=t]'),go=()=>{if(b)b.disabled=false;if(this.live())this.turnTo(to,ms,lv)};this.reset();this.o.used?.();if(!lv&&!this.lv)return go();if(b){b.disabled=true;b.textContent='Loading…'}
    const i=2*Math.round(this.ang/2);this.H.lift(((i%TURNS)+TURNS)%TURNS).then(go,()=>{if(b)b.disabled=false;this.label()}) }
  // Turn so the chosen part can be seen. From above, stay put unless the part is hidden there.
  face(part){ const v=this.H.meta?.seen?.[part];if(this.k!=='ext'||!v?.some(Boolean))return;const up=this.lv>0;if(up){const f=this.shown,p=f?.d.parts.indexOf(part);if(f&&f.px[p]?.length>f.d.w*f.d.h*.0004)return}
    const mx=Math.max(...v),i=this.idx();if(!up&&v[i]>=mx*.12)return;
    let best=0,bs=-1e9;const n=this.H.turns;for(let j=0;j<n;j++){const far=Math.min((j-i+n)%n,(i-j+n)%n),s=v[j]/mx-far*.03;if(s>bs){bs=s;best=j}}let d=((best-i)%n+n)%n;if(d>n/2)d-=n;if(up)return this.tiltTo(0,1000,i+d);this.reset();this.turnTo(i+d,900) }
  flash(part){ const f=this.shown;if(!f)return;f.outline(this.ol,part);this.ol.classList.add('show');clearTimeout(this.ot);this.ot=setTimeout(()=>this.ol.classList.remove('show'),900) }
  place(){ const b=this.stage.getBoundingClientRect(),W=b.width,Hh=b.height;this.z=Math.max(1,Math.min(6,this.z));this.x=Math.min(0,Math.max(W-W*this.z,this.x));this.y=Math.min(0,Math.max(Hh-Hh*this.z,this.y));
    this.stage.firstElementChild.style.transform=this.z===1?'':`translate(${this.x}px,${this.y}px) scale(${this.z})`;this.touch() }
  zoom(f,cx,cy){ const b=this.stage.getBoundingClientRect();cx??=b.width/2;cy??=b.height/2;const z=Math.max(1,Math.min(6,this.z*f)),q=z/this.z;this.x=cx-(cx-this.x)*q;this.y=cy-(cy-this.y)*q;this.z=z;this.place();if(z>1)this.o.used?.() }
  reset(){this.z=1;this.x=this.y=0;this.place()}
  wheel(e){ if(!(this.o.whole||e.ctrlKey||e.metaKey||this.z>1))return;e.preventDefault();const b=this.stage.getBoundingClientRect();this.zoom(Math.exp(-e.deltaY*(e.ctrlKey?.012:.0022)),e.clientX-b.left,e.clientY-b.top) }
  down(e){ if(e.button)return;cancelAnimationFrame(this.anim);this.anim=0;this.pts.set(e.pointerId,[e.clientX,e.clientY]);try{this.stage.setPointerCapture(e.pointerId)}catch{}
    if(this.pts.size===1){this.tap={x:e.clientX,y:e.clientY,t:e.timeStamp};this.vel=this.vup=0;this.sum=[0,0];this.free=[0,0]}else{this.tap=null;this.pinched=true} }
  move(e){ const p=this.pts.get(e.pointerId);if(!p)return;const b=this.stage.getBoundingClientRect(),dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(this.pts.size===2){const o=[...this.pts].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);this.x+=dx/2;this.y+=dy/2;this.zoom(d1/Math.max(8,d0),(e.clientX+o[0])/2-b.left,(e.clientY+o[1])/2-b.top);p[0]=e.clientX;p[1]=e.clientY;return}
    if(this.tap&&Math.hypot(e.clientX-this.tap.x,e.clientY-this.tap.y)<7)return;this.tap=null;p[0]=e.clientX;p[1]=e.clientY;
    if(this.z>1.01){this.x+=dx;this.y+=dy;this.place()}
    else if(this.H.turns>1&&!this.pinched){
      // A drag starts out sideways or up and down, and opens up to both once it clearly goes both ways.
      this.sum[0]+=Math.abs(dx);this.sum[1]+=Math.abs(dy);const [sx,sy]=this.sum,side=sx>=sy;if(side||sx>34)this.free[0]=1;if(this.H.sky&&(!side||sy>34))this.free[1]=1;
      const s=this.free[0]||!this.H.sky?-dx/b.width*this.H.turns*.55:0;let u=0;if(this.free[1]){if(this.H.up.size>4)u=dy/420*6;else this.H.lift(this.idx()).catch(()=>{})}
      this.vel=this.vel*.6+s*.4;this.vup=this.vup*.6+u*.4;this.moved=e.timeStamp;const lv=Math.max(0,Math.min(5,this.lv+u));if(this.H.small.length){this.set(this.ang+s,lv);this.H.fetchAll()}else this.ang+=s;this.o.used?.()} }
  up(e){ if(!this.pts.delete(e.pointerId))return;if(this.pts.size)return;const t=this.tap;this.tap=null;
    if(e.type==='pointerup'&&t&&!this.pinched&&e.timeStamp-t.t<700){const b=this.pic.getBoundingClientRect(),p=this.shown?.at((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,12/b.width);if(p)this.o.pick(p);return}
    const was=this.pinched;this.pinched=false;if(this.z<1.06&&this.z>1)this.reset();if(was||this.H.turns<2||this.z>1.01||t)return;
    const on=e.timeStamp-this.moved<60,v=on?this.vel:0;this.turnTo(Math.round(this.ang+Math.max(-5,Math.min(5,v*7))),300+Math.min(500,Math.abs(v)*900),this.rest(this.lv+(on?this.vup*7:0))) }
}
