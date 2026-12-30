const {chromium}=require('playwright'),fs=require('fs');(async()=>{const n=process.argv[2],o=process.argv[3];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body style="margin:0"><canvas id=c width=1920 height=1080></canvas>');await p.addScriptTag({content:fs.readFileSync(__dirname+'/lib.js','utf8')+'\n'+fs.readFileSync(__dirname+'/'+n+'.js','utf8')});
await p.screenshot({path:o});await b.close()})();
