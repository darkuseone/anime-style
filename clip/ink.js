// Рисованная картинка: текстура кисти и грязи, живописный свет мира, тушь по глубине, гуашь (фильтр Кувахары), затенение в углах
import * as THREE from 'three';
// ---------- общая текстура: R — облачный шум, G — мазки кисти, B — царапины и трещины, A — крупа. Бесшовная ----------
export const NT=(()=>{const n=1024,D=new Uint8Array(n*n*4);let s=77;const R=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
 const F=new Float32Array(n*n);let amp=.5;for(let o=0;o<6;o++){const c=4<<o,L=new Float32Array(c*c).map(R),k=c/n;for(let y=0;y<n;y++){const v=y*k,j=v|0,f=v-j,fy=f*f*(3-2*f),j0=j%c*c,j1=(j+1)%c*c;for(let x=0;x<n;x++){const u=x*k,i=u|0,g=u-i,fx=g*g*(3-2*g),i0=i%c,i1=(i+1)%c;const a=L[j0+i0]+(L[j0+i1]-L[j0+i0])*fx,b=L[j1+i0]+(L[j1+i1]-L[j1+i0])*fx;F[y*n+x]+=(a+(b-a)*fy)*amp}}amp*=.52}
 let mn=9,mx=-9;for(const v of F){if(v<mn)mn=v;if(v>mx)mx=v}
 const cv=(bg,fn)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle=bg;x.fillRect(0,0,n,n);fn(x);return x.getImageData(0,0,n,n).data};
 const wrap=(x,X,Y,r,fn)=>{for(const dx of[0,X<r?n:X>n-r?-n:0])for(const dy of[0,Y<r?n:Y>n-r?-n:0]){x.save();x.translate(X+dx,Y+dy);fn();x.restore();if(!dy&&dy===0&&!(Y<r||Y>n-r))break}};
 // мазки: плоская кисть с щетиной, все в одну сторону (вертикаль)
 const B=cv('#808080',x=>{for(let i=0;i<2600;i++){const X=R()*n,Y=R()*n,l=40+R()*150,w=8+R()*26,g=60+R()*136|0,a=.10+R()*.3,an=(R()-.5)*.5;const hs=[];for(let k=0;k<7;k++)hs.push([R(),R(),R()]);wrap(x,X,Y,180,()=>{x.rotate(an);x.fillStyle=`rgba(${g},${g},${g},${a})`;for(const[p,q,z]of hs){const bw=w/5*(.5+z);x.beginPath();x.ellipse((p-.5)*w,(q-.5)*l*.25,bw,l/2*(.55+z*.45),0,0,7);x.fill()}})}});
 // царапины, трещины, волоски
 const C=cv('#000',x=>{x.lineCap='round';for(let i=0;i<230;i++){const X=R()*n,Y=R()*n,P=[[0,0]];let a=R()*6.283,m=4+R()*16|0;for(let k=0;k<m;k++){a+=(R()-.5)*1.1;const q=P[P.length-1],l=5+R()*13;P.push([q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l])}const g=110+R()*145|0,w0=.6+R()*2;wrap(x,X,Y,260,()=>{x.strokeStyle=`rgb(${g},${g},${g})`;for(let k=1;k<P.length;k++){x.lineWidth=w0*(1-k/P.length)+.35;x.beginPath();x.moveTo(...P[k-1]);x.lineTo(...P[k]);x.stroke()}})}});
 const G=cv('#808080',x=>{for(let i=0;i<42000;i++){const g=R()<.5?R()*110|0:150+R()*105|0;x.fillStyle=`rgba(${g},${g},${g},${.25+R()*.7})`;const r=.4+Math.pow(R(),5)*4.2;x.beginPath();x.arc(R()*n,R()*n,r,0,7);x.fill()}});
 for(let i=0;i<n*n;i++){D[i*4]=(F[i]-mn)/(mx-mn)*255;D[i*4+1]=B[i*4];D[i*4+2]=C[i*4];D[i*4+3]=G[i*4]}
 const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// ---------- тени мира: чистый край, который ведёт кисть, без сетки и зубцов ----------
{const S=THREE.ShaderChunk;const a=S.shadowmap_pars_fragment;const i=a.indexOf('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'),j=a.indexOf(') * 0.2;',i);
 S.shadowmap_pars_fragment=a.slice(0,i)+`shadow=0.;for(int qi=-1;qi<=1;qi++)for(int qj=-1;qj<=1;qj++)shadow+=texture(shadowMap,vec3(shadowCoord.xy+vec2(qi,qj)*texelSize*1.35,shadowCoord.z));shadow=smoothstep(.18,.82,shadow/9.);`+a.slice(j+8)}
// ---------- материал мира: Ламберт, поверх него кисть, грязь, потёки и ступени света ----------
export const WU={nt:{value:NT},wk:{value:1}};
const KEY=o=>'wd'+(o.loc?1:0)+(o.k??1)+(o.ch?1:0);
export const paint=(m,o={})=>{if(m._pt)return m;m._pt=1;m.customProgramCacheKey=()=>KEY(o);m.onBeforeCompile=s=>{s.uniforms.nt=WU.nt;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;').replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q_=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 q_=instanceMatrix*q_;
 #endif
 ${o.loc?'vec3 sc_=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vWP=q_.xyz*sc_;vWN=objectNormal;':'vWP=(modelMatrix*q_).xyz;vWN=mat3(modelMatrix)*objectNormal;'}}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;uniform sampler2D nt;').replace('#include <opaque_fragment>',`{
 vec3 an_=abs(normalize(vWN));vec2 q_=an_.y>an_.x&&an_.y>an_.z?vWP.xz:an_.x>an_.z?vWP.zy:vWP.xy;float wl_=1.-step(max(an_.x,an_.z),an_.y);
 vec4 a_=texture2D(nt,q_*.23),b_=texture2D(nt,q_*vec2(.62,.41)+a_.r*.06),c_=texture2D(nt,q_*1.7+.31);
 vec3 A_=max(diffuseColor.rgb,vec3(.003)),I_=max(outgoingLight-totalEmissiveRadiance,vec3(0.))/A_;
 // ступени: свет ложится слоями краски, граница слоя рваная от кисти
 float l_=dot(I_,vec3(.3,.55,.15))+.004,ds_=1./(1.+length(fwidth(q_))*${o.loc?'0.':'90.'}),bn_=(b_.g-.5)*mix(.55,1.5,wl_)*ds_+(a_.r-.5)*mix(1.1,.3,wl_),k_=log2(l_)*1.35+bn_+(c_.r-.5)*.35*ds_,f_=fract(k_),w_=clamp(fwidth(k_)*.9,.02,.5),q0_=floor(k_)+smoothstep(.5-w_,.5+w_,f_);
 I_*=mix(1.,exp2((q0_-k_+bn_)/1.35),.62);
 // фактура: мазок, пятна грязи, потёки по стенам, трещины, крупа
 float gr_=smoothstep(.50,.80,a_.r*.7+c_.r*.3),st_=wl_*smoothstep(.55,.85,texture2D(nt,vec2(q_.x*1.9,q_.y*.045)).r)*.8;
 vec3 T_=A_*(1.+(b_.g-.5)*mix(.5,1.,wl_)*ds_*${(.5*(o.k??1)).toFixed(3)}+(c_.a-.5)*ds_*${(.26*(o.k??1)).toFixed(3)});
 T_=mix(T_,T_*vec3(.50,.43,.46),clamp(gr_*.75+st_*.55,0.,.85)*${(.8*(o.k??1)).toFixed(3)});
 T_*=1.-${(.55*(o.k??1)).toFixed(3)}*smoothstep(.25,.75,c_.b)*smoothstep(.35,.6,a_.r);
 vec3 o_=T_*I_;float mx_=max(o_.r,max(o_.g,o_.b));if(mx_>.8)o_*=(.8+.38*(1.-exp(-(mx_-.8)*.7)))/mx_;// пересвет ложится мягким плечом, рисунок ткани не сгорает
 outgoingLight=o_+totalEmissiveRadiance;}
 #include <opaque_fragment>
 #ifdef OPAQUE
 gl_FragColor.a=${o.ch?'1.':'0.'};
 #endif`)};return m};
// всё непрозрачное вне персонажей пишет в альфу 0 — по ней фильтры узнают фон
export const unmask=sc=>sc.traverse(o=>{const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of L){if(m._um)continue;m._um=1;
 if(m.transparent||m.blending===THREE.AdditiveBlending){const ad=m.blending===THREE.AdditiveBlending;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=ad?THREE.OneFactor:THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor}
 else if(m.isMeshBasicMaterial){const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f&&f.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=0.;')};m.customProgramCacheKey=()=>'bm0'}}});
// ---------- проходы ----------
export const passes=(mat,W,H,SS)=>{const DZ='uniform sampler2D d;uniform float n,fr;float lz(vec2 p){return n*fr/(fr-texture2D(d,p).r*(fr-n));}';const w=W*SS,h=H*SS;
 // тушь: излом обратной глубины. На плоскости он ноль, поэтому линии только на рёбрах и силуэтах. Рука дрожит: рисунок меняется раз в три кадра
 const ink=mat(DZ+`uniform sampler2D nt,c;uniform float bo,lw;float iz(vec2 p){return 1./lz(p);}
 void main(){vec2 px=1./vec2(${w.toFixed(1)},${h.toFixed(1)});vec4 q=texture2D(nt,v*vec2(3.2,1.8)+bo*vec2(.37,.61)),q2=texture2D(nt,v*vec2(9.,5.)+bo*vec2(.17,.43));
 vec2 u=v+(vec2(q.r,q2.r)-.5)*px*3.4;u=(floor(u/px)+.5)*px;float r=lw*(.75+1.1*smoothstep(.3,.75,q2.g));/* ровно по пикселям глубины: иначе пол под острым углом обрастает штрихами */vec2 e=px*floor(r+.5),ek=px*max(1.,floor(r*.7071+.5));
 float z=iz(u),a=iz(u+vec2(e.x,0.)),b=iz(u-vec2(e.x,0.)),g=iz(u+vec2(0.,e.y)),f=iz(u-vec2(0.,e.y));float a2=iz(u+ek),b2=iz(u-ek),g2=iz(u+vec2(ek.x,-ek.y)),f2=iz(u-vec2(ek.x,-ek.y));
 float L=max(max(abs(a+b-2.*z),abs(g+f-2.*z)),max(abs(a2+b2-2.*z),abs(g2+f2-2.*z)))/max(z,1e-5);
 float m=texture2D(c,u).a;float sil=smoothstep(.02,.06,L),cr=smoothstep(.0022*r,.0060*r,L)*(1.-m);float br=smoothstep(.16,.42,q2.g*.6+q.r*.55);
 gl_FragColor=vec4(max(sil,cr*.72*br),sil,0.,1.);}`,{d:null,c:null,nt:NT,n:.1,fr:100,bo:0,lw:1.6});
 // углы и контакты: где предметы сходятся, там темнее
 const ao=mat(DZ+`uniform vec2 pj;vec3 P(vec2 u){float z=lz(u);return vec3((u*2.-1.)*pj*z,z);}
 void main(){vec2 px=1./vec2(${(W/2).toFixed(1)},${(H/2).toFixed(1)});vec3 p=P(v);if(p.z>80.){gl_FragColor=vec4(1.);return;}
 vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(e.z)?c:e;vec3 N=normalize(cross(dy,dx));
 float R=clamp(.05*p.z+.16,.10,1.6),sr=min(R/(p.z*pj.y*2.),.16),o=0.,an=h21(gl_FragCoord.xy)*6.283;
 for(int i=0;i<12;i++){float f=(float(i)+.6)/12.,t=an+float(i)*2.39996;vec2 u=v+vec2(cos(t)*${(H/W).toFixed(4)},sin(t))*f*sr;vec3 q=P(u)-p;float l=length(q);o+=max(0.,dot(q,N)/(l+1e-4)-.12)*smoothstep(R*1.6,R*.35,l);}
 gl_FragColor=vec4(1.-min(1.,o/12.*2.6),p.z,0.,1.);}`,{d:null,n:.1,fr:100,pj:new THREE.Vector2(1,1)});
 const aob=mat(`uniform sampler2D c;uniform vec2 d;void main(){vec2 s0=texture2D(c,v).rg;float o=s0.r,s=1.;for(int i=1;i<=3;i++)for(int k=-1;k<=1;k+=2){vec2 q=texture2D(c,v+d*float(i*k)).rg;float w=exp(-abs(q.g-s0.g)*9./(1.+s0.g*.3));o+=q.r*w;s+=w;}gl_FragColor=vec4(o/s,s0.g,0.,1.);}`,{c:null,d:new THREE.Vector2()});
 // гуашь: среднее и разброс по окну, потом из восьми окон вокруг берём самые ровные. Окна вытянуты вдоль формы
 const T='vec3 cT(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 cI(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.02);}';
 const k1=mat(`uniform sampler2D c;${T}void main(){vec4 o=vec4(0.);float s=0.;for(int i=-2;i<=2;i++){vec4 q=texture2D(c,v+vec2(float(i)/${W}.,0.));vec3 r=cT(q.rgb);float w=1.-q.a*.97;float l=dot(r,vec3(.3,.55,.15));o+=vec4(r,l*l)*w;s+=w;}gl_FragColor=o/s;}`,{c:null});
 const k2=mat(`uniform sampler2D c;void main(){vec4 o=vec4(0.);for(int i=-2;i<=2;i++)o+=texture2D(c,v+vec2(0.,float(i)/${H}.));o/=5.;float l=dot(o.rgb,vec3(.3,.55,.15));gl_FragColor=vec4(o.rgb,max(o.a-l*l,0.));}`,{c:null});
 const kf=mat(`uniform sampler2D c;uniform float ks;${T}float lm(vec2 p){return dot(texture2D(c,p).rgb,vec3(.3,.55,.15));}
 void main(){vec2 px=1./vec2(${W}.,${H}.);vec2 e=px*2.;float tl=lm(v+vec2(-e.x,e.y)),tr=lm(v+e),bl=lm(v-e),br=lm(v+vec2(e.x,-e.y)),lf=lm(v-vec2(e.x,0.)),rt=lm(v+vec2(e.x,0.)),up=lm(v+vec2(0.,e.y)),dn=lm(v-vec2(0.,e.y));
 vec2 g=vec2(tr+2.*rt+br-tl-2.*lf-bl,tl+2.*up+tr-bl-2.*dn-br);float gl=length(g);vec2 t=gl>.004?vec2(-g.y,g.x)/gl:vec2(.55,.83),n=vec2(-t.y,t.x);
 vec4 o=vec4(0.);float s=0.;for(int i=0;i<8;i++){float a=(float(i)+.5)*.7853982;vec2 q=(t*cos(a)*2.2+n*sin(a)*.8)*1.9*ks*px;vec4 m=texture2D(c,v+q);float w=1./(1e-5+m.a*m.a*4e3+m.a*.02);o.rgb+=m.rgb*w;s+=w;}gl_FragColor=vec4(cI(o.rgb/s),1.);}`,{c:null,ks:1});
 // размытый фон для крупных планов: круги от огней, герой не попадает в размытие
 const bk=mat(DZ+`uniform sampler2D c,s;uniform float r,zf;void main(){vec4 o=vec4(0.);float jn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<44;i++){float a=float(i)*2.39996+jn*1.6,f=sqrt((float(i)+.3+jn*.4)/44.);vec2 u=v+vec2(cos(a)*${(H/W).toFixed(4)},sin(a))*f*r;vec4 s0=texture2D(s,u);float fa=smoothstep(1.9,3.4,lz(u)/max(zf,.3));vec3 q=mix(texture2D(c,u).rgb,min(s0.rgb,vec3(6.)),clamp(s0.a,0.,1.));float m=1.-s0.a*(1.-fa),w=(m*m+.0005)*(1.+min(dot(q,vec3(.7)),5.));o+=vec4(q*w,w);}gl_FragColor=vec4(o.rgb/o.a,1.);}`,{c:null,s:null,r:.02,d:null,n:.1,fr:100,zf:1});
 return{ink,ao,aob,k1,k2,kf,bk}};
Object.assign(window,{NT,paint,unmask,WU});
