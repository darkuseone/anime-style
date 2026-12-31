// Предметы и жидкости, которые трогает герой: рисуются тем же тушевым шейдером, что и сам герой
import * as THREE from 'three';import{SH,OL}from'./toon.js';
const V=(...a)=>new THREE.Vector3(...a);
// предмет в руке: свет берёт у персонажа, складок и кожи нет, блик острый
export const toon=(v,G,c,o={})=>{const U={...v.U,gls:{value:o.gls??1},jA:{value:new THREE.Vector4(0,0,0,0)},wet:{value:0}},H=new THREE.Group(),a=new THREE.Mesh(G,new THREE.MeshLambertMaterial({color:c,map:o.map||null,side:o.side||0})),b=new THREE.Mesh(G,new THREE.MeshLambertMaterial({side:1}));SH(a.material,U,0);OL(b.material,U,o.oc||'#0a0508',o.ow??.8);a.frustumCulled=b.frustumCulled=false;a.castShadow=true;a.receiveShadow=true;a.layers.enable(2);H.add(a,b);return H};
const lathe=(P,n=22)=>new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),n);
// помада: чёрный футляр, золотое кольцо, скошенный стержень. Кончик — в точке y=LIPL
export const LIPL=.0515;
export const lipstick=v=>{const H=new THREE.Group();H.add(toon(v,lathe([[0,0],[.0066,0],[.0070,.0006],[.0070,.0225],[.0066,.0232]]),'#16121c'));H.add(toon(v,lathe([[.0060,.0225],[.0061,.0335],[.0057,.0342],[.0040,.0342]]),'#e0a83a'));
 const G=lathe([[.0044,.0335],[.0045,.0430],[.0040,.0452],[.0026,.0470],[0,.0476]],24),p=G.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.040)p.setY(i,y+(p.getX(i)+.0022)*.95*Math.min(1,(y-.040)/.004))}G.computeVertexNormals();H.add(toon(v,G,'#c0102e'));return H};
// оси головы: x — влево от героя, y — вверх, z — из лица
export const headAxes=v=>{const h=v.humanoid.getRawBoneNode('head'),q=h.getWorldQuaternion(new THREE.Quaternion),f=v.v0?-1:1;const X=V(f,0,0).applyQuaternion(q),Y=V(0,1,0).applyQuaternion(q),Z=V(0,0,f).applyQuaternion(q);return{X,Y,Z,d:(x,y,z)=>V().addScaledVector(X,x).addScaledVector(Y,y).addScaledVector(Z,z)}};
// ---------- вода ----------
const WM=(()=>{const m=new THREE.ShaderMaterial({side:2,uniforms:{},vertexShader:`varying vec3 n,p;
 void main(){vec4 q=vec4(position,1.);vec3 k=normal;
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;k=mat3(instanceMatrix)*k;
 #endif
 vec4 e=modelViewMatrix*q;p=e.xyz;n=normalize(normalMatrix*k);gl_Position=projectionMatrix*e;}`,fragmentShader:`varying vec3 n,p;void main(){vec3 N=normalize(n),V=normalize(-p);if(dot(N,V)<0.)N=-N;float f=1.-dot(N,V),l=dot(N,normalize(vec3(-.4,.8,.45)));float w=fwidth(f);
 vec3 c=mix(vec3(.10,.38,.46),vec3(.34,.80,.86),smoothstep(-.12,-.06,l));c=mix(c,vec3(.55,.92,.95),smoothstep(.62,.66,l));c=mix(c,vec3(1.12),smoothstep(.90,.93,dot(N,normalize(normalize(vec3(-.4,.8,.45))+V))));
 c=mix(c,vec3(.006,.025,.045),smoothstep(.70-w,.74+w,f));gl_FragColor=vec4(c,1.);}`});return m})();
const tube=(P,r,n=7)=>{const Vv=[],N=[],I=[],m=P.length;for(let i=0;i<m;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(m-1,i+1)],t=b.clone().sub(a).normalize();let s=V().crossVectors(t,V(.31,.2,.93)).normalize();const u=V().crossVectors(t,s);for(let k=0;k<n;k++){const q=k/n*6.2832,d=s.clone().multiplyScalar(Math.cos(q)).addScaledVector(u,Math.sin(q));N.push(d.x,d.y,d.z);Vv.push(P[i].x+d.x*r[i],P[i].y+d.y*r[i],P[i].z+d.z*r[i])}}for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;I.push(a,b,a+n,b,b+n,a+n)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(Vv,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);return G};
const DG=(()=>{const P=[];for(let i=0;i<=12;i++){const t=i/12;P.push([Math.sin(Math.PI*t)*(1-t*.62)*1.0+1e-4,(t-.35)*3])}return lathe(P,10)})();
let DM,pool=[];
// брызги. src(k) — откуда летят в момент k; list: {t0,o:смещение,v:скорость,r}. floor — где капля разбивается
export const splash=(add,sc,s,o)=>{const g=9.8;if(!DM){DM=new THREE.InstancedMesh(DG,WM,420);DM.frustumCulled=false}pool.forEach(m=>m.geometry.dispose());pool=[];const D=[];
 for(const q of o.drops){const k=s-q.t0;if(k<0||k>(q.life||1.2))continue;const p=V(q.p[0]+q.v[0]*k,q.p[1]+q.v[1]*k-g/2*k*k,q.p[2]+q.v[2]*k),w=V(q.v[0],q.v[1]-g*k,q.v[2]);if(p.y<(o.floor??-9))continue;D.push([p,w,q.r])}
 // язык воды: частицы, пущенные друг за другом, нить между ними рвётся на капли
 for(const q of o.tongues||[]){const P=[],R=[];const n=12;for(let i=0;i<n;i++){const t0=q.t0+i/n*q.du,k=s-t0;if(k<0)continue;const e=1-i/n*.55,wb=Math.sin(i*1.7+q.t0*40+s*18)*.0035;P.push(V(q.p[0]+q.v[0]*e*k+wb,q.p[1]+q.v[1]*e*k-g/2*k*k+wb,q.p[2]+q.v[2]*e*k-wb));R.push(q.r*Math.sin(Math.PI*Math.min(1,(i+.6)/n))*(1.1-i/n*.3)*Math.max(0,1-k/(q.life||.55))*(1+.35*Math.sin(i*2.3+q.t0*9)))}
  if(P.length>2&&Math.max(...R)>.0006){const m=new THREE.Mesh(tube(P,R),WM);m.frustumCulled=false;sc.scene.add(m);add.push(m);pool.push(m)}}
 for(const q of o.strands||[]){const m=new THREE.Mesh(tube(q.P.map(a=>V(...a)),q.R),WM);m.frustumCulled=false;sc.scene.add(m);add.push(m);pool.push(m)}
 const M=new THREE.Matrix4,Q=new THREE.Quaternion,U=V(0,-1,0);for(let i=0;i<420;i++){const d=D[i];if(!d){M.makeScale(0,0,0);M.setPosition(0,-9,0)}else{const sp=d[1].length(),e=1+Math.min(1.6,sp*.28);Q.setFromUnitVectors(U,d[1].clone().normalize());M.compose(d[0],Q,V(d[2]/Math.sqrt(e),d[2]*e*.62,d[2]/Math.sqrt(e)))}DM.setMatrixAt(i,M)}DM.instanceMatrix.needsUpdate=true;sc.scene.add(DM);add.push(DM)};
// струя из крана: дрожит, книзу тоньше
export const stream=(a,b,r,s)=>{const P=[],R=[];for(let i=0;i<=14;i++){const t=i/14;P.push([a[0]+(b[0]-a[0])*t+Math.sin(t*9-s*31)*.0016*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+Math.cos(t*8-s*27)*.0016*t]);R.push(r*(1.1-.35*t+.16*Math.sin(t*13-s*38)))}return{P,R}};
Object.assign(window,{P3D:{toon,lipstick,LIPL,headAxes,splash,stream}});
