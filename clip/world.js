// Движок: сцены three.js + фигуры-вырезки + 2D-передний план + цепочка эффектов
import * as THREE from 'three';
window.THREE=THREE;const QS=+(new URLSearchParams(location.search).get('s')||1),W=Math.round(1920*QS),H=Math.round(1080*QS);
const R3=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R3.setSize(W,H);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFShadowMap;R3.toneMapping=THREE.NoToneMapping;R3.outputColorSpace=THREE.LinearSRGBColorSpace;R3.autoClear=true;document.body.append(R3.domElement);R3.domElement.id='out';
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
const mkS=()=>{const r=rt(W,H,{samples:0});r.depthTexture=new THREE.DepthTexture(W,H);r.depthTexture.type=THREE.UnsignedIntType;return r};
const S0=mkS(),CA=rt(W,H),CB=rt(W,H),CM=rt(W,H),Q1=rt(480,270),Q2=rt(480,270),G1=rt(480,270);
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);qs.add(quad);quad.frustumCulled=false;
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const N='float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}';
const mat=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+N+fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false});
const pass=(m,t)=>{quad.material=m;R3.setRenderTarget(t);R3.render(qs,qc)};
const fgC=cvs(W,H),fgT=new THREE.CanvasTexture(fgC);fgT.colorSpace=THREE.NoColorSpace;fgT.generateMipmaps=false;fgT.minFilter=THREE.LinearFilter;
const v2=(x=0,y=0)=>new THREE.Vector2(x,y);
// сборка: контуры по глубине, туман, размытие фона, передний план
const mComp=mat(`uniform sampler2D c,d,f;uniform float n,fr,blur,ink,hasF,only,fogD,t,sway;uniform vec3 fog;
float lz(vec2 p){float z=texture2D(d,p).r;return n*fr/(fr-z*(fr-n));}
vec3 L(vec3 s){return pow(s,vec3(2.2));}
void main(){vec2 px=1./vec2(${W}.,${H}.);vec2 u=v;vec3 o=vec3(0.);if(only<.5){
 if(sway>0.){u+=vec2(ns(v*5.+t*.7)-.5,ns(v*5.+9.-t*.6)-.5)*sway;}
 if(blur>.2){float s=0.;for(int i=0;i<18;i++){float a=float(i)*2.4,r=sqrt(float(i)/18.);vec3 q=texture2D(c,u+vec2(cos(a),sin(a))*r*blur*px).rgb;float w=1.+dot(q,vec3(.8));o+=q*w;s+=w;}o/=s;}else o=texture2D(c,u).rgb;
 float z=lz(u);float a=lz(u+px*vec2(1.4,0)),b=lz(u-px*vec2(1.4,0)),e=lz(u+px*vec2(0,1.4)),g=lz(u-px*vec2(0,1.4));
 float ed=(abs(a+b-2.*z)+abs(e+g-2.*z))/z;ed=smoothstep(.02,.09,ed)*ink*(1.-smoothstep(6.,45.,z))*(1.-smoothstep(1.,6.,blur));o=mix(o,o*vec3(.16,.08,.14),ed*.85);
 o=mix(o,fog,clamp((1.-exp(-max(z-2.,0.)*fogD)),0.,1.)*step(z,fr*.98));}
 if(hasF>.5){vec4 q=texture2D(f,v);o=o*(1.-q.a)+L(q.a>0.?q.rgb/max(q.a,.001):vec3(0.))*q.a;}
 gl_FragColor=vec4(max(o,0.),1.);}`,{c:null,d:null,f:fgT,n:.1,fr:100,blur:0,ink:1,hasF:0,only:0,fogD:0,t:0,sway:0,fog:new THREE.Color()});
fgT.premultiplyAlpha=true;
const mBr=mat(`uniform sampler2D c;uniform float th;void main(){vec2 p=vec2(1./960.,1./540.);vec3 o=vec3(0.);for(int i=0;i<4;i++){vec2 q=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*2.;o+=min(texture2D(c,v+q*p).rgb,vec3(4.));}o*=.25;float l=max(o.r,max(o.g,o.b));gl_FragColor=vec4(o*smoothstep(th,th+.5,l),1.);}`,{c:null,th:.62});
const mBl=mat(`uniform sampler2D c;uniform vec2 d;void main(){vec3 o=vec3(0.);float s=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)/32.);o+=texture2D(c,v+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(o/s,1.);}`,{c:null,d:v2()});
const mGr=mat(`uniform sampler2D c;uniform vec2 l;uniform float len;void main(){vec2 dl=(v-l)*len/40.;vec2 p=v+dl*h21(v*431.)*-1.;vec3 o=vec3(0.);float w=1.;for(int i=0;i<40;i++){p-=dl;o+=texture2D(c,clamp(p,0.,1.)).rgb*w*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);w*=.955;}gl_FragColor=vec4(o/16.,1.);}`,{c:null,l:v2(.5,.5),len:.9});
// переходы между пространствами
const mTr=mat(`uniform sampler2D a,b;uniform float k,ty,t;uniform vec2 c;const float A=${(W/H).toFixed(4)};
vec3 zb(sampler2D s,vec2 u,vec2 o,float z,float bl){vec3 q=vec3(0.);for(int i=0;i<14;i++){float e=z*(1.+bl*float(i)/14.);vec2 p=o+(u-o)/e;p=abs(mod(p+1.,2.)-1.);q+=texture2D(s,p).rgb;}return q/14.;}
vec3 db(sampler2D s,vec2 u,vec2 d){vec3 q=vec3(0.);for(int i=0;i<18;i++){vec2 p=u+d*(float(i)/18.-.5);p=1.-abs(mod(p,2.)-1.);q+=texture2D(s,p).rgb;}return q/18.;}
void main(){vec2 u=v;vec3 o;
 if(ty<.5){o=k<.5?texture2D(a,u).rgb:texture2D(b,u).rgb;}
 else if(ty<1.5){float e=k*k*(3.-2.*k);float z=exp(e*4.2);vec2 q=(u-c)*vec2(A,1.);float r=length(q)+(ns(vec2(atan(q.y,q.x)*3.,t*4.))-.5)*.02;float R=.012*exp(e*5.4);vec3 A1=zb(a,u,c,z,.16+.5*k);vec3 B1=zb(b,mix(c,u,mix(.35,1.,e))*1.,vec2(.5),mix(2.2,1.,e),.25*(1.-e));float m=smoothstep(R,R*.86,r);o=mix(A1,B1,m);o+=vec3(1.,.35,.75)*smoothstep(R*1.25,R,r)*smoothstep(R*.8,R,r)*1.4*(1.-e);}
 else if(ty<2.5){float e=k<.5?4.*k*k*k:1.-pow(-2.*k+2.,3.)/2.;float sp=sin(3.1416*k);vec2 s=vec2(e*c.x,e*c.y);vec3 x=db(a,u+s,c*sp*.42),y=db(b,u+s-c,c*sp*.42);vec2 q=u+s;float m=abs(c.x)>abs(c.y)?(c.x>0.?step(1.,q.x):step(q.x,0.)):(c.y>0.?step(1.,q.y):step(q.y,0.));o=mix(x,y,m);}
 else if(ty<3.5){float e=k*k;vec3 x=zb(a,u,c,1.+e*7.,.2+k*1.1),y=zb(b,u,vec2(.5),mix(.35,1.,1.-pow(1.-k,3.)),.7*(1.-k));o=mix(x,y,smoothstep(.38,.62,k));o*=1.+.8*sin(3.1416*k);}
 else if(ty<4.5){vec2 q=(u-.5)*vec2(A,1.);float r=length(q),an=atan(q.y,q.x);float w=sin(3.1416*k);an+=w*7.*(1.-smoothstep(0.,1.1,r))+k*6.283;vec2 p=vec2(cos(an),sin(an))*r*(1.-w*.45)/vec2(A,1.)+.5;p=1.-abs(mod(p,2.)-1.);o=mix(texture2D(a,p).rgb,texture2D(b,p).rgb,smoothstep(.35,.65,k+(fb(u*4.)-.5)*.3));}
 else if(ty<5.5){float m=fb(u*vec2(5.,3.)+vec2(0.,t))*.6+(1.-u.y)*.0+abs(u.x-.5)*.25;float e=smoothstep(k*1.25-.12,k*1.25-.1,m);float ln=smoothstep(k*1.25-.02,k*1.25-.1,m)*e;vec2 w=vec2(0.,(1.-e)*0.);o=mix(texture2D(b,u).rgb,texture2D(a,u).rgb,e);o=mix(o,vec3(.012,.004,.012),ln);}
 else{vec2 p=u;p.y+=(1.-k)*0.;float d=fb(vec2(u.x*7.,t*.5))*.9;float e=smoothstep(0.,.08,u.y-(1.-k*2.)+d*k*.6);vec2 q=u;q.y+=e*0.+k*d*.5;vec3 x=texture2D(a,1.-abs(mod(q,2.)-1.)).rgb;float hue=fb(u*3.+t);x=mix(x,x.gbr,smoothstep(.2,.6,k)*hue);o=mix(x,texture2D(b,u).rgb,e);}
 gl_FragColor=vec4(o,1.);}`,{a:null,b:null,k:0,ty:0,t:0,c:v2(.5,.5)});
// финал: фишай, радиальный смаз, кислота, свет, цвет, зерно
const mFin=mat(`uniform sampler2D c,bl,gr;uniform float t,fish,ca,acid,zoomB,bloom,rays,grain,vig,flash,inv,exp,sat,con,glitch,rot,shk,kal,desat,letter,dots;uniform vec3 fcol,shc,hic;uniform vec2 dirB,cen;const float A=${(W/H).toFixed(4)};
vec3 hue(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),o=cos(a);return c*o+cross(k,c)*s+k*dot(k,c)*(1.-o);}
vec2 warp(vec2 u){vec2 q=(u-.5);float r2=dot(q*vec2(A,1.),q*vec2(A,1.));q*=(1.+fish*(r2-.35))/(1.+max(fish,0.)*.69);if(rot!=0.){vec2 p=q*vec2(A,1.);float s=sin(rot),o=cos(rot);p=mat2(o,-s,s,o)*p;q=p/vec2(A,1.);}
 if(kal>0.){vec2 p=q*vec2(A,1.);float an=atan(p.y,p.x)+t*.25,r=length(p);float m=6.2832/8.;an=abs(mod(an,m)-m*.5);vec2 k=vec2(cos(an),sin(an))*r;q=mix(q,k/vec2(A,1.)*1.1-vec2(.1,0.),kal);}
 if(acid>0.){q+=acid*.034*vec2(sin(q.y*9.+t*2.6)+.5*sin(q.y*21.-t*3.7+q.x*6.),cos(q.x*8.-t*2.1)+.5*cos(q.x*17.+t*3.1+q.y*7.));q*=1.+acid*.05*sin(length(q)*16.-t*6.);}
 return q+.5;}
vec3 S(vec2 p){p=1.-abs(mod(p,2.)-1.);return texture2D(c,p).rgb;}
void main(){vec2 u=v;if(glitch>0.){float b=floor(u.y*36.);float g=h21(vec2(b,floor(t*24.)));u.x+=step(1.-glitch*.5,g)*(h21(vec2(b,t))-.5)*.16*glitch;}
 vec2 p=warp(u);vec2 dc=(p-cen);vec3 o=vec3(0.);float cc=ca*.0018*(1.+acid*2.);
 if(zoomB>.01||length(dirB)>.001){float j=h21(v*917.+t);for(int i=0;i<12;i++){float f=(float(i)+j)/12.;vec2 q=p-dc*f*zoomB*.32+dirB*(f-.5);o+=vec3(S(q+dc*cc).r,S(q).g,S(q-dc*cc).b);}o/=12.;}
 else o=vec3(S(p+dc*cc*(1.+dot(dc,dc)*4.)).r,S(p).g,S(p-dc*cc*(1.+dot(dc,dc)*4.)).b);
 vec3 B=texture2D(bl,p).rgb,G=texture2D(gr,p).rgb;o+=B*bloom+G*rays;
 float l=dot(o,vec3(.3,.55,.15));
 if(acid>0.){float f=fb(p*2.6+vec2(t*.22,-t*.17));vec3 ho=hue(o,(f-.5)*7.*acid+sin(t*1.3)*acid*.8);vec3 bw=.5+.5*cos(6.2832*(l*1.6+f*1.4+t*.18)+vec3(0.,2.1,4.2));o=mix(o,ho,min(acid*1.1,.85));o=mix(o,o*.55+bw*bw*l*1.25,acid*.5);}
 o*=exp;l=dot(o,vec3(.3,.55,.15));o=mix(vec3(l),o,sat);o+=shc*(1.-smoothstep(0.,.4,l))*.07;o*=mix(vec3(1.),hic,smoothstep(.2,.9,l));
 {float pk=max(o.r,max(o.g,o.b));o=mix(o,vec3(pk),smoothstep(.8,2.6,pk)*.55);}o=o*(1.+o*.18)/(1.+o*.72)*1.32;o=pow(max(o,0.),vec3(1./2.2));o=mix(vec3(.5),o,con);
 if(desat>0.){float g=dot(o,vec3(.3,.55,.15));o=mix(o,vec3(g),desat);}
 o=mix(o,1.-o,inv);if(dots>0.){float ll=dot(o,vec3(.3,.55,.15));vec2 dp_=mat2(.7071,-.7071,.7071,.7071)*(v*vec2(1920.,1080.))/6.5;float dd=length(fract(dp_)-.5);float am=smoothstep(.02,.14,ll)*(1.-smoothstep(.26,.44,ll));float rr_=.46*(1.-smoothstep(.05,.42,ll));o*=1.-dots*am*smoothstep(rr_+.10,rr_-.06,dd);float hm=smoothstep(.62,.72,ll)*(1.-smoothstep(.85,.97,ll));o+=dots*.22*hm*smoothstep(.27,.15,dd);}float vg=dot((v-.5)*vec2(1.25,1.1),(v-.5)*vec2(1.25,1.1));o*=1.-vig*smoothstep(.1,.72,vg);
 float n=h21(floor(v*vec2(${W}.,${H}.)/1.15)+fract(floor(t*24.)*.713)*91.)-.5;o+=n*grain*(1.1-l*.6);o=mix(o,fcol,flash);if(letter>0.)o*=step(letter,v.y)*step(v.y,1.-letter);
 gl_FragColor=vec4(clamp(o,0.,1.),1.);}`,{c:null,bl:null,gr:null,t:0,fish:0,ca:1,acid:0,zoomB:0,bloom:.9,rays:.5,grain:.075,vig:.7,flash:0,inv:0,exp:1.1,sat:1.18,con:1.08,glitch:0,rot:0,shk:0,kal:0,desat:0,letter:0,dots:.3,fcol:new THREE.Color(1,1,1),shc:new THREE.Color(.1,.1,.6),hic:new THREE.Color(1.05,1,.93),dirB:v2(),cen:v2(.5,.5)});
const FX0={fish:0,ca:1,acid:0,zoomB:0,bloom:.85,rays:.5,grain:.034,vig:.7,flash:0,inv:0,exp:1.1,sat:1.08,con:1.06,glitch:0,rot:0,kal:0,desat:0,letter:0,dots:.3,fcol:'#ffffff',shc:[.1,.08,.5],hic:[1.05,1,.93],dirB:[0,0],cen:[.5,.5],sun:[.5,.8],rlen:.9};
// ---------- помощники для декораций ----------
const ct=(c,rx=1,ry=1)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rx!=1||ry!=1){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}return t};
const M=(o)=>{if(o.map&&o.map.getContext)o.map=ct(o.map);if(o.emissiveMap&&o.emissiveMap.getContext)o.emissiveMap=ct(o.emissiveMap);return new THREE.MeshLambertMaterial(o)};
const box=(p,w,h,d,x,y,z,m,ry=0,sh=1)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof m==='string'?M({color:m}):m);q.position.set(x,y,z);q.rotation.y=ry;q.castShadow=!!sh;q.receiveShadow=true;p.add(q);return q};
const pl=(p,w,h,x,y,z,m,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),typeof m==='string'?M({color:m,side:2}):m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.receiveShadow=true;p.add(q);return q};
const cyl=(p,r0,r1,h,x,y,z,m,s=16)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,s),typeof m==='string'?M({color:m}):m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const emi=(c,k=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2});
const cable=(p,pts,r,c)=>{const q=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),24,r,5),M({color:c}));p.add(q);return q};
// объёмный луч: призма от окна/лампы. Рисуется со сложением
const shaftM=(c,k)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,uniforms:{t:{value:0},c:{value:new THREE.Color(c)},k:{value:k}},vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec2 v;varying vec3 w;uniform float t,k;uniform vec3 c;'+N+'void main(){float e=smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);float n=.45+.9*fb(vec2(w.x*2.+w.z*1.5+t*.08,w.y*2.2-t*.11));gl_FragColor=vec4(c*k*e*n*pow(v.y,1.15),1.);}'});
const shaft=(p,a,b,c,d,col,k)=>{// a,b верх; c,d низ
 const G=new THREE.BufferGeometry(),V=[];const n=8;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,q=j/n;for(let x=0;x<3;x++)V.push(lerp(lerp(a[x],b[x],u),lerp(c[x],d[x],u),1-q))}const I=[],U=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)U.push(i/n,j/n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const s=j*(n+1)+i;I.push(s,s+1,s+n+1,s+1,s+n+2,s+n+1)}G.setAttribute('position',new THREE.Float32BufferAttribute(V,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);const m=new THREE.Mesh(G,shaftM(col,k));m.renderOrder=5;m.userData.sh=1;p.add(m);return m};
const dust=(p,n,x0,x1,y0,y1,z0,z1,c,sz=.02,k=1)=>{const G=new THREE.BufferGeometry(),V=[],S=[];seed(n);for(let i=0;i<n;i++){V.push(rr(x0,x1),rr(y0,y1),rr(z0,z1));S.push(R())}G.setAttribute('position',new THREE.Float32BufferAttribute(V,3));G.setAttribute('s',new THREE.Float32BufferAttribute(S,1));
 const m=new THREE.Points(G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:new THREE.Color(c)},z:{value:sz},k:{value:k},b:{value:new THREE.Vector3(x1-x0,y1-y0,z1-z0)},o:{value:new THREE.Vector3(x0,y0,z0)}},vertexShader:'attribute float s;uniform float t,z;uniform vec3 b,o;varying float a;void main(){vec3 p=position+vec3(sin(t*.4+s*40.)*.12,t*.05*(s-.3)*2.,cos(t*.33+s*70.)*.12);p=o+mod(p-o,b);vec4 q=modelViewMatrix*vec4(p,1.);a=.35+.65*pow(.5+.5*sin(t*(1.+s*2.)+s*90.),2.);gl_PointSize=min(z*(.4+s*1.4)*900./-q.z,46.);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float k;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c*k*a*smoothstep(.5,.05,r),1.);}'}));m.frustumCulled=false;m.renderOrder=6;m.userData.sh=1;p.add(m);return m};
// фигура-вырезка: холст с персонажем, повёрнутый к камере; ноги в точке (0,0)
class Cut{constructor(px=700,py=1000,m=1.95){this.c=cvs(px,py);this.t=ct(this.c);this.t.generateMipmaps=true;this.m=new THREE.Mesh(new THREE.PlaneGeometry(m*px/py,m),new THREE.MeshBasicMaterial({map:this.t,transparent:true,alphaTest:.25,side:2}));this.m.geometry.translate(0,m/2,0);this.m.castShadow=true;this.m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:this.t,alphaTest:.4});this.k='';this.h=m;this.px=px;this.py=py}
 draw(key,L,fn){if(key!==this.k){this.k=key;on(this.c,()=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.px,this.py);lit(this.px,this.py,L,()=>{g.translate(this.px/2,this.py);g.scale(this.py/1130,this.py/1130);fn()})});this.t.needsUpdate=true}}}
const pool=[];const cut=i=>pool[i]||(pool[i]=new Cut());
Object.assign(window,{sign:window.sign,ct,M,box,pl,cyl,emi,cable,shaft,dust,Cut,R3,W3:{}});
const SETS={},built={};window.SETS=SETS;window.V3w=(v,b,x=0,y=0,z=0)=>{const o=v.humanoid.getRawBoneNode(b);return o.localToWorld(new THREE.Vector3(v.v0?-x:x,y,v.v0?-z:z))};window.getSet=n=>built[n]||(built[n]=SETS[n]());
const last={},DN=(v)=>v.humanoid;
const placeCh=(q,t,sh,warm)=>{const v=CH[q.n];if(!v)return null;const S=q.S||CAST.rest();CAST.apply(v,S,q.o||{});v.scene.position.set(...(q.p||[0,0,0]));v.scene.rotation.y=(v.v0?Math.PI:0)+(q.ry||0)*D2;v.scene.rotation.x=(q.rx||0)*D2;v.scene.rotation.z=(q.rz||0)*D2;v.scene.scale.setScalar(q.s||1);return v};
const finCh=(q,v,s)=>{{const m={...(q.m||{})},b=q.blink===0?0:blink(q.n,s._t||0);q._lid=Math.min(m.EYE_CLOSE||0,.75);m.EYE_CLOSE=Math.max(m.EYE_CLOSE||0,b);CAST.morph(v,m)}{const[ex,ey]=q._e||q.e||[0,0];CAST.eyes(v,cl(ex,-1.05,1.05),q.roll?ey:Math.max(-.6,Math.min(ey,.25)-q._lid*.6))}CAST.kit(v,q);v.U.pup.value=.026+.066*(q.pup??.3);v.U.iri.value=q.iri||0;if(v.jcol)v.jcol.forEach(c=>c.shape.radius=c.r0+(q.jk!==0?c.j:0));if(q.n==='girl'||q.n==='ref')CAST.makeup(v,q.mk||s.mk||{});if(v.jacket)v.jacket.forEach(o=>o.visible=q.jk!==0);lightCh(v,{...(s.CL||{}),...(q.L||{})});v.meshes.forEach(o=>o.castShadow=!/Eye|Brow|Mouth/.test((Array.isArray(o.material)?o.material[0]:o.material).name)&&q.shadow!==0)};
// поза целиком: мокап → сырой скелет → взгляд → ИК
const poseCh=(q,t,sh)=>{const v=placeCh(q,t,sh);v.humanoid.update();v.scene.updateMatrixWorld(true);q._e=q.e||[0,0];if(q.look)q._e=CAST.IK.look(v,typeof q.look==='function'?q.look(v):q.look,q.lk);if(q.ik){q.ik(v,q,(x,y,z)=>{const a=(q.ry||0)*D2,c=Math.cos(a),s=Math.sin(a);return[(q.p||[0,0,0])[0]+x*c+z*s,(q.p||[0,0,0])[1]+y,(q.p||[0,0,0])[2]-x*s+z*c]});v.scene.updateMatrixWorld(true)}return v};
// моргание: раз в 2–4 секунды, три кадра
const blink=(n,t)=>{const h=[...n].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&1023,p=2.3+h%7*.23,k=((t+h*.013)%p)/.21;return k<1?Math.sin(k*Math.PI):0};
// массовка: кто мешает камере или стоит в героях — выбывает на весь план
const exSkip={};const exFor=(sh,f,s)=>{const key=sh.tk||sh.id,A0=sh.ta??sh.a,A1=sh.tb??sh.b;const L=f.ex===0?[]:[...(f.ex||[]),...(f.amb===0||!window.AMB[f.set]?[]:window.AMB[f.set](f._d,f))];if(!exSkip[key]){const bad=new Set(),keep=(f.ex||[]).length;for(let k=0;k<9;k++){const tt=lerp(A0,A1,.01+k*.1225),ff=sh.f(cl((tt-sh.a)/(sh.b-sh.a)),tt,tt)||{};const ls=[];(ff.ch||[]).forEach(q=>{if(CH[q.n]){poseCh(q,tt,sh);ls.push(q.p)}});const c=typeof ff.cam==='function'?ff.cam():ff.cam;const l2=[...(ff.ex||[]),...(ff.amb===0||!window.AMB[ff.set]?[]:window.AMB[ff.set](ff._d,ff))];l2.forEach((q,i)=>{const[x,y,z]=q.p,dx=x-c.p[0],dz=z-c.p[2],lx=c.l[0]-c.p[0],lz=c.l[2]-c.p[2],l=Math.hypot(lx,lz)||1,al=(dx*lx+dz*lz)/l,pr=Math.abs(dx*lz-dz*lx)/l;if(i>=keep&&(Math.hypot(dx,dz)<.95&&c.p[1]<2.1+y||al>0&&al<l+.25&&pr<.34+al*.1||ls.some(p=>Math.hypot(p[0]-x,p[2]-z)<.62)))bad.add(i)})}exSkip[key]=bad;for(const k in last)delete last[k]}return L.filter((q,i)=>!exSkip[key].has(i))};
let camL=null;const cam3=new THREE.PerspectiveCamera(50,W/H,.05,260);
function renderShot(sh,t,target){const u=cl((t-sh.a)/(sh.b-sh.a)),k12=Math.floor(t*12+1e-6),td=k12/12;BO=k12;let f=sh.f(u,t,td)||{};if(typeof f.cam==='function'||f.smooth)f=sh.f(u,t,t)||{};f._d=t-(sh.ta??sh.a);
 let hasF=0;if(f.fg){hasF=1;on(fgC,()=>{g.setTransform(QS,0,0,QS,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,1920,1080);_k=0;f.fg()});fgT.needsUpdate=true}
 const U=mComp.uniforms;if(f.set){const s=getSet(f.set);if(s.mood)s.mood(f.mood||'sunset');s.scene.traverse(o=>{if(o.userData.sh)o.material.uniforms.t.value=t});
  s._t=t;const EX=exFor(sh,f,s);const add=[];(f.cuts||[]).forEach((q,i)=>{const C=cut(i);_k=0;C.draw(sh.id+'|'+i+'|'+(q.st?'s':k12),{...(s.L||{}),...(q.L||{})},q.draw);C.m.position.set(...q.p);C.m.scale.setScalar(q.s||1);if(q.flip)C.m.scale.x*=-1;C.m.rotation.set(0,q.ry??Math.atan2(cam3.position.x-q.p[0],cam3.position.z-q.p[2]),(q.rz||0)*D2);C.m.material.color.set(q.tint||s.tint||'#ffffff').multiplyScalar(q.k??1);C.m.castShadow=q.shadow!==0;s.scene.add(C.m);add.push(C.m)});
  (f.ch||[]).forEach((q,i)=>{const v=CH[q.n];if(!v)return;s.scene.add(v.scene);add.push(v.scene);const sb=v.springBoneManager,key=sh.tk||sh.id;const L=last[q.n];
   if(sb&&q.wind!==undefined||sb){sb.joints.forEach(j=>{if(j._g===undefined){j._g=j.settings.gravityPower;j._d=j.settings.gravityDir.clone()}const w=q.wind;if(w){const n=Math.sin(t*9+i)*.35+Math.sin(t*23+i*2)*.2;j.settings.gravityDir.set(w[0]*(1+n),w[1]+n*.4-.35,w[2]*(1+n)).normalize();j.settings.gravityPower=Math.hypot(...w)}else{j.settings.gravityDir.copy(j._d);j.settings.gravityPower=j._g}})}
   if(sb&&(!L||L.key!==key||t<L.t-1e-6||t-L.t>.3)){poseCh(q,t,sh);sb.reset();CAST.pigs(v,0,0,1);for(let k=12;k>=0;k--){const tt=t-k/12,ff=k?(sh.f(cl((tt-sh.a)/(sh.b-sh.a)),tt,tt)||f):f;const qq=(ff.ch&&ff.ch[i])||q;poseCh(qq,tt,sh);for(let z=0;z<3;z++)sb.update(1/36);CAST.pigs(v,1/12,qq.wind)}}
   else{const dt=t-L.t;poseCh(q,t,sh);if(dt>1e-6){const n=Math.ceil(dt/.03);for(let z=0;z<n;z++)sb.update(dt/n);CAST.pigs(v,dt,q.wind)}}
   last[q.n]={key,t};finCh(q,v,s);v.scene.updateMatrixWorld(true);if(q.hold)q.hold(v,add,s)});
  const c=typeof f.cam==='function'?f.cam():f.cam;f.cam=c;{const fk=1+Math.max(0,(f.fx&&f.fx.fish)||0)*.69;cam3.fov=2*Math.atan(Math.tan((c.fov||50)*D2/2)*fk)/D2}cam3.position.set(...c.p);cam3.up.set(0,1,0);cam3.lookAt(...c.l);if(c.r)cam3.rotateZ(c.r*D2);if(c.sh){seed(Math.floor(t*24)+7);cam3.rotateX(rr(-1,1)*c.sh*.01);cam3.rotateY(rr(-1,1)*c.sh*.01);cam3.rotateZ(rr(-1,1)*c.sh*.01)}cam3.updateProjectionMatrix();cam3.updateMatrixWorld();
  const cnt={};EX.forEach(q=>{const n=cnt[q.x]=(cnt[q.x]||0)+1,e=CAST.extra(q.x,n);if(!(f.ch||[]).some(c=>c.n===e.sn))lightCh(e.src,{...(s.CL||{})});s.scene.add(e.scene);add.push(e.scene);const m={...(q.m||{})};m.EYE_CLOSE=Math.max(m.EYE_CLOSE||0,blink(q.x+n,t));CAST.poseEx(e,{...q,m});if(q.hold)q.hold(e,add,s)});
  if(f.post)f.post(add,s,t);
  if(s.tick)s.tick(t,f);R3.setRenderTarget(S0);R3.setClearColor(s.clear||'#000',1);R3.render(s.scene,cam3);add.forEach(m=>m.removeFromParent());U.c.value=S0.texture;U.d.value=S0.depthTexture;U.n.value=cam3.near;U.fr.value=cam3.far;U.fog.value.set(s.fog||'#000');U.fogD.value=s.fogD||0;U.only.value=0;
  if(s.sun){const q=new THREE.Vector3(...s.sun).project(cam3);f._sun=q.z<1?[q.x*.5+.5,q.y*.5+.5]:null}}else U.only.value=1;
 if(f.set&&f.smear!==0){const M=cam3.matrixWorld.clone();const k=(sh.tk||sh.id),L=camL;if(L&&L.k===k&&t>L.t&&t-L.t<.06){const F=new THREE.Vector3(0,0,-1).transformDirection(M),x=F.clone().multiplyScalar(6).add(cam3.position).project(cam3);const o=new THREE.Vector3(0,0,-6).applyMatrix4(L.M).project(cam3);if(Math.abs(o.x)<3&&Math.abs(o.y)<3){const c=(q,a)=>Math.sign(q)*Math.min(a,Math.max(0,Math.abs(q)-.02));f.dir=[c(-o.x*.5,.5)*.55,c(-o.y*.5,.5)*.55]}}camL={k,t,M}}
 U.hasF.value=hasF;U.blur.value=f.blur||0;U.ink.value=f.ink??1;U.t.value=t;U.sway.value=f.sway||0;pass(mComp,target);return f}
window.renderAt=(t,shots)=>{const i=shots.findIndex(s=>t>=s.a-1e-6&&t<s.b-1e-6),A=shots[i<0?shots.length-1:i];let nx=null,k=0,tr=null;
 // переход s.tr={ty,d,c}: заканчивается на d/2 после стыка
 const chk=(p,q)=>{if(!p||!q||!q.tr)return;const d=q.tr.d,a=q.a-d*(q.tr.pre??.5);if(t>=a&&t<a+d){nx=[p,q];k=(t-a)/d;tr=q.tr}};chk(shots[i-1],A);chk(A,shots[i+1]);
 let src,F;if(nx){const f1=renderShot(nx[0],Math.min(t,nx[0].b-.001),CA),f2=renderShot(nx[1],Math.max(t,nx[1].a),CB);const u=mTr.uniforms;u.a.value=CA.texture;u.b.value=CB.texture;u.k.value=k;u.ty.value={cut:0,eye:1,whip:2,zoom:3,spin:4,ink:5,melt:6}[tr.ty];u.t.value=t;u.c.value.set(...(tr.c||[.5,.5]));pass(mTr,CM);src=CM.texture;const x1={...FX0,...f1.fx},x2={...FX0,...f2.fx};F={...(k<.5?f1:f2)};F.fx={...(k<.5?x1:x2)};for(const q of['fish','ca','acid','exp','rays','bloom','kal','desat','sat','rot'])F.fx[q]=lerp(x1[q],x2[q],k);F.fx.ca+=Math.sin(k*3.14)*2.5}
 else{F=renderShot(A,t,CA);src=CA.texture}
 const X={...FX0,...F.fx};if(F.dir&&!nx)X.dirB=F.dir;mBr.uniforms.c.value=src;mBr.uniforms.th.value=X.th??.62;pass(mBr,Q1);const s=X.sunAt||F._sun||X.sun;mGr.uniforms.c.value=Q1.texture;mGr.uniforms.l.value.set(...s);mGr.uniforms.len.value=X.rlen;if(X.rays>0){pass(mGr,G1);for(const r of[1.1]){mBl.uniforms.c.value=G1.texture;mBl.uniforms.d.value.set(r/480,0);pass(mBl,Q2);mBl.uniforms.c.value=Q2.texture;mBl.uniforms.d.value.set(0,r/270);pass(mBl,G1)}}
 for(const r of[1,2.6]){mBl.uniforms.c.value=Q1.texture;mBl.uniforms.d.value.set(r/480,0);pass(mBl,Q2);mBl.uniforms.c.value=Q2.texture;mBl.uniforms.d.value.set(0,r/270);pass(mBl,Q1)}
 const u=mFin.uniforms;u.c.value=src;u.bl.value=Q1.texture;u.gr.value=G1.texture;u.t.value=t;for(const q in X)if(u[q]){const x=X[q];if(q==='fcol')u[q].value.setStyle(x,THREE.LinearSRGBColorSpace);else if(q==='shc'||q==='hic')u[q].value.setRGB(...x);else if(Array.isArray(x))u[q].value.set(...x);else u[q].value=x}
 pass(mFin,null)};
await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));
await import('./cast.js');await import('./sets.js');window.PROP=(await import('./sets2.js')).PROP;await import('./shots.js').catch(e=>console.error('shots',e.message));window.READY=1;
