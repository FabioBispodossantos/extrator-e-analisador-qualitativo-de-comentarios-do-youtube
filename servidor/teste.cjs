const make=require('./voz.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const key='teste-interno-sem-credencial'
const transport=async(url,opt)=>{
 assert(!url.href.includes(key));assert.equal(opt.headers['X-Goog-Api-Key'],key)
 const id='abcdefghijk'
 if(url.pathname.endsWith('/search')){
  if(url.searchParams.get('q')==='falha')return Response.json({error:{message:key}},{status:403})
  return Response.json({items:[{id:{videoId:id},snippet:{title:'Escola e cidadania',channelTitle:'Canal de teste',publishedAt:'2025-12-31T23:59:59Z'}}]})
 }
 if(url.pathname.endsWith('/videos'))return Response.json({items:[{id,snippet:{title:'Escola e cidadania'},statistics:{viewCount:'90',likeCount:'7'}}]})
 const msg=(id,textDisplay)=>({id,snippet:{textDisplay,publishedAt:'2026-01-01T00:00:00Z'}})
 if(url.pathname.endsWith('/commentThreads')){
  if(url.searchParams.get('videoId')==='disabled123')return Response.json({error:{errors:[{reason:'commentsDisabled'}]}},{status:403})
  if(url.searchParams.get('pageToken'))return Response.json({items:[]})
  return Response.json({items:[{snippet:{topLevelComment:msg('C1','Aprender'),totalReplyCount:1}}],nextPageToken:'A'})
 }
 return Response.json({items:[msg('C2','Concordo')]})
}
module.exports=()=>make({key,transport,file:':memory:'})
if(require.main===module)(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vozes-')),file=path.join(dir,'uso.sqlite')
 let date=new Date('2026-12-01T11:00Z'),url,s
 async function start(){s=make({key,file,transport,limits:{search:2,other:6},now:()=>date});await new Promise(ok=>s.listen(0,'127.0.0.1',ok));url='http://127.0.0.1:'+s.address().port}
 async function post(method,data,status=200,origin=url){
 const r=await fetch(url+'/api/'+method,{method:'POST',headers:{Origin:origin,'X-Vozes':'1','Content-Type':'application/json'},body:JSON.stringify(data)})
 const t=await r.text();assert(!t.includes(key));assert.equal(r.status,status,t);return JSON.parse(t)}
 try{
 await start()
 const form={q:'educação',from:'2025-01-01',to:'2025-12-31'}
 await post('buscar',form,403,'https://example.org')
 await post('buscar',{...form,from:'2025-02-31'},400)
 assert.equal((await post('buscar',form,200,'http://tauri.localhost')).videos[0].likes,7)
 await post('buscar',{...form,q:'falha'},502)
 await post('buscar',form,429)
 const a=await post('comentarios',{videoId:'abcdefghijk',max:100})
 assert.equal(a.comments[1].idPai,'C1');assert.equal(a.balance.consultas,2)
 await post('comentarios',{videoId:'disabled123',max:100},409)
 await new Promise(ok=>s.close(ok));await start()
 await post('buscar',form,429)
 date=new Date('2026-12-02T08:01Z')
 assert.equal((await post('status',{})).buscas,2)
 assert(!fs.readFileSync(file).includes(key))
 console.log('Servidor OK: datas, origem, paginação, respostas, erros, sigilo e saldo persistente')
 }finally{if(s.listening)await new Promise(ok=>s.close(ok));fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
