import * as THREE from 'three';window.THREE=THREE;await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));await import('./cast.js');
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(2000,1400);R.domElement.id='out';document.body.append(R.domElement);R.autoClear=false;R.setClearColor('#8a8290');R.clear();R.setScissorTest(true);
const s=new THREE.Scene();s.add(new THREE.AmbientLight('#fff',1));
const V=(v,x,y,w,h,p,l,f,L)=>{const c=new THREE.PerspectiveCamera(f,w/h,.05,20);c.position.set(...p);c.lookAt(...l);lightCh(v,L);R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);s.add(v.scene);v.humanoid.update();R.render(s,c);s.remove(v.scene)};
const G=CH.girl,A=CAST;const Lw={cast:0,shd:'#a88a94',deep:'#4a3a4c'};const hd=()=>{G.scene.updateMatrixWorld(true);return G.humanoid.getRawBoneNode('head').getWorldPosition(new THREE.Vector3())};
if(window.MODE!=='m'){A.apply(G,A.mo('91_30',2,{lock:1}));A.morph(G,{EYE_CLOSE:.2,EYE_ANGRY:.3,BRW_ANGRY:.25,MTH_DOWN:.3});G.update(0);let h=hd();
V(G,0,0,600,1400,[h.x+.6,.95,h.z+4.2],[h.x,.8,h.z],24,Lw);V(G,600,700,700,700,[h.x,h.y+.06,h.z+1.05],[h.x,h.y+.07,h.z],26,Lw);
A.makeup(G,{masc:1,lip:1,smear:.6,red:.4});A.morph(G,{EYE_CLOSE:.3,MTH_A:.35,BRW_SORROW:.4});V(G,600,0,700,700,[h.x+.75,h.y-.12,h.z+.75],[h.x,h.y+.05,h.z],27,{kd:[-.9,.1,-.1],key:'#ff6a4a',kk:1.1,shd:'#3a2450',deep:'#0a0614',r1:'#5ad0ff',r2:'#ff3a6a'});
let i=0;for(const n of['red','blue','green']){const v=CH[n];A.apply(v,A.mo('91_33',1+i,{lock:1}));A.morph(v,{BRW_ANGRY:.5,EYE_ANGRY:.4,EYE_CLOSE:.1});v.update(0);v.scene.updateMatrixWorld(true);const q=v.humanoid.getRawBoneNode('head').getWorldPosition(new THREE.Vector3());V(v,1300+i*233,0,233,700,[q.x,1,q.z+4.6],[q.x,.86,q.z],24,Lw);V(v,1300+i*233,700,233,700,[q.x+.2,q.y+.03,q.z+1.15],[q.x,q.y+.03,q.z],38,Lw);i++}}
window.READY=1;
