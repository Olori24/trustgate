import {createServer} from "node:http";import {readFile} from "node:fs/promises";import {extname,join,normalize} from "node:path";
const root=new URL("../public/",import.meta.url).pathname;const port=process.env.PORT||4174;
const types={".html":"text/html",".js":"text/javascript",".json":"application/json",".css":"text/css"};
createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,"http://x").pathname);if(p==="/")p="/index.html";
 const file=join(root,normalize(p).replace(/^(\.\.[/\\])+/,""));const body=await readFile(file);
 res.writeHead(200,{"content-type":types[extname(file)]||"text/plain","access-control-allow-origin":"*","cache-control":"no-store"});res.end(body);}
 catch{res.writeHead(404,{"content-type":"application/json","access-control-allow-origin":"*"});res.end('{"error":"not found"}');}
}).listen(port,()=>console.log(`TrustGate http://localhost:${port}`));
