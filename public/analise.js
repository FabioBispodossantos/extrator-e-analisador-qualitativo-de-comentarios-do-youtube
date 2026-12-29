const sample=()=>el('scope').value==='hits'?hits:db.rows
function sheet(name,rows,cols){
 if(rows.length>1048575||rows.some(r=>cols.some(([key])=>typeof r[key]==='string'&&r[key].length>32000)))return alert('O conjunto ultrapassa o limite desta planilha. Use CSV para preservar os dados.')
 download(name+'.xlsx',PesquisaYT.xlsx([{nome:name,colunas:cols,linhas:rows}]))
}
function exportRows(type){
 const selected=sample()
 if(!selected.length)return alert('Sem mensagens neste recorte.')
 const base=selected.map(c=>({...c,id:JSON.stringify([c.videoId,c.id]),idPai:c.idPai?JSON.stringify([c.videoId,c.idPai]):''}))
 const rows=PesquisaYT.pseudonimizar(base).map((c,i)=>({...c,autor:base[i].autor||base[i].autorCanal?c.autor:'',tipo:base[i].idPai?'resposta':'comentário',codigo:base[i].codigo,memo:base[i].memo,orfao:!!base[i].idPai&&!c.idPai}))
 const cols=[['videoId','Vídeo',18],['id','ID',14],['idPai','Responde a',14],['tipo','Tipo',15],['orfao','Sem origem',14],['autor','Participante',15],['texto','Texto',78],['publicado','Publicado',24],['curtidas','Curtidas',12],['codigo','Código',24],['memo','Nota',40]]
 if(type==='xls')sheet('Comentarios',rows,cols)
 else if(type==='txt')download('comentarios.txt','\ufeff'+rows.map(c=>c.texto.replace(/[\r\n]+/g,' ')).join('\r\n'))
 else download('corpus.csv',PesquisaYT.csv(rows,cols))
}
for(const key of ['txt','csv','xls'])el(key).onclick=()=>exportRows(key)
function cloud(data){
 const canvas=el('cloud'),ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 ctx.fillStyle='white';ctx.fillRect(0,0,W,H)
 const boxes=[],colors=['#073958','#0a7466','#7c4194','#a74a1a','#006a9a','#385844']
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(const [i,row] of data.slice(0,70).entries()){
  let size=Math.min(152,28+125*Math.sqrt(row.count/data[0].count))
  let fit=false
  for(let trial=0;trial<8&&!fit;trial++){
   ctx.font='bold '+size+'px "Segoe UI",sans-serif'
   const w=ctx.measureText(row.term).width+26,h=size*1.25+9
   if(w>W-30){size*=Math.min(.78,(W-50)/w);continue}
   for(let p=0;p<1600;p++){
    const a=p*.28,r=14*Math.sqrt(p)
    const x=W/2+1.57*r*Math.cos(a),y=H/2+r*Math.sin(a)
    if(x<w/2+10||y<h/2+10||x>W-w/2-10||y>H-h/2-10)continue
    if(boxes.some(b=>Math.abs(b.x-x)*2<w+b.w&&Math.abs(b.y-y)*2<h+b.h))continue
    boxes.push({x,y,w,h,term:row.term})
    ctx.fillStyle=colors[i%colors.length];ctx.fillText(row.term,x,y)
    fit=true;break
   }
   size*=.78
   if(size<20)break
  }
 }
 el('cloudnote').textContent=boxes.length+' termos na nuvem. O tamanho considera frequência e espaço disponível. Consulte os valores na tabela.'
 canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height
  const b=boxes.find(b=>Math.abs(b.x-x)*2<b.w&&Math.abs(b.y-y)*2<b.h)
  if(b)examples(b.term)
 }
}
function examples(term){
 const out=el('examples');out.replaceChildren()
 const title=document.createElement('b');title.textContent='Trechos com “'+term+'” · até 10 mensagens';out.append(title)
 for(const c of sample()){
  if(!(' '+tokens(c.texto).join(' ')+' ').includes(' '+term+' '))continue
  const p=document.createElement('p');p.textContent=c.videoId+' · '+c.texto;out.append(p)
  if(out.childElementCount>10)break
 }
 out.scrollIntoView({block:'nearest'})
}
let generation=0,ranking=[]
const fmtNum=n=>n.toLocaleString('pt-BR')
function invalidate(){
 generation++;ranking=[];el('lexview').hidden=true;el('summary').textContent='Clique em Atualizar análise para recalcular.'
 el('calculate').disabled=false;el('examples').replaceChildren()
}
async function analyze(){
 invalidate()
 const seq=generation,rows=sample()
 if(!rows.length){el('summary').textContent='Sem mensagens neste recorte.';return}
 const size=Number(el('ngram').value)
 el('calculate').disabled=true
 el('summary').textContent='Contando termos…'
 try{
  const result=await medir(rows,{size,omit:el('omit').checked,extra:el('ignore').value,progress:n=>{
   if(seq!==generation)throw Error('Cancelado')
   el('summary').textContent=fmtNum(n)+' mensagens processadas…'
  }})
  if(seq!==generation)return
  ranking=result.entries
  el('summary').textContent=fmtNum(rows.length)+' mensagens · '+fmtNum(result.total)+' ocorrências · '+fmtNum(ranking.length)+' termos distintos. Tabela com os '+Math.min(100,ranking.length)+' primeiros.'
  if(!ranking.length)return
  for(const r of ranking){r.pct=Number((100*r.docs/rows.length).toFixed(3));r.base=rows.length}
  const body=el('freqBody');body.replaceChildren()
  for(const r of ranking.slice(0,100)){
   const tr=body.insertRow(),b=document.createElement('button')
   b.textContent=r.term;b.onclick=()=>examples(r.term);tr.insertCell().append(b)
   for(const n of [r.count,r.docs,r.pct])tr.insertCell().textContent=fmtNum(n)
  }
  cloud(ranking);el('lexview').hidden=false
 }catch(e){if(seq===generation)el('summary').textContent='Não foi possível concluir. Selecione um recorte menor.'}
 finally{if(seq===generation)el('calculate').disabled=false}
}
el('lex').ontoggle=()=>{if(el('lex').open&&!ranking.length)analyze()}
el('calculate').onclick=analyze
el('scope').onchange=()=>{invalidate();if(el('lex').open)analyze()}
el('ngram').onchange=()=>{el('omit').disabled=el('ngram').value!=='1';analyze()}
el('omit').onchange=analyze;el('ignore').oninput=invalidate
el('png').onclick=()=>el('cloud').toBlob(b=>{if(b)download('nuvem.png',b)},'image/png')
const fieldsRank=[['term','Termo',42],['count','Ocorrências',16],['docs','Mensagens com termo',22],['pct','Percentual (%)',18],['base','Total de mensagens',24]]
el('rankcsv').onclick=()=>download('frequencias.csv',PesquisaYT.csv(ranking.map(r=>({...r,pct:String(r.pct).replace('.',',')})),fieldsRank))
el('rankxls').onclick=()=>sheet('Frequencias',ranking,fieldsRank)
