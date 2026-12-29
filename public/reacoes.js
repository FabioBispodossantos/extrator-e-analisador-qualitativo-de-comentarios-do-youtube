/* Período dos comentários e painel de curtidas. Usa el, db, full, periodo, download, sheet e Conteudo de studio.html. */
const diaDe=c=>{const t=AC.data(c.publicado);return Number.isFinite(t)?new Date(t).toISOString().slice(0,10):''}
function recortar(base,de,ate){
 if(!de&&!ate)return base
 const groups=new Map(),ids=new Set();let orphans=0
 for(const [k,g] of base.groups){const f=g.filter(c=>{const d=diaDe(c);return d&&(!de||d>=de)&&(!ate||d<=ate)});if(f.length)groups.set(k,f)}
 const rows=[...groups.values()].flat()
 for(const c of rows)ids.add(c.videoId+'\n'+c.id)
 for(const c of rows)if(c.idPai&&!ids.has(c.videoId+'\n'+c.idPai))orphans++
 return {groups,rows,duplicates:base.duplicates,orphans}
}
const br=d=>d.split('-').reverse().join('/')
const nomePeriodo=()=>!periodo.de&&!periodo.ate?'':(periodo.de?'de '+br(periodo.de)+' ':'')+(periodo.ate?'até '+br(periodo.ate):'em diante')
function telaPeriodo(){
 el('cde').value=periodo.de;el('cate').value=periodo.ate
 const ds=full.rows.map(diaDe).filter(Boolean);let a='',z='';for(const d of ds){if(!a||d<a)a=d;if(d>z)z=d}
 const sem=full.rows.length-ds.length
 el('perinfo').textContent=(a?'A base vai de '+br(a)+' a '+br(z)+'. ':'Esta base não traz datas. ')+(sem&&a?sem.toLocaleString('pt-BR')+' mensagens sem data ficam fora de qualquer recorte. ':'')+(nomePeriodo()?'Em uso: '+nomePeriodo()+', com '+db.rows.length.toLocaleString('pt-BR')+' de '+full.rows.length.toLocaleString('pt-BR')+' mensagens.':'Em uso: a base completa.')
}
function aplicarPeriodo(de,ate){
 const erro=t=>{el('perinfo').textContent=t}
 if(el('cde').validity.badInput||el('cate').validity.badInput)return erro('Há uma data incompleta. Preencha dia, mês e ano.')
 if(de&&ate&&de>ate)return erro('A data inicial está depois da final.')
 const novo=recortar(full,de,ate)
 if(!novo.rows.length)return erro('Nenhum comentário nesse período. A base não mudou.')
 const n=Conteudo.estado().amostra.length
 if(n&&!confirm('Mudar o período apaga a amostra atual ('+n+' itens) e os códigos dela. Salve o projeto antes, se quiser guardar. Continuar?'))return
 periodo={de,ate};db=novo;dirty=true;invalidate();Conteudo.baseMudou();filter();telaPeriodo();Reacoes.tela()
}
el('perok').onclick=()=>aplicarPeriodo(el('cde').value,el('cate').value)
el('perfim').onclick=()=>{el('cde').value=el('cate').value='';aplicarPeriodo('','')}

const Reacoes=(()=>{
 let ctl=null,ordem='curtidas'
 const n0=x=>Number.isFinite(x)?x.toLocaleString('pt-BR'):'–',dec=x=>Number.isFinite(x)?x.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}):'–'
 const cel=(tr,x)=>{const d=tr.insertCell();d.append(x instanceof Node?x:String(x));return d}
 function lista(){
  const V=Conteudo.estado().videos,m=new Map()
  for(const c of db.rows){let v=m.get(c.videoId);if(!v){const x=V[c.videoId]||{};v={id:c.videoId,titulo:c.titulo||x.titulo||c.videoId,canal:c.canal||x.canal||'',vis:x.vis,curt:x.curt,des:x.des,fonte:x.fonte||'',base:x.base,n:0,soma:0};m.set(c.videoId,v)}v.n++;v.soma+=c.curtidas}
  for(const v of m.values())v.pos=Number.isFinite(v.curt)&&Number.isFinite(v.des)&&v.curt+v.des>0?100*v.curt/(v.curt+v.des):NaN
  const k={curtidas:'curt',naogostei:'des',comentarios:'soma',visualizacoes:'vis'}[ordem]
  return [...m.values()].sort((a,b)=>(Number.isFinite(b[k])?b[k]:-1)-(Number.isFinite(a[k])?a[k]:-1))
 }
 function resumo(rs){const q=rs.map(r=>r.curtidas),s=q.reduce((a,b)=>a+b,0);return {n:q.length,soma:s,media:q.length?s/q.length:NaN,mediana:q.length?AC.quantil(q,.5):NaN,zero:q.length?100*q.filter(x=>!x).length/q.length:NaN}}
 const partes=()=>[['Todas as mensagens',resumo(db.rows)],['Comentários principais',resumo(db.rows.filter(r=>!r.idPai&&r.tipo!=='resposta'))],['Respostas',resumo(db.rows.filter(r=>r.idPai||r.tipo==='resposta'))],...Conteudo.curtidasPor().map(x=>[x.nome,resumo(x.rows)])].filter(x=>x[1].n)
 function tela(){
  if(!el('reac').open||!db.rows.length)return
  const L=lista(),tb=el('rvid');tb.replaceChildren()
  for(const v of L.slice(0,200)){
   const tr=tb.insertRow(),i=document.createElement('input');i.type='number';i.min=0;i.style.width='110px';i.value=Number.isFinite(v.des)?v.des:'';i.setAttribute('aria-label','Não gostei de '+v.titulo)
   i.onchange=()=>{const x=i.value===''?undefined:Math.max(0,Math.round(Number(i.value)));Conteudo.video(v.id,{des:x,fonte:x===undefined?'':'informado',base:undefined});dirty=true;tela()}
   cel(tr,v.titulo);cel(tr,n0(v.vis));cel(tr,n0(v.curt));cel(tr,i);cel(tr,v.fonte==='estimativa'?'estimativa'+(v.base<100?' fraca':'')+' ('+n0(v.base)+' votos lidos)':v.fonte);cel(tr,Number.isFinite(v.pos)?dec(v.pos)+'%':'–');cel(tr,n0(v.soma))
  }
  const s=k=>L.filter(v=>Number.isFinite(v[k])),t=(k,a=s(k))=>a.length?n0(a.reduce((x,v)=>x+v[k],0))+' em '+a.length+' de '+L.length+' vídeos':'sem dados'
  el('rtot').textContent='Curtidas nos vídeos: '+t('curt')+'. Não gostei: '+t('des')+'. Curtidas nos comentários: '+n0(L.reduce((x,v)=>x+v.soma,0))+'.'+(L.length>200?' A tela mostra 200 vídeos. O Excel traz todos.':'')
  const tc=el('rcom');tc.replaceChildren()
  for(const [nome,r] of partes()){const tr=tc.insertRow();for(const x of [nome,n0(r.n),n0(r.soma),dec(r.media),dec(r.mediana),dec(r.zero)+'%'])cel(tr,x)}
  const tt=el('rtop');tt.replaceChildren()
  for(const c of [...db.rows].sort((a,b)=>b.curtidas-a.curtidas).slice(0,10)){const tr=tt.insertRow();cel(tr,c.texto.slice(0,280));cel(tr,n0(c.curtidas))}
 }
 async function estimar(){
  if(ctl){ctl.abort();return}
  const L=lista().filter(v=>v.fonte!=='informado'&&/^[-_a-zA-Z0-9]{11}$/.test(v.id)&&!Number.isFinite(v.des)),st=el('rst')
  if(!L.length){st.textContent='Nenhum vídeo pendente com ID do YouTube nesta base.';return}
  if(!confirm('Consultar a estimativa de “não gostei” de '+L.length+' vídeo(s)? Os IDs dos vídeos serão enviados ao serviço externo Return YouTube Dislike. Nenhum comentário é enviado.'))return
  ctl=new AbortController();el('rbusca').textContent='Parar';let ok=0,falta=0,erro=''
  try{
   for(const [i,v] of L.entries()){
    st.textContent='Consultando '+(i+1)+' de '+L.length+'…'
    let r
    try{r=await fetch('https://returnyoutubedislikeapi.com/votes?videoId='+v.id,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'})}catch{erro=ctl.signal.aborted?'Interrompido.':'Sem conexão com o serviço. Abra o Vozes no Chrome ou Edge e confira a internet.';break}
    if(r.status===429){erro='O serviço atingiu o limite de consultas. Continue mais tarde.';break}
    const j=r.ok?await r.json().catch(()=>null):null
    if(j&&Number.isFinite(j.dislikes)){const x=Conteudo.estado().videos[v.id]||{};Conteudo.video(v.id,{des:j.dislikes,fonte:'estimativa',base:(j.rawLikes||0)+(j.rawDislikes||0),...(Number.isFinite(x.curt)?{}:{curt:j.likes}),...(Number.isFinite(x.vis)?{}:{vis:j.viewCount})});ok++;dirty=true}else falta++
    if(i<L.length-1)await new Promise(f=>setTimeout(f,650))
   }
  }finally{ctl=null;el('rbusca').textContent='Buscar estimativa de “não gostei”';tela();st.textContent=(erro?erro+' ':'')+n0(ok)+' vídeo(s) com estimativa.'+(falta?' '+falta+' sem dados no serviço.':'')}
 }
 function excel(){
  const col=xs=>xs.map(([k,t,w])=>[k,t,w||16]),r1=x=>Number.isFinite(x)?Number(x.toFixed(1)):''
  download('curtidas.xlsx',PesquisaYT.xlsx([
   {nome:'Videos',colunas:col([['id','ID do vídeo'],['titulo','Título',60],['canal','Canal',26],['vis','Visualizações'],['curt','Curtidas'],['des','Não gostei'],['fonte','Fonte do não gostei',22],['base','Votos lidos na estimativa',24],['pos','Curtidas / (curtidas + não gostei) %',32],['n','Mensagens na base'],['soma','Curtidas nas mensagens',22]]),linhas:lista().map(v=>({...v,pos:r1(v.pos)}))},
   {nome:'Comentarios',colunas:col([['a','Conjunto',44],['n','Mensagens'],['s','Curtidas'],['m','Média'],['d','Mediana'],['z','% sem curtida']]),linhas:partes().map(([a,r])=>({a,n:r.n,s:r.soma,m:r1(r.media),d:r1(r.mediana),z:r1(r.zero)}))},
   {nome:'Notas',colunas:[['t','Notas',120]],linhas:['A API do YouTube não informa “não gostei” de vídeos a terceiros desde 13/12/2021 nem conta “não gostei” de comentários.','“Estimativa”: Return YouTube Dislike (https://returnyoutubedislike.com), calculada com dados arquivados e votos dos usuários da extensão. Não é número oficial.','“Informado”: valor digitado pelo pesquisador, por exemplo do YouTube Studio do próprio canal.','Curtidas por polaridade e emoção consideram só os itens codificados na etapa 4.',nomePeriodo()?'Período dos comentários: '+nomePeriodo()+'.':'Período: base completa.'].map(t=>({t}))}]))
 }
 el('reac').ontoggle=tela;el('rbusca').onclick=estimar;el('rxls').onclick=excel;el('rord').onchange=()=>{ordem=el('rord').value;tela()}
 return {tela}
})()
