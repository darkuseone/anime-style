// Героиня. Все параметры лица анимируемы: поворот, веки, взгляд, рот, помада, тушь, ветер.
const GIRL={sk:'#ffd9c4',sk1:'#f0a898',sk2:'#b8606e',blush:'#ff6a70',ha:['#3a2028','#8a5038','#e2a862','#ffe49a','#fff4c8'],hsh:'#a85a48',lip:'#d8182f',lip2:'#8a0a24',i1:'#101a48',i2:'#2a6ad0',i3:'#6fe0f2',ln:'#2a1020'};
function eyeG(cx,cy,sx,o,F){ // o.open 0..1.2, F.gx,F.gy взгляд
 g.save();g.translate(cx,cy);g.scale(sx*1.17,1.17);const op=cl(o,0,1.25),pk=lerp(20,-36,op),ic=lerp(20,10,op),oc=lerp(16,-6,op),lo=31;
 const up=`M-44,${ic+6}C-34,${pk+12} -14,${pk} 6,${pk}C28,${pk} 42,${pk+14} 50,${oc}`,lw=`C46,${lo-8} 28,${lo} 4,${lo}C-20,${lo} -36,${lo-6} -44,${ic+6}Z`;
 // тени на веке
 g.save();g.globalAlpha=.85;fill(`M-46,${ic+4}C-36,${pk-14} -10,${pk-26} 10,${pk-26}C40,${pk-26} 62,${pk-14} 78,${oc-26}C70,${oc-4} 58,${oc+2} 50,${oc}C40,${pk+12} 28,${pk} 6,${pk}C-14,${pk} -34,${pk+12} -44,${ic+6}Z`,lin(0,pk-26,0,oc+4,rgba('#c01840',.0),rgba('#c8204c',.38),rgba('#a01844',.75)));g.restore();
 const W=up+lw;
 if(op>.06){fill(W,lin(0,pk,0,lo,'#b89ab8',[.35,'#fbeef0'],'#ffffff'));
 clip(W,()=>{const x=(F.gx||0)*15*Math.sign(sx)+3,y=lerp(6,-2,op)+(F.gy||0)*10,rx=28*(F.iris||1),ry=36*(F.iris||1);
  circ(x,y,rx+2.5,'#0b0c2a',ry+2.5);g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.clip();g.fillStyle=F.irisc?lin(0,y-ry,0,y+ry,...F.irisc):lin(0,y-ry,0,y+ry,GIRL.i1,[.45,GIRL.i2],GIRL.i3);g.fillRect(x-rx,y-ry,2*rx,2*ry);
  seed(3);for(let i=0;i<22;i++){const a=i/22*6.283;g.strokeStyle=rgba(i%2?'#0b1450':'#b8f4ff',.35);g.lineWidth=1.6;g.beginPath();g.moveTo(x+Math.cos(a)*rx*.5,y+Math.sin(a)*ry*.5);g.lineTo(x+Math.cos(a)*rx*rr(.75,.98),y+Math.sin(a)*ry*rr(.75,.98));g.stroke()}
  circ(x,y-1,rx*.44*(F.pup||1),'#070618',ry*.46*(F.pup||1));soft(x,y+ry*.62,rx*.95,'#c8fbff',.85,'screen');g.restore();
  fill(`M-60,${pk-10}H60V${oc+6}C40,${pk+20} 20,${pk+13} 4,${pk+13}C-16,${pk+13} -34,${pk+24} -48,${ic+18}Z`,rgba('#4a1c50',.55));
  const s=Math.sign(sx);circ(x-10*s,y-9,8.5,'#fff',11);circ(x+11*s,y+14,4.2,'#fff',5);if(F.wet){for(let i=0;i<5;i++)circ(-26+i*14,lo-5,4.5,'#fff',3)}});}
 // ресницы
 fill(`M-47,${ic+9}C-38,${pk+9} -16,${pk-7} 6,${pk-8}C32,${pk-9} 46,${pk+3} 54,${oc-8}C60,${oc-10} 67,${oc-15} 74,${oc-24}C73,${oc-9} 64,${oc+4} 50,${oc+9}C46,${pk+22} 30,${pk+7} 6,${pk+6}C-14,${pk+6} -34,${pk+17} -47,${ic+9}Z`,lin(0,pk-8,0,oc+10,'#12060f','#3a0e24'));
 [[50,oc-4,74,oc-3],[52,oc-10,72,oc-32]].forEach(([a,b,c,d])=>taper(`M${a},${b}Q${(a+c)/2+5},${b} ${c},${d}`,8,'#160810',.9));
 ink(`M-34,${pk-4}C-18,${pk-20} 26,${pk-24} 54,${oc-24}`,4.4,'#6a1c34');
 ink(`M-6,${lo+1}C12,${lo+4} 36,${lo+1} 50,${oc+12}`,4,'#6a2436');[[42,lo-7,50,lo+3]].forEach(([a,b,c,d])=>taper(`M${a},${b}L${c},${d}`,4.6,'#2a0c1c'));
 // тушь
 const t=F.masc??.5;if(t>0){soft(10,lo+10,46,'#2c0a26',.42*t);seed(31+(sx>0?0:9));for(let i=0;i<4;i++){const x=rr(-22,36),l=rr(30,110)*t;taper(`M${x},${lo}q${rr(-4,4)},${l*.5} ${rr(-5,5)},${l}`,rr(3,5.5),rgba('#26081c',.62),.4)}}
 if(F.tear){const y=lo+F.tear*90;stripe(`M14,${lo}Q20,${lo+40} 14,${y}`,7,'rgba(210,240,255,.65)');circ(14,y,7,'#e8fbff',9)}
 g.restore()}
function mouthG(x,y,F){const o=F.mouth||0,w=lerp(31,42,F.smile||0)*(F.mw||1),sm=(F.smile||0)*11,dn=(F.sad||0)*7;g.save();g.translate(x,y);g.scale(.84,.8);
 // смазанная помада
 if(F.smear){const k=F.smear;seed(12);g.save();g.globalAlpha=.9;for(let i=0;i<16;i++){const a=rr(-9,11),L=rr(50,128)*k;taper(`M${w-10},${a*.5}Q${w+L*.45},${a-3} ${w+L},${a*1.6-rr(16,50)*k}`,rr(5,12),i%3?rgba('#e01c38',.62):rgba('#8a0a24',.55),.55)}soft(w+34*k,-8*k,46*k,'#e01c38',.4);g.restore()}
 const up=`M${-w},${-sm+dn}C${-w*.6},-9 ${-w*.35},-15 -8,-14Q0,-9 8,-14C${w*.35},-15 ${w*.6},-9 ${w},${-sm+dn}`;const h=o*34;
 if(o>.04){fill(up+`C${w*.7},${h*.9} ${w*.35},${h+5} 0,${h+5}C${-w*.35},${h+5} ${-w*.7},${h*.9} ${-w},${-sm+dn}Z`,'#3a0616');
  clip(up+`C${w*.7},${h*.9} ${w*.35},${h+5} 0,${h+5}C${-w*.35},${h+5} ${-w*.7},${h*.9} ${-w},${-sm+dn}Z`,()=>{fill(`M${-w},-16H${w}V${h*.1-1}Q0,${h*.34+2} ${-w},${h*.1-1}Z`,'#fff4ee');circ(0,h*1.15,w*.62,F.tongue?'#ff6a88':'#c02848',h*.55);if(F.pill)pillA(0,h*.72,13)})}
 fill(up+`C${w*.6},${-1-sm*.3} ${w*.3},-3 0,-3C${-w*.3},-3 ${-w*.6},${-1-sm*.3} ${-w},${-sm+dn}Z`,lin(0,-14,0,0,'#a00c28','#c41630'));
 const ly=o>.04?h:0;fill(`M${-w+2},${-sm+1+dn}C${-w*.6},${ly*.8+2-sm*.2} ${-w*.3},${ly} 0,${ly}C${w*.3},${ly} ${w*.6},${ly*.8+2-sm*.2} ${w-2},${-sm+1+dn}C${w*.62},${ly+15} ${w*.3},${ly+20} 0,${ly+20}C${-w*.3},${ly+20} ${-w*.62},${ly+15} ${-w+2},${-sm+1+dn}Z`,lin(0,ly,0,ly+20,'#e8203c','#a80e2a'));
 fill(`M-13,${ly+6}Q0,${ly+2} 13,${ly+6}Q0,${ly+11} -13,${ly+6}Z`,'#ffd0cc',.85);if(o<=.04)ink(`M${-w-3},${-sm+dn}Q${-w*.4},1 0,-1Q${w*.4},1 ${w+3},${-sm+dn}`,4.2,'#4a0616');
 fill(`M-10,${ly+30}Q0,${ly+34} 10,${ly+30}Q0,${ly+38} -10,${ly+30}Z`,GIRL.sk2,.4);g.restore()}
function pillA(x,y,r,rot=0){g.save();g.translate(x,y);g.rotate(rot);soft(0,0,r*2.4,'#ff2e88',.55,'screen');circ(0,r*.16,r,'#a80a55');circ(0,0,r,rad(-r*.3,-r*.4,0,r*1.7,'#ffc0e0','#ff4aa8','#e0147c'));ring(0,0,r*.8,r*.07,'rgba(160,0,80,.6)');text('А',0,r*.06,r*1.02,'Russo One','#a80a55');text('А',-r*.03,r*.02,r*1.02,'Russo One','#ffd8ec');g.restore()}
// прядь: база + жёсткая тень с одного края + острый блик, тонкая линия. o.b — S-изгиб
const HC={root:'#4a2832',dk:'#8c4c44',sh:'#cf9058',ba:'#f8d98c',hi:'#fff8d6',tip:'#ff7fae'};
function lock(x0,y0,x1,y1,x2,y2,w,sd,o={}){const N=26,pts=[],nx=y2-y0,ny=x0-x2,nm=Math.hypot(nx,ny)||1,b=o.b||0;for(let i=0;i<=N;i++){const t=i/N,u=1-t,k=Math.sin(t*6.283)*b*t;pts.push([u*u*x0+2*u*t*x1+t*t*x2+nx/nm*k,u*u*y0+2*u*t*y1+t*t*y2+ny/nm*k])}
 const wf=s=>w*Math.pow(Math.sin(Math.PI*lerp(o.s0??.3,1,s)),.62)*(1-s*.1)+.4,p=ribbon(pts,wf),r1=o.r1??.16,D=o.dark||0,m=(c)=>D?mix(c,'#5a2436',D):c;
 g.fillStyle=lin(x0,y0,x2,y2,[0,m(o.root||HC.root)],[r1,m(HC.dk)],[Math.min(.9,r1*2.1),m(HC.ba)],[.72,m(HC.ba)],[1,m(o.tip||HC.tip)]);g.fill(p);
 const off=k=>pts.map((q,i)=>{const s=i/N,A=pts[Math.max(0,i-1)],B=pts[Math.min(N,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],M=Math.hypot(dx,dy)||1,W=wf(s)*k;return[q[0]-dy/M*W,q[1]+dx/M*W]}),d=(o.sd??1);
 g.save();g.clip(p);seed(sd);const E=[...off(-.52*d),...off(lerp(-.05,-.22,R())*d).reverse()];const q=new Path2D();E.forEach((e,i)=>i?q.lineTo(...e):q.moveTo(...e));g.fillStyle=lin(x0,y0,x2,y2,rgba(HC.dk,.75),rgba(m(HC.sh),.95),rgba('#d8557e',.8));g.fill(q);
 const c=off(rr(.08,.24)*d);ink(c.slice(5,24),w*.13,rgba(HC.hi,.85),{e:1.2,min:.02});if(w>34)ink(off(rr(-.3,-.1)*d).slice(4,22),2.6,rgba('#7a3838',.6),{min:.05});g.restore();
 const lw=o.lw??4.4;ink(off(.5),lw,'#4a1c26',{min:.25});ink(off(-.5),lw,'#4a1c26',{min:.25})}
const FD={yaw:0,open:.62,masc:.5,mouth:0,smear:0,smile:0,t:0,wind:0,bangs:1};
function headG(F0={}){backHair(F0);frontHead(F0)}
function girlBust(F={}){backHair(F);bustG(F);frontHead(F)}
const wvf=F=>(i,a=1)=>(Math.sin(F.t*3.1+i*1.7)*5+F.wind*34*(1+.35*Math.sin(F.t*11+i*2.3)))*a;
function backHair(F0={}){const F={...FD,...F0},K=F.yaw*13,lf=F.lift||0,wv=wvf(F);
  // --- сзади: длинные волосы
 for(let i=0;i<9;i++){const u=i/8*2-1,x=u*150;lock(x*.8,-150,x*1.36+wv(i,.5),110,x*1.2+u*44+wv(i,2.2),440-Math.abs(u)*50-lf*340+(i%3)*34,i%2?104:78,40+i,{root:'#5a3028',r1:.1,b:(i%2?1:-1)*20,sd:u<0?1:-1,dark:.32})}fill('M-150,-120H150C170,60 160,200 120,330C60,370 -60,370 -120,330C-160,200 -170,60 -150,-120Z',lin(0,60,0,370,rgba('#4a1c2c',.95),rgba('#6a3038',0)));
}
function frontHead(F0={}){const F={...FD,...F0},y=F.yaw,wv=wvf(F),S=y*46,K=y*18,far=1-Math.abs(y)*.2,near=1+Math.abs(y)*.03;const lf=F.lift||0; // lift: волосы взлетают
 // --- хвостики
 for(const d of[-1,1]){const bx=d*122+K*.4,by=-232;[[-84,150,30],[-58,200,-26],[172,150,-18],[-34,236,34],[150,190,22],[-12,250,-30],[124,226,-28],[10,262,32],[34,280,-24],[98,262,30],[56,288,26],[76,300,-34]].forEach(([A,L,b],i)=>{const a=A*D2,cx=Math.cos(a)*d,sy=Math.sin(a),u=A>-90&&A<30;
   lock(bx,by,bx+cx*L*.7+wv(i,.6)+d*(A>90?26:0),by+sy*L*.6-(u?46:64)-lf*40,bx+cx*L*.95+d*(A>90?40:16)+wv(i+d*3,1.6),by+sy*L+(u?46:20)*(1-lf*1.5)-lf*(u?40:150),i%3==1?56:42,70+i,{s0:.1,root:'#7a4632',r1:.07,b:b*.8,sd:i%2?d:-d,dark:i<3?.28:0,tip:i%4==0?HC.sh:HC.tip})})
  at(bx-d*5,by+4,d*34,1,()=>{fill('M-25,-25Q0,-35 25,-25L27,22Q0,32 -27,22Z',lin(-26,0,26,0,'#e02048','#7a0c30'));outline('M-25,-25Q0,-35 25,-25L27,22Q0,32 -27,22Z',6,'#2a0a18');ink('M-9,-26V24',4,'#4a0820');ink('M8,-26V24',4,'#4a0820')})}
 // --- череп под волосами
 const cap=`M${-172+K},-40C${-186+K},-190 -110,-276 0,-278C110,-276 ${186+K},-190 ${172+K},-40L${150+K},60H${-150+K}Z`;fill(cap,lin(0,-280,0,40,'#4a2832',[.4,'#8c4c44'],'#cf9058'));
 // --- уши и кольца
 for(const d of[-1,1])if(d*y>-.45){const ex=d*156-S*.35;fill(`M${ex},6C${ex+d*24},-10 ${ex+d*28},30 ${ex+d*8},62Z`,GIRL.sk1);if(!F.noear){g.save();g.translate(ex+d*8,66);g.rotate(wv(d,.004));ring(0,32,31,6.5,'#7a4a18',33);ring(0,32,31,4,'#ffd877',33);g.restore()}}
 // --- лицо
 const L=-157+K,Rr=157+K,cx=S*.9,jl=L+lerp(24,40,cl(-y+.5)),jr=Rr-lerp(24,40,cl(y+.5));
 const face=`M${L},-70C${L-1},10 ${L+6},66 ${jl+14},112C${jl+34},154 ${cx-26},200 ${cx},206C${cx+26},200 ${jr-34},154 ${jr-14},112C${Rr-6},66 ${Rr+1},10 ${Rr},-70C${Rr},-220 ${L},-220 ${L},-70Z`;
 fill(face,lin(-150,-60,150,210,GIRL.sk,[.55,'#ffcdb8'],GIRL.sk1));
 clip(face,()=>{const s=F.shade??1; // тень: резкая граница, мягкая глубина
  fill(s>0?`M210,-200V260H${cx+10}C${cx+60},170 ${jr-34},120 ${jr-26},70C${jr-18},30 ${jr+8},10 ${jr+4},-40Z`:`M-210,-200V260H${cx-10}C${cx-60},170 ${jl+34},120 ${jl+26},70C${jl+18},30 ${jl-8},10 ${jl-4},-40Z`,rgba('#d0687c',.55));
  fill(`M${L-10},-220H${Rr+10}V-26C${Rr-20},-48 ${120+S},-16 ${96+S},-40C${70+S},-6 ${46+S},-14 ${24+S},-38C${4+S},-2 ${-20+S},-8 ${-38+S},-36C${-60+S},-6 ${-90+S},-14 ${-110+S},-38C${L+34},-10 ${L+16},-20 ${L-10},-30Z`,rgba('#b04a68',.62)); // тень чёлки
  soft(-86+S,98,58,GIRL.blush,.5);soft(86+S,98,58,GIRL.blush,.5);soft(cx,214,70,'#c04a60',.35);soft(S*1.4,66,26,GIRL.blush,.3);
  for(const d of[-1,1])for(let i=0;i<3;i++)ink(`M${d*86+S+i*11-11},90l-6,15`,2.4,'#e0425a',{min:.4})});
 ink(`M${L},-10C${L+2},40 ${L+8},72 ${jl+14},112C${jl+34},154 ${cx-26},200 ${cx},206C${cx+26},200 ${jr-34},154 ${jr-14},112C${Rr-8},72 ${Rr-2},40 ${Rr},-10`,8,GIRL.ln,{min:.35});
 // --- нос, рот
 const nx=S*1.55;fill(`M${nx+2},86L${nx+9},95Q${nx+3},98 ${nx-3},96Z`,rgba('#c0586e',.6));ink(`M${nx-4},97Q${nx+1},100 ${nx+6},97`,3,'#8a3a4c');soft(nx-3,76,9,'#fff',.8);if(!F.nopierce){circ(nx+13,90,3.2,'#e8f0ff')}
 mouthG(S*1.25,148,F);
 // --- глаза, брови
 const ol=F.openL??F.open,or=F.openR??F.open;eyeG(-74+S,42,-(y>0?near:far),ol,F);eyeG(74+S,42,(y<0?near:far),or,F);
 const br=F.brow||0;for(const d of[-1,1]){const x=74*d+S;taper(`M${x-d*42},${-22+br*14}Q${x-d*4},${-44-br*3} ${x+d*48},${-30-br*10}`,8,'#8a5040',.6)}
 // --- чёлка
 const hx=S*.35;if(F.bangs){const B=[[-26,-262,-128,-190,-140,34,64],[-14,-266,-96,-200,-104,-10,72],[-8,-268,-70,-196,-58,14,50],[-2,-268,-34,-200,-22,-26,66],[2,-268,6,-190,-4,26,40],[8,-268,40,-200,40,-14,70],[14,-266,78,-200,66,10,46],[20,-264,104,-200,112,-14,72],[26,-260,136,-180,140,36,60],[-60,-250,-176,-160,-170,96,46],[60,-250,178,-160,172,90,46]];
  [9,10,1,7,3,5,0,8,2,6,4].forEach(i=>{const b=B[i];lock(b[0]+hx,b[1],b[2]+hx+K,b[3],b[4]+S*.8+wv(i,.5),b[5]-lf*60,b[6],90+i,{s0:.14,r1:.17,b:(i%2?1:-1)*9,sd:i%2?1:-1,tip:HC.ba})})
}
 // --- длинные боковые пряди перед лицом
 for(const d of[-1,1]){lock(d*112+hx,-222,d*206+K,-10,d*168+K+wv(d+4,1.4),330-lf*280,66,110+d,{s0:.05,r1:.13,b:d*26,sd:-d});lock(d*140+hx,-190,d*214+K,40,d*200+K+wv(d+6,1.9),420-lf*320,44,114+d,{s0:.05,r1:.12,b:-d*30,sd:d});lock(d*96+hx,-215,d*170+K,0,d*138+S*.5+wv(d+8,1.1),206-lf*200,26,118+d,{s0:.05,r1:.13,b:d*10,tip:HC.ba})}
 // выбившиеся волоски
 seed(77);for(let i=0;i<7;i++){const x=rr(-90,90)+hx,d=Math.sign(x);taper(`M${x},-258q${d*rr(10,40)},${-rr(20,60)} ${d*rr(40,100)+wv(i)},${rr(-40,30)}`,4,'#e8b86a',.7)}
}
// шея, чокер, плечи с футболкой (для крупных планов)
function flames(txt,x,y,sz,t=0){g.save();g.translate(x,y);g.font=`400 ${sz}px "Russo One"`;g.textAlign='center';g.textBaseline='alphabetic';const W=g.measureText(txt).width;
 const Lx=layer('fl',Math.ceil(W+sz),Math.ceil(sz*2.6));on(Lx,()=>{g.translate(W/2+sz/2,sz*2.2);seed(17);for(const[c,k,n]of[['#e01818',1,30],['#ff7a18',.72,30],['#ffd23f',.44,26]]){for(let i=0;i<n;i++){const u=(i+.5)/n,X=(u-.5)*W,h=sz*rr(.5,1.15)*k*(1+.18*Math.sin(t*9+i*2.1)),q=sz*.12*Math.sin(t*6+i);taper(`M${X},${-sz*.42}C${X+q*2},${-sz*.42-h*.5} ${X-q*2},${-sz*.42-h*.6} ${X+q*2+sz*.08},${-sz*.5-h}`,sz*.27*(.5+k*.6),c,.75)}}
  g.font=`400 ${sz}px "Russo One"`;g.textAlign='center';g.lineJoin='round';g.lineWidth=sz*.1;g.strokeStyle='#16101c';g.strokeText(txt,0,0);g.fillStyle=lin(0,-sz*.8,0,0,'#ffe25a','#ff8a18','#e01818');g.fillText(txt,0,0)});g.drawImage(Lx,-W/2-sz/2,-sz*2.2);g.restore()}
function bustG(F={}){fill('M-50,130L-58,262C-120,300 -230,310 -300,372L-330,700H330L300,372C230,310 120,300 58,262L50,130Z',lin(-200,150,200,420,GIRL.sk,GIRL.sk1));
 fill('M-46,150C-30,226 30,236 48,150L60,266C20,290 -10,296 -34,330L-58,262Z',rgba('#a84862',.7));fill('M60,266C120,300 230,310 300,372V420C220,350 120,330 40,320Z',rgba('#c05a70',.5));
 ink('M-20,318C-70,310 -130,322 -190,338',5,'#9a4254');ink('M20,318C70,310 130,322 190,338',5,'#9a4254');ink('M-50,190L-58,262C-120,300 -230,310 -300,372',7,GIRL.ln);ink('M50,190L58,262C120,300 230,310 300,372',7,GIRL.ln);
 fill('M-54,214Q0,250 54,214L56,238Q0,276 -56,238Z',lin(-56,0,56,0,'#3a3448','#12101c'));outline('M-54,214Q0,250 54,214L56,238Q0,276 -56,238Z',4);ring(0,262,14,5.5,'#5a5868');ring(0,262,14,3.4,'#eef2ff');
 const T='M-330,470C-318,392 -260,336 -168,322C-120,400 120,400 168,322C260,336 318,392 330,470L372,760H-372Z';fill(T,lin(-300,320,300,700,'#4a4460','#1c1828','#0e0c18'));clip(T,()=>{seed(5);for(let i=0;i<9;i++)ink(`M${rr(-300,300)},${rr(400,520)}q${rr(-60,60)},60 ${rr(-90,90)},${rr(110,190)}`,8,'#0a0812');flames('ТРЭШЕР',0,560,104,F.t||0)});outline(T,8,GIRL.ln);ink('M-168,322C-120,400 120,400 168,322',9,GIRL.ln)}
