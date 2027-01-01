// The walkthrough: one all-around picture per spot, split into light, shine and texture like the other views, and colored on the graphics chip.
const TOURMAX=24;
// A house file may come from anyone, so only a well-formed walkthrough is kept.
function readTour(t,files,known){
  if(!t||t.v!==1||!Array.isArray(t.stops)||!Array.isArray(t.parts)||!t.parts.length||t.parts.length>6||t.parts.some(p=>!known.includes(p)))return null;
  const num=v=>Number.isFinite(v)&&Math.abs(v)<1e4,ok=s=>s&&/^[a-z0-9]{1,6}$/.test(s.id)&&typeof s.room==='string'&&Array.isArray(s.at)&&s.at.length===2&&s.at.every(num)&&files['t'+s.id]?.byteLength;
  const stops=t.stops.slice(0,TOURMAX).filter(ok),ids=new Set(stops.map(s=>s.id));if(!stops.length)return null;
  return{v:1,parts:t.parts,spec:t.parts.map((_,i)=>Math.max(0,Math.min(1,+t.spec?.[i]||0))),eye:Math.max(.5,Math.min(3,+t.eye||1.6)),stops:stops.map(s=>({id:s.id,room:s.room.slice(0,40),at:s.at,yaw:num(s.yaw)?s.yaw:0,to:(Array.isArray(s.to)?s.to:[]).filter(i=>ids.has(i)&&i!==s.id).slice(0,8)}))}
}
const TVS='attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}';
const TFS=`precision highp float;varying vec2 q;uniform sampler2D B,L,G,M0,M1;uniform vec2 f;uniform float yaw,pitch;uniform vec3 mx,c[6];uniform float sp[6];
void main(){vec3 d=normalize(vec3(q.x*f.x,1.,q.y*f.y));float cp=cos(pitch),s=sin(pitch);d=vec3(d.x,d.y*cp-d.z*s,d.y*s+d.z*cp);float cy=cos(yaw),sy=sin(yaw);d=vec3(d.x*cy+d.y*sy,d.y*cy-d.x*sy,d.z);
vec2 u=vec2(fract(atan(d.x,d.y)/6.2831853+.5),acos(clamp(d.z,-1.,1.))/3.1415927);
vec3 g=vec3(2.2),b=pow(texture2D(B,u).rgb,g)*mx.x,l=pow(texture2D(L,u).rgb,g)*mx.y,h=pow(texture2D(G,u).rgb,g)*mx.z,m=texture2D(M0,u).rgb,n=texture2D(M1,u).rgb;
vec3 col=m.r*c[0]+m.g*c[1]+m.b*c[2]+n.r*c[3]+n.g*c[4]+n.b*c[5];float k=m.r*sp[0]+m.g*sp[1]+m.b*sp[2]+n.r*sp[3]+n.g*sp[4]+n.b*sp[5];
vec3 x=(b+l*col+h*k)*1.3;x=min(vec3(1.),x*(1.+x*.12)/(1.+x*.42)*1.1);gl_FragColor=vec4(mix(x*12.92,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,x)),1.);}`;
class Tour{
  // o: choices() gives the colors, onstop(room) says where we are, full() opens or closes full screen
  constructor(t,o){Object.assign(this,{t,o,yaw:0,pitch:-.06,zoom:1,vel:[0,0],pts:new Map,seq:0});
    const e=this.el=document.createElement('div');e.className='tour';e.innerHTML=`<canvas class="tpic" role="img" aria-label="Inside view" tabindex="0"></canvas><canvas class="told" aria-hidden="true"></canvas><div class="tspots"></div><span class="wait" role="status">Loading the inside…</span><div class="ctl lt"><button data-t="l" aria-label="Look left"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button data-t="r" aria-label="Look right"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="ctl rt"><button data-t="out" aria-label="Zoom out"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button data-t="in" aria-label="Zoom in"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div><button class="full" data-t="full">Full screen</button>`;
    this.cv=e.querySelector('.tpic');this.old=e.querySelector('.told');this.sp=e.querySelector('.tspots');this.wait=e.querySelector('.wait');
    const on=(t,f)=>this.cv.addEventListener(t,f.bind(this),{passive:false});on('pointerdown',this.down);on('pointermove',this.move);on('pointerup',this.up);on('pointercancel',this.up);on('wheel',this.wheel);on('gesturestart',x=>x.preventDefault());on('keydown',this.key);
    e.addEventListener('click',x=>{const b=x.target.closest('[data-t],[data-to]');if(!b)return;const k=b.dataset.t;if(b.dataset.to)return this.walk(b.dataset.to);if(k==='l'||k==='r')this.glide(this.yaw+(k==='l'?-.6:.6),this.pitch);if(k==='in')this.setZoom(this.zoom*1.35);if(k==='out')this.setZoom(this.zoom/1.35);if(k==='full')this.o.full?.()});
    this.cv.addEventListener('webglcontextlost',x=>{x.preventDefault();this.gl=null;this.ready=false});this.cv.addEventListener('webglcontextrestored',()=>{if(this.setup())this.show(this.stop.id)});
    new ResizeObserver(()=>this.draw()).observe(e);
    this.stop=t.stops[0];this.yaw=this.stop.yaw;if(this.setup())this.show(this.stop.id);else this.wait.textContent='This device cannot show the inside view'}
  setup(){const gl=this.gl=this.cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl||gl.isContextLost())return false;
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,TVS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,TFS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return false;gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    this.u=n=>gl.getUniformLocation(p,n);this.tx=['B','L','G','M0','M1'].map((n,i)=>{gl.uniform1i(this.u(n),i);const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t});gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);this.big=gl.getParameter(gl.MAX_TEXTURE_SIZE);return true}
  async images(id){const b=await this.t.read('t'+id),n=new DataView(b).getUint32(0,true);if(n>1e5)throw Error('bad');const hd=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let at=4+n;const out={max:[hd.max?.B,hd.max?.L,hd.max?.G].map(v=>Math.max(0,Math.min(40,+v||0)))};
    await Promise.all(hd.files.map(async([f,len])=>{const url=URL.createObjectURL(new Blob([new Uint8Array(b,at,len)],{type:'image/webp'}));at+=len;try{const im=new Image();im.src=url;await im.decode();if(im.width>8192||im.height>4096)throw Error('bad');
      if(im.width>this.big){const c=document.createElement('canvas');c.width=this.big;c.height=this.big/2;c.getContext('2d').drawImage(im,0,0,c.width,c.height);out[f]=c}else out[f]=im}finally{setTimeout(()=>URL.revokeObjectURL(url),5000)}}));return out}
  async show(id){const me=++this.seq,s=this.t.stops.find(x=>x.id===id);if(!s||!this.gl)return;let im;this.wait.hidden=false;this.wait.textContent='Loading the inside…';
    try{im=await this.images(id)}catch{if(me===this.seq)this.wait.textContent='This view could not load';this.busy=false;return}
    if(me!==this.seq||!this.gl)return;const gl=this.gl,moved=this.ready;
    if(moved){this.old.width=this.cv.width;this.old.height=this.cv.height;this.old.getContext('2d').drawImage(this.cv,0,0);this.old.classList.remove('go');this.old.style.display='block'}
    ['base','light','shine','mask0','mask1'].forEach((f,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tx[i]);if(im[f])gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,i>2?gl.UNSIGNED_SHORT_5_6_5:gl.UNSIGNED_BYTE,im[f]);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(4))});
    gl.uniform3fv(this.u('mx'),im.max);this.stop=s;this.ready=true;this.busy=false;if(this.jump===s){this.yaw=s.yaw;this.pitch=-.06}this.jump=null;this.color();this.wait.hidden=true;this.el.classList.add('on');this.spots();
    if(moved){void this.old.offsetWidth;this.old.classList.add('go');clearTimeout(this.ot);this.ot=setTimeout(()=>{this.old.style.display='none';this.old.width=this.old.height=1},520)}
    this.o.onstop?.(s.room)}
  color(){if(!this.gl||!this.ready)return;const c=new Float32Array(18),k=new Float32Array(6),ch=this.o.choices();this.t.parts.forEach((p,i)=>{const n=parseInt((ch[p]?.[0]||'#dedbd4').slice(1),16);[n>>16,n>>8&255,n&255].forEach((v,j)=>c[i*3+j]=LINEAR[v]);k[i]=Math.min(.07,this.t.spec[i])});this.gl.uniform3fv(this.u('c'),c);this.gl.uniform1fv(this.u('sp'),k);this.draw()}
  // How much is in view: wide screens are set by their width, tall ones by their height.
  view(){const w=this.el.clientWidth||1,h=this.el.clientHeight||1,t=Math.tan((w>h?.74:.72))/this.zoom;return w>h?[t,t*h/w,w,h]:[t*w/h,t,w,h]}
  draw(){if(this.fr)return;this.fr=requestAnimationFrame(()=>{this.fr=0;const gl=this.gl;if(!gl||!this.ready||!this.el.isConnected)return;const [fx,fy,w,h]=this.view(),r=Math.min(devicePixelRatio||1,3),W=Math.round(w*r),H=Math.round(h*r);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}
    gl.viewport(0,0,W,H);gl.uniform2f(this.u('f'),fx,fy);gl.uniform1f(this.u('yaw'),this.yaw);gl.uniform1f(this.u('pitch'),this.pitch);gl.drawArrays(gl.TRIANGLES,0,3);this.place(fx,fy,w,h)})}
  spots(){this.sp.innerHTML=this.stop.to.map(i=>{const s=this.t.stops.find(x=>x.id===i),other=s.room!==this.stop.room;return `<button data-to="${i}" aria-label="Walk to ${other?'the '+esc_(s.room):'the next spot'}"><i></i>${other?`<span>${esc_(s.room)}</span>`:''}</button>`}).join('');this.draw()}
  place(fx,fy,w,h){const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);for(const b of this.sp.children){const s=this.t.stops.find(x=>x.id===b.dataset.to),dx=s.at[0]-this.stop.at[0],dy=s.at[1]-this.stop.at[1],d=Math.hypot(dx,dy)||1,near=Math.min(1,3.2/d),a=Math.atan2(dx,dy)-this.yaw,X=d*near*Math.sin(a),Y0=d*near*Math.cos(a),Z0=-this.t.eye,Y=Y0*cp+Z0*sp,Z=Z0*cp-Y0*sp;
      const x=w*(.5+X/Y/fx/2),y=h*(.5-Z/Y/fy/2),on=Y>.15&&x>-30&&x<w+30&&y>-30&&y<h+160;b.hidden=!on;if(on)b.style.transform=`translate(${x.toFixed(1)}px,${Math.min(y,h-86).toFixed(1)}px)`}}
  clamp(){this.pitch=Math.max(-1.35,Math.min(1.35,this.pitch));this.yaw=(this.yaw+Math.PI*3)%(Math.PI*2)-Math.PI}
  setZoom(z){this.zoom=Math.max(.8,Math.min(3,z));this.draw()}
  glide(yaw,pitch,ms=420,done){cancelAnimationFrame(this.an);let d=(yaw-this.yaw)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;const y0=this.yaw,p0=this.pitch,t0=performance.now();if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=1;
    const step=t=>{const k=Math.min(1,(t-t0)/ms),q=1-(1-k)**3;this.yaw=y0+d*q;this.pitch=p0+(pitch-p0)*q;this.draw();if(k<1)this.an=requestAnimationFrame(step);else{this.clamp();done?.()}};this.an=requestAnimationFrame(step)}
  walk(id){if(this.busy||!this.ready)return;this.busy=true;this.o.used?.();const s=this.t.stops.find(x=>x.id===id),a=Math.atan2(s.at[0]-this.stop.at[0],s.at[1]-this.stop.at[1]);const near=this.stop.to.includes(id);if(near)this.glide(a,-.06,460);
    if(!near)this.jump=s;this.show(id)}
  down(e){if(e.button)return;cancelAnimationFrame(this.an);this.pts.set(e.pointerId,[e.clientX,e.clientY]);try{this.cv.setPointerCapture(e.pointerId)}catch{}this.vel=[0,0]}
  move(e){const p=this.pts.get(e.pointerId);if(!p)return;const [fx,fy,w,h]=this.view(),dx=e.clientX-p[0],dy=e.clientY-p[1];if(this.pts.size===2){const o=[...this.pts].find(([i])=>i!==e.pointerId)[1];this.setZoom(this.zoom*Math.hypot(e.clientX-o[0],e.clientY-o[1])/Math.max(8,Math.hypot(p[0]-o[0],p[1]-o[1])))}
    const a=-dx/w*2*fx/(this.pts.size),b=dy/h*2*fy/(this.pts.size);p[0]=e.clientX;p[1]=e.clientY;this.yaw+=a;this.pitch+=b;this.vel=[this.vel[0]*.5+a*.5,this.vel[1]*.5+b*.5];this.at=e.timeStamp;this.clamp();this.draw();if(Math.abs(dx)+Math.abs(dy)>3)this.o.used?.()}
  up(e){if(!this.pts.delete(e.pointerId)||this.pts.size)return;if(e.timeStamp-this.at<60&&Math.hypot(...this.vel)>.004)this.glide(this.yaw+this.vel[0]*9,Math.max(-1.35,Math.min(1.35,this.pitch+this.vel[1]*9)),700)}
  wheel(e){if(!(this.el.closest('dialog')||e.ctrlKey||e.metaKey))return;e.preventDefault();this.setZoom(this.zoom*Math.exp(-e.deltaY*.0018))}
  key(e){const k={ArrowLeft:[-.35,0],ArrowRight:[.35,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key];if(!k)return;e.preventDefault();this.glide(this.yaw+k[0],Math.max(-1.35,Math.min(1.35,this.pitch+k[1])),260)}
  close(){this.seq++;cancelAnimationFrame(this.an);const x=this.gl?.getExtension('WEBGL_lose_context');this.gl=null;this.ready=false;this.el.remove();x?.loseContext()}
}
const esc_=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
