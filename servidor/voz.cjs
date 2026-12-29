'use strict'
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {DatabaseSync}=require('node:sqlite')
const home=fs.existsSync(path.join(__dirname,'Inicio.html'))?__dirname:path.join(__dirname,'..','public')
const {Cliente}=require(path.join(home,'nucleo.js'))
const pacific=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'})
const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)
class Failure extends Error{constructor(status,msg){super(msg);this.status=status}}
function make({key,file,transport=fetch,limits={search:90,other:9000},now=()=>new Date()}){
 if(!key||key.length<20)throw Error('Credencial ausente ou incompleta.')
 const db=new DatabaseSync(file)
 db.exec('CREATE TABLE IF NOT EXISTS uso(dia TEXT PRIMARY KEY, search INTEGER DEFAULT 0, other INTEGER DEFAULT 0)')
 const day=()=>pacific.format(now())
 function balance(){
  const row=db.prepare('SELECT search,other FROM uso WHERE dia=?').get(day())||{search:0,other:0}
  return {buscas:limits.search-row.search,consultas:limits.other-row.other}
 }
 function reserve(bucket){
  const date=day()
  db.prepare('INSERT OR IGNORE INTO uso(dia) VALUES(?)').run(date)
  const update=db.prepare('UPDATE uso SET '+bucket+'='+bucket+'+1 WHERE dia=? AND '+bucket+'<?')
  if(!update.run(date,limits[bucket]).changes)throw new Failure(429,'Limite local do dia atingido. Tente novamente após a meia-noite do Pacífico.')
 }
 let busy=false,requests=[]
 const server=http.createServer(async(req,res)=>{
  let acquired=false
  const local='127.0.0.1:'+server.address().port
  const json=(status,value)=>{if(!res.destroyed){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(value))}}
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY')
  try{
   if(req.headers.host!==local)throw new Failure(403,'Host inválido.')
   if(req.method==='GET'&&req.url==='/'){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(path.join(home,'Inicio.html')).pipe(res);return
   }
   const origin=req.headers.origin
   if(!['http://'+local,'http://tauri.localhost','https://tauri.localhost'].includes(origin))throw new Failure(403,'Origem não autorizada.')
   res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin')
   if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type,x-vozes'});res.end();return}
   if(req.method!=='POST'||!['/api/buscar','/api/comentarios','/api/status'].includes(req.url)||req.headers['x-vozes']!=='1'||req.headers['content-type']!=='application/json')throw new Failure(400,'Requisição inválida.')
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>2048)throw new Failure(413,'Entrada muito longa.')}
   let form
   try{form=JSON.parse(raw)}catch{throw new Failure(400,'JSON inválido.')}
   if(req.url==='/api/status')return json(200,balance())
   if(busy)throw new Failure(429,'O servidor está coletando. Aguarde um instante.')
   requests=requests.filter(t=>Date.now()-t<60000)
   if(requests.length>=30)throw new Failure(429,'Muitas solicitações. Aguarde um minuto.')
   requests.push(Date.now());busy=acquired=true
   const stop=new AbortController()
   res.on('close',()=>stop.abort())
   const signal=AbortSignal.any([stop.signal,AbortSignal.timeout(90000)])
   let calls=0
   const client=new Cliente({chave:'local',sinal:signal})
   client.chamar=async(route,params)=>{
    if(!['search','videos','comments','commentThreads'].includes(route))throw new Failure(400,'Método inválido.')
    if(++calls>60)throw new Failure(429,'Coleta parcial. Limite de 60 chamadas por vídeo.')
    const url=new URL('https://www.googleapis.com/youtube/v3/'+route)
    for(const [k,v] of Object.entries(params))if(v!==undefined&&v!=='')url.searchParams.set(k,v)
    signal.throwIfAborted()
    reserve(route==='search'?'search':'other')
    const r=await transport(url,{headers:{'X-Goog-Api-Key':key},signal,redirect:'error'})
    const data=await r.json()
    if(!r.ok){
     const reason=data.error?.errors?.[0]?.reason
     if(reason==='commentsDisabled')throw new Failure(409,'Comentários desativados neste vídeo.')
     if(['quotaExceeded','dailyLimitExceeded','rateLimitExceeded'].includes(reason)||r.status===429)throw new Failure(429,'O Google atingiu o limite de uso deste projeto.')
     throw new Failure(502,'O YouTube recusou a solicitação. Confira a chave, a API ativada e as restrições no servidor.')
    }
    return data
   }
   if(req.url==='/api/buscar'){
    const {q,from,to}=form||{}
    if(typeof q!=='string'||!q.trim()||q.length>160||!validDate(from)||!validDate(to)||from>to||from<'2005-01-01'||to>'9998-12-31')throw new Failure(400,'Confira o assunto e o período.')
    const data=await client.chamar('search',{part:'snippet',type:'video',q:q.trim(),order:'relevance',maxResults:25,publishedAfter:from+'T00:00:00Z',publishedBefore:new Date(Date.parse(to)+86400000).toISOString()})
    const nums=new Map()
    try{for(const v of await client.detalhes((data.items||[]).map(v=>v.id?.videoId).filter(Boolean)))nums.set(v.id,{views:v.visualizacoes,likes:v.curtidas})}catch(e){if(signal.aborted)throw e}
    return json(200,{videos:(data.items||[]).filter(v=>v.id?.videoId&&v.snippet.publishedAt.slice(0,10)>=from&&v.snippet.publishedAt.slice(0,10)<=to).map(v=>({id:v.id.videoId,title:v.snippet.title,channel:v.snippet.channelTitle,date:v.snippet.publishedAt.slice(0,10),...nums.get(v.id.videoId)})),more:!!data.nextPageToken,balance:balance()})
   }
   const {videoId,max}=form||{}
   if(typeof videoId!=='string'||!/^[-_a-zA-Z0-9]{11}$/.test(videoId)||![100,500,1000].includes(max))throw new Failure(400,'Vídeo ou limite inválido.')
   const comments=[]
   let warning=''
   try{await client.comentarios(videoId,{max,respostas:true,ordem:'time',aoReceber:batch=>comments.push(...batch)})}
   catch(e){if(!comments.length)throw e;warning=e instanceof Failure?e.message:'Coleta interrompida. Dados parciais.'}
   return json(200,{comments,warning,limit:comments.length>=max,balance:balance()})
  }catch(e){json(e instanceof Failure?e.status:502,{error:e instanceof Failure?e.message:'Falha de comunicação com o YouTube. Confira a conexão e tente novamente.'})}
  finally{if(acquired)busy=false}
 })
 server.on('close',()=>db.close())
 return server
}
module.exports=make
if(require.main===module){
 const key=(process.env.YOUTUBE_API_KEY||'').trim()
 delete process.env.YOUTUBE_API_KEY
 const dir=path.join(process.env.LOCALAPPDATA||require('os').homedir(),'VozesServidor')
 fs.mkdirSync(dir,{recursive:true})
 const server=make({key,file:path.join(dir,'uso.sqlite')})
 server.on('error',()=>{console.error('Não foi possível iniciar. Verifique se a porta 47831 já está em uso.');process.exit(1)})
 server.listen(47831,'127.0.0.1',()=>{
  const url='http://127.0.0.1:47831/'
  console.log('Vozes pronto em '+url+'  |  Mantenha esta janela aberta. Ctrl+C encerra o servidor.')
  if(process.platform==='win32')require('node:child_process').spawn('explorer.exe',[url],{stdio:'ignore'}).on('error',()=>{})
 })
}
