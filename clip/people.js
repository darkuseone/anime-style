// Фигуры: скелет из ломаных + одежда лентами. Углы в градусах от вертикали вниз, + вправо.
const J=(p,a,l)=>[p[0]+Math.sin(a*D2)*l,p[1]+Math.cos(a*D2)*l];
function curve(a,b,c,n=22){const o=[];for(let i=0;i<=n;i++){const t=i/n;if(t<.5){const u=t*2;const k=cl((u-.72)/.28);const x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u);o.push([lerp(x,lerp(b[0],(a[0]+c[0])/2,.07),k),lerp(y,lerp(b[1],(a[1]+c[1])/2,.07),k)])}else{const u=t*2-1,k=1-cl(u/.28);const x=lerp(b[0],c[0],u),y=lerp(b[1],c[1],u);o.push([lerp(x,lerp(b[0],(a[0]+c[0])/2,.07),k),lerp(y,lerp(b[1],(a[1]+c[1])/2,.07),k)])}}return o}
function tube(pts,w0,w1,w2,cA,cB,o={}){const wf=s=>s<.5?lerp(w0,w1,s*2):lerp(w1,w2,s*2-1),p=ribbon(pts,wf),e=pts.at(-1),a=pts[0];
 g.save();g.lineJoin='round';g.strokeStyle='#1a0c18';g.lineWidth=o.lw??8;const n0=o.cap?Math.round(pts.length*.2):0;g.stroke(n0?ribbon(pts.slice(n0),s=>wf((s*(pts.length-1-n0)+n0)/(pts.length-1))):p);g.restore();
 g.fillStyle=lin(Math.min(a[0],e[0])-w1/2,0,Math.max(a[0],e[0])+w1/2,0,cA,cB);g.fill(p);if(o.cap){g.beginPath();g.arc(a[0],a[1],w0/2,0,7);g.fill()}
 g.save();g.clip(p);const mv=k=>pts.map((q,i)=>{const s=i/(pts.length-1),A=pts[Math.max(0,i-1)],B=pts[Math.min(pts.length-1,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],m=Math.hypot(dx,dy)||1,W=wf(s)*k;return`${i?'L':'M'}${q[0]-dy/m*W},${q[1]+dx/m*W}`}).join('');
  stripe(mv(-.38),w1*.42,rgba(o.sh||'#1a0820',.38));if(o.str){stripe(mv(.2),w1*.085,o.str);stripe(mv(.34),w1*.085,o.str)}
  seed(o.sd||4);for(let i=0;i<(o.f??5);i++){const q=pts[Math.floor((.36+R()*.6)*(pts.length-1))],W=w1*.5;ink(`M${q[0]-W},${q[1]+rr(-14,14)}q${W*.8},${rr(8,24)} ${W*rr(.9,1.5)},${rr(-10,10)}`,6,rgba(o.sh||'#1a0820',.7))}g.restore()}
function shoe(p,a,d,c,w=1){at(p[0],p[1],a,[d*w,w],()=>{const q='M-30,-26C-34,0 -36,20 -34,34H86C92,14 70,2 44,-4L26,-30Z';fill(q,lin(0,-30,0,30,c,mix(c,'#000000',.45)));fill('M-36,24H90C92,40 86,46 78,46H-32C-38,44 -38,34 -36,24Z','#f4f0ea');fill('M-36,36H90C90,44 86,46 78,46H-32C-37,44 -37,40 -36,36Z','#b0a4b4');outline(q,7,'#1a0c18');outline('M-36,24H90C92,40 86,46 78,46H-32C-38,44 -38,34 -36,24Z',6,'#1a0c18');ink('M14,-14L38,-2',5,'#fff');ink('M22,-20L46,-6',5,'#fff')})}
function handS(p,a,sk,d=1,fist=1,nail){at(p[0],p[1],a,[d,1],()=>{if(fist){const q='M-22,-8C-26,20 -22,44 0,48C22,48 28,28 24,-6Z';fill(q,lin(-24,0,24,0,mix(sk,'#ffffff',.12),mix(sk,'#803050',.35)));outline(q,7,'#1a0c18');for(let i=0;i<3;i++)ink(`M${-12+i*12},26v18`,4,'#6a2c3c')}else{[[-20,14,-34,40,13],[-13,34,-20,78,12],[-2,38,-2,88,12],[9,36,16,82,12],[18,28,32,66,11]].forEach(([x,y,X,Y,w])=>{limb(`M${x*.6},${y*.4}L${X},${Y}`,w,sk);if(nail)circ(X,Y+3,5,nail,7)});fill('M-20,-10C-26,20 -20,44 0,46C20,44 26,20 20,-10Z',sk)}})}
// o: kind, x,y бедро; pose{lean,head,aL:[плечо,локоть],aR,lL:[бедро,колено],lR}, F лицо
const POSES={stand:{lean:0,aL:[-9,-4],aR:[9,4],lL:[-6,-3],lR:[6,3]},
 squat:{lean:6,dy:250,aL:[-38,34],aR:[40,-36],lL:[-104,18],lR:[104,-18]},
 lean:{lean:-7,aL:[-20,30],aR:[22,-60],lL:[-3,-3],lR:[14,-8]},
 up:{lean:3,aL:[-158,-172],aR:[150,176],lL:[-10,-4],lR:[12,4]},
 sit:{lean:0,dy:220,aL:[-18,24],aR:[20,-26],lL:[-66,8],lR:[62,-6]}};
const runP=(ph,k=1)=>{const s=Math.sin(ph*6.283),c=Math.cos(ph*6.283);return{lean:15*k,dy:-Math.abs(c)*36,head:-6,aL:[s*62,s*62+72],aR:[-s*62,-s*62+72],lL:[-s*56+10,-s*56-34-30*c],lR:[s*56+10,s*56-34+30*c]}};
const danceP=(t,i=0)=>{const a=Math.sin(t*6.283+i),b=Math.cos(t*6.283+i*1.3);return{lean:a*9,dy:Math.abs(b)*26,head:a*-12,aL:[-140+a*30,-176+b*34],aR:[142+b*28,174+a*36],lL:[-14+a*9,-6-a*6],lR:[14+a*9,8-b*6]}};
const mixP=(A,B,t)=>{const o={};for(const k of['lean','dy','head'])o[k]=lerp(A[k]||0,B[k]||0,t);for(const k of['aL','aR','lL','lR'])o[k]=A[k].map((v,i)=>lerp(v,B[k][i],t));return o};
const FIT={girl:{top:['#4a4460','#15111f'],leg:['#6f94c8','#28406e'],shoe:'#d8d4e0',sk:'#ffd0ba',W:.9},
 red:{top:['#a01c38','#4a0a20'],leg:['#a01c38','#4a0a20'],shoe:'#e8e8f0',sk:'#e8b498',str:'#ffe9e0',W:1.16},
 blue:{top:['#2458b8','#101f5a'],leg:['#2458b8','#101f5a'],shoe:'#20202c',sk:'#ecbca0',str:'#e8f2ff',W:1.05},
 green:{top:['#1c7a58','#083a34'],leg:['#24242e','#101018'],shoe:'#e8e8f0',sk:'#dca688',str:'#eafff0',W:1.24}};
function person(o){const P=o.pose||POSES.stand,ft=typeof o.fit==='string'?FIT[o.fit]:o.fit,W=ft.W||1,girl=o.kind==='girl',hip=[o.x||0,(o.y||0)+(P.dy||0)],k=girl?1:1.04;
 g.save();if(o.s){g.translate(hip[0],o.y||0);g.scale(o.s*(o.flip?-1:1),o.s);g.translate(-hip[0],-(o.y||0))}
 const ch=J(hip,180-P.lean,250*k),nk=J(hip,180-P.lean,312*k),sw=(girl?62:84)*W,la=P.lean;
 const sL=[ch[0]-sw,ch[1]+4],sR=[ch[0]+sw,ch[1]+4];const HR=(P.head||0)+la*.4;
 const leg=(a,d)=>{const h=[hip[0]+d*36*W,hip[1]-6],kn=J(h,a[0],228*k),f=J(kn,a[1],240*k);shoe([f[0],f[1]+(girl?2:0)],-a[1]*.6,a[2]??(Math.abs(a[0])>60?d:(P.lean>8?1:d)),ft.shoe,.94);
   girl?tube(curve(h,kn,f),92,100,128,...ft.leg,{sd:9+d,f:8,cap:1,sh:'#0c1238'}):tube(curve(h,kn,f),94*W,88*W,72*W,...ft.leg,{str:ft.str,sd:9+d,cap:1})};
 const arm=(s,a,d)=>{const e=J(s,a[0],168*k),w=J(e,a[1],158*k);handS(w,-a[1],ft.sk,d,a[2]?0:1,girl&&'#15101c');
   if(girl){tube(curve(s,e,w),44,38,30,'#ffd8c4','#e09a8e',{cap:1,f:0,sh:'#9a4060',lw:8});tube([s,J(s,a[0],40),J(s,a[0],78)],66,66,62,...ft.top,{cap:1,f:1});if(!o.nob){const b=J(e,a[1],128);ring(b[0],b[1],15,7,'#ff3a78',9)}}
   else tube(curve(s,e,w),74*W,68*W,56*W,...ft.top,{str:ft.str,cap:1,sd:14+d})};
 const h=()=>at(nk[0],nk[1]-(girl?72:78)+(P.hy||0),HR,girl?.5:.5,()=>{if(o.head)o.head();else if(girl)o.back?headBack(o.F):frontHead(o.F);else guyHead(o.F||{},ft)});
 if(girl&&!o.back)at(nk[0],nk[1]-72+(P.hy||0),HR,.5,()=>backHair(o.F));
 arm(sL,P.aL,-1);leg(P.lL,-1);leg(P.lR,1);
 // шея, корпус
 tube([nk,J(nk,180,0),[ch[0],ch[1]+10]].map((q,i)=>i==1?[nk[0],(nk[1]+ch[1])/2]:q),girl?50:78,girl?46:80,girl?60:90,ft.sk,mix(ft.sk,'#803050',.4),{f:0,lw:7});
 const hw=(girl?60:80)*W;const T=`M${ch[0]-26},${ch[1]-22}C${ch[0]-60},${ch[1]-14} ${sL[0]},${sL[1]-24} ${sL[0]-12},${sL[1]+10}C${sL[0]+10},${sL[1]+80} ${hip[0]-hw},${hip[1]-120} ${hip[0]-hw-6},${hip[1]+(girl?-26:16)}Q${hip[0]},${hip[1]+(girl?-8:34)} ${hip[0]+hw+6},${hip[1]+(girl?-26:16)}C${hip[0]+hw},${hip[1]-120} ${sR[0]-10},${sR[1]+80} ${sR[0]+12},${sR[1]+10}C${sR[0]},${sR[1]-24} ${ch[0]+60},${ch[1]-14} ${ch[0]+26},${ch[1]-22}Z`;
 if(girl){tube([[hip[0],hip[1]-60],[hip[0],hip[1]-30],[hip[0],hip[1]+20]],122*W,130*W,150*W,...ft.leg,{f:3});stripe(`M${hip[0]-66},${hip[1]-20}Q${hip[0]},${hip[1]-6} ${hip[0]+66},${hip[1]-20}`,16,'#1a141e');stripe(`M${hip[0]-60},${hip[1]-14}Q${hip[0]-30},${hip[1]+70} ${hip[0]+20},${hip[1]-6}`,4,'#d8e0f0')}
 fill(T,lin(sL[0],0,sR[0],0,...ft.top));clip(T,()=>{seed(21);for(let i=0;i<6;i++)ink(`M${hip[0]+rr(-90,90)},${ch[1]+rr(60,190)}q${rr(-30,30)},30 ${rr(-70,70)},${rr(30,70)}`,7,rgba('#08040c',.6));
  fill(`M${ch[0]+18},${ch[1]-40}L${ch[0]+160},${ch[1]-40}V${hip[1]+60}H${hip[0]+34}Z`,rgba('#08040c',.28));
  if(girl){if(!o.back)at((ch[0]+hip[0])/2,ch[1]+112,la,1,()=>flames('ТРЭШЕР',0,0,31,o.F?.t||0))}
  else{ink(`M${ch[0]},${ch[1]-20}L${hip[0]},${hip[1]+30}`,8,'#e8e0e8',{min:.8});fill(`M${ch[0]-50},${ch[1]-34}L${ch[0]},${ch[1]+26}L${ch[0]+50},${ch[1]-34}L${ch[0]+64},${ch[1]-14}L${ch[0]},${ch[1]+56}L${ch[0]-64},${ch[1]-14}Z`,mix(ft.top[0],'#ffffff',.18));if(ft.gold!==0){g.strokeStyle='#ffd257';g.lineWidth=6;g.setLineDash([9,5]);g.beginPath();g.arc(ch[0],ch[1]-14,40,.25,2.9);g.stroke();g.setLineDash([])}}});
 outline(T,8,'#1a0c18');h();arm(sR,P.aR,1);if(o.over)o.over(nk,ch,hip);g.restore()}
// Затылок героини
function headBack(F0={}){const F={...FD,...F0};const wv=wvf(F);for(const d of[-1,1])[[-84,150],[-58,200],[150,190],[-12,250],[124,226],[34,280],[98,262],[70,300]].forEach(([A,L],i)=>{const a=A*D2,cx=Math.cos(a)*d,sy=Math.sin(a);lock(d*122,-232,d*122+cx*L*.7+wv(i,.6),-232+sy*L*.6-50,d*122+cx*L*.95+d*16+wv(i+d*3,1.6),-200+sy*L,48,70+i,{s0:.1,root:'#7a4632',r1:.07,b:(i%2?24:-24),sd:d})});
 fill('M-172,-40C-186,-190 -110,-276 0,-278C110,-276 186,-190 172,-40L150,100H-150Z',lin(0,-280,0,40,'#4a2832','#8c4c44','#f8d98c'));for(let i=0;i<13;i++){const u=i/12*2-1;lock(u*70,-262,u*186+wv(i,.4),0,u*176+wv(i,2),440-Math.abs(u)*50+(i%3)*24,70,40+i,{s0:.12,r1:.14,r2:.34})}
 for(const d of[-1,1])at(d*117,-228,d*34,1,()=>{fill('M-25,-25Q0,-35 25,-25L27,22Q0,32 -27,22Z',lin(-26,0,26,0,'#e02048','#7a0c30'));outline('M-25,-25Q0,-35 25,-25L27,22Q0,32 -27,22Z',6,'#2a0a18')})}
// Гопник: type cap | buzz | hood
function guyHead(F,ft){const y=F.yaw||0,S=y*40,sk=ft.sk,s1=mix(sk,'#8a3048',.42),op=F.open??.5,ty=F.type||'cap';
 for(const d of[-1,1]){const e=d*156-S*.3;fill(`M${e-d*8},-4C${e+d*30},-26 ${e+d*34},40 ${e},64Z`,s1);outline(`M${e-d*8},-4C${e+d*30},-26 ${e+d*34},40 ${e},64`,6,'#1a0c18')}
 const face='M-158,-120C-164,20 -156,90 -132,136C-104,186 -58,226 0,228C58,226 104,186 132,136C156,90 164,20 158,-120C150,-250 -150,-250 -158,-120Z';fill(face,lin(-150,0,160,60,mix(sk,'#ffffff',.14),sk,s1));
 clip(face,()=>{fill(`M200,-260V240H${20+S}C${90+S},170 104,110 112,40C116,0 128,-30 120,-60Z`,rgba('#7a2848',.42));fill('M-200,-260H200V-52C100,-30 -100,-30 -200,-52Z',rgba('#5a1c3c',.45));seed(5);if(F.beard!==0)for(let i=0;i<260;i++){const a=rr(.15,2.99),r=rr(.72,1.02);circ(Math.cos(a)*150*r,70+Math.sin(a)*156*r,1.7,rgba('#2a1420',.55))}soft(S,90,40,'#e05058',.35)});
 outline(face,9,'#1a0c18');
 for(const d of[-1,1]){const x=d*70+S,o=op*22;fill(`M${x-44},14Q${x},${-6-o} ${x+44},12Q${x},${24+o*.4} ${x-44},14Z`,'#f4ece8');clip(`M${x-44},14Q${x},${-6-o} ${x+44},12Q${x},${24+o*.4} ${x-44},14Z`,()=>{const gx=(F.gx||0)*14;circ(x+gx,10+(F.gy||0)*6,17,'#1a1420');circ(x+gx,10+(F.gy||0)*6,14,F.eye||'#6a7a48');circ(x+gx,10+(F.gy||0)*6,7,'#08060c');circ(x+gx-5,4,4,'#fff')});ink(`M${x-48},15Q${x},${-8-o} ${x+48},12`,10,'#1a0c18',{min:.4});ink(`M${x-30},34Q${x},44 ${x+32},32`,5,s1);
  const br=F.brow??-.5;taper(`M${x-d*52},${-14-br*20}Q${x},${-40} ${x+d*58},${-32+br*8}`,24,'#24121c',.35)}
 fill(`M${S*1.3-6},24L${S*1.5+24},92Q${S*1.4},108 ${S*1.4-24},92Z`,rgba('#7a2848',.4));ink(`M${S*1.4-26},92Q${S*1.5+4},112 ${S*1.4+28},90`,8,'#4a1828');if(F.plast)at(S*1.4,58,-8,1,()=>{fill('M-46,-12H46V14H-46Z','#f0d8b8');outline('M-46,-12H46V14H-46Z',5,'#6a4a3a')});
 const m=F.mouth||0,my=150,sm=(F.smile||0)*22;if(m>.05){fill(`M${S-50},${my-sm*.4}Q${S},${my-4} ${S+50},${my-sm*.4}Q${S+20},${my+m*60} ${S},${my+m*60}Q${S-30},${my+m*60} ${S-50},${my-sm*.4}Z`,'#3a0a18');fill(`M${S-42},${my-sm*.3}Q${S},${my} ${S+42},${my-sm*.3}V${my+12}H${S-42}Z`,'#fff4e4');if(F.gold)fill(`M${S+8},${my-2}h16v15h-16z`,'#ffc83a')}else ink(`M${S-46},${my-sm*.5+4}Q${S},${my+4+sm*.4} ${S+50},${my-sm}`,9,'#3a1220');
 if(F.seed)at(S+38,my-2,30,1,()=>{fill('M0,-18C12,-6 12,10 0,18C-12,10 -12,-6 0,-18Z','#1c1620');ink('M-4,-12V12',4,'#f0ece4');ink('M4,-12V12',4,'#f0ece4')});if(F.cig){stripe(`M${S+30},${my}L${S+110},${my+20}`,12,'#f6f0e8');stripe(`M${S+30},${my}L${S+54},${my+6}`,12,'#e09040');circ(S+112,my+20,7,'#ff5a20');soft(S+112,my+20,40,'#ff7a30',.8,'screen')}
 const hat=ty==='cap'?['#3a3644','#14121c']:ty==='hood'?ft.top:['#4a3028','#24161c'];
 if(ty==='cap'){const q=`M-182,-92C-200,-250 -90,-296 ${20+S*.3},-292C150,-290 212,-220 186,-96C100,-130 -100,-130 -182,-92Z`;fill(q,lin(-180,-290,190,-90,...hat));clip(q,()=>{seed(6);for(let i=0;i<34;i++){const v=-200+i*13;ink(`M${v},-300L${v+50},-80`,3,rgba('#8a8498',.35));ink(`M-220,${-300+i*8}H220`,2,rgba('#8a8498',.25))}});outline(q,9,'#1a0c18');const v=`M${-170+S*.4},-104C${-100+S},-150 ${110+S},-150 ${176+S*.4},-104C${130+S},-66 ${-120+S},-66 ${-170+S*.4},-104Z`;fill(v,lin(0,-140,0,-70,'#4a4656','#0e0c14'));outline(v,8,'#1a0c18');circ(20+S*.3,-290,12,hat[0]);}
 else if(ty==='hood'){const q='M-196,120C-260,-120 -190,-330 0,-334C190,-330 260,-120 196,120C176,-60 170,-190 0,-204C-170,-190 -176,-60 -196,120Z';fill(q,lin(-200,-300,200,100,...hat));outline(q,9,'#1a0c18');fill('M-160,-100C-150,-220 150,-220 160,-100C80,-170 -80,-170 -160,-100Z','#1a1018')}
 else{const q='M-166,-60C-176,-210 -110,-262 0,-264C110,-262 176,-210 166,-60C150,-100 140,-130 120,-150C60,-166 -60,-166 -120,-150C-140,-130 -150,-100 -166,-60Z';fill(q,lin(-160,-260,160,-60,...hat));seed(8);for(let i=0;i<150;i++){const x=rr(-140,140),yy=-250+x*x*.004+rr(0,86);ink(`M${x},${yy}l3,10`,2.4,rgba('#0c0608',.7))}outline(q,8,'#1a0c18')}}
