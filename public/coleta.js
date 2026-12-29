;(()=>{
 const local='http://127.0.0.1:47831'
 const apiRoot=location.origin===local?'':local
 const fields=['subject','homeKey','from','to','limit','findBtn','collect','selectAll']
 const today=new Date()
 el('to').value=today.toISOString().slice(0,10)
 el('from').value=new Date(today-365*86400000).toISOString().slice(0,10)
 let run=null,items=[],search=null
 try{el('homeKey').value=localStorage.getItem('prv_chave')||''}catch{}
 const notice=t=>el('notice').textContent=t
 function busy(isBusy){
  fields.forEach(id=>el(id).disabled=isBusy)
  el('choices').querySelectorAll('input').forEach(i=>i.disabled=isBusy)
  el('stopFetch').hidden=!isBusy
  if(isBusy){run=new AbortController();el('helpServer').hidden=true}else run=null
 }
 el('stopFetch').onclick=()=>run?.abort()
 const budget=b=>{if(b)el('budget').textContent='Saldo local de hoje · '+b.buscas+' buscas e '+b.consultas+' chamadas de comentários. O saldo do Google pode ser menor.'}
 // Com chave própria, consulta o YouTube direto do navegador, sem o servidor local.
 async function direto(action,body,chave){
  const c=new PesquisaYT.Cliente({chave,sinal:run.signal})
  if(action==='buscar'){
   const r=await c.buscar({termos:[body.q],de:body.from,ate:body.to,paginas:1})
   if(!r.videos.length&&r.erros.length)throw Error(r.erros.join(' '))
   return {videos:r.videos.filter(v=>v.publicado.slice(0,10)>=body.from&&v.publicado.slice(0,10)<=body.to).map(v=>({id:v.id,title:v.titulo,channel:v.canal,date:v.publicado.slice(0,10),views:v.visualizacoes,likes:v.curtidas})),more:r.videos.length>=50}
  }
  const comments=[];let warning=''
  try{await c.comentarios(body.videoId,{max:body.max,respostas:true,ordem:'time',aoReceber:l=>comments.push(...l)})}
  catch(e){if(!comments.length){const x=Error(e.message);x.skip=!e.fatal&&e.motivo!=='interrompido'&&e.motivo!=='rede';throw x}warning=e.message}
  return {comments,warning,limit:comments.length>=body.max}
 }
 async function request(action,body){
  const chave=el('homeKey').value.trim()
  if(chave)return direto(action,body,chave)
  let response
  try{
   response=await fetch(apiRoot+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Vozes':'1'},body:JSON.stringify(body),signal:run.signal,redirect:'error',credentials:'omit'})
  }catch(e){
   if(run.signal.aborted)throw Error('Coleta interrompida.')
   el('helpServer').hidden=false
   el('homeKey').focus()
   throw Error('O servidor local não está aberto. Cole sua chave do YouTube no campo acima e clique em Pesquisar de novo, ou abra Iniciar.cmd.')
  }
  const data=await response.json()
  if(!response.ok){const err=Error(data.error||'Falha na consulta.');err.skip=response.status===409;throw err}
  budget(data.balance)
  return data
 }
 for(const id of ['subject','from','to'])el(id).oninput=()=>{items=[];el('results').hidden=true;notice('')}
 el('findForm').onsubmit=async e=>{
  e.preventDefault()
  if(run)return
  search={q:el('subject').value.trim(),from:el('from').value,to:el('to').value}
  if(!search.q||search.from>search.to)return notice('Confira o assunto e a ordem das datas.')
  items=[];el('results').hidden=true;busy(true);notice('Consultando o YouTube…')
  try{
   const data=await request('buscar',search)
   items=data.videos
   el('choices').replaceChildren()
   for(const [i,v] of items.entries()){
    const label=document.createElement('label'),check=document.createElement('input'),span=document.createElement('span')
    label.style.cssText='display:flex;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid #e1ebef;cursor:pointer'
    check.type='checkbox';check.checked=i===0
    const name=document.createElement('b'),by=document.createElement('small')
    name.textContent=v.title;by.textContent=v.channel+' · '+v.date.split('-').reverse().join('/')+(Number.isFinite(v.likes)?' · '+v.likes.toLocaleString('pt-BR')+' curtidas':'')+' · '+v.id
    by.style.display='block';span.append(name,by);label.append(check,span);el('choices').append(label)
   }
   el('results').hidden=!items.length
   notice(items.length?items.length+' vídeo(s) nesta página. O primeiro está selecionado.'+(data.more?' Há outros resultados no YouTube.':''):'Nenhum vídeo encontrado. Altere o período ou o assunto.')
  }catch(e){notice(e.message)}finally{busy(false)}
 }
 el('selectAll').onclick=()=>{
  const a=[...el('choices').querySelectorAll('input')],flag=a.some(x=>!x.checked)
  a.forEach(x=>x.checked=flag)
 }
 el('collect').onclick=async()=>{
  if(run)return
  const videos=items.filter((v,i)=>el('choices').children[i].querySelector('input').checked)
  if(!videos.length)return notice('Marque pelo menos um vídeo.')
  const max=Number(el('limit').value),rows=[],info=[]
  busy(true)
  try{
   for(const [i,v] of videos.entries()){
    notice('Vídeo '+(i+1)+' de '+videos.length+' · '+rows.length+' mensagens recebidas')
    try{
     const d=await request('comentarios',{videoId:v.id,max})
     rows.push(...d.comments)
     info.push({...v,total:d.comments.length,observacao:d.warning||(d.limit?'Limite de mensagens alcançado':'')})
    }catch(e){info.push({...v,total:0,observacao:e.message});if(!e.skip)break}
   }
   const report={...search,max,selecionados:videos.length,coleta:new Date().toISOString(),videos:info}
   const summary=info.length+' de '+videos.length+' vídeos processados · '+rows.length+' mensagens. '+info.filter(v=>v.observacao).map(v=>v.id+' — '+v.observacao).join(' ')
   notice(summary)
   if(rows.length)loadRows(rows,search.q,report)
  }finally{busy(false)}
 }
})()
