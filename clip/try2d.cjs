// Пробный рисунок: node try2d.cjs out.png w h "js"
const {chromium}=require('playwright');(async()=>{const s=await require('./srv.cjs')();const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/index.html`);const [,,o,w,h,js]=process.argv;
await p.evaluate(async([w,h,js])=>{await Promise.all([...document.fonts].map(f=>f.load()));const c=cvs(w,h);document.body.append(c);on(c,()=>eval(js))},[+w,+h,js]);
await p.locator('canvas').last().screenshot({path:o});await b.close();s.close()})()
