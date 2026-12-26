// 只缓存公开应用文件，不拦截模型请求、用户数据或第三方链接。
const version='shiti-app-d509e350034d90de'
const files=['/','/index.html','/manifest.webmanifest','/app.js','/engine.js','/export.js','/style.css','/logo.svg','/hero.svg','/icon-192.png','/icon-512.png','/icon-180.png','/lib/browser.js','/lib/tesseract.min.js']
const ocr=['/lib/worker.min.js','/lib/chi_sim.traineddata.gz','/lib/tesseract-core-lstm.wasm.js','/lib/tesseract-core-simd-lstm.wasm.js','/lib/tesseract-core-relaxedsimd-lstm.wasm.js']
self.addEventListener('install',e=>e.waitUntil(
 caches.open(version).then(c=>c.addAll(files.map(path=>new Request(path,{cache:'reload'}))))
))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('shiti-app-')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin||(!files.includes(url.pathname)&&!ocr.includes(url.pathname)))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=await cache.match(url.pathname)
  if(hit)return hit
  const response=await fetch(req)
  if(response.ok&&!url.search){
    try{await cache.put(url.pathname,response.clone())}catch{}
  }
  return response
 })())
})
self.addEventListener('message',event=>{
 if(event.data!=='cache-ocr')return
 event.waitUntil(caches.open(version).then(c=>c.addAll(ocr)).then(
  ()=>event.ports[0].postMessage(true),()=>event.ports[0].postMessage(false)
 ))
})
