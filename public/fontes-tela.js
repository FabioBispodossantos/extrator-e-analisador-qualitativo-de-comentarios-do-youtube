/* Janela "Outras fontes": documentos, áudio e vídeo, Instagram. */
;(()=>{
 const CDN='https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js'
 const MIDIA=/\.(mp4|m4v|webm|mov|mkv|mp3|m4a|aac|wav|ogg|oga|opus|flac)$/i,DOC=/\.(pdf|docx|odt|txt|md|doc)$/i,LEG=/\.(srt|vtt)$/i
 const f=id=>el('f'+id),n0=x=>x.toLocaleString('pt-BR'),nomeLimpo=n=>n.replace(/\.[^.]+$/,'')
 let certeza=false,modo='',docs=[],falas=[],insta=[],posts=[],oper=null,vez=0
 const aviso=(t,ruim)=>{f('msg').textContent=t||'';f('msg').style.color=ruim?'#ae3535':''}
 const barra=v=>{f('prog').hidden=v===null;if(v!==null)f('prog').value=v}
 // ------------------------------------------------ PDF
 // O leitor vai embutido e compactado. Entra como script da própria página: não usa rede, blob nem processo à parte, que páginas restritas bloqueiam.
 async function leitorPdf(){
  if(!window.pdfjsLib){
   const b=Uint8Array.from(atob(el('pdfjs').textContent.trim()),c=>c.charCodeAt(0)),t=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),c=document.createElement('script')
   c.text=t;document.head.append(c);c.remove()
   if(!window.pdfjsLib)throw Error('O navegador impediu a abertura do leitor de PDF. Abra o Vozes.html baixado no Chrome ou Edge.')
  }
  return window.pdfjsLib
 }
 async function lerPdf(buf,passo){
  const P=await leitorPdf(),t=P.getDocument({data:new Uint8Array(buf),isEvalSupported:false});let d
  try{d=await t.promise}catch(e){throw Error(e?.name==='PasswordException'?'PDF protegido por senha. Salve uma cópia sem senha.':'Não foi possível ler este PDF. Ele pode estar corrompido.')}
  const pg=[];let vazias=0
  for(let i=1;i<=d.numPages;i++){passo(i,d.numPages);const p=await d.getPage(i),L=Fontes.linhasPdf((await p.getTextContent()).items);if(L.reduce((s,l)=>s+l.t.length,0)<20)vazias++;pg.push(L);p.cleanup()}
  await t.destroy()
  const pars=Fontes.paragrafosPdf(pg)
  if(vazias===pg.length)throw Error('Este PDF não tem texto, só imagem (digitalizado). O Vozes não faz OCR. Gere uma versão pesquisável, por exemplo abrindo o PDF no Google Docs ou no Word, e tente de novo.')
  return {pars,paginas:pg.length,vazias}
 }
 async function lerDocs(files){
  const meu=++vez;docs=[];previa();const erros=[]
  for(const a of files){
   const ext=a.name.split('.').pop().toLowerCase()
   try{
    aviso('Lendo '+a.name+'…');const buf=await a.arrayBuffer();let r
    if(ext==='pdf')r=await lerPdf(buf,(i,n)=>{if(meu===vez){barra(i/n);aviso('Lendo '+a.name+': página '+i+' de '+n)}})
    else if(ext==='docx')r={pars:(await Fontes.word(buf)).map(t=>({t,p:0}))}
    else if(ext==='odt')r={pars:(await Fontes.odt(buf)).map(t=>({t,p:0}))}
    else if(ext==='doc')throw Error('Formato .doc antigo. Abra no Word e salve como .docx.')
    else{let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{t=new TextDecoder('windows-1252').decode(buf)}const br=/\n\s*\n/.test(t)?/\n\s*\n/:/\n/;r={pars:t.replace(/^\uFEFF/,'').replace(/\r/g,'').split(br).map(x=>({t:x.replace(/\s+/g,' ').trim(),p:0})).filter(x=>x.t)}}
    if(meu!==vez)return
    if(!r.pars.length)throw Error('Documento sem texto.')
    docs.push({nome:nomeLivre(nomeLimpo(a.name)),...r})
   }catch(e){erros.push(a.name+': '+e.message)}
  }
  if(meu!==vez)return
  barra(null);previa()
  aviso([docs.length?n0(docs.length)+' documento(s) lido(s). Confira a prévia e clique em “Usar na análise”.':'',...docs.filter(d=>d.vazias).map(d=>d.nome+': '+d.vazias+' página(s) sem texto, provavelmente imagem.'),...erros].filter(Boolean).join(' '),!docs.length)
 }
 // Nome repetido na base ou no lote recebe número, para não misturar documentos.
 function nomeLivre(n){const u=new Set([...(f('soma').checked&&full?full.rows.map(r=>r.videoId):[]),...docs.map(d=>d.nome),...falas.map(d=>d.nome)]);let x=n,i=2;while(u.has(x))x=n+' ('+i+++')';return x}
 // ------------------------------------------------ transcrição
 // Processo clássico: o Chrome não aceita processo do tipo módulo em página aberta como arquivo.
 const codigo=()=>`let a,m,pipeline;const lib=import('${CDN}').then(async x=>{pipeline=x.pipeline;x.env.allowLocalModels=false;try{await caches.open('transformers-cache')}catch{x.env.useBrowserCache=false}postMessage({vivo:1})}).catch(x=>postMessage({erro:'import '+x}));self.onmessage=async e=>{const d=e.data;try{
 if(m!==d.modelo){const t={};a=await pipeline('automatic-speech-recognition',d.modelo,{dtype:'q8',device:'wasm',progress_callback:p=>{if(p.status==='progress'&&p.total){t[p.file]=[p.loaded,p.total];const v=Object.values(t);postMessage({baixou:v.reduce((s,x)=>s+x[0],0),total:v.reduce((s,x)=>s+x[1],0)})}}});m=d.modelo}
 if(!d.audio)return postMessage({pronto:1});
 const r=await a(d.audio,{task:'transcribe',return_timestamps:true,...(d.idioma?{language:d.idioma}:{})});
 postMessage({ok:(r.chunks?.length?r.chunks:[{timestamp:[0],text:r.text}]).map(c=>[c.timestamp?.[0]||0,c.text])})
}catch(x){postMessage({erro:String(x&&x.message||x)})}}`
 async function transcrever(files){
  if(oper)return
  const w=new Worker(URL.createObjectURL(new Blob([codigo()],{type:'text/javascript'})))
  let ok,ko;const espera=()=>new Promise((a,b)=>{ok=a;ko=b})
  w.onmessage=e=>{const d=e.data;if(d.total){barra(d.baixou/d.total);aviso('Baixando o modelo de transcrição: '+n0(Math.round(d.baixou/1e6))+' de '+n0(Math.round(d.total/1e6))+' MB…')}else if(d.erro)ko(Error(d.erro));else ok(d)}
  w.onerror=()=>ko(Error('rede'))
  oper={parar(){ko(Error('parado'));w.terminate()}};f('go').textContent='Parar'
  const vivo=espera(),modelo=f('mod').value,idioma=f('idi').value,erros=[];aviso('Preparando a transcrição…');barra(0)
  try{
   await vivo;const pr=espera();w.postMessage({modelo});await pr
   for(const a of files){
    let som;aviso('Extraindo o áudio de '+a.name+'…')
    try{if(a.size>1.5e9)throw 0;som=(await new OfflineAudioContext(1,1,16000).decodeAudioData(await a.arrayBuffer())).getChannelData(0)}
    catch{erros.push(a.name+(a.size>1.5e9?': maior que 1,5 GB. Divida o arquivo.':': o navegador não conseguiu ler o áudio. Converta para MP4 ou MP3.'));continue}
    const bl=Fontes.blocos(som),xs=[],t0=Date.now(),nome=nomeLivre(nomeLimpo(a.name))
    if(!bl.length){erros.push(a.name+': sem som.');continue}
    const item={nome,modelo:f('mod').selectedOptions[0].text,texto:'',dur:som.length/16000};falas.push(item)
    for(const [i,[x,y]] of bl.entries()){
     const falta=i?Math.ceil((Date.now()-t0)/i*(bl.length-i)/6e4):0
     barra(i/bl.length);aviso(a.name+': '+Fontes.relogio(x/16000)+' de '+Fontes.relogio(item.dur)+(falta?' · faltam cerca de '+falta+' min':''))
     const p=espera(),au=som.slice(x,y);w.postMessage({modelo,idioma,audio:au},[au.buffer])
     for(const [s,t] of (await p).ok){const l=t.trim();if(l&&!Fontes.repetitivo(l))xs.push({s:x/16000+s,t:l})}
     item.texto=Fontes.roteiro(Fontes.juntar(xs));previa()
    }
    if(!xs.length)erros.push(a.name+': nenhuma fala reconhecida.')
   }
   aviso('Transcrição concluída. Ouça o arquivo e corrija o texto abaixo antes de analisar.'+(erros.length?' '+erros.join(' '):''))
  }catch(e){aviso(e.message==='parado'?'Transcrição interrompida. O que já foi transcrito está abaixo.':/rede|fetch|import|network/i.test(e.message)?'Não consegui baixar o transcritor. Confira a internet e abra o Vozes no Chrome ou Edge, fora da pré-visualização.':'A transcrição falhou: '+e.message)}
  finally{w.terminate();oper=null;barra(null);f('go').textContent='Transcrever';falas=falas.filter(x=>x.texto);previa()}
 }
 // ------------------------------------------------ Instagram
 function lerInsta(t,arq){
  const nome=f('nome').value.trim();if(!nome)throw Error('Dê um nome à publicação. Ex.: Post da campanha 180.')
  let r=null
  if(/\.json$/i.test(arq||'')||/^\s*[\[{]/.test(t)){let j;try{j=JSON.parse(t.replace(/^\uFEFF/,''))}catch{throw Error('O JSON está incompleto ou inválido.')}r=Fontes.instagramApi(j,nome)||importar(JSON.stringify(j),'json',nome)}
  else if(/\.(csv|tsv)$/i.test(arq||'')||/^[^\n]*(texto|text|coment[aá]rio|comment)[^\n]*[;,\t]|^[^\n]*[;,\t][^\n]*(texto|text|coment[aá]rio|comment)\b[^\n]*\n/i.test(t))r=importar(t,'csv',nome)
  else r=Fontes.instagramTexto(t,nome)
  if(!r.length)throw Error('Nenhum comentário encontrado.')
  insta=r.map(c=>({...c,canal:'Instagram'}));posts=[];previa();aviso(n0(insta.length)+' comentário(s) reconhecido(s). Confira a prévia.')
 }
 async function pelaApi(){
  if(oper)return oper.parar()
  const c=new AbortController();oper={parar:()=>c.abort()};insta=[];posts=[];previa();f('ext').textContent='Parar'
  let r=null,erro=null
  try{r=await Fontes.extrairInstagram({links:f('link').value,token:f('tok').value,sinal:c.signal,aviso})}catch(e){erro=e}
  oper=null;f('ext').textContent='Extrair comentários'
  if(r){insta=r.rows;posts=r.posts}
  previa()
  if(erro)return aviso(erro.message,true)
  aviso([insta.length?n0(insta.length)+' comentários e respostas extraídos de @'+r.conta+'. Confira a prévia e clique em “Usar na análise”.':'',...r.notas].filter(Boolean).join(' '),!insta.length)
 }
 // ------------------------------------------------ prévia e envio
 function linhas(){
  if(modo==='doc')return docs.flatMap(d=>Fontes.unidades(d.pars,f('uni').value,d.nome))
  if(modo==='midia')return falas.flatMap(d=>Fontes.doRoteiro(d.texto,d.nome))
  return insta
 }
 function previa(){
  const v=f('ver');v.replaceChildren()
  if(modo==='midia'){
   for(const d of falas){const b=document.createElement('b'),t=document.createElement('textarea'),s=document.createElement('button');b.textContent=d.nome;t.value=d.texto;t.className='transc';t.setAttribute('aria-label','Transcrição de '+d.nome);t.oninput=()=>{d.texto=t.value};s.type='button';s.textContent='Salvar transcrição (TXT)';s.onclick=()=>download(d.nome.replace(/[^\p{L}\d ._-]/gu,'')+'.txt','\ufeff'+d.texto.replace(/\n/g,'\r\n'));v.append(b,t,s)}
  }else{
   const L=linhas()
   if(L.length){
    const p=document.createElement('p'),d=document.createElement('div'),tb=document.createElement('table'),nd=new Set(L.map(x=>x.videoId)).size;p.textContent=modo==='doc'?n0(L.length)+' unidades de análise em '+nd+' documento(s). Primeiras:':n0(L.length)+' comentários. Primeiros:';d.className='rolar'
    for(const x of L.slice(0,25)){const r=tb.insertRow();for(const t of modo==='doc'?[x.id,x.texto.slice(0,300)]:[x.autor||'–',x.texto.slice(0,300),n0(Number(x.curtidas)||0)+' curtidas'])r.insertCell().textContent=t}
    d.append(tb);v.append(p,d)
   }
  }
  f('usar').disabled=!!oper||!(modo==='doc'?docs.length:modo==='midia'?falas.length:insta.length)
 }
 function abrir(m,files){
  if(oper)return
  modo=m;vez++;certeza=false;docs=[];falas=[];insta=[];posts=[];aviso('');barra(null)
  for(const k of ['doc','midia','insta'])el('fp'+k).hidden=k!==m
  f('tit').textContent={doc:'Documentos: PDF, Word, ODT e texto',midia:'Vídeo, áudio ou música: transcrição',insta:'Comentários do Instagram'}[m]
  const tem=full?.rows.length>0;f('somal').hidden=!tem;f('soma').checked=tem
  f('nome').value='';f('txt').value='';f('link').value='';previa()
  if(!el('fonte').open)el('fonte').showModal()
  if(files?.length)receber(files)
 }
 async function receber(files){
  files=[...files]
  if(modo==='insta')return lerInsta(await files[0].text(),files[0].name)
  if(modo==='doc')return lerDocs(files)
  const leg=files.filter(a=>LEG.test(a.name)),mid=files.filter(a=>!LEG.test(a.name))
  for(const a of leg)try{falas.push({nome:nomeLivre(nomeLimpo(a.name)),modelo:'legenda importada',texto:Fontes.roteiro(Fontes.legenda(await a.text()))})}catch(e){aviso(a.name+': '+e.message)}
  previa();if(mid.length){pend=mid;f('lista').textContent=mid.map(a=>a.name).join(', ')+' · clique em Transcrever'}else if(leg.length)f('lista').textContent=''
 }
 let pend=[]
 const tenta=g=>async(...a)=>{try{await g(...a)}catch(e){barra(null);aviso(e.message,true)}}
 f('go').onclick=tenta(async()=>{if(oper)return oper.parar();if(!pend.length)return aviso('Escolha um vídeo ou áudio primeiro.');const x=pend;pend=[];f('lista').textContent='';await transcrever(x)})
 f('uni').onchange=previa
 f('ext').onclick=tenta(pelaApi)
 f('ler').onclick=tenta(()=>lerInsta(f('txt').value))
 for(const [b,i] of [['bdoc','adoc'],['bmid','amid'],['bins','ains']]){f(b).onclick=()=>f(i).click();f(i).onchange=tenta(async e=>{const x=[...e.target.files];e.target.value='';if(x.length)await receber(x)})}
 f('fechar').onclick=()=>{if(oper)oper.parar();pend=[];f('tok').value='';el('fonte').close()}
 el('fonte').oncancel=e=>{if(oper){e.preventDefault();aviso('Clique em Parar antes de fechar.')}}
 f('usar').onclick=tenta(()=>{
  const L=linhas();if(!L.length)throw Error('Não há texto para analisar.')
  const soma=f('soma').checked&&full?.rows.length,info={tipo:{doc:'documentos',midia:'transcrição',insta:'Instagram'}[modo],quando:new Date().toISOString(),itens:modo==='doc'?docs.map(d=>({nome:d.nome,...(d.paginas?{paginas:d.paginas}:{})})):modo==='midia'?falas.map(d=>({nome:d.nome,transcritor:d.modelo})):posts.length?posts.map(p=>({nome:p.title,link:'https://www.instagram.com/p/'+p.id+'/',publicada:p.date,comentariosInformados:p.informados,extraidos:p.extraidos})):[{nome:f('nome').value.trim()}],...(modo==='doc'?{unidade:f('uni').selectedOptions[0].text}:{}),unidades:L.length}
  const base=soma?full.rows.concat(L):L;corpus(base)
  const met={...(soma?method||{}:{}),fontes:[...(soma&&method?.fontes||[]),info]},tit=soma?el('name').textContent.replace(/( \+ outras fontes)?$/,' + outras fontes'):info.itens.map(x=>x.nome).slice(0,2).join(', ')+(info.itens.length>2?' e mais '+(info.itens.length-2):'')
  if(!soma&&dirty&&!certeza){certeza=true;return aviso('Já há uma análise aberta com alterações não salvas. Clique de novo em “Usar na análise” para substituí-la, ou marque “Somar à base já aberta”.')}
  dirty=false;certeza=false
  el('fonte').close();loadRows(base,tit,met,soma?JSON.parse(JSON.stringify(Conteudo.estado())):null,soma?periodo:null);for(const p of posts)Conteudo.video(p.id,{titulo:p.title,canal:'Instagram',...(Number.isFinite(p.likes)?{curt:p.likes}:{})});dirty=true
 })
 el('odoc').onclick=()=>abrir('doc');el('omid').onclick=()=>abrir('midia');el('oins').onclick=()=>abrir('insta')
 el('maisfonte').onchange=()=>{const v=el('maisfonte').value;el('maisfonte').value='';if(v)abrir(v)}
 // Arquivo solto na tela inicial vai para a janela certa.
 window.outraFonte=files=>{const a=[...files],n=a[0]?.name||'';const m=/\.(pdf|docx|odt|doc)$/i.test(n)?'doc':MIDIA.test(n)||LEG.test(n)?'midia':'';if(!m)return false;abrir(m,a.filter(x=>m==='doc'?DOC.test(x.name):MIDIA.test(x.name)||LEG.test(x.name)));return true}
})()
