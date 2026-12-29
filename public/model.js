function corpus(data){
 if(!Array.isArray(data)) throw Error("Escolha um JSON com a lista comentarios.")
 const seen=new Map()
 let duplicates=0
 const str=x=>String(x??'')
 for(const c of data){
  if(!c?.id||!c.videoId||typeof(c.texto??c.text)!=='string') throw Error('Registro sem id, videoId ou texto.')
  const id=str(c.id),v=str(c.videoId),k=JSON.stringify([v,id])
  const row={videoId:v,id,idPai:str(c.idPai??c.parentId),texto:c.texto??c.text,autor:str(c.autor??c.author),autorCanal:str(c.autorCanal??c.authorChannel),publicado:str(c.publicado??c.published),tipo:str(c.tipo??c.type),curtidas:Number(c.curtidas??c.likes)||0,codigo:str(c.codigo),memo:str(c.memo),titulo:str(c.titulo??c.videoTitulo??c.videoTitle),canal:str(c.canal),caso:str(c.caso),grupo:str(c.grupo)}
  if(seen.has(k)){if(seen.get(k).texto!==row.texto)throw Error("Mesmo ID com textos distintos. Confira o lote.");duplicates++;continue}
  seen.set(k,row)
 }
 const groups=new Map()
 let orphans=0
 for(const c of seen.values()){
  const k=JSON.stringify([c.videoId,c.idPai||c.id])
  if(c.idPai&&!seen.has(k))orphans++
  if(!groups.has(k))groups.set(k,[])
  const a=groups.get(k)
  if(c.idPai)a.push(c);else a.unshift(c)
 }
 return {groups,duplicates,orphans,rows:[...groups.values()].flat()}
}
if(typeof module!=='undefined')module.exports=corpus

function importar(raw,ext='txt',source='Local'){
 const t=raw.replace(/^\uFEFF/,'').trim()
 if(!t)throw Error('O conteúdo está vazio.')
 if(ext==='json'){
  const obj=JSON.parse(t),arr=obj.comentarios??obj.comments??obj
  if(!Array.isArray(arr))throw Error('O JSON precisa conter uma lista de comentários.')
  return arr.map((c,i)=>({...c,videoId:c.videoId||obj.id||source,id:c.id||'L'+(i+1),idPai:c.idPai??c.parentId??(c.parent==='root'?'':c.parent??'')}))
 }
 if(ext==='txt')return t.split(/\r?\n/).filter(l=>l.trim()).map((texto,i)=>({texto,videoId:source,id:'L'+(i+1)}))
 const head=t.split(/[\r\n]/,1)[0],sep=['\t',';',','].sort((a,b)=>head.split(b).length-head.split(a).length)[0]
 const rows=[]
 let row=[],field='',quoted=false,cols
 function finish(){
  if(row.some(x=>x.trim())){
   if(!cols){
    cols=row.map(v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,''))
    if(!cols.some(k=>['text','texto','comentario','comment','textdisplay','textoriginal','conteudo'].includes(k)))throw Error('Inclua uma coluna Texto, Comentário ou Text no cabeçalho.')
   }else{
    if(row.length!==cols.length)throw Error('Quantidade de colunas diferente no registro '+(rows.length+1)+'. Confira as aspas e o separador.')
    const get=(...names)=>{for(const n of names){const j=cols.indexOf(n);if(j>=0)return row[j]}return ''}
    const texto=get('texto','text','comentario','comment','textdisplay','textoriginal','conteudo')
    if(!texto.trim()&&!get('id','iddocomentario','commentid'))throw Error('Texto vazio no registro '+(rows.length+1))
    rows.push({texto,videoId:get('videoid','iddovideo','video')||source,id:get('id','iddocomentario','commentid')||'L'+(rows.length+1),idPai:get('idpai','parentid','respondea'),codigo:get('codigo','code'),memo:get('nota','memo'),autor:get('autor','author','participante','username','usuario','ownerusername'),publicado:get('publicadoemutc','publicado','published','publishedat','datadocomentario','timestamp'),tipo:get('tipo','type'),curtidas:get('curtidas','likes','likecount','likescount'),titulo:get('titulo','videotitle','titulodovideo')||(get('iddovideo')&&get('video')),canal:get('canal'),caso:get('casoderepercussao','caso'),grupo:get('grupo')})
   }
  }
  row=[]
 }
 for(let i=0;i<t.length;i++){
  const ch=t[i]
  if(ch==='"'&&quoted&&t[i+1]==='"'){field+='"';i++}
  else if(ch==='"'&&(quoted||field===''))quoted=!quoted
  else if(!quoted&&(ch===sep||ch==='\n'||ch==='\r')){
   row.push(field);field=''
   if(ch!==sep){finish();if(ch==='\r'&&t[i+1]==='\n')i++}
  }else field+=ch
 }
 if(quoted)throw Error('Há uma célula com aspas abertas no arquivo.')
 row.push(field);finish()
 return rows
}
if(typeof module!=='undefined')module.exports.importar=importar
