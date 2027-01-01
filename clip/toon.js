// Шейдер персонажей: тушь и плоская краска. Складки, фактура кожи, пряди, блики, тень от чёлки — считаются здесь
import * as THREE from 'three';import{NT,WU,GOBO}from'./ink.js';
const V3=(...a)=>new THREE.Vector3(...a);
// общее на кадр: карта теней героев (отдельный источник, наведённый на тех, кто в кадре)
export const GU={nt:{value:NT},cst:{value:null},csm:{value:new THREE.Matrix4},cspx:{value:1/2048},cson:{value:0},envb:{value:.01},bo:{value:0},gb:{value:0},gt:WU.gt,gx:WU.gx,gy:WU.gy,cw:{value:new THREE.Matrix4()}};
const PARS=`
varying vec3 vRP;uniform sampler2D nt,cst;uniform mat4 cw;${GOBO}uniform mat4 csm;uniform float cspx,cson,envb,bo;
uniform vec3 kd,key,shd,deep,rc1,rc2,rd1,rd2,tint,hcv,hax,hay,haz;uniform vec4 jA,jL,fcp;uniform float th,sk,rw,hat,face0,pup,iri,wet,gls;
float pcfE(sampler2DShadow m,vec2 sz,vec3 c){if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(m,vec3(c.xy+vec2(i,j)*1.5/sz,c.z));return smoothstep(.25,.75,s/9.);}
// тень от обстановки: свои же руки и волосы сюда не попадают, для них отдельная чёткая карта
float envS(){float s=1.;
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS>0
 if(receiveShadow){vec4 c=vDirectionalShadowCoord[0];s*=pcfE(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,vec3(c.xy,c.z-envb));}
#endif
#if NUM_SPOT_LIGHT_SHADOWS>0
 if(receiveShadow){vec4 c=vSpotLightCoord[0];if(c.w>.6)s*=pcfE(spotShadowMap[0],spotLightShadows[0].shadowMapSize,vec3(c.xy/c.w,c.z/c.w-.26/(c.w*c.w)));}
#endif
#endif
 if(gb>.01)s*=mix(1.,gobo((cw*vec4(-vViewPosition,1.)).xyz),.45);
 return s;}
float chS(vec3 P,vec3 n,float b){if(cson<.5)return 1.;vec3 q=(csm*vec4(P+n*.0035,1.)).xyz;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998||q.z>1.)return 1.;q.z-=b;vec2 t=q.xy/cspx-.5,f=fract(t);t=floor(t)+.5;float s=0.;
 for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){float w=(i<0?1.-f.x:i>1?f.x:1.)*(j<0?1.-f.y:j>1?f.y:1.);s+=w*step(q.z,texture2D(cst,(t+vec2(i,j))*cspx).r);}return smoothstep(.28,.72,s/9.);}
float rdg(float x){float t=fract(x);t=t<.27?t/.27:(1.-t)/.73;return t*t*(3.-2.*t);}
float g2(float x,float s){x/=s;return exp(-x*x);}
// складки ткани в позе покоя: рукав — косые кольца, гуще у локтя и манжеты; штанина — у колена и гармошкой внизу; корпус — лучи от подмышек и пояса
float ins(float f,float k){float t=fract(f);return smoothstep(k+fwidth(f)*1.2,0.,min(t,1.-t));}
float fold(vec3 p,out float A,out float cr){float ax=abs(p.x),sd=p.x>0.?1.:-1.;vec4 n=texture2D(nt,vec2(ax*.62+sd*.21,(p.y+p.z)*.55)),n2=texture2D(nt,vec2(ax*1.9+sd*.37,p.y*1.6+p.z));float h=0.;A=0.;cr=0.;float f=0.;
 // рваная маска: складка начинается и сходит на нет, а не идёт по кругу
 float br=smoothstep(.40,.60,n.r),br2=smoothstep(.44,.58,n2.r*.5+n.r*.5);
 float wa=smoothstep(jA.x+.005,jA.x+.05,ax)*smoothstep(jA.y-.30,jA.y-.16,p.y),wl=smoothstep(jL.x-.03,jL.x-.11,p.y)*(1.-wa),wt=(1.-wa)*(1.-wl);
 if(wa>.01){float an=atan(p.y-jA.y,p.z*sd);f=ax*13.5+sin(an+.6)*1.05+n.r*2.;float a=.20+1.05*g2(ax-jA.z,.07)+1.*g2(ax-jA.w+.05,.05)+.45*g2(ax-jA.x-.04,.05);a*=.35+.95*br;h+=wa*a*rdg(f);A+=wa*a;cr+=wa*smoothstep(.55,1.,a)*ins(f,.055)*br2;}
 if(wl>.01){float an=atan(p.z,ax-jL.w);f=p.y*10.5+sin(an+sd*.8)*.95+n.r*2.;float a=.16+1.*g2(p.y-jL.y-.01,.085)+1.25*g2(p.y-jL.z-.045,.08)+.75*g2(p.y-jL.x+.06,.07);a*=.35+.95*br;h+=wl*a*rdg(f);A+=wl*a;cr+=wl*smoothstep(.55,1.,a)*ins(f,.055)*br2;}
 if(wt>.01){// от плеча вниз — длинные дуги, на поясе ткань собирается
  vec2 d=vec2(ax-jA.x-.055,p.y-jA.y-.045);float l=length(d),an=atan(d.y,-d.x);f=an*2.1+n.r*1.5+(p.z>0.?0.:.5)+sd*.2;float a=.95*smoothstep(.07,.13,l)*smoothstep(.27,.14,l)*(.25+1.*br);
  float f2=p.y*9.5+ax*4.2+sin(p.x*9.+sd)*.35+n.r*2.2,a2=(.14+.85*g2(p.y-jL.x-.11,.06)+.35*g2(p.y-jL.x-.24,.05))*(.3+1.*br);
  h+=wt*(a*rdg(f)+a2*rdg(f2));A+=wt*max(a,a2);cr+=wt*(smoothstep(.5,.95,a)*ins(f,.05)+smoothstep(.5,.95,a2)*ins(f2,.055))*br2;}
 return h;}
// свет на коже и ткани не выгорает в белое: яркость прижата, цвет остаётся
vec3 cap(vec3 c,float k){float p=max(c.r,max(c.g,c.b));return p>k?c*(k+(p-k)/(1.+(p-k)*3.2))/p:c;}
`;
const LIGHT=k=>`vec3 aN=normalize(vNormal);aN*=gl_FrontFacing?1.:-1.;vec3 aV=normalize(vViewPosition),P=-vViewPosition,T=diffuseColor.rgb;
#if HV
 {float hc=cos(hv.x),hs=sin(hv.x);vec3 k=vec3(.57735);T=T*hc+cross(k,T)*hs+k*dot(k,T)*(1.-hc);float hl=dot(T,vec3(.3,.55,.15));T=max(mix(vec3(hl),T,hv.y),0.)*hv.z;if(hv.z>1.)T=min(T,vec3(.86));}
#endif
 vec3 lq=P-hcv;lq=vec3(dot(lq,hax),dot(lq,hay),dot(lq,haz));vec3 kl=vec3(dot(kd,hax),dot(kd,hay),dot(kd,haz));
#if KIND==5
 {vec2 Vm=vMapUv*vec2(1.,.5);vec2 pc=vec2(vMapUv.x<.5?.2568:.7412,.2595);vec2 pd=(Vm-pc)/vec2(.92,1.12);float pr=length(pd),pa=atan(pd.y,pd.x);
 float fb=texture2D(nt,vec2(pa*.9549,pr*1.3)).g,fb2=texture2D(nt,vec2(pa*1.9,pr*.6+.3)).r;T*=.62+.85*fb;T+=T*smoothstep(.52,.75,fb2)*.7;
 float ir=smoothstep(pup+.004,pup-.006,pr);T=mix(T,T*1.5+vec3(.05,.08,.03),smoothstep(pup+.034,pup+.004,pr)*.55);
 T=mix(T,mix(vec3(.42,.56,.36),T,smoothstep(.028,.05,pr)),1.-ir);T*=1.-.75*smoothstep(.085,.115,pr);
 T*=mix(.34,1.,smoothstep(-.075,.012,pd.y));T+=vec3(.42,.60,.38)*smoothstep(.02,.075,pd.y)*smoothstep(.112,.07,pr)*.55;
 T=mix(T,vec3(.010,.006,.016),ir);T+=vec3(1.,.25,.7)*iri*smoothstep(.016,.0,abs(pr-pup-.004));
 vec2 h1=Vm-pc-vec2(-.035,-.050);T=mix(T,vec3(1.25),smoothstep(.021,.016,length(h1/vec2(1.,1.35))));vec2 h2=Vm-pc-vec2(.034,.046);T=mix(T,vec3(.95,1.,1.05),.9*smoothstep(.011,.007,length(h2)));vec2 h3=Vm-pc-vec2(-.010,-.066);T=mix(T,vec3(1.),.7*smoothstep(.008,.004,length(h3)));}
#endif
#if KIND==4
 vec3 o=T*T*mix(shd,vec3(.6),.35)*vec3(.62,.42,.5);{vec3 H=normalize(kd+aV);o+=vec3(1.,.9,.92)*smoothstep(.80,.86,dot(aN,H)+(texture2D(nt,vMapUv*9.).g-.5)*.1)*.35;}
#elif KIND==7
 vec3 o;{vec3 H=normalize(kd+aV);float d=dot(aN,kd)+(texture2D(nt,vRP.xy*1.3).r-.5)*.12;o=mix(T*shd,T*key,smoothstep(-.12,-.05,d)*.75+smoothstep(.35,.42,d)*.25);float fr=pow(1.-max(dot(aN,aV),0.),2.2);o+=T*mix(shd,key,.6)*fr*1.1;float h1=dot(aN,H);o=mix(o,vec3(1.0,.94,.98),smoothstep(.984,.989,h1)*.9);vec3 R2=normalize(vec3(-kd.x*.7,-.55,.62));o=mix(o,o*1.35+vec3(.16,.06,.12),smoothstep(.90,.93,dot(aN,R2))*(1.-smoothstep(.975,.985,dot(aN,R2)))*.8);}
#elif KIND==3||KIND==5
 float L=smoothstep(-.35,-.2,kd.z*.6+.3);vec3 o=mix(T*shd,T*min(key,vec3(.86)),.7*L+.15);
 #if KIND==3
 o*=mix(.62,1.,smoothstep(.012,-.004,lq.y-fcp.x));
 #endif
#else
 vec4 nA=texture2D(nt,vRP.xy*2.1+vRP.z*vec2(1.3,.7)),nB=texture2D(nt,vRP.xy*vec2(7.,5.)+vRP.z*vec2(3.1,2.3)),nC=texture2D(nt,vRP.xy*vec2(4.6,3.3)+vRP.z*vec2(2.1,1.7)+bo*vec2(.37,.61));
 float mg=length(fwidth(P.xy));float near=smoothstep(.0045,.0012,mg);
 float skin=${k===1?'1.':k===0?'smoothstep(.05,.10,T.r-T.b)*smoothstep(.16,.26,T.b)*(1.-gls)':'0.'};vec3 N=aN;float A=0.,cr=0.,t0=th,cs,hatch=0.;
 #if KIND==0||KIND==6
 if(skin<.5&&jA.z>0.){float h=fold(vRP,A,cr)*.019;float fade=smoothstep(.0085,.0025,mg);vec3 sx=dFdx(P),sy=dFdy(P),R1=cross(sy,aN),R2=cross(aN,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(h)*R1+dFdy(h)*R2);N=normalize(abs(dt)*aN-gr*fade*1.25+1e-9*aN);cr*=fade;A*=fade;
  T*=1.+(nB.a-.5)*.34*near+(nA.g-.5)*.26;T=mix(T,T*vec3(.70,.66,.70),smoothstep(.55,.82,nA.r)*.5);float tw=sin((vRP.x+vRP.y+vRP.z)*2600.);T*=1.+tw*.10*smoothstep(.0009,.0004,mg);}
 #endif
 #if KIND==1
 t0+=face0;bool isF=dot(lq,lq)<.045;
 if(isF){vec2 ck=vec2(abs(lq.x)-.037,lq.y-fcp.x+.034);float bl=exp(-dot(ck*vec2(1.,1.5),ck*vec2(1.,1.5))/.00026)+.8*exp(-dot(lq.xy-vec2(0.,fcp.z+.004),lq.xy-vec2(0.,fcp.z+.004))/.00010);T=mix(T,T*vec3(1.03,.66,.62),clamp(bl*(.5+.7*nB.g),0.,1.)*.55);
 vec3 sn=normalize(vec3(lq.x*1.2,(lq.y-.055)*.62,max(lq.z,0.)+.018));N=normalize(mix(hax*sn.x+hay*sn.y+haz*sn.z,aN,.22));}
 #endif
 if(skin>.5){// кожа: акварельная неровность, румянец на сгибах, поры
  T*=vec3(1.02,.955,.92);T*=1.+(nA.r-.5)*.13+(nB.g-.5)*.10*near+(nB.a-.5)*.09*smoothstep(.0012,.0004,mg);
  #if KIND==0
  float jr=max(max(g2(abs(vRP.x)-jA.z,.035),g2(abs(vRP.x)-jA.w-.075,.03)*1.2),max(g2(vRP.y-jL.y,.04),g2(length(vec2(abs(vRP.x)-jA.x,vRP.y-jA.y-.02)),.05)*.8));T=mix(T,T*vec3(1.02,.74,.68),clamp(jr*(.35+.9*nB.g),0.,.7));
  #endif
 }
 float nl=dot(N,kd)+(nB.g-.5)*(skin>.5?${k===1?'.030':'.045'}:.20)*near+(nA.g-.5)*(skin>.5?.03:.08)+(nC.g-.5)*(skin>.5?${k===1?'.030':'.05'}:.16);float e=.006+fwidth(nl)*.7;
 cs=chS(P,aN,${k===1?'.0085':k===2?'.022':'.006'});float sm=mix(1.,envS(),sk);
 #if KIND==1
 cs=mix(1.,cs,smoothstep(.02,.06,abs(lq.y-fcp.x-.02)+step(fcp.x+.0,lq.y)));
 #endif
 #if KIND==2
 nl+=(texture2D(nt,vec2(vMapUv.x*5.3,vMapUv.y*.10)).g-.5)*.75+(texture2D(nt,vec2(vMapUv.x*15.,vMapUv.y*.17+.4)).g-.5)*.35;
 #endif
 float L=smoothstep(t0-e,t0+e,nl);
 #if KIND==1
 if(isF){// нос: одна чистая тень на стороне от света, как рисуют тушью
  float s=kl.x>0.?-1.:1.,pw=smoothstep(.16,.55,abs(kl.x)/max(kl.z,.2));vec2 q=vec2(lq.x*s,lq.y-fcp.z);vec2 a=vec2(-.0008,.0215),b=vec2(.0052+.0065*pw,-.0002),c=vec2(-.0015,-.0032);
  float d1=dot(q-a,normalize(vec2(-(b.y-a.y),b.x-a.x))),d2=dot(q-b,normalize(vec2(-(c.y-b.y),c.x-b.x))),d3=dot(q-c,normalize(vec2(-(a.y-c.y),a.x-c.x)));float d=max(max(-d1,-d2),-d3);d=min(d,max(max(d1,d2),d3));float w=fwidth(d)+.0002;
  L*=1.-smoothstep(w,-w,d)*step(.08,pw)*step(.03,lq.z);
  vec2 u=vec2(lq.x*.62,lq.y-fcp.y+.0135);float ul=length(u*vec2(1.,2.1))-.0052;L*=1.-smoothstep(w,-w,ul)*smoothstep(.0,.35,kl.y)*step(.03,lq.z);}
 #endif
 L*=cs*sm;
 #if KIND==2
 // волосы: пряди тушью, рваное кольцо блика по голове, мокрые искры на концах
 {float w_=textureLod(nt,vec2(vMapUv.x*.35,.21),3.).r*2.,lk=abs(fract(vMapUv.x*13.+w_)-.5)*2.,l2=abs(fract(vMapUv.x*37.+w_*2.)-.5)*2.,ln_=textureLod(nt,vec2(floor(vMapUv.x*13.+w_)*.137,.63),4.).g;if(vMapUv.y>1.-(.01+.24*lk*(.55+.9*ln_)+.045*l2*lk))discard;}
 vec4 st=texture2D(nt,vec2(vMapUv.x*3.3,vMapUv.y*.16)),s2=texture2D(nt,vec2(vMapUv.x*9.7+.3,vMapUv.y*.35));
 float ln=smoothstep(.47,.36,st.g)*smoothstep(.0040,.0014,mg);T*=1.+(s2.g-.5)*.42;T=mix(T,T*T*.75+T*vec3(.16,.10,.12),ln*.62);{float lk=abs(fract(vMapUv.x*13.+textureLod(nt,vec2(vMapUv.x*.35,.21),3.).r*2.)-.5)*2.;T=mix(T,T*vec3(.55,.42,.46),smoothstep(.72,1.,lk)*smoothstep(.45,.95,vMapUv.y)*.75);}
 float an=atan(lq.x,lq.z),zz=(texture2D(nt,vec2(an*1.6,.37)).g-.5)*.055+(st.g-.5)*.03;float yr=lq.y-.128-.030*kl.y+zz,rg=smoothstep(.0135,.0085,abs(yr))*step(dot(lq,lq),.036)*smoothstep(.25,.45,dot(aN,aV));
 vec3 H=normalize(kd+aV);float s3=dot(aN,H)+(st.g-.5)*.32+(s2.g-.5)*.14,tp=smoothstep(.965,.985,s3)*step(.036,dot(lq,lq));float hl=max(rg,tp*.85)*L;
 #endif
 float nd=dot(N,kd)+(nA.g-.5)*.10+(nB.g-.5)*.05*near,ed=.008+fwidth(nd)*.7,D=smoothstep(t0-.42+ed,t0-.42-ed,nd);vec3 s1=T*shd;
 #if KIND==1
 D=smoothstep(-.52+ed,-.52-ed,nd)*.8;
 #endif
 D=max(D*(skin>.5?.55:1.),(1.-cs)*(skin>.5?.0:.35));s1=mix(s1,skin>.5?T*mix(shd,deep,.55):T*deep,D);
 // в тени форма лепится мазками: сверху холодный свет неба, снизу тёплый от земли, бока уходят
 {float up=aN.y*.5+.5+(nC.g-.5)*.30;s1*=mix(vec3(1.16,.96,.88),vec3(.90,.97,1.14),smoothstep(.18,.82,up));float sd=dot(N,aV)+(nC.g-.5)*.16;s1*=1.-(skin>.5?.17:.24)*smoothstep(.66,.42,sd);}
 // штрих на переходе от света к тени
 {float x=(vRP.x*.8+vRP.y+vRP.z*.6)*(skin>.5?210.:150.)+nA.r*3.,fw=fwidth(x),hs=abs(fract(x)-.5)*2.;float zone=(1.-smoothstep(t0,t0+(skin>.5?.17:.24),nl))*smoothstep(t0-e,t0+e,nl)*smoothstep(.35,.62,nB.r*.5+nA.g*.6);hatch=smoothstep(1.-zone*.62,1.-zone*.62+.12+fw,hs)*smoothstep(.42,.2,fw)*L*step(.05,zone);
  float z2=smoothstep(t0-.5,t0-.12,nl)*(1.-L)*(skin>.5?0.:1.);float h2=smoothstep(.52,.62+fw,hs)*smoothstep(.42,.2,fw)*(1.-z2)*(1.-L)*step(skin,.5)*smoothstep(.45,.6,nA.r);s1=mix(s1,s1*.55,h2*(KIND==2?0.:.6));}
 hatch*=skin>.5?.62:1.;
 #if KIND==2
 hatch=0.;
 #endif
 vec3 o=mix(s1,cap(T*key,skin>.5?.50:KIND==2?.58:.70),L*(1.-hatch*.8));
 if(skin>.5){// комиксовый растр на коже: точки растут к краю формы и к границе тени, поверх — перо
  float sv=dot(aN,aV)+(nC.g-.5)*.10,tn=max((1.-L)*(KIND==1?smoothstep(.70,.28,sv):smoothstep(.93,.42,sv)),L*(1.-smoothstep(t0,t0+.34,nl))*.62);vec2 hc=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/HTC;float hr=sqrt(tn)*.60,hd=smoothstep(hr+.10,hr-.10,length(fract(hc)-.5))*smoothstep(.03,.10,tn);o=mix(o,o*mix(vec3(.66,.44,.58),vec3(.96,.66,.62),L),hd*.80);
  float px_=(gl_FragCoord.x*.55+gl_FragCoord.y)/(HTC*.62)+(nA.r-.5)*5.+bo*.37,pn=smoothstep(.60,.82,abs(fract(px_)-.5)*2.)*(1.-L)*(KIND==1?smoothstep(.46,.20,sv):smoothstep(.74,.40,sv))*smoothstep(.40,.56,nB.g*.5+nA.g*.5);o=mix(o,o*vec3(.42,.26,.42),pn*.70);}
 if(skin>.5){// тёплая кромка тени: свет проходит сквозь кожу
  float tb=smoothstep(t0-.115,t0-.02,nl)*(1.-smoothstep(t0-.0,t0+.035,nl))*sm*cs;o=mix(o,T*vec3(1.05,.34,.24)*mix(key,shd,.40),tb*.78);
  // ухо, пальцы, край щеки против света наливаются красным
  {float ft_=1.-max(dot(aN,aV),0.);o+=T*vec3(1.05,.26,.14)*key*smoothstep(.35,.85,ft_)*smoothstep(.25,-.55,kd.z)*sm*.60;}
  vec3 H=normalize(kd+aV+vec3(0.,.12,0.));float gp=dot(aN,H)+(nB.g-.5)*.05;float gs=smoothstep(.978-.03*wet,.986-.03*wet,gp)*L;o+=key*vec3(1.,.93,.88)*gs*(.10+.5*wet)*(.6+.8*nB.a);
  #if KIND==1
  if(isF){vec2 l=lq.xy-vec2(kl.x*.004,fcp.y-.0052);float w=fwidth(l.y)+.0002;float g=smoothstep(w,-w,length(l*vec2(.42,1.)+vec2(0.,abs(l.x)*.12))-.0011)*smoothstep(.28,.5,texture2D(nt,lq.xy*31.).g);vec2 k2=lq.xy-vec2(kl.x*.0025,fcp.z+.0035);g=max(g,smoothstep(w,-w,length(k2*vec2(1.25,.72))-.0011)*.8);vec2 k3=lq.xy-vec2(.004+kl.x*.004,fcp.y+.0052);g=max(g,smoothstep(w,-w,length(k3*vec2(.6,1.4))-.0008)*.7);o=mix(o,vec3(1.06,1.02,1.)*key,g*.85*step(.03,lq.z)*mix(.35,1.,L));}
  #endif
 }else{
  #if KIND==2
  o=mix(o,min(mix(T,vec3(1.02,.98,.92),.60)*key*1.05,vec3(1.05)),hl*.85);
  #else
  // тёмная ткань: свет ловят гребни складок
  float dk=1.-smoothstep(.03,.22,dot(T,vec3(.3,.55,.15)));float hi=smoothstep(t0+.30,t0+.36,nl)*L;o+=key*vec3(.055,.058,.075)*dk*hi*(.7+.8*nB.g)+key*vec3(.03,.03,.04)*dk*L;
  float gl=smoothstep(.90,.94,dot(N,normalize(kd+aV))+(nB.g-.5)*.12)*L*gls;o+=key*gl*.55;
  o=mix(o,o*o*.35+T*deep*.35,clamp(cr,0.,1.)*.86);
  #endif
 }
 float f=1.-max(dot(aN,aV),0.)+(nB.g-.5)*(skin>.5?.012:.10)*near;float w=fwidth(f)+.012;
 float r1=smoothstep(rw-w,rw+w,f)*smoothstep(.1,.24,dot(aN,rd1)),r2=smoothstep(rw+.06-w,rw+.06+w,f)*smoothstep(.1,.24,dot(aN,rd2));
 #if KIND==1
 r1*=.55;r2*=.55;
 #else
 r1*=skin>.5?.62:1.;r2*=skin>.5?.62:1.;
 #endif
 o=mix(o,min(rc1*(KIND==2?.2+.5*sqrt(T):.35+.65*sqrt(T)),vec3(1.25)),r1)+rc2*r2*(.25+T*.75);
#endif
 outgoingLight=o*tint;
 #include <opaque_fragment>`;
const HTC=(()=>{const q=new URLSearchParams(location.search);return(10.5*(+(q.get('s')||1))*(+(q.get('ss')||1))).toFixed(3)})();// шаг растра в пикселях
export const SH=(m,U,kind,hv)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,U);if(hv)s.uniforms.hv={value:V3(...hv)};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRP=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
#define HV ${hv?1:0}
#if HV
uniform vec3 hv;
#endif
#define KIND ${kind}
#define HTC ${HTC}
${PARS}`).replace('#include <opaque_fragment>',LIGHT(kind))};m.customProgramCacheKey=()=>'toon'+kind+(hv?'h':'')};
// контур: толще в тени и на сгибах, тоньше на свету, цвет — от того, что обводит
export const OL=(m,U,c,k=1,hr)=>{const u={nt:GU.nt,bo:GU.bo,oc:{value:new THREE.Color(c)},ow:U.ow,ok:{value:k},tint:U.tint,kd:U.kd};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float ow,ok,bo;uniform vec3 kd;').replace('#include <project_vertex>',`#include <project_vertex>
 {vec3 on=normalize(transformedNormal);float lw=mix(3.05,1.70,smoothstep(-.55,.55,dot(on,kd)))*(.84+.40*sin(position.x*83.+position.y*61.+position.z*47.+bo*2.4)+.30*sin(position.y*23.+position.x*17.-bo*1.7)+.18*sin(position.y*150.+position.z*90.+bo*4.3));
 mvPosition.xyz+=on*ow*ok*max(lw,.80)*clamp(-mvPosition.z,.22,7.)*mix(1.,.58,smoothstep(2.2,7.,-mvPosition.z));gl_Position=projectionMatrix*mvPosition;vec4 pz=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.007,1.);gl_Position.z=pz.z/pz.w*gl_Position.w;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 oc,tint;uniform sampler2D nt;')  .replace('#include <opaque_fragment>',(hr?'{float w_=textureLod(nt,vec2(vMapUv.x*.35,.21),3.).r*2.,lk=abs(fract(vMapUv.x*13.+w_)-.5)*2.,l2=abs(fract(vMapUv.x*37.+w_*2.)-.5)*2.,ln_=textureLod(nt,vec2(floor(vMapUv.x*13.+w_)*.137,.63),4.).g;if(vMapUv.y>1.-(.01+.24*lk*(.55+.9*ln_)+.045*l2*lk))discard;}\n':'')+'outgoingLight=(oc+diffuseColor.rgb*diffuseColor.rgb*.07)*tint;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'ol2'+(hr?'h':'')};
