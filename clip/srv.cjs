// Маленький сервер: отдаёт страницу, движок и шрифты
const http=require('http'),fs=require('fs'),path=require('path');
const T={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
module.exports=()=>new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(__dirname,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(__dirname))return a.writeHead(403).end();fs.readFile(f,(e,d)=>{if(e)return a.writeHead(404).end();a.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});a.end(d)})}).listen(0,'127.0.0.1',()=>r(s))});
