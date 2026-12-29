/* Leitura local de PDF, Word, ODT, texto, legendas e comentários do Instagram. Funções puras, testáveis no Node. */
const Fontes=(()=>{
 const limpa=s=>s.replace(/\u00ad/g,'').replace(/[ \t\u00a0]+/g,' ').trim()
 // ------------------------------------------------ PDF: linhas -> parágrafos
 function linhasPdf(items){
  const L=[];let a=null
  for(const i of items){
   if(!i.str&&!i.hasEOL)continue
   const x=i.transform[4],y=i.transform[5],h=i.height||a?.h||10
   if(i.str.trim()||!a){
    if(!a||Math.abs(y-a.y)>Math.max(2,Math.min(h,a.h)*.6)||x<a.x1-a.w*.5-20){a={t:'',x,y,h,x1:x,w:0};L.push(a)}
    if(a.t&&x-a.x1>h*.18&&!/\s$/.test(a.t)&&!/^\s/.test(i.str))a.t+=' '
    a.t+=i.str;a.x1=Math.max(a.x1,x+i.width);a.w=a.x1-a.x;a.h=Math.max(a.h,h)
   }else if(i.str)a.t+=' '
  }
  return L.map(l=>({...l,t:limpa(l.t)})).filter(l=>l.t)
 }
 const mediana=xs=>{const s=[...xs].sort((a,b)=>a-b);return s.length?s[s.length>>1]:0}
 function paragrafosPdf(pags){
  // Cabeçalhos e rodapés repetidos e números de página saem.
  const marca=t=>t.toLowerCase().replace(/\d+/g,'#').replace(/\s+/g,' '),cont=new Map()
  for(const L of pags)for(const t of new Set([...L.slice(0,2),...L.slice(-2)].map(l=>marca(l.t))))cont.set(t,(cont.get(t)||0)+1)
  const rep=t=>pags.length>=3&&(cont.get(marca(t))||0)>=Math.max(3,pags.length*.4)
  const out=[]
  pags.forEach((L0,p)=>{
   const L=L0.filter((l,i)=>!((i<2||i>=L0.length-2)&&(rep(l.t)||/^(p[áa]g(ina|\.)?\s*)?\d{1,4}(\s*(de|\/)\s*\d+)?$/i.test(l.t))))
   const hm=mediana(L0.map(l=>l.h));for(let i=L.length-1;i>=0;i--)if(/^\d{1,3}$/.test(L[i].t)&&L[i].h<hm*.8)L.splice(i,1)
   if(!L.length)return
   const gaps=L.slice(1).map((l,i)=>L[i].y-l.y).filter(g=>g>0),g=mediana(gaps),dir=Math.max(...L.map(l=>l.x1)),esq=mediana(L.map(l=>l.x))
   L.forEach((l,i)=>{
    const a=i?L[i-1]:null
    // Parágrafo que continua na página seguinte: pula notas de rodapé, que têm letra menor.
    const u=a?out.at(-1):out.slice(-5).reverse().find(x=>Math.abs(x.h-l.h)<=1.2)
    const dy=a?a.y-l.y:0,viz=Math.max(i>1?L[i-2].y-a.y:0,i<L.length-1?l.y-L[i+1].y:0),ref=viz>0?viz:g
    const fim=u&&/[.!?:;…”"»)]$/.test(u.t)
    const novo=!u||(a?(dy>ref*1.45||dy>l.h*2.5||a.y-l.y<0||(l.x-esq>12&&a.x-esq<=12&&fim)||(a.x1<dir-(dir-esq)*.12&&(fim||l.x-esq>12||a.h>l.h*1.12||a.h<l.h*.88))||Math.abs(a.h-l.h)>Math.max(1.6,l.h*.18)||/^[•●▪–-]\s/.test(l.t)):(fim||/^\d+(\.\d+)*\s+[A-ZÀ-Ý]/.test(l.t)||/^[•●▪]\s/.test(l.t)))
    if(novo)out.push({t:l.t,p:p+1,h:l.h})
    else u.t=/[a-zà-ÿ]-$/i.test(u.t)&&/^[a-zà-ÿ]/.test(l.t)?u.t.slice(0,-1)+l.t:u.t+' '+l.t
   })
  })
  return out
 }
 // ------------------------------------------------ Word (.docx) e ODT
 async function inflar(b){
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
 }
 async function doZip(buf,nome){
  const v=new DataView(buf),u=new Uint8Array(buf);let e=u.length-22
  while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--
  if(e<0)throw Error('O arquivo não é um documento válido ou está corrompido.')
  let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true),d=new TextDecoder()
  for(let i=0;i<n&&v.getUint32(p,true)===0x02014b50;i++){
   const nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true)
   if(d.decode(u.subarray(p+46,p+46+nl))===nome){
    if(v.getUint16(p+8,true)&1)throw Error('O documento está protegido por senha.')
    const o=v.getUint32(p+42,true),i0=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),b=u.subarray(i0,i0+v.getUint32(p+20,true)),m=v.getUint16(p+10,true)
    if(v.getUint32(p+24,true)>3e8)throw Error('O documento é grande demais.')
    return d.decode(m===8?await inflar(b):b)
   }
   p+=46+nl+xl+cl
  }
  return null
 }
 const desxml=s=>s.replace(/&(lt|gt|quot|apos|amp|#x[0-9a-f]+|#\d+);/gi,(m,c)=>({lt:'<',gt:'>',quot:'"',apos:"'",amp:'&'})[c]??String.fromCodePoint(c[1]==='x'||c[1]==='X'?parseInt(c.slice(2),16):+c.slice(1)))
 function textoWord(xml){
  // Texto excluído em controle de alterações não entra; o inserido entra.
  xml=xml.replace(/<w:del [\s\S]*?<\/w:del>/g,'').replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g,'')
  return [...xml.matchAll(/<w:p(?=[ >])[^>]*?(?:\/>|>([\s\S]*?)<\/w:p>)/g)].map(m=>limpa(desxml([...(m[1]||'').matchAll(/<w:t(?=[ >])[^>]*>([\s\S]*?)<\/w:t>|<w:(tab|br|cr)(?=[ \/])[^>]*>|<w:noBreakHyphen\/>/g)].map(t=>t[1]??(t[2]?' ':'-')).join('')))).filter(Boolean)
 }
 const textoOdt=xml=>[...xml.matchAll(/<text:(p|h)(?=[ >])[^>]*>([\s\S]*?)<\/text:\1>/g)].map(m=>limpa(desxml(m[2].replace(/<text:(s|tab|line-break)[^>]*>/g,' ').replace(/<[^>]+>/g,'')))).filter(Boolean)
 async function word(buf){const x=await doZip(buf,'word/document.xml');if(!x)throw Error('Não encontrei o texto. Confira se é um .docx.');return textoWord(x)}
 async function odt(buf){const x=await doZip(buf,'content.xml');if(!x)throw Error('Não encontrei o texto do ODT.');return textoOdt(x)}
 // ------------------------------------------------ unidades de análise
 function frases(t){
  if(typeof Intl!=='undefined'&&Intl.Segmenter){
   const r=[];for(const s of new Intl.Segmenter('pt-BR',{granularity:'sentence'}).segment(t)){const x=s.segment.trim();if(!x)continue;if(r.length&&(/(^|\s|\()([Aa]rts?|pp?|n|v|ed|al|[Dd]ra?|[Ss]ra?|[Pp]rofa?|[Cc]f|ex|[Ii]nc|fls?|[A-Z])\.$/.test(r.at(-1))||/^[a-zà-ÿ(]/.test(x)))r[r.length-1]+=' '+x;else r.push(x)}return r
  }
  return t.split(/(?<=[.!?…])\s+/)
 }
 // pars: [{t,p}] p = página (0 quando não há)
 function unidades(pars,unidade,nome){
  let u
  if(unidade==='documento')u=[{t:pars.map(x=>x.t).join('\n'),r:'inteiro'}]
  else if(unidade==='pagina'){const m=new Map();for(const x of pars)m.set(x.p,(m.has(x.p)?m.get(x.p)+'\n':'')+x.t);u=[...m].map(([p,t])=>({t,r:p?'pág. '+p:'inteiro'}))}
  else{let i=0;const pre=unidade==='frase'?'frase ':'par. ';u=pars.flatMap(x=>(unidade==='frase'?frases(x.t):[x.t]).map(t=>({t,r:(x.p?'pág. '+x.p+' · ':'')+pre+(++i)})))}
  return u.filter(x=>x.t.trim()).map(x=>({videoId:nome,titulo:nome,id:x.r,idPai:'',texto:x.t,tipo:'trecho',autor:'',curtidas:0}))
 }
 // ------------------------------------------------ transcrição e legendas
 const relogio=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(s%60).padStart(2,'0')}
 const seg=t=>t.replace(',','.').split(':').reduce((a,x)=>a*60+Number(x),0)
 function legenda(raw){
  const out=[]
  for(const b of raw.replace(/\r/g,'').split(/\n\s*\n/)){
   const l=b.split('\n'),i=l.findIndex(x=>x.includes('-->'));if(i<0)continue
   const m=l[i].match(/([\d:.,]+)\s*-->/);const t=limpa(l.slice(i+1).join(' ').replace(/<[^>]+>/g,''));if(m&&t&&out.at(-1)?.t!==t)out.push({s:seg(m[1]),t})
  }
  if(!out.length)throw Error('Não encontrei legendas neste arquivo.')
  return juntar(out)
 }
 // Junta pedaços curtos até o fim da frase, com no máximo 30 segundos.
 function juntar(xs){const j=[];for(const x of xs){const u=j.at(-1);if(u&&!/[.!?…]$/.test(u.t)&&x.s-u.s<30)u.t+=' '+x.t;else j.push({...x})}return j}
 const roteiro=xs=>xs.map(x=>'['+relogio(x.s)+'] '+x.t).join('\n')
 function doRoteiro(t,nome){
  const out=[]
  for(const l of t.split(/\n/)){const m=l.match(/^\s*\[(\d+(?::\d\d){1,2})\]\s*(.*)$/),x=limpa(m?m[2]:l);if(!x)continue;if(m||!out.length)out.push({r:m?m[1]:'00:00',t:x});else out.at(-1).t+=' '+x}
  const v=new Map();return out.map(x=>{const n=(v.get(x.r)||0)+1;v.set(x.r,n);return {videoId:nome,titulo:nome,id:'min. '+x.r+(n>1?' ('+n+')':''),idPai:'',texto:x.t,tipo:'fala',autor:'',curtidas:0}})
 }
 // Corta o áudio em blocos de até 28 s, no ponto mais silencioso dos últimos 6 s. Blocos sem som saem.
 function blocos(a,sr=16000){
  const out=[],max=28*sr,pas=sr/10|0;let i=0
  while(i<a.length){
   let f=Math.min(a.length,i+max)
   if(f<a.length){let best=Infinity,c=f;for(let k=f-6*sr;k+pas<=f;k+=pas){let e=0;for(let j=k;j<k+pas;j++)e+=a[j]*a[j];if(e<best){best=e;c=k+(pas>>1)}}f=c}
   let e=0;for(let j=i;j<f;j++)e+=a[j]*a[j]
   if(Math.sqrt(e/Math.max(1,f-i))>.0015&&f-i>sr*.3)out.push([i,f])
   i=f
  }
  return out
 }
 // O modelo às vezes repete a mesma frase em trechos sem fala.
 const repetitivo=t=>{const w=t.toLowerCase().match(/[\p{L}\d]+/gu)||[];return w.length>=12&&new Set(w).size/w.length<.2}
 // ------------------------------------------------ Instagram
 const mil=s=>{const m=String(s).toLowerCase().match(/([\d.,]+)\s*(mil|mi|k|m)?/);if(!m)return 0;return m[2]?Math.round(Number(m[1].replace(',','.'))*({mil:1e3,k:1e3,mi:1e6,m:1e6})[m[2]]):Number(m[1].replace(/[.,]/g,''))||0}
 const T=/^(editado\s*[•·]\s*)?\d+\s*(s|min|m|h|d|sem|w|a|y)\.?(\s*[•·]?\s*(editado|edited))?$/i,U=/^(?=.*[a-z0-9])[a-z0-9_](?:[a-z0-9._]{0,28}[a-z0-9_])?$/i
 const LIKE=/^([\d.,]+\s*(?:mil|mi|k|m)?)\s*(curtidas?|likes?)$/i,LIXO=/^(foto do perfil de .*|.*'s profile picture|responder|reply|ver tradução|see translation|ver (todas as |mais )?\d* ?respostas?.*|view (all )?\d* ?(more )?repl.*|ocultar (todas as )?respostas|hide (all )?replies|curtir|like|seguir|follow|verificado|verified|editado|edited|autor|author|opções.*|options|[•·…]+|mais opções.*|curtid[oa] pel[oa] (autor|criador).*|carregar mais comentários|load more comments)$/i
 const COMB=/^(\d+\s*(?:s|min|m|h|d|sem|w|a|y))\s*(?:([\d.,]+\s*(?:mil|mi|k|m)?)\s*(?:curtidas?|likes?))?\s*(?:responder|reply).*$/i
 function instagramTexto(raw,nome){
  const l=raw.replace(/\u00a0/g,' ').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),out=[];let c=null,fim=true
  const util=i=>{for(let j=i;j<l.length&&j<i+4;j++)if(!LIXO.test(l[j]))return l[j];return ''}
  l.forEach((x,i)=>{
   if(U.test(x)&&!T.test(x)&&!LIXO.test(x)&&(T.test(util(i+1))||(fim&&util(i+1)))&&!(c&&!c.t.length&&!c.novo)){
    // nome repetido (alt da foto + nome) não abre outro comentário
    if(c&&!c.t.length&&c.a===x)return
    c={a:x,t:[],k:0,novo:true};out.push(c);fim=false;return
   }
   if(!c)return
   c.novo=false
   const m=x.match(COMB);if(m){if(m[2])c.k=mil(m[2]);fim=true;return}
   if(T.test(x))return
   const k=x.match(LIKE);if(k){c.k=mil(k[1]);fim=true;return}
   if(LIXO.test(x)){if(/^(responder|reply)$/i.test(x))fim=true;return}
   c.t.push(x)
  })
  const ok=out.filter(c=>c.t.length)
  if(!ok.length)throw Error('Não reconheci comentários neste texto. Copie a lista a partir do primeiro nome de usuário, com o tempo e o “Responder”.')
  return ok.map((c,i)=>({videoId:nome,titulo:nome,id:'ig'+(i+1),idPai:'',texto:c.t.join('\n'),tipo:'comentário',autor:c.a,curtidas:c.k}))
 }
 // Resposta da API oficial: {data:[{id,text,username,timestamp,like_count,replies:{data:[]}}]}
 function instagramApi(o,nome){
  const lista=Array.isArray(o)?o:o?.data||o?.comments?.data;if(!Array.isArray(lista))return null
  if(!lista.some(c=>c&&typeof c.text==='string'))return null
  const f=(c,pai)=>({videoId:nome,titulo:nome,id:String(c.id),idPai:pai,texto:c.text||'',tipo:pai?'resposta':'comentário',autor:c.username||c.from?.username||'',curtidas:c.like_count||0,publicado:c.timestamp||''})
  return lista.filter(c=>c?.id).flatMap(c=>[f(c,c.parent_id?String(c.parent_id):''),...(c.replies?.data||[]).filter(r=>r?.id).map(r=>f(r,String(c.id)))])
 }
 // ------------------------------------------------ Instagram pelo link (API oficial, Instagram Login)
 const codigoIg=u=>(String(u).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/i)||[])[1]||''
 class ErroIg extends Error{}
 async function extrairInstagram({links,token,busca=fetch,sinal,aviso=()=>{}}){
  const base='https://graph.instagram.com/v26.0/',cod=[...new Set(links.split(/\s+/).filter(Boolean).map(l=>{const c=codigoIg(l);if(!c)throw new ErroIg('Link não reconhecido: '+l.slice(0,80)+'. Use o endereço de uma publicação ou reel, com /p/ ou /reel/.');return c}))]
  token=String(token||'').trim()
  if(!cod.length)throw new ErroIg('Cole o link da publicação.')
  if(!token)throw new ErroIg('Falta o código de acesso da conta que fez a publicação. Veja “Como obter o código de acesso”. Se a publicação for de outra pessoa, use “Copiar da tela”.')
  if(/^EAA/.test(token))throw new ErroIg('Este código é do Facebook. Gere um código em “API setup with Instagram login”; ele começa com IG.')
  const get=async(u,p)=>{
   const x=new URL(u.startsWith('http')?u:base+u);if(x.origin!=='https://graph.instagram.com')throw new ErroIg('Endereço de continuação inesperado.')
   for(const [k,v] of Object.entries(p||{}))x.searchParams.set(k,v);x.searchParams.set('access_token',token)
   let r;try{r=await busca(x.toString(),{signal:sinal,credentials:'omit',referrerPolicy:'no-referrer'})}catch{throw new ErroIg(sinal?.aborted?'Extração interrompida.':'Sem conexão com o Instagram. Confira a internet e abra o Vozes no Chrome ou Edge, fora da pré-visualização.')}
   const j=await r.json().catch(()=>({}))
   if(!r.ok||j.error){
    const c=j.error?.code,e=new ErroIg(c===190?'O Instagram recusou o código de acesso: está errado ou venceu. Gere outro.':[4,17,32,613].includes(c)?'O Instagram atingiu o limite de consultas. Tente de novo mais tarde.':[10,200].includes(c)?'O código de acesso não tem permissão para ler comentários (instagram_business_manage_comments).':'O Instagram respondeu com erro: '+String(j.error?.message||r.status).split(token).join('…'));e.codigo=c;throw e
   }
   return j
  }
  const eu=await get('me',{fields:'user_id,username'}),achou=new Map();let j=await get('me/media',{fields:'id,permalink,caption,timestamp,like_count,comments_count',limit:'100'}),vistos=0
  for(;;){
   for(const m of j.data||[]){const c=codigoIg(m.permalink||'');if(cod.includes(c))achou.set(c,m)}
   vistos+=(j.data||[]).length;aviso('Procurando a publicação em @'+eu.username+': '+vistos+' verificadas…')
   if(achou.size===cod.length||!j.paging?.next)break
   j=await get(j.paging.next)
  }
  const rows=[],posts=[],notas=[]
  const campos=n=>n?'id,text,timestamp,username,like_count':'id,text,timestamp,username'
  for(const c of cod){
   const m=achou.get(c)
   if(!m){notas.push('A publicação '+c+' não é de @'+eu.username+'. A API oficial só entrega comentários da conta dona do código de acesso.');continue}
   const leg=limpa((m.caption||'').replace(/\s+/g,' ')),titulo='@'+eu.username+' · '+(leg?leg.slice(0,70)+(leg.length>70?'…':''):c),L=[]
   const add=(x,pai)=>L.push({videoId:c,titulo,canal:'Instagram',id:String(x.id),idPai:pai,texto:x.text||'',tipo:pai?'resposta':'comentário',autor:x.username||'',curtidas:x.like_count||0,publicado:x.timestamp||''})
   let q,curt=true
   try{q=await get(m.id+'/comments',{fields:campos(1)+',replies.limit(50){'+campos(1)+'}',limit:'50'})}
   catch(e){if(e.codigo!==100)throw e;curt=false;q=await get(m.id+'/comments',{fields:campos(0)+',replies.limit(50){'+campos(0)+'}',limit:'50'})}
   try{for(;;){
    for(const x of q.data||[]){add(x,'');let r=x.replies;while(r){for(const y of r.data||[])add(y,String(x.id));r=r.paging?.next?await get(r.paging.next):null}}
    aviso('Extraindo '+c+': '+L.length+' de '+(m.comments_count??'?')+' comentários…')
    if(!q.paging?.next)break;q=await get(q.paging.next)
   }}catch(e){if(!L.length)throw e;notas.push(c+': coleta parcial. '+e.message)}
   if(!L.length&&m.comments_count>0)notas.push(c+': a publicação tem '+m.comments_count+' comentários, mas o Instagram não entregou nenhum. Confira a permissão instagram_business_manage_comments.')
   else if(!L.length)notas.push(c+': publicação sem comentários.')
   else if(!curt)notas.push(c+': o Instagram não informou as curtidas dos comentários.')
   rows.push(...L);posts.push({id:c,title:titulo,channel:'Instagram',date:(m.timestamp||'').slice(0,10),likes:m.like_count,informados:m.comments_count,extraidos:L.length})
  }
  return {rows,posts,notas,conta:eu.username}
 }
 return {codigoIg,extrairInstagram,linhasPdf,paragrafosPdf,word,odt,textoWord,frases,unidades,legenda,juntar,roteiro,doRoteiro,relogio,blocos,repetitivo,instagramTexto,instagramApi}
})()
if(typeof module!=='undefined')module.exports=Fontes
