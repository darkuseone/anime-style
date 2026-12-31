// Небо: считается каждый кадр по лучу камеры. Верхний слой — облака на плоскости (сходятся к горизонту), нижний — башни кучевых, светило за облаками
import * as THREE from 'three';import{NT}from'./ink.js';
const C=h=>new THREE.Color(h);
export const SKY={sunset:{z:'#1e1a4a',m:'#7a2658',l:'#e0442c',h:'#ffa040',lit:'#ff8c3c',mid:'#b8324a',sh:'#3a1744',rim:'#ffdc90',sun:'#fff0c0',R:.050,k:3.2,cov:.47,st:0},
 night:{z:'#03051a',m:'#0b1240',l:'#231f58',h:'#6a3a56',lit:'#565c9c',mid:'#262658',sh:'#0c0c28',rim:'#b4bcf0',sun:'#eef2ff',R:.030,k:1.25,cov:.50,st:1},
 acid:{z:'#140450',m:'#7a10a8',l:'#ff2e88',h:'#ffc04a',lit:'#ffd84a',mid:'#ff3ab8',sh:'#3a0888',rim:'#6affe4',sun:'#d0fff0',R:.056,k:2.6,cov:.45,st:.4},
 dawn:{z:'#2f508e',m:'#7f92cc',l:'#eaa0ae',h:'#ffdcae',lit:'#ffd2b4',mid:'#d894b0',sh:'#7f76a8',rim:'#fff6e0',sun:'#fffbe8',R:.046,k:2.6,cov:.48,st:0}};
export const skyPass=mat=>mat(`uniform sampler2D nt;uniform mat4 iv;uniform vec2 pj;uniform vec3 sd,z,m,l,h,lit,mid,sh,rim,sun;uniform float t,R,k,cov,st,ac;
float f3(vec2 p){return ns(p)*.55+ns(p*2.03+7.)*.29+ns(p*4.1+3.)*.16;}
float dA(vec2 p){vec2 w=vec2(f3(p*.55+3.1),f3(p*.55+11.7))-.5;p+=w*1.5;return f3(p)+(texture2D(nt,p*.21).r-.5)*.30+(texture2D(nt,p*.83).r-.5)*.12;}
float bw(vec2 p){float a=1.-abs(ns(p)*2.-1.),b=1.-abs(ns(p*2.1+5.)*2.-1.),c=1.-abs(ns(p*4.4+9.)*2.-1.);return a*.52+b*.30+c*.18;}
float dB(vec2 q,float hi){vec2 w=vec2(ns(q*.8+2.),ns(q*.8+21.))-.5;q+=w*.35;return bw(q*vec2(1.,1.25))*.9+(texture2D(nt,q*.35).r-.5)*.18-(q.y-hi)*.62;}
void main(){vec3 r=normalize((iv*vec4((v*2.-1.)*pj,-1.,0.)).xyz);float el=r.y,mu=max(dot(r,sd),0.);
 float e=max(el,0.);vec3 c=mix(h,l,smoothstep(.0,.13,e));c=mix(c,m,smoothstep(.08,.34,e));c=mix(c,z,smoothstep(.26,.85,e));
 c=mix(c,h*1.12,pow(mu,5.)*.55*(1.-smoothstep(.0,.6,e)));c+=sun*(pow(mu,40.)*.10+pow(mu,300.)*.35)*min(k,2.6)*.4;
 // звёзды
 if(st>0.){vec2 g=vec2(atan(r.z,r.x)*26.,asin(clamp(el,-1.,1.))*30.);vec2 i=floor(g),f=fract(g)-.5;float q=h21(i),s=step(.72,q);vec2 o=(vec2(h21(i+3.),h21(i+7.))-.5)*.7;float d=length((f-o)*vec2(cos(el),1.));float tw=.7+.3*sin(t*(2.+q*6.)+q*40.);c+=vec3(.85,.9,1.)*s*st*smoothstep(.055*(.4+q),.0,d)*tw*smoothstep(.05,.3,el)*(q>.97?2.6:1.);}
 // светило
 float ang=acos(clamp(dot(r,sd),-1.,1.));float dk=smoothstep(R,R*.955,ang);vec3 dc=sun*k;if(st>.9){vec3 a=normalize(cross(sd,vec3(0.,1.,0.))),b=cross(a,sd);vec2 q=vec2(dot(r,a),dot(r,b))/R;dc*=1.-.42*smoothstep(.45,.65,ns(q*2.1+4.)*.7+ns(q*5.+1.)*.3);}c=mix(c,dc,dk);
 float br=texture2D(nt,r.xz/(e+.25)*.55+r.y).g,prox=pow(mu,2.5);
 // верхний слой
 {vec2 p=r.xz/(e+.12)*1.05;p=mat2(.83,-.55,.55,.83)*p*vec2(1.15,3.1);p+=vec2(t*.030,t*.008);float d=dA(p);float cv=cov+.07*sin(p.x*.35);float a=smoothstep(cv,cv+.05,d+(br-.5)*.05);vec2 s=mat2(.83,-.55,.55,.83)*normalize(sd.xz)*vec2(1.15,3.1);float d2=dA(p+s*.10);float li=clamp((d-d2)*3.4+.42+prox*.4,0.,1.);li=mix(li,floor(li*4.+br)/4.,.7);float core=smoothstep(cv+.04,cv+.26,d);
  vec3 q=mix(mix(mid,sh,core),lit,li*(1.-core*.45));q=mix(q,rim,smoothstep(.09,.0,abs(d-cv-.035))*(.25+prox*1.3)*.75);q=mix(q,h,(1.-smoothstep(.02,.22,e))*.55);
  float a2=a*smoothstep(.015,.10,e)*.94;c=mix(c,q*(1.+prox*.25),a2);}
 // нижний слой: кучевые башни у горизонта
 {float az=atan(r.z,r.x);vec2 q=vec2(az*6.6+t*.012,el*11.);float hi=.55+2.6*pow(ns(vec2(az*2.3+3.,.5))*.7+ns(vec2(az*6.+1.,2.5))*.3,1.7);float d=dB(q,hi);float a=smoothstep(.43,.52,d+(br-.5)*.04)*smoothstep(-.06,.01,el);if(a>.003){float saz=atan(sd.z,sd.x),dz=saz-az;dz=mod(dz+3.14159,6.28318)-3.14159;vec2 s=normalize(vec2(dz*6.6,max(asin(sd.y)-el,.10)*11.)+1e-4);float d2=dB(q+s*.20,hi),d3=dB(q+s*.07,hi);float li=clamp((d-d2)*1.9+(d-d3)*1.6+.30,0.,1.);li=mix(li,floor(li*3.+br*.9)/3.,.5);float base=smoothstep(hi*.9,.0,q.y);
   vec3 o=mix(sh,mid,smoothstep(.0,.45,li));o=mix(o,lit,smoothstep(.45,.85,li));o=mix(o,h*.85,.25+base*.45);o=mix(o,rim*(1.+prox*.35),smoothstep(.075,.01,d-.455)*step(.5,li+prox*.5)*.85);c=mix(c,o,a);}}
 // инверсионный след
 {vec2 p=r.xz/(e+.12);float x=dot(p,vec2(.6,.8)),y=dot(p,vec2(-.8,.6))+.9+.03*ns(vec2(x*3.,1.));float w=.010+.016*smoothstep(-2.,3.,x);c+=rim*exp(-y*y/(w*w))*.42*smoothstep(-1.6,-1.2,x)*smoothstep(3.,.4,x)*(.5+.5*ns(vec2(x*9.,2.)))*(1.-st*.8);}
 if(ac>0.){float q=ns(r.xz*3.+t*.3)+r.y*2.;c=mix(c,c.brg,(.5+.5*sin(q*7.+t*2.))*ac*.45);}
 c+=(h21(gl_FragCoord.xy)-.5)*.004;c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.08)*.66;gl_FragColor=vec4(max(c,0.),0.);}`,{nt:NT,iv:new THREE.Matrix4,pj:new THREE.Vector2,sd:new THREE.Vector3(0,1,0),z:C('#000'),m:C('#000'),l:C('#000'),h:C('#000'),lit:C('#000'),mid:C('#000'),sh:C('#000'),rim:C('#000'),sun:C('#000'),t:0,R:.05,k:3,cov:.48,st:0,ac:0});
// материал поверхности, сквозь которую видно небо (купол, проём окна)
export const skyU={sk:{value:null},rs:{value:new THREE.Vector2(1,1)},g:{value:1}};
export const skyMat=(side=1)=>new THREE.ShaderMaterial({side,depthWrite:false,uniforms:skyU,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D sk;uniform vec2 rs;uniform float g;void main(){gl_FragColor=vec4(texture2D(sk,gl_FragCoord.xy/rs).rgb*g,0.);}'});
