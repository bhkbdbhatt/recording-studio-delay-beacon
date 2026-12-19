const http = require('node:http')
const fs = require('node:fs')
const types = {html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg',woff2:'font/woff2'}
http.createServer((req,res) => {
  const name = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html'
  if (!/^(index\.html|app\.js|queue\.js|style\.css|cover\d\.jpg|profile\.jpg|inter\.woff2|lucide\.js)$/.test(name)) {
    return res.writeHead(404).end()
  }
  res.setHeader('Content-Type',types[name.split('.').pop()])
  fs.createReadStream(name).on('error',()=>res.writeHead(404).end()).pipe(res)
}).listen(4173,'127.0.0.1')
