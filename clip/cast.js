// Персонажи: VRoid-скелет, текстуры перекрашены кодом, свой аниме-шейдер, движения из мокапа CMU
import * as THREE from 'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{VRMLoaderPlugin,VRMUtils,VRMSpringBoneCollider,VRMSpringBoneColliderShapeSphere}from'@pixiv/three-vrm';import{clone as SKC}from'three/addons/utils/SkeletonUtils.js';
const V3=(...a)=>new THREE.Vector3(...a),C3=c=>new THREE.Color(c);
const ld=new GLTFLoader();ld.register(p=>new VRMLoaderPlugin(p));
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const ramp=(st,v)=>{for(let i=1;i<st.length;i++)if(v<=st[i][0]){const k=(v-st[i-1][0])/(st[i][0]-st[i-1][0]);return st[i-1][1].map((q,j)=>q+(st[i][1][j]-q)*k)}return st.at(-1)[1]};
const lum=(a,i)=>(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255;
const px=(im,fn,w)=>{const c=cvs(w||im.width,w?w*im.height/im.width:im.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);if(fn){const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4)if(a[i+3])fn(a,i,(i/4)%c.width/c.width,Math.floor(i/4/c.width)/c.height);x.putImageData(d,0,0)}return c};
const tx=(c,o)=>{const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=o?.wrapS??1000;t.wrapT=o?.wrapT??1000;t.anisotropy=8;return t};
// ---------- шейдер: жёсткая граница света, чёрные массы, два контровых ----------
const SH=(m,U,kind,hv)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(hv)s.uniforms.hv={value:V3(...hv)};s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 kd,key,shd,deep,rc1,rc2,rd1,rd2,tint;uniform float th,sk,rw,hat,face0,pup,iri;
#define HV ${hv?1:0}
#if HV
uniform vec3 hv;
#endif
#define KIND ${kind}
`).replace('#include <opaque_fragment>',`vec3 aN=normalize(vNormal);aN*=gl_FrontFacing?1.:-1.;vec3 aV=normalize(vViewPosition);vec3 T=diffuseColor.rgb;
#if HV
 {float hc=cos(hv.x),hs=sin(hv.x);vec3 k=vec3(.57735);T=T*hc+cross(k,T)*hs+k*dot(k,T)*(1.-hc);float hl=dot(T,vec3(.3,.55,.15));T=max(mix(vec3(hl),T,hv.y),0.)*hv.z;if(hv.z>1.)T=min(T,vec3(.86));}
#endif
#if KIND==5
 {vec2 Vm=vMapUv*vec2(1.,.5);vec2 pc=vec2(vMapUv.x<.5?.2568:.7412,.2595);vec2 pd=(Vm-pc)/vec2(.92,1.12);float pr=length(pd);
 float ir=smoothstep(pup+.004,pup-.006,pr);T=mix(T,T*1.35+vec3(.05,.07,.03),smoothstep(.034,.05,pr)*0.+smoothstep(pup+.03,pup+.004,pr)*.35);
 T=mix(T,mix(vec3(.38,.5,.34),T,smoothstep(.028,.05,pr)),1.-ir);
 T=mix(T,vec3(.012,.008,.02),ir);T+=vec3(1.,.25,.7)*iri*smoothstep(.016,.0,abs(pr-pup-.004));
 vec2 h1=Vm-pc-vec2(-.035,-.052);T=mix(T,vec3(1.),smoothstep(.019,.013,length(h1/vec2(1.,1.25))));vec2 h2=Vm-pc-vec2(.032,.05);T=mix(T,vec3(.9,.95,1.),.8*smoothstep(.011,.006,length(h2)));}
#endif
#if KIND==4
 vec3 o=T*T*mix(shd,vec3(.6),.35)*vec3(.62,.42,.5);
#elif KIND==3||KIND==5
 float L=smoothstep(-.35,-.2,dot(vec3(0.,0.,1.),kd)*.6+.3);vec3 o=mix(T*shd,T*min(key,vec3(.86)),.7*L+.15);
#else
 float nl=dot(aN,kd);float e=.01+fwidth(nl)*.8;float t0=th;
 #if KIND==1
 t0+=face0;
 #endif
 float sm=mix(1.,smoothstep(.3,.7,getShadowMask()),sk);float L=smoothstep(t0-e,t0+e,nl)*sm;
 float D=smoothstep(t0-.42+e*2.,t0-.42-e*2.,nl);vec3 s1=T*shd;
 #if KIND!=1
 s1=mix(s1,T*deep,D);
 #endif
 if(hat>0.){float ln=smoothstep(.36,.5,abs(fract((gl_FragCoord.x+gl_FragCoord.y*.8)/7.)-.5));float z=smoothstep(t0-.3,t0-.05,nl)*(1.-L);s1*=1.-ln*z*hat;}
 vec3 o=mix(s1,T*key,L);
 float f=1.-max(dot(aN,aV),0.);float w=fwidth(f)+.02;
 float r1=smoothstep(rw-w,rw+w,f)*smoothstep(.1,.3,dot(aN,rd1)),r2=smoothstep(rw+.06-w,rw+.06+w,f)*smoothstep(.1,.3,dot(aN,rd2));
 o=mix(o,rc1*(KIND==2?.2+.5*sqrt(T):.35+.65*sqrt(T)),r1)+rc2*r2*(.25+T*.75);
#endif
 outgoingLight=o*tint;
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'an'+kind+(hv?'h':'')};
const OL=(m,U,c,k=1)=>{const u={oc:{value:C3(c)},ow:U.ow,ok:{value:k},tint:U.tint};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float ow,ok;').replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.xyz+=normalize(transformedNormal)*ow*ok*clamp(-mvPosition.z,.25,7.);gl_Position=projectionMatrix*mvPosition;vec4 pz=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.007,1.);gl_Position.z=pz.z/pz.w*gl_Position.w;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 oc,tint;').replace('#include <opaque_fragment>','outgoingLight=oc*tint;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'ol'};
const mkU=()=>({kd:{value:V3(-.5,.5,.7)},key:{value:C3('#fff')},shd:{value:C3('#8a6a9a')},deep:{value:C3('#2a1a3a')},rc1:{value:C3('#000')},rc2:{value:C3('#000')},rd1:{value:V3(1,.2,0)},rd2:{value:V3(-1,.2,0)},tint:{value:C3('#fff')},th:{value:.12},sk:{value:1},rw:{value:.62},hat:{value:0},face0:{value:-.12},ow:{value:.0011},pup:{value:.04},iri:{value:0}});
const kindOf=n=>/FaceMouth/.test(n)?4:/Eye(White|Iris|Highlight|Extra)/.test(n)?3:/Face|_SKIN/.test(n)&&/Face/.test(n)?1:/HAIR/.test(n)?2:0;
function convert(v,tex){const U=mkU(),done=new Map();v.U=U;v.meshes=[];v.scene.traverse(o=>{if(!o.isMesh)return;const A=Array.isArray(o.material)?o.material:[o.material];const nw=A.map(m=>{if(done.has(m))return done.get(m);const n=m.name,k=v._iris&&/EyeIris/.test(n)&&!m.isOutline?5:kindOf(n);let q;
  if(m.isOutline){q=new THREE.MeshLambertMaterial({map:tex(n)||m.map,alphaTest:.5,side:THREE.BackSide});OL(q,U,k==2?'#2c1a10':/SKIN/.test(n)?'#3a1218':'#050308');if(k>=3||/Eyel|Brow/.test(n))q.visible=false}
  else{q=new THREE.MeshLambertMaterial({map:tex(n)||m.map,transparent:m.transparent,alphaTest:m.transparent?0:(m.alphaTest||.5),side:/Tops|Bottoms|HAIR/.test(n)?2:m.side,depthWrite:m.depthWrite,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});SH(q,U,k)}
  q.name=n;q.isOutline=m.isOutline;done.set(m,q);return q});o.material=Array.isArray(o.material)?nw:nw[0];o.frustumCulled=false;o.castShadow=!/Eye|Brow|Mouth/.test(A[0].name);o.receiveShadow=true;v.meshes.push(o)})}
const mesh=(v,re)=>v.meshes.filter(o=>re.test((Array.isArray(o.material)?o.material[0]:o.material).name));
// ---------- лицо взрослее: глаза уже, подбородок длиннее ----------
function reface(v,sy=.74,sx=.94,chin=.006){const seen=new WeakSet(),eyes=[];v.scene.traverse(o=>{if(o.isMesh&&/EyeIris/.test((Array.isArray(o.material)?o.material[0]:o.material).name)){const p=o.geometry.attributes.position,ix=o.geometry.index;const L=[[9,-9,9,-9],[9,-9,9,-9]];for(let i=0;i<ix.count;i++){const j=ix.getX(i),x=p.getX(j),y=p.getY(j),b=L[x>0?1:0];b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y)}L.forEach(b=>eyes.push([(b[0]+b[1])/2,(b[2]+b[3])/2]))}});
 const S=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};const W=(x,y)=>{let w=0,e=null;for(const q of eyes){const d=Math.hypot((x-q[0])/.036,(y-q[1])/.034);const k=1-S(.75,1.6,d);if(k>w){w=k;e=q}}return[w,e]};
 v.scene.traverse(o=>{if(!o.isMesh||!o.morphTargetInfluences)return;const P=o.geometry.attributes.position;if(seen.has(P))return;seen.add(P);const M=o.geometry.morphAttributes.position||[];for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i);const[w,e]=W(x,y);const ky=lerp(1,sy,w),kx=lerp(1,sx,w);if(w>0){P.setY(i,e[1]+(y-e[1])*ky-.0012*w);P.setX(i,e[0]+(x-e[0])*kx)}const c=S(eyes[0][1]-.03,eyes[0][1]-.085,y);if(c>0){P.setY(i,P.getY(i)-chin*c);P.setX(i,P.getX(i)*(1-.05*c))}M.forEach(m=>m.setXYZ(i,m.getX(i)*kx,m.getY(i)*ky,m.getZ(i)))}P.needsUpdate=true});v.eyeY=eyes[0]?.[1]}
const skinTo=(src,dst)=>(a,i)=>{const r=a[i],G=a[i+1],b=a[i+2];if(r>95&&r>G*1.1&&G>b*1.02&&r-b>28&&r-b<150){const k=cl((lum(a,i)*255/(src[0]*.3+src[1]*.59+src[2]*.11)-.7)/.32);a[i]=dst[0]*lerp(.93,1,k);a[i+1]=dst[1]*lerp(.8,1,k);a[i+2]=dst[2]*lerp(.79,1,k)}};
const imgs=v=>{const o={};v.scene.traverse(q=>{if(q.isMesh)(Array.isArray(q.material)?q.material:[q.material]).forEach(m=>{if(m.map)o[m.name.replace(/ \(Outline\)/,'')]=m.map})});return o};
const find=(I,re)=>{const k=Object.keys(I).find(k=>re.test(k));return I[k]};
// прядь: гнутая плоская кисточка
function strands(list,mat,mo){const V=[],Nn=[],Uu=[],I=[];for(const{p,w,u}of list){const c=new THREE.CatmullRomCurve3(p.map(a=>V3(...a))),n=9;const base=V.length/3;for(let i=0;i<=n;i++){const t=i/n,q=c.getPoint(t),tg=c.getTangent(t);let sd=V3().crossVectors(tg,V3(...(p.n||[0,0,1]))).normalize();const nr=V3().crossVectors(sd,tg).normalize();const r=w*Math.pow(Math.sin(Math.PI*Math.min(1,.18+t*.82)),.7)*(t>.98?.02:1);for(let k=0;k<4;k++){const a=k/4*6.283;const d=sd.clone().multiplyScalar(Math.cos(a)*r).addScaledVector(nr,Math.sin(a)*r*.42);V.push(q.x+d.x,q.y+d.y,q.z+d.z);const N=sd.clone().multiplyScalar(Math.cos(a)*.5).addScaledVector(nr,Math.sin(a));N.normalize();Nn.push(N.x,N.y,N.z);Uu.push(u+k*.012,.12+t*.84)}}for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=base+i*4+k,b=base+i*4+(k+1)%4;I.push(a,a+4,b,b,a+4,b+4)}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(V,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Uu,2));G.setIndex(I);const a=new THREE.Mesh(G,mat),b=new THREE.Mesh(G,mo);a.castShadow=true;a.receiveShadow=true;a.frustumCulled=b.frustumCulled=false;const H=new THREE.Group();H.add(a,b);return H}
// мягкие нормали: пряди освещаются как единый объём
const soften=(H,d,k)=>{const N=H.children[0].geometry.attributes.normal,P=H.children[0].geometry.attributes.position,a=V3();for(let i=0;i<N.count;i++){a.set(N.getX(i),N.getY(i),N.getZ(i)).multiplyScalar(k);const q=d||[Math.sign(P.getX(i)),.25,-.25];a.x+=q[0]*(1-k);a.y+=q[1]*(1-k);a.z+=q[2]*(1-k);a.normalize();N.setXYZ(i,a.x,a.y,a.z)}return H};
const hairTex=(im,o)=>{const c=px(im);on(c,()=>{const w=c.width,h=c.height;g.globalCompositeOperation='source-atop';g.fillStyle=lin(0,0,0,h,o[0],o[3],[.12,o[1]],[.3,o[2]],[.8,o[2]]);g.fillRect(0,0,w,h);seed(o.s||5);for(let i=0;i<46;i++){const x=rr(0,w),q=rr(.6,3.2);g.fillStyle=rgba(i%4==0?o[5]:o[4],i%4==0?.6:rr(.18,.42));g.fillRect(x,h*rr(0,.35),q*w/512,h*rr(.3,.9))}for(let i=0;i<30;i++){const x=i/30*w;g.fillStyle=rgba(o[5],.75);const y=h*(.245+rr(-.018,.018));g.beginPath();g.moveTo(x,y);g.lineTo(x+w/30,y+rr(-4,4));g.lineTo(x+w/60,y+h*rr(.03,.075));g.fill()}});return c};
// ---------- поза и движение ----------
const FG=['Index','Middle','Ring','Little'],BN=[];let MB,MJ;
{MJ=await(await fetch('motion.json')).json();MB=new Int16Array(await(await fetch('motion.bin')).arrayBuffer());BN.push(...MJ.bones)}
const qA=new THREE.Quaternion,qB=new THREE.Quaternion,E3=new THREE.Euler;
const dur=c=>MJ.clips[c][1]/24;
// clip,t -> Map костей; opt: speed, loop, mirror
function sample(c,t,o={}){const[of,n]=MJ.clips[c];let f=t*24;if(o.ping){f=f%(2*n-2);if(f>n-1)f=2*n-2-f}else if(o.loop){f=((f%n)+n)%n}f=cl(f,0,n-1.001);const i=Math.floor(f),k=f-i,S=MJ.stride,a=(of+i)*S,b=(of+Math.min(i+1,n-1))*S,Q=[];for(let j=0;j<20;j++){qA.set(MB[a+j*4],MB[a+j*4+1],MB[a+j*4+2],MB[a+j*4+3]).normalize();qB.set(MB[b+j*4],MB[b+j*4+1],MB[b+j*4+2],MB[b+j*4+3]).normalize();Q.push(qA.clone().slerp(qB,k))}
 const r=[0,1,2].map(q=>lerp(MB[a+80+q],MB[b+80+q],k)/4000);return{Q,r}}
// разворот клипа: yaw таза в момент t0 становится нулём; lock — таз всегда смотрит вперёд
const yawOf=q=>{const v=V3(0,0,1).applyQuaternion(q);return Math.atan2(v.x,v.z)};
const Y0={};function mo(c,t,o={}){const t0=o.t0??0,k=c+t0;if(!(k in Y0)){const s=sample(c,t0);Y0[k]=[yawOf(s.Q[0]),s.r]}const S=sample(c,t,o),y=(o.lock?yawOf(S.Q[0]):Y0[k][0])-(o.yaw||0)*D2,q=new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),-y);S.Q[0].premultiply(q);const r=V3(S.r[0]-Y0[k][1][0],0,S.r[2]-Y0[k][1][2]).applyAxisAngle(V3(0,1,0),-y);S.r=[r.x,S.r[1],r.z];return o.mir?mir(S):S}
const blend=(A,B,k)=>({Q:A.Q.map((q,i)=>q.clone().slerp(B.Q[i],k)),r:A.r.map((x,i)=>lerp(x,B.r[i],k))});
const mir=A=>{const sw=[0,1,2,3,4,5,7,6,9,8,11,10,13,12,15,14,17,16,19,18];return{Q:sw.map(i=>{const q=A.Q[i];return new THREE.Quaternion(q.x,-q.y,-q.z,q.w)}),r:[-A.r[0],A.r[1],A.r[2]]}};
// поза из градусов
const rest=()=>({Q:BN.map(()=>new THREE.Quaternion),r:[0,1,0]});
const quat=(x,y,z)=>new THREE.Quaternion().setFromEuler(E3.set(x*D2,y*D2,z*D2,'YXZ'));
// apply: v, S (sample), o{root:[x,y,z] множитель корня, add:{bone:[x,y,z]}, set:{...}, fist:[l,r], fing}
function apply(v,S,o={}){const h=v.humanoid;BN.forEach((b,i)=>{const n=h.getNormalizedBoneNode(b);if(!n)return;let q=S.Q[i].clone();if(o.set&&o.set[b])q=quat(...o.set[b]);if(o.add&&o.add[b])q.multiply(quat(...o.add[b]));if(v.v0)n.quaternion.set(-q.x,q.y,-q.z,q.w);else n.quaternion.copy(q)});
 const hp=h.getNormalizedBoneNode('hips');if(!v._hy)v._hy=hp.position.y;const R=o.root||[0,1,0],H=v._hy*(v.leg||1),s=v.v0?-1:1;hp.position.set(s*S.r[0]*R[0]*H,H*lerp(1,S.r[1],R[1])+(o.y||0),s*S.r[2]*R[2]*H);
 ['left','right'].forEach((s,si)=>{const c=(o.fist||[.35,.35])[si],d=(s=='left'?1:-1),F=o.fing&&o.fing[si];FG.forEach((f,i)=>['Proximal','Intermediate','Distal'].forEach((j,k)=>{const n=h.getNormalizedBoneNode(s+f+j);if(!n)return;const c1=F?F[i]:c;const z=-d*c1*[68,88,60][k],y=k?0:(1.5-i)*6*d*(1-c1);n.quaternion.copy(quat(0,y,z));if(v.v0)n.quaternion.set(-n.quaternion.x,n.quaternion.y,-n.quaternion.z,n.quaternion.w)}));['Metacarpal','Proximal','Distal'].forEach((j,k)=>{const n=h.getNormalizedBoneNode(s+'Thumb'+j);if(n)n.rotation.set(0,(v.v0?1:1)*d*(F?(F[4]??.4):c)*[22,30,42][k]*D2,0)})})}
const morph=(v,o)=>v.scene.traverse(q=>{if(!q.morphTargetDictionary||!q.morphTargetInfluences)return;for(const k in q.morphTargetDictionary)q.morphTargetInfluences[q.morphTargetDictionary[k]]=o[k.replace(/^.*Fcl_/,'').toUpperCase()]||0});
const eyes=(v,x,y)=>['leftEye','rightEye'].forEach(b=>{const n=v.humanoid.getNormalizedBoneNode(b);if(n){const q=quat(-y*9,x*11,0);n.quaternion.set(v.v0?-q.x:q.x,q.y,0,q.w);const r=v.humanoid.getRawBoneNode(b);r&&r.quaternion.copy(n.quaternion)}});
// половинчатые морфы: ухмылка в один угол рта, одна бровь, один глаз
function sides(v){const seen=new Map(),gs=new Set();v.scene.traverse(o=>{const D=o.morphTargetDictionary;if(!D)return;const G=o.geometry,A=G.morphAttributes,P=G.attributes.position;const K=Object.keys(D),f=n=>K.find(k=>new RegExp('Fcl_'+n+'$','i').test(k));let c=Object.keys(D).length;
 if(!gs.has(G)){gs.add(G);G._n=[];for(const[n,src,ax]of[['SMK','MTH_Fun'],['SNR','MTH_Angry'],['BUP','BRW_Surprised'],['BDN','BRW_Angry'],['WNK','EYE_Close']])for(const sd of[1,-1]){const i=D[f(src)];if(i===undefined)continue;const mk=k=>{if(!A[k])return;const a=A[k][i],key=a.uuid||a;let H=seen.get(a);if(!H)seen.set(a,H={});if(!H[n+sd]){const b=new THREE.Float32BufferAttribute(new Float32Array(a.count*3),3);for(let j=0;j<a.count;j++){const x=P.getX(j)*sd*(v.v0?-1:1),w=cl(x/.016+.5),e=w*w*(3-2*w);b.setXYZ(j,a.getX(j)*e,a.getY(j)*e,a.getZ(j)*e)}H[n+sd]=b}A[k].push(H[n+sd])};mk('position');mk('normal');G._n.push('Fcl_'+n+(sd>0?'_L':'_R'))}}
 G._n.forEach(n=>{D[n]=c++;o.morphTargetInfluences.push(0)})})}
// рот: точка губ, язык с таблеткой, пузырь жвачки
function mouthKit(v){let sx=0,sy=0,sz=9,w=0;const F=mesh(v,/FaceMouth/)[0]||v.meshes[0];const D=F.morphTargetDictionary,k=Object.keys(D).find(k=>/Fcl_MTH_A$/.test(k)),m=F.geometry.morphAttributes.position[D[k]],P=F.geometry.attributes.position;const f=v.v0?-1:1;let zf=-9;for(let i=0;i<m.count;i++){const d=Math.abs(m.getY(i));if(d>.004){sy+=P.getY(i)*d;w+=d;zf=Math.max(zf,P.getZ(i)*f)}}
 const hd=v.humanoid.getRawBoneNode('head');v.scene.updateMatrixWorld(true);const hs=hd.scale.x,q=v.hrest;v.mouth=[0,sy/w-q[1],zf-q[2]*f];
 const U=v.U,mk=(G,c)=>{const H=new THREE.Group(),a=new THREE.Mesh(G,new THREE.MeshLambertMaterial({color:c})),b=new THREE.Mesh(G,new THREE.MeshLambertMaterial({side:THREE.BackSide}));SH(a.material,U,0);OL(b.material,U,'#4a0c1c',.7);a.frustumCulled=b.frustumCulled=false;H.add(a,b);return H};
 const G=new THREE.SphereGeometry(1,24,16),p=G.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);y-=Math.exp(-x*x*9)*.35*(y>0?1:0);z=z*.5+.5;p.setXYZ(i,x*.0125*(1-.25*z*z),y*.0042-z*z*.012,z*.036)}G.computeVertexNormals();
 const T=new THREE.Group();T.add(mk(G,'#d8506c'));T.position.set(0,v.mouth[1]-.004,(v.mouth[2]-.014)*f);if(f<0)T.rotation.y=Math.PI;hd.add(T);T.visible=false;v.tongue=T;
 const B=mk(new THREE.SphereGeometry(1,28,20),'#c8447e');B.position.set(0,v.mouth[1],v.mouth[2]*f);hd.add(B);B.visible=false;v.gum=B}
const kit=(v,q)=>{if(!v.tongue)return;const a=q.tg||0;v.tongue.visible=a>.02;v.tongue.scale.set(1,1,Math.max(.05,a));if(a>.02&&q.tp&&!v.tpill){v.tpill=PROP.pill(.85);v.tpill.position.set(0,-.0035,.0265);v.tpill.rotation.x=-1.1;v.tongue.add(v.tpill)}if(v.tpill)v.tpill.visible=!!q.tp;
 const r=q.gum||0;v.gum.visible=r>.02;const R=.036*r;v.gum.scale.set(R,R,R*.94);v.gum.position.z=(v.mouth[2]+R*.86)*(v.v0?-1:1)};
const load=async(n,prep)=>{const G=await ld.loadAsync('models/'+n+'.vrm'),v=G.userData.vrm;v.v0=v.meta?.metaVersion==='0';VRMUtils.rotateVRM0(v);const I=imgs(v),T=prep(I,v);const cache={};convert(v,nm=>{const k=nm.replace(/ \(Outline\)/,'');if(cache[k]!==undefined)return cache[k];const c=T(k);return cache[k]=c?(c.isTexture?c:tx(c,I[k])):null});v.tex=cache;{const J=G.parser.json.meshes;v.scene.traverse(o=>{const I=o.morphTargetInfluences;if(!I)return;const m=J.find(m=>m.primitives[0].targets?.length===I.length&&m.primitives[0].extras?.targetNames);if(m){o.morphTargetDictionary={};m.primitives[0].extras.targetNames.forEach((n,i)=>o.morphTargetDictionary[n]=i)}})}sides(v);v.scene.updateMatrixWorld(true);{const h=v.humanoid.getRawBoneNode('head'),q=new THREE.Vector3();let o=h;while(o&&o!==v.scene){q.add(o.position);o=o.parent}v.hrest=q.toArray()}return v};
const adult=(v,hs,leg)=>{v.humanoid.getRawBoneNode('head').scale.setScalar(hs);v.leg=leg;for(const s of['left','right'])v.humanoid.getRawBoneNode(s+'UpperLeg').scale.y=leg};
// ===== героиня =====
const BL=['#6b5236','#b79a68','#ecdcae','#dcc592','#8d6f45','#fffbe6'];
async function girl(alt){const v=await load('AvatarSample_B',(I,v)=>{v._iris=1;const F=find(I,/Face_00_SKIN/),sk=skinTo([206,152,130],[246,214,196]);
  const face=px(F.image,(a,i)=>{const l=lum(a,i);if(a[i+2]>a[i]*.9&&l<.32){a[i]=92;a[i+1]=70;a[i+2]=46}else sk(a,i)},2048);
  // стереть румянец-штрихи и старые губы, уложить ровную кожу
  on(face,()=>{const k='#f6d6c4';for(const d of[-1,1])for(let i=0;i<4;i++)soft(1024+d*312,1330,190,k,1);for(let i=0;i<5;i++)soft(1024,1556,130,k,1);for(let i=0;i<3;i++)soft(1024,1400,46,k,1)});
  v._face=face;v._base=cvs(2048,2048);on(v._base,()=>g.drawImage(face,0,0));
  const body=px(find(I,/Body_00_SKIN/).image,sk);on(body,()=>{const w=body.width/2048;g.scale(w,w);
   // майка: чёрная, с огненной надписью; лямки и сердечки убраны
   for(let i=0;i<4;i++)soft(1100,305,64,'#f6d6c4',1);g.fillStyle='#15131a';g.fillRect(488,335,1072,372);seed(3);for(let i=0;i<30;i++)ink(`M${rr(500,1540)},${rr(350,560)}q${rr(-14,14)},60 ${rr(-26,26)},${rr(80,150)}`,rr(4,11),i%2?'#2b2734':'#060508',{min:.1});
   for(const[x,y,a]of[[560,300,.5],[1440,290,-.5]]){}flames('ТРЭШЕР',1024,548,62,0);
   // лого на лямках закрыть
   for(const[x,y]of[[95,18],[1650,20]])rect(x,y,340,62,'#17151c');rect(596,260,70,80,'#17151c');rect(1385,245,70,90,'#17151c');g.fillStyle='#17151c';g.fillRect(488,560,1072,140)});
  const hu=n=>hairTex(find(I,n).image,Object.assign([...BL],{s:+String(n).match(/\d+/)[0]}));
  const iris=px(find(I,/EyeIris/).image,(a,i)=>{const q=ramp(alt?[[0,hx('#1a0206')],[.18,hx('#5a0614')],[.42,hx('#d81030')],[.7,hx('#ff5a4a')],[1,hx('#ffd0b0')]]:[[0,hx('#0e1210')],[.18,hx('#26352c')],[.42,hx('#5d7a5c')],[.7,hx('#9fb58c')],[1,hx('#dbe6c4')]],lum(a,i));for(let j=0;j<3;j++)a[i+j]=q[j]});
  on(iris,()=>{g.globalCompositeOperation='source-atop';for(const x of[300,724])circ(x,545,26,'#0a0c0a'),ring(x,500,120,16,'rgba(14,22,16,.0)')});
  const hl=cvs(1024,1024);on(hl,()=>{for(const x of[262,696])circ(x,470,17,'#fff',22)});
  const brow=px(find(I,/FaceBrow/).image,(a,i)=>{a[i]=112;a[i+1]=86;a[i+2]=58});
  const el=px(find(I,/FaceEyeline/).image,(a,i)=>{const pk=a[i]>150&&a[i+1]<150,l=lum(a,i);if(pk){a[i]=120;a[i+1]=62;a[i+2]=66;a[i+3]*=.35}else{a[i]=l*50+14;a[i+1]=l*30+8;a[i+2]=l*34+14}});
  const top=px(find(I,/Tops/).image,(a,i)=>{const l=lum(a,i),q=ramp(alt?[[0,hx('#180408')],[.25,hx('#6a0c1e')],[.6,hx('#b81832')],[1,hx('#ff5a5a')]]:[[0,hx('#10150f')],[.25,hx('#4c5e36')],[.6,hx('#7a9048')],[1,hx('#aebf74')]],Math.min(1,l*(l>.45?.68:1.6)));for(let j=0;j<3;j++)a[i+j]=q[j]});
  const shoe=px(find(I,/Shoes/).image,(a,i)=>{if(a[i+2]>a[i]*1.5){a[i]=235;a[i+1]=235;a[i+2]=230}});on(shoe,()=>{const q=shoe.width/1024;g.scale(q,q);g.globalCompositeOperation='source-atop';rect(228,528,170,40,'#17151b');rect(622,528,170,40,'#17151b');g.save();g.translate(290,650);g.rotate(-.2);rect(-130,-34,240,62,'#17151b');g.restore();g.save();g.translate(735,650);g.rotate(.2);rect(-110,-34,240,62,'#17151b');g.restore();rect(560,190,90,70,'#9a9a9a')});
  const h1=hu(/HAIR_01/),h2=hu(/HAIR_02/);v._h=h2;
  return k=>/Face_00_SKIN/.test(k)?face:/Body_00/.test(k)?body:/HAIR_01/.test(k)?h1:/HAIR_02/.test(k)?h2:/HAIR_05/.test(k)?hu(/HAIR_05/):/EyeIris/.test(k)?iris:/EyeHighlight/.test(k)?hl:/FaceBrow/.test(k)?brow:/FaceEyeline/.test(k)?el:/Tops/.test(k)?top:/Shoes/.test(k)?shoe:null});
 reface(v,.66,.92,.009);adult(v,.835,1.08);
 mesh(v,/HAIR_0[346]/).forEach(o=>o.visible=false);mesh(v,/Bottoms/).forEach(o=>o.visible=false);
 v.jacket=mesh(v,/Tops/);
 // растрёпанные хвостики на макушке и выбившиеся пряди
 const hm=new THREE.MeshLambertMaterial({map:tx(on2(v._h)),side:2});hm.name='HAIR_x';SH(hm,v.U,2);const ho=new THREE.MeshLambertMaterial({side:THREE.BackSide});OL(ho,v.U,'#4a321e',.55);
 const L=[];seed(77);for(const d of[-1,1]){const b=[d*.083,.168,.03];for(let i=0;i<34;i++){const big=i<13,a=big?-.95+i/12*2.3:rr(-1.1,1.7),l=big?rr(.105,.15):rr(.09,.19),z=rr(-.05,.07);const X=Math.cos(a)*d,Y=Math.sin(a);L.push({w:big?rr(.012,.019):rr(.0036,.0064),u:rr(.02,.6),p:[b,[b[0]+X*l*.42+d*.012,b[1]+Y*l*.42+.02,b[2]+z*.5],[b[0]+X*l*.78+d*.02,b[1]+Y*l*.62-.004,b[2]+z],[b[0]+X*l*.98+d*.022,b[1]+Y*l*.62-l*(big?.42:rr(.1,.6)),b[2]+z*1.3]]})}}
 for(let i=0;i<30;i++){const a=rr(0,6.283),r=.082,x=Math.sin(a)*r,z=.012+Math.cos(a)*r*1.05,l=rr(.03,.11);L.push({w:rr(.0009,.002),u:rr(.02,.6),p:[[x*.55,.172,z*.55],[x*1.0,.17+rr(-.005,.018),z],[x*1.22,.135+rr(-.02,.02),z*1.2],[x*(1.25+rr(0,.35)),.135-l,z*1.25]]})}
 const hd=v.humanoid.getRawBoneNode('head');v.pig=[];[-1,1].forEach((d,i)=>{const b=V3(d*.083,.168,.03),H=soften(strands(L.slice(i*34,i*34+34),hm,ho),[d*.5,.55,-.45],.5),P=new THREE.Group();H.position.copy(b).negate();P.add(H);P.position.copy(b);hd.add(P);v.pig.push({P,b,r:V3(d*.86,.5,.05).normalize(),x:V3(),u:V3()})});{const F=[];for(let i=0;i<16;i++){const a=i*2.4,x=Math.sin(a)*.082,z=.012+Math.cos(a)*.084,l=rr(.03,.09);F.push({w:rr(.0014,.0026),u:rr(.1,.5),p:[[x*.55,.172,z*.55],[x,.172+rr(0,.012),z],[x*1.2,.14,z*1.18],[x*1.26,.135-l,z*1.22]]})}const fm=new THREE.MeshBasicMaterial({visible:false});hd.add(strands(F,hm,fm));
 // пряди у висков: закрывают шов между чёлкой и затылком
 const Sd=[];for(const d of[-1,1])for(let lay=0;lay<2;lay++)for(let i=0;i<11;i++){const z=-.071+i*.0088+rr(-.002,.002),l=rr(.0,.045)+(i<3?.03:0)-(i>7?.02:0),o=lay*.0035;Sd.push({n:[d,0,0],w:rr(.0125,.0175)*(lay?.75:1),u:rr(.05,.6),p:[[d*.03,.183+o,z*.55+.004],[d*(.072+o),.158+o,z*.92],[d*(.0945+o),.1,z],[d*(.0975+o),.05,z-.002],[d*(.093+o+rr(-.004,.006)),.005-l,z-.006+rr(-.006,.004)]]})}hd.add(soften(strands(Sd,hm,fm),0,.12))}{const G=new THREE.SphereGeometry(1,40,28,0,6.284,0,2.05),p=G.attributes.position,f=v.v0?-1:1;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>.15&&y<.55){z=.15+(z-.15)*.2}p.setXYZ(i,x*.0885,y*.098+.079,(z*.098-.016)*f)}G.computeVertexNormals();if(f<0){const ix=G.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i);ix.setX(i,ix.getX(i+1));ix.setX(i+1,a)}G.computeVertexNormals()}const u=G.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3%1,.25+u.getY(i)*.3);const m=new THREE.Mesh(G,hm);m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;hd.add(m);v.scalp=m}
 {const add=(bn,l)=>{const B=v.humanoid.getRawBoneNode(bn);return l.map(([x,y,z,r,j])=>{const c=new VRMSpringBoneCollider(new VRMSpringBoneColliderShapeSphere({offset:V3(x,y,z),radius:r}));c.r0=r;c.j=j;B.add(c);return c})};
  const C=[...add('upperChest',[[0,.03,.03,.1,.035],[-.075,.05,.02,.07,.035],[.075,.05,.02,.07,.035],[0,-.05,.0,.1,.03]]),...add('spine',[[0,.03,.01,.105,.03]]),...add('hips',[[0,0,.02,.12,.02],[0,-.1,.03,.12,.01]]),...['left','right'].flatMap(s=>add(s+'UpperArm',[[0,0,0,.05,.03],[(s=='left'?-1:1)*.1,0,0,.046,.03]]))];v.jcol=C;const G={colliders:C};v.springBoneManager.joints.forEach(j=>{if(/Hair/.test(j.bone.name)){j.colliderGroups=[...j.colliderGroups,G]}})}
 for(const d of[-1,1]){const s=new THREE.Mesh(new THREE.TorusGeometry(.019,.0085,8,16),new THREE.MeshLambertMaterial({color:'#15131a'}));SH(s.material,v.U,0);s.position.set(d*.081,.167,.03);s.rotation.set(0,Math.PI/2,0);s.rotation.z=d*.4;v.humanoid.getRawBoneNode('head').add(s)}
 mouthKit(v);return v}
const on2=c=>c;
// макияж и усталость: lip 0..1, masc 0..1, smear, red (покраснение), bags
function makeup(v,o={}){const k=JSON.stringify(o);if(v._mk===k)return;v._mk=k;on(v._face,()=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(v._base,0,0);const m=o.masc??.3;
 for(const d of[-1,1]){const X=1024+d*312,Y=1138;soft(X+d*8,Y-40,130,'#5a2a3a',.25+m*.45);soft(X-d*14,Y+74,92,'#8a4a5e',.42*(o.bags??1));ink(`M${X-d*96},${Y+70}Q${X-d*20},${Y+112} ${X+d*70},${Y+74}`,7,'rgba(120,58,70,.55)',{min:.1});soft(X+d*20,Y+150,110,'#e88a86',.22);if(o.red)soft(X,Y,170,'#d0304a',.35*o.red);
  seed(31+d);if(m>.6)for(let i=0;i<6;i++){const x=X+rr(-70,76),l=rr(60,240)*(m-.4);taper(`M${x},${Y+60}q${rr(-9,9)},${l*.5} ${rr(-12,12)},${l}`,rr(4,8),'rgba(26,10,22,.75)',.4)}}
 // нос, родинка, губы
 ink('M1010,1394Q1022,1402 1034,1395',5,'#b9786c',{min:.2});circ(1132,1610,7,'#4a2620');circ(706,1290,6,'#4a2620');
 const L=o.lip??0,y=1556;fill(`M944,${y}C970,${y-20} 1000,${y-30} 1012,${y-27}Q1024,${y-20} 1036,${y-27}C1048,${y-30} 1078,${y-20} 1104,${y}C1078,${y+36} 1050,${y+44} 1024,${y+44}C998,${y+44} 970,${y+36} 944,${y}Z`,lin(0,y-30,0,y+44,mix('#c98078','#6e0a20',L),mix('#e4a296','#b5142f',L)));
 if(o.smear){seed(12);for(let i=0;i<16;i++){const a=rr(-14,18),l=rr(80,240)*o.smear;taper(`M${1070},${y+a*.5}Q${1100+l*.5},${y+a-6} ${1080+l},${y+a*1.4-rr(20,90)*o.smear}`,rr(7,18),i%3?'rgba(170,18,44,.5)':'rgba(96,8,28,.45)',.5)}}
 fill(`M1000,${y+20}Q1024,${y+13} 1050,${y+20}Q1024,${y+30} 1000,${y+20}Z`,'rgba(255,225,220,.55)');ink(`M936,${y-2}Q984,${y+7} 1024,${y+2}Q1064,${y+7} 1112,${y-2}`,8,'#3c0e12',{min:.25})});
 for(const t in v.tex)if(/Face_00_SKIN/.test(t))v.tex[t].needsUpdate=true}
// вещи с другого скелета
function wear(v,src,re,map,xf){const bones={};v.scene.traverse(o=>{if(o.isBone)bones[o.name]=o});src.meshes.forEach(o=>{const A=Array.isArray(o.material)?o.material:[o.material];if(!o.isSkinnedMesh||!re.test(A[0].name))return;const M=A.map(m=>{let q;if(m.isOutline){q=new THREE.MeshLambertMaterial({side:THREE.BackSide});OL(q,v.U,'#050308')}else{q=new THREE.MeshLambertMaterial({map,side:2,alphaTest:.5});SH(q,v.U,0)}q.name=m.name;q.isOutline=m.isOutline;return q});const q=new THREE.SkinnedMesh(o.geometry,Array.isArray(o.material)?M:M[0]);const inv=o.skeleton.bones.map((b,i)=>{const d=bones[b.name]||bones.J_Bip_C_Hips;return[d,o.skeleton.boneInverses[i]]});q.bind(new THREE.Skeleton(inv.map(a=>a[0]),inv.map(a=>a[1])),o.bindMatrix);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;v.meshes[0].parent.add(q);v.meshes.push(q)})}
// ===== пацаны и гости =====
const tr=c=>[mix(c,'#000000',.8),mix(c,'#000000',.4),c,mix(c,'#ffffff',.4)].map(hx);
async function guy(o){const v=await load(o.m||'AvatarSample_C',(I,v)=>{const F=find(I,/Face_00_SKIN/),B=find(I,/Body_00/),Tp=find(I,/Tops/),Bt=find(I,/Bottoms/),Ey=find(I,/EyeIris/),Hr=Object.keys(I).filter(k=>/HAIR/.test(k));
  const face=px(F.image,(a,i,x,y)=>{const l=lum(a,i);if(l<.34)for(let j=0;j<3;j++)a[i+j]=hx(o.hair)[j]*(.55+l);else{a[i]*=.985;a[i+1]*=.95;a[i+2]*=.92}},1024);on(face,()=>{for(const d of[-1,1]){soft(512+d*156,602,46,'#7a4a58',.4);if(o.stub)soft(512+d*70,850,110,'#4a3a40',.28)}if(o.stub)soft(512,850,90,'#4a3a40',.3);if(o.buzz){g.save();g.beginPath();g.rect(0,0,1024,610);g.ellipse(512,640,372,318,0,0,7);g.clip('evenodd');g.beginPath();g.moveTo(200,0);g.lineTo(824,0);g.lineTo(824,150);g.lineTo(1024,190);g.lineTo(1024,600);g.lineTo(0,600);g.lineTo(0,190);g.lineTo(200,150);g.clip();rect(0,0,1024,610,mix(o.hair,'#6a5a52',.25));seed(6);for(let i=0;i<900;i++)circ(rr(0,1024),rr(0,610),rr(1,2.2),i%2?mix(o.hair,'#000000',.3):mix(o.hair,'#9a8a80',.4));g.restore()}if(o.cut)ink('M660,520l34,64',7,'#a03a3a',{min:.2});if(o.plast){at(520,690,-12,1,()=>{rect(-60,-15,120,30,'#e8c9a4');rect(-16,-13,32,26,'#d8b48c')})}});
  const re=(im,q,st)=>{const c=px(im,(a,i)=>{const l=lum(a,i),s=ramp([[0,q[0]],[.1,q[1]],[.24,q[2]],[1,q[3]]],l>.5?.24+l*.06:l);for(let j=0;j<3;j++)a[i+j]=s[j]});on(c,()=>{g.globalCompositeOperation='source-atop';const w=c.width/1024;if(st=='t'){rect(536*w,160*w,62*w,40*w,rgbS(q[2]));for(const y of[78,94,110]){g.fillStyle='#ece6da';g.fillRect(0,y*w,372*w,7*w);g.fillRect(596*w,y*w,428*w,7*w)}}else for(const x of[232,250,268,744,762,780]){g.fillStyle='#ece6da';g.fillRect(x*w,0,8*w,c.height)}});return c};
  const t=Tp&&re(Tp.image,tr(o.top),o.stripe?'t':''),b=Bt&&re(Bt.image,tr(o.leg),o.stripe?'b':'');const e=Ey&&px(Ey.image,(a,i)=>{const q=ramp([[0,[10,10,12]],[.35,hx(o.eye||'#54603a')],[1,[215,222,205]]],lum(a,i));for(let j=0;j<3;j++)a[i+j]=q[j]});const H={};Hr.forEach(k=>H[k]=hairTex(I[k].image,[mix(o.hair,'#000000',.5),o.hair,o.hair,mix(o.hair,'#000000',.2),mix(o.hair,'#000000',.5),mix(o.hair,'#ffffff',.35)]));
  return k=>/Face_00_SKIN/.test(k)?face:/Tops/.test(k)?t:/Bottoms/.test(k)?b:/EyeIris/.test(k)?e:H[k]||null});
 reface(v,o.eyeS||.78,.95,.005);adult(v,.86,1.05);
 if(o.buzz)mesh(v,/HAIR/).forEach(q=>q.visible=false);
 const hd=v.humanoid.getRawBoneNode('head');const add=(G,c,p,r,s)=>{const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({color:c,side:2}));SH(m.material,v.U,0);const ot=new THREE.MeshLambertMaterial({side:THREE.BackSide});OL(ot,v.U,'#050308');const q=new THREE.Mesh(G,ot);const H=new THREE.Group();H.add(m,q);H.position.set(...p);if(r)H.rotation.set(...r);if(s)H.scale.set(...s);m.castShadow=true;m.frustumCulled=q.frustumCulled=false;hd.add(H)};const f=v.v0?-1:1;
 if(o.cap){add(new THREE.SphereGeometry(.108,28,14,0,6.284,0,1.62),o.cap,[0,.098,-f*.012],[f*.1,0,0],[.98,.92,1.1]);add(new THREE.CylinderGeometry(.088,.1,.01,24,1,false,-1.3,2.6),o.cap,[0,.098,f*.07],[f*.3,f<0?Math.PI:0,0],[1,1,1.05])}
 mouthKit(v);return v}
const rgbS=a=>`rgb(${a.map(Math.round)})`;
const CH={};window.CH=CH;window.CAST={kit,sample,mo,yawOf,blend,mir,rest,quat,apply,morph,eyes,makeup,dur,BN,MJ,mesh};
const src=await load('AvatarSample_C',()=>()=>null);
for(const[nm,al]of[['girl',0],['ref',1]]){CH[nm]=await girl(al);{const im=mesh(src,/Bottoms/)[0].material;const m0=(Array.isArray(im)?im[0]:im).map;const c=px(m0.image,(a,i)=>{const q=ramp([[0,hx('#08080b')],[.1,hx('#1d1d24')],[.22,hx('#34343d')],[1,hx('#6a6a76')]],lum(a,i));for(let j=0;j<3;j++)a[i+j]=q[j]});wear(CH[nm],src,/Bottoms/,tx(c,m0))}makeup(CH[nm],{});}
const want=window.WANT||['red','blue','green','nast'];const DEF={red:{top:'#a01c30',leg:'#a01c30',hair:'#1b1412',stripe:1,cut:1,eye:'#5a4a30'},blue:{top:'#2a4cae',leg:'#2a4cae',hair:'#3a2f26',buzz:1,stripe:1,stub:1,eye:'#5b6f7a'},green:{top:'#1f8058',leg:'#1f8058',hair:'#14110f',buzz:1,cap:'#1c1c20',stripe:1,plast:1,eye:'#4a4030'},nast:{m:'AvatarSample_A',top:'#c8407e',leg:'#2a2440',hair:'#6e1420',eye:'#4a3a2a',eyeS:.72}};
for(const n of want)CH[n]=await guy(DEF[n]);
// ---------- свет персонажа: всё в координатах кадра ----------
window.lightCh=(v,L={})=>{const U=v.U,n=(u,a)=>u.value.set(...a).normalize();n(U.kd,L.kd||[-.6,.45,.55]);U.key.value.set(L.key||'#ffffff').multiplyScalar(L.kk??1);U.shd.value.set(L.shd||'#7a6090').multiplyScalar(L.sk??1);U.deep.value.set(L.deep||'#2a1c3c');U.rc1.value.set(L.r1||'#000').multiplyScalar(L.rk??1.6);U.rc2.value.set(L.r2||'#000').multiplyScalar(L.rk2??1);n(U.rd1,L.rd1||[1,.25,.1]);n(U.rd2,L.rd2||[-1,.1,.1]);U.th.value=L.th??.1;U.sk.value=L.cast??1;U.rw.value=L.rw??.6;U.hat.value=L.hat??0;U.tint.value.set(L.tint||'#fff').multiplyScalar(L.tk??1);U.ow.value=L.ow??.0011};

// ---------- обратная кинематика: рука/нога в точку мира, ладонь по осям, взгляд ----------
const Q_=THREE.Quaternion,wp_=b=>b.getWorldPosition(V3());
const turn=(b,from,to)=>{const q=new Q_().setFromUnitVectors(from.normalize(),to.normalize()),pq=b.parent.getWorldQuaternion(new Q_());b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));b.updateWorldMatrix(false,true)};
const limb=(v,n,T,o={})=>{const h=v.humanoid,[A,B,C]=n.map(x=>h.getRawBoneNode(x)),pa=wp_(A),pb=wp_(B),pc=wp_(C);T=Array.isArray(T)?V3(...T):T.clone();if(o.w!==undefined)T=pc.clone().lerp(T,cl(o.w));const l1=pa.distanceTo(pb),l2=pb.distanceTo(pc),m=T.clone().sub(pa),d=Math.min(Math.max(m.length(),.08),(l1+l2)*.992);m.normalize();
 const x=(l1*l1+d*d-l2*l2)/(2*d),H=Math.sqrt(Math.max(0,l1*l1-x*x)),p=(o.pole?V3(...o.pole):V3(0,-1,0));p.addScaledVector(m,-p.dot(m)).normalize();const E=pa.clone().addScaledVector(m,x).addScaledVector(p,H),G=pa.clone().addScaledVector(m,d);turn(A,pb.sub(pa),E.sub(pa));const b2=wp_(B);turn(B,wp_(C).sub(b2),G.sub(b2))};
const IK={
 // F — куда смотрят пальцы, N — куда смотрит ладонь (мир)
 hand(v,s,T,o={}){limb(v,[s+'UpperArm',s+'LowerArm',s+'Hand'],T,o);if(o.F){const F=V3(...o.F).normalize(),N=V3(...o.N);N.addScaledVector(F,-N.dot(F)).normalize();const f=(v.v0?1:-1)*(s=='right'?1:-1),X=F.multiplyScalar(f),Y=N.negate(),Z=V3().crossVectors(X,Y),q=new Q_().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)),b=v.humanoid.getRawBoneNode(s+'Hand');const t=b.parent.getWorldQuaternion(new Q_()).invert().multiply(q);b.quaternion.slerp(t,o.w===undefined?1:cl(o.w));b.updateWorldMatrix(false,true)}},
 foot(v,s,T,o={}){limb(v,[s+'UpperLeg',s+'LowerLeg',s+'Foot'],T,o)},
 look(v,T,k=.55){const h=v.humanoid.getRawBoneNode('head'),f=v.v0?-1:1,E=h.localToWorld(V3(0,.07,.06*f)),W=(Array.isArray(T)?V3(...T):T).clone().sub(E).normalize();const l=()=>{const q=h.getWorldQuaternion(new Q_()).invert();const d=W.clone().applyQuaternion(q);return[Math.atan2(d.x*f,d.z*f),Math.asin(cl(d.y,-1,1))]};let[a,b]=l();const y=cl(a*k,-.7,.7),p=cl(b*k,-.45,.45);h.quaternion.multiply(new Q_().setFromEuler(E3.set(-p*f,y,0,'YXZ')));h.updateWorldMatrix(false,true);[a,b]=l();return[cl(a/D2/11,-1.7,1.7),cl(b/D2/9,-1.3,1.3)]}};
const pigs=(v,dt,wind,reset)=>{if(!v.pig)return;const h=v.humanoid.getRawBoneNode('head');for(const g of v.pig){const R=h.localToWorld(g.b.clone().addScaledVector(g.r,.15));if(reset){g.x.copy(R);g.u.set(0,0,0)}else{const n=Math.max(1,Math.ceil(dt/.008)),e=dt/n,W=V3(...(wind||[0,0,0])).multiplyScalar(2.2);const x0=g.R0||R;for(let i=1;i<=n;i++){const r=x0.clone().lerp(R,i/n),a=r.sub(g.x).multiplyScalar(330).addScaledVector(g.u,-9).addScaledVector(W,9);a.y-=2;g.u.addScaledVector(a,e);g.x.addScaledVector(g.u,e)}}g.R0=R.clone();
 const l=h.worldToLocal(g.x.clone()).sub(g.b).normalize(),an=g.r.angleTo(l),q=new Q_().setFromUnitVectors(g.r,l);if(an>.62)q.slerp(new Q_(),1-.62/an);g.P.quaternion.copy(q)}};
// ---------- массовка: копии скелета с другой одеждой ----------
const EXD={g1:['red',[0,.08,.55],[0,.5,2.2]],g2:['red',[2.2,.55,1.25],[0,.8,3.4]],g3:['blue',[0,.05,1.6]],g4:['blue',[2.6,.7,.75]],g5:['green',[0,.05,.42]],g6:['green',[-1.3,.6,1]],g7:['red',[1.3,.75,1.05],[0,.3,.7]],n1:['nast',[2.7,.7,1.05],[.5,1.1,3.6]],n2:['nast',[0,.05,.35],[0,.1,.35]],n3:['nast',[1.2,.8,1.15],[.35,.7,1.6]],n4:['nast',[0,.12,1.5],[3.6,1.2,1.5]],b1:['nast',[2.4,.35,.6],[0,.05,1]],b2:['nast',[.4,.4,.5],[0,.05,1]]};
const exs={};const extra=(ty,i)=>{const k=ty+'#'+i;if(exs[k])return exs[k];const[sn,hv,hh]=EXD[ty],S=CH[sn],sc=SKC(S.scene),e={sn,src:S,scene:sc,v0:S.v0,U:S.U,meshes:[],pairs:[]};const names={};for(const b of[...BN,'head','leftHand','rightHand','upperChest','jaw','leftEye','rightEye']){const r=S.humanoid.getRawBoneNode(b);if(r)names[b]=r.name}
 const A=[],B=[];S.scene.traverse(o=>A.push(o));sc.traverse(o=>B.push(o));const by={};B.forEach(o=>by[o.name]=by[o.name]||o);const hum=new Set();S.humanoid.humanBones&&Object.values(S.humanoid.humanBones).forEach(b=>b&&b.node&&hum.add(b.node));A.forEach((o,j)=>{if(hum.has(o))e.pairs.push([o,B[j]])});
 e.humanoid={getRawBoneNode:b=>by[names[b]||S.humanoid.getRawBoneNode(b)?.name]};const cache=new Map();const ba=/^b/.test(ty);
 sc.traverse(o=>{if(!o.isMesh)return;const mm=Array.isArray(o.material)?o.material:[o.material],nn=mm.map(m=>{const h=/Tops|Bottoms|Shoes|Skirt|Onepiece/.test(m.name)?hv:/HAIR/.test(m.name)?hh:0;if(!h||m.isOutline||m.side===THREE.BackSide)return m;if(!cache.has(m)){const q=new THREE.MeshLambertMaterial({map:m.map,alphaTest:m.alphaTest,side:m.side,transparent:m.transparent});q.name=m.name;SH(q,S.U,kindOf(m.name),h);cache.set(m,q)}return cache.get(m)});o.material=Array.isArray(o.material)?nn:nn[0];o.frustumCulled=false;e.meshes.push(o)});
 if(ba){const f=S.v0?-1:1,ad=(b,G,c,p,r=[0,0,0],s=[1,1,1])=>{const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({color:c,side:2}));SH(m.material,S.U,0);const ot=new THREE.MeshLambertMaterial({side:THREE.BackSide});OL(ot,S.U,'#050308');const q=new THREE.Mesh(G,ot),H=new THREE.Group();H.add(m,q);H.position.set(...p);H.rotation.set(...r);H.scale.set(...s);m.castShadow=true;e.humanoid.getRawBoneNode(b).add(H)};
  const c=ty=='b1'?'#d8d0c0':'#a83040';ad('head',new THREE.SphereGeometry(.125,24,16,0,6.284,0,2.0),c,[0,.085,-.016*f],[-.45*f,0,0],[1,1.06,1.02]);ad('head',new THREE.ConeGeometry(.03,.07,8),c,[0,-.03,.062*f],[.3,0,0]);ad('hips',new THREE.CylinderGeometry(.15,.27,.62,20,1,true),ty=='b1'?'#4a3a5a':'#5a4030',[0,-.22,0]);ad('upperChest',new THREE.SphereGeometry(.17,20,14),ty=='b1'?'#5a6a8a':'#7a4a3a',[0,-.04,0],[0,0,0],[1.15,1.35,.95]);e.scale=.93}
 return exs[k]=e};
// q: {x, p, ry, S, o, m, hold}
const poseEx=(e,q)=>{const v=e.src,sv=e.pairs.map(([a])=>[a.quaternion.clone(),a.position.clone()]);apply(v,q.S||rest(),q.o||{});v.humanoid.update();for(const[a,b]of e.pairs){b.quaternion.copy(a.quaternion);b.position.copy(a.position)}e.pairs.forEach(([a],i)=>{a.quaternion.copy(sv[i][0]);a.position.copy(sv[i][1])});e.scene.position.set(...q.p);e.scene.rotation.set(0,(e.v0?Math.PI:0)+(q.ry||0)*D2,0);e.scene.scale.setScalar((q.s||1)*(e.scale||1));e.scene.updateMatrixWorld(true);morph(e,q.m||{});if(q.ik)q.ik(e,q)};
Object.assign(window.CAST,{IK,pigs,extra,poseEx,EXD});
