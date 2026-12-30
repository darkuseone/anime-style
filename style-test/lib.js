// Маленький движок «тушь + плоская заливка» поверх Canvas 2D. Всё детерминировано.
const LW=.62;const cv=document.getElementById('c'),g=cv.getContext('2d');
let _s=7;const seed=n=>{_s=n>>>0||1};const R=()=>{_s=(_s*1664525+1013904223)>>>0;return _s/4294967296};const rr=(a,b)=>a+(b-a)*R();
const NS='http://www.w3.org/2000/svg';
const samp=(d,n=90)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);const L=p.getTotalLength();
  return Array.from({length:n+1},(_,i)=>{const q=p.getPointAtLength(L*i/n);return[q.x,q.y]})};
const P=d=>new Path2D(d);
const fill=(d,c,a=1)=>{g.save();g.globalAlpha=a;g.fillStyle=c;g.fill(typeof d==='string'?P(d):d);g.restore()};
const clip=(d,fn)=>{g.save();g.clip(typeof d==='string'?P(d):d);fn();g.restore()};
const at=(x,y,rot,sc,fn)=>{g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(sc,sc);fn();g.restore()};
// линия переменной толщины: тонкие концы, живая середина
function ribbon(pts,wf){const L=[],Q=[],n=pts.length-1;for(let i=0;i<=n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)];
  let dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;const w=wf(i/n)/2;L.push([pts[i][0]-dy/m*w,pts[i][1]+dx/m*w]);Q.unshift([pts[i][0]+dy/m*w,pts[i][1]-dx/m*w])}
  const p=new Path2D();[...L,...Q].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p}
function ink(d,w=6,c=INK,o={}){const pts=Array.isArray(d)?d:samp(d,o.n||90),e=o.e??.6,min=o.min??.12;
  g.fillStyle=c;g.fill(ribbon(pts,s=>LW*w*(min+(1-min)*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,s))),e))))}
const taper=(d,w,c,pw=.8)=>{g.fillStyle=c;g.fill(ribbon(samp(d,50),s=>w*Math.pow(1-s,pw)))}; // толстый корень -> острый кончик
const outline=(d,w,c=INK)=>{g.save();g.strokeStyle=c;g.lineWidth=w*LW;g.lineJoin='round';g.lineCap='round';g.stroke(P(d));g.restore()};
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
