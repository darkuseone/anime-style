// Брызги: капли летят из-под колёс и подошв по баллистике, от каждого удара по воде расходятся круги.
// Всё считается из позы в прошлые мгновения, поэтому кадр можно рендерить отдельно от соседей
const TH=window.THREE;const hash=(a,b,c)=>{const x=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-Math.floor(x)};
const at=(sh,t)=>sh.f(Math.min(1,Math.max(0,(t-sh.a)/(sh.b-sh.a))),t,t)||{};
export const RIP=Array.from({length:10},()=>new TH.Vector4(0,-99,0,0));// x,z,возраст,сила
// подошвы: мгновения, когда нога встала
const FM=new Map();const foot=(sh,i,k,pose)=>{const key=(sh.tk||sh.id)+'|'+i+'|'+k;let r=FM.get(key);if(r===undefined){if(FM.size>900)FM.clear();const q=(at(sh,k/12).ch||[])[i];r=q?pose(q,k/12,sh):null;FM.set(key,r)}return r};
export const wetSpray=(sh,f,t,s,pose)=>{const D=[],R=[];
 if(f.car){const dt=1/48;for(let j=0;j<26;j++){const k=Math.floor(t/dt+1e-6)-j,t0=k*dt;if(t0<sh.a-.25)break;const A=at(sh,t0).car,B=at(sh,t0-dt).car;if(!A||!B)break;const c=Math.cos(A.ry),n=Math.sin(A.ry),vx=(A.p[0]-B.p[0])/dt,vz=(A.p[2]-B.p[2])/dt,sp=Math.hypot(vx,vz)||1;
  for(const[wx,wz,m]of[[-.76,-1.22,11],[.76,-1.22,11],[-.76,1.24,5],[.76,1.24,5]]){const x=A.p[0]+wx*c+wz*n,z=A.p[2]-wx*n+wz*c,ox=Math.sign(wx)*c,oz=-Math.sign(wx)*n;for(let q=0;q<m;q++){const a=hash(k,q,wx*9+wz),b=hash(q,k,3+wz),e=hash(k+q,wx,7),g=hash(k*3+q,5,wz);D.push({t0,p:[x+ox*.06,.05,z+oz*.06],v:[-vx*.20*a+ox*(.6+2.6*b)+(g-.5)*1.2,1.0+3.6*e*(.4+.6*a),-vz*.20*a+oz*(.6+2.6*b)+(e-.5)*1.2],r:.010+.040*g*g*g+(q==0?.018*b:0),life:.9})}if(j%6==0&&R.length<10)R.push([x,z,t-t0,1])}}}
 if(f.ch&&s.wet_&&f.spr!==0){const k0=Math.floor(t*12+1e-6),n=Math.min(4,f.ch.length);for(let i=0;i<n;i++)for(let j=0;j<8;j++){const A=foot(sh,i,k0-j,pose),B=foot(sh,i,k0-j-1,pose),C=foot(sh,i,k0-j-2,pose);if(!A||!B||!C)break;for(let l=0;l<2;l++){const a=A[l],b=B[l],c=C[l],fall=(Math.max(b[1],c[1])-a[1])*12;if(!(a[1]<A[2]+.045&&b[1]>=A[2]+.045&&fall>.5))continue;const pw=Math.min(1,fall/3.2),t0=(k0-j)/12,hv=[(a[0]-c[0])*6,(a[2]-c[2])*6],m=Math.round(6+26*pw);
   for(let q=0;q<m;q++){const an=q/m*6.283+hash(k0-j,q,i)*.6,e=hash(q,k0-j,l),g=hash(q+i,l,k0-j),u=(.5+1.5*g)*(.35+.9*pw);D.push({t0,p:[a[0]+Math.cos(an)*.06,.03,a[2]+Math.sin(an)*.06],v:[Math.cos(an)*u+hv[0]*.16,(.7+2.1*e)*(.4+.75*pw),Math.sin(an)*u+hv[1]*.16],r:.005+.013*g*g*(.5+pw),life:.75})}if(R.length<10)R.push([a[0],a[2],t-t0,.4+.6*pw])}}}
 RIP.forEach((q,i)=>R[i]?q.set(...R[i]):q.set(0,-99,0,0));return D};
Object.assign(window,{wetSpray,RIP});
