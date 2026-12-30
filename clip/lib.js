// Движок: тушь + плоская заливка на Canvas 2D. Любой кадр зависит только от времени.
let g=null;const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const on=(c,fn)=>{const p=g;g=c.getContext?c.getContext('2d'):c;fn();g=p};
let LW=.62,BO=0,INK='#160f18',_k=0;
let _s=7;const seed=n=>{_s=(n>>>0)||1;R();R()};function R(){_s=(Math.imul(_s,1664525)+1013904223)>>>0;return _s/4294967296}
const rr=(a,b)=>a+(b-a)*R(),lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),D2=Math.PI/180;
const eo=t=>1-Math.pow(1-cl(t),3),ei=t=>Math.pow(cl(t),3),eio=t=>{t=cl(t);return t*t*(3-2*t)},back=t=>{t=cl(t);const c=2.2;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const NS='http://www.w3.org/2000/svg',_c=new Map();
const samp=(d,n=60)=>{const k=n+d;let v=_c.get(k);if(v)return v;const p=document.createElementNS(NS,'path');p.setAttribute('d',d);const L=p.getTotalLength();
  v=Array.from({length:n+1},(_,i)=>{const q=p.getPointAtLength(L*i/n);return[q.x,q.y]});if(_c.size>4000)_c.clear();_c.set(k,v);return v};
const P=d=>typeof d==='string'?new Path2D(d):d;
const fill=(d,c,a=1)=>{g.save();g.globalAlpha*=a;g.fillStyle=c;g.fill(P(d));g.restore()};
const clip=(d,fn)=>{g.save();g.clip(P(d));fn();g.restore()};
const at=(x,y,rot,sc,fn)=>{g.save();g.translate(x,y);g.rotate(rot*D2);Array.isArray(sc)?g.scale(...sc):g.scale(sc,sc);fn();g.restore()};
const cam=(cx,cy,z,rot,fn)=>{g.save();g.translate(960,540);g.rotate(rot*D2);g.scale(z,z);g.translate(-cx,-cy);fn();g.restore()};
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const circ=(x,y,r,c,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry??r,0,0,7);g.fill()};
const ring=(x,y,r,w,c,ry)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r,ry??r,0,0,7);g.stroke()};
function ribbon(pts,wf){const L=[],Q=[],n=pts.length-1;for(let i=0;i<=n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)];
  let dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;const w=wf(i/n)/2;L.push([pts[i][0]-dy/m*w,pts[i][1]+dx/m*w]);Q.unshift([pts[i][0]+dy/m*w,pts[i][1]-dx/m*w])}
  const p=new Path2D();[...L,...Q].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p}
// линия «кипит»: на каждом новом рисунке чуть другая
const boil=(pts,a)=>{const k=(_k++)*1.7+BO*2.4;return pts.map(([x,y],i)=>[x+Math.sin(i*.33+k)*a,y+Math.cos(i*.27+k*1.3)*a])};
function ink(d,w=6,c=INK,o={}){const pts=boil(Array.isArray(d)?d:samp(d,o.n),1.1),e=o.e??.6,min=o.min??.12;
  g.fillStyle=c;g.fill(ribbon(pts,s=>LW*w*(min+(1-min)*Math.pow(Math.max(0,Math.sin(Math.PI*cl(s))),e))))}
const taper=(d,w,c,pw=.8,k=1)=>{let q=Array.isArray(d)?d:samp(d,36);if(k<1)q=q.slice(0,Math.max(3,Math.round(q.length*k)));g.fillStyle=c;g.fill(ribbon(q,s=>w*Math.pow(1-s,pw)))};
const outline=(d,w,c=INK)=>{g.save();g.strokeStyle=c;g.lineWidth=w*LW;g.lineJoin='round';g.lineCap='round';g.stroke(P(d));g.restore()};
const shape=(d,c,w=7)=>{fill(d,c);outline(d,w)};
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const limb=(d,w,c)=>{g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=w+11*LW;g.stroke(P(d));g.strokeStyle=c;g.lineWidth=w;g.stroke(P(d));g.restore()};
const stripe=(d,w,c)=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(P(d));g.restore()};
// «текст» из аниме: кривая строчка одной линией
function scrib(x,y,w,h,c,lw,sd){seed(sd);let d=`M${x},${y}`,px=x;while(px<x+w){const s=rr(h*.35,h*.8);if(R()<.16){px+=h*.7;d+=`M${px},${y}`;continue}d+=`q${s*.3},${rr(-h,-h*.3)} ${s*.5},${rr(-h*.1,h*.2)}t${s*.5},${rr(-h*.15,h*.15)}`;px+=s}outline(d,lw/LW,c)}
function rays(x,y,r0,n,c,sd,w=[.004,.02],rm=1500){seed(sd);for(let i=0;i<n;i++){const a=(i+R())/n*6.283,q=rr(...w),r=r0*rr(.85,1.5);g.fillStyle=c;g.beginPath();g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a-q)*rm,y+Math.sin(a-q)*rm);g.lineTo(x+Math.cos(a+q)*rm,y+Math.sin(a+q)*rm);g.fill()}}
function speed(n,c,sd,h=[2,9]){seed(sd);for(let i=0;i<n;i++){const y=rr(0,1080),x=rr(-600,1500),w=rr(400,1500);const q=rr(...h);g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w/2,y-q);g.lineTo(x+w,y);g.lineTo(x+w/2,y+q);g.fill()}}
const ACID=['#ff2e88','#ffd23f','#2de2e6','#7a2ff7','#ff6b35','#3df58b'];
const ac=i=>ACID[((Math.floor(i)%6)+6)%6];
const PALS={
 sunset:{sk:'#f0a896',sk2:'#a24e52',sk3:'#5e2838',ha:'#f5d598',ha2:'#c27a55',ha3:'#6d3539',rt:'#2c1a24',hi:'#fff3d8',lip:'#d3203a',lip2:'#7d1228',lid:'#b9485a',i1:'#1c2b52',i2:'#4f86b8',i3:'#9ad3dc',blk:'#17151f',bl:'#2d4877',jean:'#3b5f8c',jean2:'#1d2c50',wh:'#f4e0d6'},
 night:{sk:'#d8a9ae',sk2:'#6a4470',sk3:'#352450',ha:'#e6dcae',ha2:'#7f7a96',ha3:'#3a355c',rt:'#1b1730',hi:'#fffbe2',lip:'#e0245e',lip2:'#6d1240',lid:'#a83a72',i1:'#141a40',i2:'#3f7fc0',i3:'#9fe6e6',blk:'#12121f',bl:'#24407a',jean:'#33518a',jean2:'#182246',wh:'#e6e2ee'},
 acid:{sk:'#ff8ac0',sk2:'#7a2ff7',sk3:'#2a0f7a',ha:'#ffe45c',ha2:'#ff6b35',ha3:'#b01e6b',rt:'#16104a',hi:'#ffffff',lip:'#ff1f4b',lip2:'#5a0a5a',lid:'#2de2e6',i1:'#0b0b3a',i2:'#3df58b',i3:'#eaff7a',blk:'#0f0a2e',bl:'#2de2e6',jean:'#2de2e6',jean2:'#4a1fc0',wh:'#fff6ff'}};
let C=PALS.sunset;const pal=n=>{C=PALS[n]};

const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],cl(t))).toString(16).padStart(2,'0')).join('')};
const lin=(x0,y0,x1,y1,...st)=>{const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>Array.isArray(c)?q.addColorStop(c[0],c[1]):q.addColorStop(i/(st.length-1),c));return q};
const rad=(x,y,r0,r1,...st)=>{const q=g.createRadialGradient(x,y,r0,x,y,r1);st.forEach((c,i)=>Array.isArray(c)?q.addColorStop(c[0],c[1]):q.addColorStop(i/(st.length-1),c));return q};
const rgba=(h,a)=>{if(h.length<7)h='#'+[...h.slice(1)].map(x=>x+x).join('');return `rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join()},${a})`};
const soft=(x,y,r,c,a=1,op='source-over')=>{g.save();g.globalCompositeOperation=op;g.fillStyle=rad(x,y,0,r,rgba(c,a),[.5,rgba(c,a*.42)],rgba(c,0));g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const text=(s,x,y,sz,font,c,o={})=>{g.save();g.translate(x,y);g.rotate((o.rot||0)*D2);g.font=`${o.w||400} ${sz}px "${font}"`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.st){g.lineJoin='round';g.lineWidth=o.lw||6;g.strokeStyle=o.st;g.strokeText(s,0,0,o.max)}g.fillStyle=c;g.fillText(s,0,0,o.max);g.restore()};
// Персонаж рисуется на свой слой, потом получает свет: теневая сторона, контровой, подсветка снизу
const _lay={};const layer=(k,w,h)=>{let c=_lay[k];if(!c||c.width!==w||c.height!==h)c=_lay[k]=cvs(w,h);const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w,h);return c};
function lit(w,h,L,draw){const A=layer('lit'+w,w,h),B=layer('rim'+w,w,h);on(A,()=>{g.save();draw();g.restore();
   g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';
   if(L.amb){g.globalCompositeOperation='multiply';const M=layer('m'+w,w,h);on(M,()=>{g.fillStyle=L.dir>0?lin(0,0,w,h*.25,L.amb,L.key||'#ffffff'):lin(w,0,0,h*.25,L.amb,L.key||'#ffffff');g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(A,0,0);g.globalCompositeOperation='source-over'});g.drawImage(M,0,0)}});
  for(const r of L.rims||[]){on(B,()=>{g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.drawImage(A,0,0);g.globalCompositeOperation='source-in';g.fillStyle=r.c;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';g.filter=`blur(${r.b??2}px)`;g.drawImage(A,-r.x,-r.y);g.filter='none';g.globalCompositeOperation='source-over'});
   on(A,()=>{g.globalCompositeOperation='screen';g.globalAlpha=r.a??1;g.drawImage(B,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'})}
  g.drawImage(A,0,0)}
