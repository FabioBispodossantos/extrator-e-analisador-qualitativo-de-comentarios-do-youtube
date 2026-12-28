function corpus(data){
 if(!Array.isArray(data)) throw Error("Escolha um JSON com a lista comentarios.")
 const seen=new Map()
 let duplicates=0
 const str=x=>String(x??'')
 for(const c of data){
  if(!c?.id||!c.videoId||typeof(c.texto??c.text)!=='string') throw Error('Registro sem id, videoId ou texto.')
  const id=str(c.id),v=str(c.videoId),k=JSON.stringify([v,id])
  const row={videoId:v,id,idPai:str(c.idPai??c.parentId),texto:c.texto??c.text,autor:str(c.autor??c.author),autorCanal:str(c.autorCanal??c.authorChannel),publicado:str(c.publicado??c.published),tipo:str(c.tipo??c.type),curtidas:Number(c.curtidas??c.likes)||0,codigo:str(c.codigo),memo:str(c.memo)}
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
