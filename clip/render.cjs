// Рендер клипа: node render.cjs <папка кадров> [масштаб=1] [c=0] [по=152] [процессов=4]
// Уже готовые кадры пропускаются, поэтому рендер можно прервать и продолжить.
const {chromium}=require('playwright'),fs=require('fs');const[dir,S='1',t0='0',t1='151.95',NP='4']=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const FPS=24,name=i=>`${dir}/${String(i).padStart(5,'0')}.jpg`;
(async()=>{const s=await require('./srv.cjs')();const st=Date.now();let done=0,total=0,Q=null;
const work=async()=>{let made=0;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});try{const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://127.0.0.1:${s.address().port}/index.html?s=${S}`);await p.waitForFunction('window.READY',null,{timeout:120000});
 if(!Q){const sh=await p.evaluate(()=>shots.map(s=>[s.a,s.b]));Q=[];for(const[a,z]of sh){const F=[];for(let i=Math.ceil(Math.max(a,+t0)*FPS-1e-6);i/FPS<Math.min(z,+t1)-1e-6;i++)if(!fs.existsSync(name(i)))F.push(i);if(F.length){Q.push(F);total+=F.length}}}
 while(Q.length){if(made>420)return b.close().then(()=>work());const F=Q.shift();made+=F.length;for(const i of F){const d=await p.evaluate(async t=>{renderAt(t,window.shots);const c=document.getElementById('out');return c.toDataURL('image/jpeg',.95)},i/FPS);fs.writeFileSync(name(i)+'.t',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(name(i)+'.t',name(i));if(++done%100==0)console.log(done,'/',total,((Date.now()-st)/1000|0)+' c')}}}finally{await b.close()}};
const W=[work()];while(!Q)await new Promise(r=>setTimeout(r,100));for(let i=1;i<+NP;i++)W.push(work());
await Promise.all(W);console.log('готово',done,((Date.now()-st)/1000|0)+' c');s.close();process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)})
