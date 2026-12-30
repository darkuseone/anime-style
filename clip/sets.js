const TH=window.THREE;const scene=()=>{const s=new TH.Scene();return s};
const amb=(s,c1,c2,k)=>{const l=new TH.HemisphereLight(c1,c2,k);s.add(l);return l};
const sun=(s,c,k,p,l,r=6,far=30)=>{const d=new TH.DirectionalLight(c,k);d.position.set(...p);d.target.position.set(...l);d.castShadow=true;const q=d.shadow;q.mapSize.set(2048,2048);Object.assign(q.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far});q.bias=-.0006;q.normalBias=.02;q.radius=3;s.add(d,d.target);return d};
const pt=(s,c,k,x,y,z,d=8,sh=0)=>{const l=new TH.PointLight(c,k,d,1.6);l.position.set(x,y,z);if(sh){l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.004}s.add(l);return l};
// ===== Комната: закат, ковёр, попугай =====
SETS.room=()=>{const s=scene(),L={dir:-1,amb:'#b684b8',key:'#fff6e6',rims:[{c:'#ffb050',x:-7,y:2,b:3},{c:'#7a5aff',x:5,y:1,b:3,a:.5}]};
 amb(s,'#a070c8','#5a2838',1.25);const K=sun(s,'#ff9a48',7.5,[-7,3.9,-1.4],[0,.5,.2],4.5,16);
 const wall=M({map:ct(T.wallpaper(),2.4,1.6)});pl(s,6,2.7,0,1.35,-2.2,wall);pl(s,5,2.7,3,1.35,.3,wall,0,-Math.PI/2);pl(s,6,5,0,0,.3,M({map:ct(T.parquet(),2.4,2)}),-Math.PI/2);pl(s,6,5,0,2.7,.3,'#a88a88',Math.PI/2);
 // стена с окном слева
 const wl=(w,h,y,z)=>{const q=box(s,.16,h,w,-3.05,y,z,wall);return q};wl(1.6,2.7,1.35,-1.45);wl(1.9,2.7,1.35,1.85);wl(1.6,.85,.42,.1);wl(1.6,.3,2.56,.1);
 for(const z of[-.66,.1,.88])box(s,.1,1.6,.06,-3.05,1.62,z,'#f0e4d4');box(s,.1,.06,1.6,-3.05,2.1,.1,'#f0e4d4');box(s,.1,.07,1.6,-3.05,.86,.1,'#f0e4d4');box(s,.34,.05,1.8,-2.9,.84,.1,'#e8dccc');
 // вид из окна
 const [fb,fe]=T.facade(3,12,9,'#a07880',.3);for(const[x,z,w,h]of[[-16,-6,13,10],[-20,6,14,13],[-26,-1,16,9]])pl(s,w,h,x,h/2-6,z,new TH.MeshBasicMaterial({map:ct(tx(768,576,()=>{g.drawImage(fb,0,0,768,576);g.fillStyle='rgba(120,30,60,.45)';g.fillRect(0,0,768,576);g.globalCompositeOperation='screen';g.drawImage(fe,0,0,768,576)}))}),0,Math.PI/2);
 pl(s,90,40,-46,8,0,new TH.MeshBasicMaterial({map:ct(tx(1024,512,(w,h)=>{g.fillStyle=lin(0,0,0,h,'#5a2a6a','#c8385a',[.55,'#ff7a3a'],[.72,'#ffc060'],'#ffe0a0');g.fillRect(0,0,w,h);seed(4);for(let i=0;i<16;i++)soft(rr(0,w),rr(60,330),rr(40,130),'#ff9a6a',.35)})),fog:false}),0,Math.PI/2);
 const sn=new TH.Mesh(new TH.CircleGeometry(3.6,40),emi('#ffe0a0',3.2));sn.position.set(-44,10,1.5);sn.rotation.y=Math.PI/2;s.add(sn);
 // тюль и шторы
 const cur=(z,c,d)=>{const G=new TH.PlaneGeometry(.75,2.3,24,1),P=G.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,Math.sin(P.getX(i)*26)*.05);G.computeVertexNormals();const m=new TH.Mesh(G,M({color:c,side:2,transparent:d,opacity:d?.45:1}));m.position.set(-2.84,1.5,z);m.rotation.y=Math.PI/2;m.castShadow=!d;s.add(m)};cur(-.95,'#a02a48');cur(1.12,'#a02a48');cur(-.5,'#ffe8d0',1);
 const cn=cyl(s,.02,.02,2.6,-2.84,2.62,.1,'#c89a4a');cn.rotation.x=Math.PI/2;
 // ковёр на стене и на полу
 pl(s,2.9,1.75,-.7,1.62,-2.17,M({map:T.carpet()}));pl(s,2.7,1.8,-.2,.012,.9,M({map:tx(700,500,()=>{g.drawImage(T.carpet(),0,0,700,500);g.fillStyle='rgba(20,40,110,.35)';g.fillRect(0,0,700,500)})}),-Math.PI/2);
 // кровать
 box(s,2.1,.34,1.1,-.9,.2,-1.55,'#6a3a26');box(s,2.04,.2,1.04,-.9,.44,-1.55,'#e8d8d0');box(s,.09,.95,1.12,-1.98,.5,-1.55,'#7a4428');const pw=box(s,.5,.16,.7,-1.6,.6,-1.55,'#fff0ec');pw.rotation.z=.12;
 {const G=new TH.PlaneGeometry(1.5,1.3,40,30),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setZ(i,.06*Math.sin(x*9+y*4)+.05*Math.cos(y*11-x*3)-(Math.abs(y)>.5?(Math.abs(y)-.5)*1.6:0))}G.computeVertexNormals();const m=new TH.Mesh(G,M({side:2,map:tx(512,512,(w,h)=>{rect(0,0,w,h,'#c83a5a');for(let j=0;j<8;j++)for(let i=0;i<8;i++){rect(i*64,j*64,64,64,(i+j)%2?'#e8a04a':'#a82a50');circ(i*64+32,j*64+32,18,(i+j)%2?'#a82a50':'#ffd890');circ(i*64+32,j*64+32,8,'#3a5aa0')}})}));m.rotation.x=-Math.PI/2;m.position.set(-.5,.66,-1.5);m.castShadow=m.receiveShadow=true;s.add(m)}
 // табуретка, будильник, банка, стакан
 box(s,.42,.04,.42,.5,.5,-1.7,'#b87a48');for(const a of[-1,1])for(const b of[-1,1])box(s,.04,.5,.04,.5+a*.16,.25,-1.7+b*.16,'#8a5230');
 const al=new TH.Group();al.position.set(.42,.62,-1.62);s.add(al);const face=tx(256,256,()=>{circ(128,128,126,'#e02a48');circ(128,128,106,'#fff8e8');for(let i=0;i<12;i++)at(128,128,i*30,1,()=>rect(-4,-98,8,18,'#2a1020'));text('12',128,58,30,'Russo One','#2a1020');stripe('M128,128L166,176',12,'#2a1020');stripe('M128,128L128,48',8,'#2a1020');circ(128,128,12,'#e02a48')});const cf=cyl(al,.09,.09,.07,0,0,0,'#e02a48',24);cf.rotation.x=Math.PI/2;const fc=new TH.Mesh(new TH.CircleGeometry(.088,32),M({map:face}));fc.position.z=.037;al.add(fc);for(const d of[-1,1]){const b=new TH.Mesh(new TH.SphereGeometry(.042,16,8,0,6.3,0,1.6),M({color:'#ffd060'}));b.position.set(d*.06,.09,0);b.rotation.z=-d*.5;al.add(b)}s.userData.al=al;
 cyl(s,.045,.045,.12,.64,.58,-1.76,M({map:T.jar()}));cyl(s,.047,.047,.03,.64,.655,-1.76,'#ff3a8a');cyl(s,.035,.03,.1,.36,.57,-1.8,M({color:'#a8d8f0',transparent:true,opacity:.5}));
 // клетка с Кешей
 cyl(s,.02,.02,1.25,-2.35,.62,-1.7,'#8a7a6a');cyl(s,.2,.22,.04,-2.35,.02,-1.7,'#5a4a44');cyl(s,.24,.24,.05,-2.35,1.25,-1.7,'#ffd060',20);for(let i=0;i<20;i++){const a=i/20*6.283,q=cable(s,[[-2.35+Math.cos(a)*.23,1.27,-1.7+Math.sin(a)*.23],[-2.35+Math.cos(a)*.23,1.7,-1.7+Math.sin(a)*.23],[-2.35+Math.cos(a)*.12,1.86,-1.7+Math.sin(a)*.12],[-2.35,1.9,-1.7]],.005,'#ffe090');q.castShadow=false}
 // стенка с книгами, телевизор, стол, вещи
 const wd=M({color:'#7a4226'});box(s,.5,2.3,1.7,2.72,1.15,-1.2,wd);pl(s,1.6,.8,2.46,1.55,-1.2,M({map:T.shelf()}),0,-Math.PI/2);pl(s,1.6,.42,2.46,2.05,-1.2,M({map:T.shelf(2)}),0,-Math.PI/2);for(let i=0;i<3;i++){pl(s,.5,.9,2.455,.6,-1.73+i*.53,'#935431',0,-Math.PI/2);cyl(s,.018,.018,.03,2.44,.7,-1.6+i*.53,'#ffd060')}
 for(const[k,x,y,r]of[[0,1.35,1.75,-.04],[1,1.9,1.55,.05],[3,1.02,1.15,.08]]){pl(s,.42,.6,x,y,-2.18,M({map:T.poster(k)}),0,0,r)}pl(s,.5,.7,2.98,1.6,1,M({map:T.poster(2)}),0,-Math.PI/2);
 box(s,1.3,.05,.6,1.6,.74,-1.86,'#a86a3c');for(const d of[-.6,.6])box(s,.05,.72,.5,1.6+d,.37,-1.86,'#7a4428');box(s,.5,.36,.05,1.5,1,-2,'#1a1622');pl(s,.44,.3,1.5,1.01,-1.97,emi('#5a9aff',.8));const ks=['#ffd23f','#ff4a6a','#4ad0ff','#7ad04a','#f4f0e8'];seed(7);for(let i=0;i<9;i++)cyl(s,.03,.03,rr(.08,.2),1.05+i*.13,.82,-1.72+rr(-.06,.1),ks[i%5],10);
 seed(19);for(let i=0;i<13;i++){const G=new TH.SphereGeometry(rr(.1,.2),10,6),P=G.attributes.position;for(let j=0;j<P.count;j++)P.setXYZ(j,P.getX(j)*rr(.8,1.3),P.getY(j)*.22,P.getZ(j)*rr(.8,1.3));G.computeVertexNormals();const m=new TH.Mesh(G,M({color:['#2a5a9a','#e84a6a','#1c1c2c','#ffd04a','#f0ece4','#4a9a6a'][i%6]}));m.position.set(rr(-1.6,2.1),.03,rr(-.6,1.9));m.castShadow=m.receiveShadow=true;s.add(m)}
 for(let i=0;i<6;i++){const m=cyl(s,.035,.035,.24,rr(-2.4,2),.04,rr(-.4,1.8),['#3a8a4a','#7a4a1c','#a8d8f0'][i%3],12);m.rotation.z=1.57;m.rotation.y=rr(0,3)}
 // люстра и гирлянда
 cable(s,[[.4,2.7,0],[.4,2.35,0]],.008,'#2a1a20');for(let i=0;i<5;i++){const a=i/5*6.283;const q=new TH.Mesh(new TH.SphereGeometry(.09,14,10),M({color:'#ffe0b8',emissive:'#5a2a10'}));q.position.set(.4+Math.cos(a)*.24,2.3,Math.sin(a)*.24);s.add(q)}
 for(let i=0;i<30;i++){const q=new TH.Mesh(new TH.SphereGeometry(.018,8,6),emi(['#ff3a6a','#ffd23f','#3af0d0','#6a8aff'][i%4],2.2));q.position.set(-2.1+i*.1,2.55-Math.abs(Math.sin(i*.42))*.13,-2.14);s.add(q)}
 // лучи
 for(let i=0;i<4;i++){const z=-.62+i*.39;for(const o of[0,.13])shaft(s,[-2.95,2.34-o,z],[-2.95,2.34-o,z+.33],[1.9,.02,z+.95],[1.9,.02,z+1.5],'#ff9a50',.085)}
 dust(s,520,-2.8,2.4,.1,2.5,-1.6,1.9,'#ffd090',.011,1.5);dust(s,40,-2.6,2.2,.3,2.3,-.8,2.2,'#ffb070',.05,.3);
 return{scene:s,L,CL:{kd:[-.9,.3,.3],key:'#ffd8b0',kk:1.05,shd:'#8a5a80',deep:'#321a3a',r1:'#ffb878',rd1:[-1,.3,0],rk:1.35},sun:[-44,10,1.5],clear:'#1a0a18',fog:'#5a2430',fogD:.035,tick:(t,f)=>{al.position.x=.42+(f.ring?Math.sin(t*90)*.012:0);al.rotation.z=f.ring?Math.sin(t*70)*.14:0;al.visible=!f.noAl}}};
