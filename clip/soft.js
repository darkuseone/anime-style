// Мягкие вещи: подушка с вмятиной, плед со складками и свисающим краем, простыня
import * as TH from 'three';
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},pw=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
// складка: острый гребень, пологий скат, гребень гуляет
const ridge=(x,y,a,f,p,w)=>{const c=Math.cos(a),s=Math.sin(a),u=x*c+y*s,v=-x*s+y*c,q=u*f+p+w*Math.sin(v*2.3+p*1.7)+w*.5*Math.sin(v*5.1+p),t=q-Math.floor(q);return Math.pow(1-Math.abs(t*2-1),2.4)*(.5+.5*Math.sin(v*1.9+p*3.1+Math.floor(q)*2.4))};
export const folds=(x,y,k=1)=>.030*ridge(x,y,.5,2.1,.3,.35)*k+.022*ridge(x,y,-.7,3.0,1.7,.3)*k+.012*ridge(x,y,1.35,5.2,.9,.25)*k+.006*ridge(x,y,.1,9.5,2.2,.3)*k;
export const pillow=(w,h,d,m,o={})=>{const G=new TH.BoxGeometry(2,2,2,34,10,34),P=G.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const l=Math.sqrt(1-x*x/4*.0);const ex=1-Math.pow(Math.abs(x),3.2),ez=1-Math.pow(Math.abs(z),3.2),t=Math.pow(Math.max(0,ex*ez),.42);
  const cor=Math.pow(Math.abs(x*z),2.5),X=x*(1-.07*(1-Math.abs(z))*Math.abs(x)*1.2+cor*.05),Z=z*(1-.07*(1-Math.abs(x))*Math.abs(z)*1.2+cor*.05);let Y=y*(t*.98+.02);
  const an=Math.atan2(z,x),r=Math.hypot(x,z);Y+=(y>0?1:-.3)*(.16*Math.pow(Math.max(0,Math.sin(an*9+Math.sin(r*4)*1.2)),3)*sm(.45,.95,r)*t+.10*ridge(x,z,.9,1.3,.4,.5)*t);
  if(y>0&&o.dent)Y-=o.dent*Math.exp(-(Math.pow((x-(o.dx||0))/.42,2)+Math.pow((z-(o.dz||0))/.46,2)))*t;
  P.setXYZ(i,X*w/2,Y*h/2,Z*d/2)}
 // шов одной нормалью: сшить вершины по месту
 G.deleteAttribute('normal');const uv=G.attributes.uv,K=new Map(),ix=[],V=[],U=[];for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(4)).join();if(!K.has(k)){K.set(k,V.length/3);V.push(P.getX(i),P.getY(i),P.getZ(i));U.push(P.getX(i)/w+.5,P.getZ(i)/d+.5)}ix.push(K.get(k))}
 const N=new TH.BufferGeometry();N.setAttribute('position',new TH.Float32BufferAttribute(V,3));N.setAttribute('uv',new TH.Float32BufferAttribute(U,2));N.setIndex([...G.index.array].map(i=>ix[i]));N.computeVertexNormals();const q=new TH.Mesh(N,m);q.castShadow=q.receiveShadow=true;return q};
// полотно на кровати: o.x0,x1 — по длине; z0,z1 — по ширине; край за бортом висит складками. top — высота, flat(x,z) — где складки гаснут (под телом)
export const drape=(o,m)=>{const nx=o.nx||110,nz=o.nz||90,G=new TH.PlaneGeometry(1,1,nx,nz),P=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<P.count;i++){const u=uv.getX(i),v=uv.getY(i),wob=.03*Math.sin(v*9+1)+.02*Math.sin(v*21);let x=o.x0+(o.x1-o.x0)*u+(u<.5?wob*(1-u*2):0)*1,s=o.z1-(o.z1-o.z0)*v+.03*Math.sin(u*8+2)*(v-.5)*2;
  const f=o.flat?o.flat(x,s):1;let z=s,y=o.top+folds(x*1.0,s,o.k??1)*(.25+.75*f);const e0=o.e0,e1=o.e1;const hang=s>e1?s-e1:s<e0?e0-s:0;if(hang>0){const sg=s>e1?1:-1,r=.035,a=Math.min(1.57,hang/r),pl=Math.pow(.5+.5*Math.sin(x*17+Math.sin(x*5)*1.6),1.5);z=(sg>0?e1:e0)+sg*(Math.sin(a)*r+.045*pl*sm(.03,.22,hang));y=o.top+folds(x,sg>0?e1:e0,o.k??1)*(1-sm(0,.12,hang))-(hang<r*1.57?(1-Math.cos(a))*r:r+hang-r*1.57)}
  P.setXYZ(i,x,Math.max(y,.012),z)}G.computeVertexNormals();const q=new TH.Mesh(G,m);q.castShadow=q.receiveShadow=true;return q};
Object.assign(window,{pillow,drape});
