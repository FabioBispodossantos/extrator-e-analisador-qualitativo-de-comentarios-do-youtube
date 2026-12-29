const comuns='a à ao aos as às os o um uma uns umas do da de dos das em na nas no nos num numa por para pra pro pelo pelos pela pelas que e é ou mas se com como sem sobre sob entre eu me meu minha você vocês ele ela eles elas nós nossa nosso sua seu seus suas este esta esse essa isso isto aquele aquela aí só há já foi ser seremos são era ser tem têm tinha está estão estou estar vai vem muito mais até também todo todos toda tudo quando onde porque pois quem qual ao lhe ainda então aquele cada'.split(' ')
function tokens(s){
 return s.normalize('NFC').toLowerCase().replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+|@[\p{L}\p{N}_.-]+/gu,' ').match(/[\p{L}][\p{L}\p{M}]*/gu)||[]
}
async function medir(rows,{size=1,omit=true,extra='',progress=()=>{}}={}){
 const skip=new Set([...(omit&&size===1?comuns:[]),...tokens(extra)])
 const stats=new Map()
 let total=0
 for(let i=0;i<rows.length;i++){
  const words=tokens(rows[i].texto)
  for(let j=0;j<=words.length-size;j++){
   let term=words[j]
   if(skip.has(term))continue
   if(size>1){
    const seg=words.slice(j,j+size)
    if(seg.some(x=>skip.has(x)))continue
    term=seg.join(' ')
   }
   total++
   let v=stats.get(term)
   if(!v){v={term,count:0,docs:0,last:-1};stats.set(term,v)}
   v.count++
   if(v.last!==i){v.docs++;v.last=i}
  }
  if(i%2500===2499){progress(i+1);await new Promise(ok=>setTimeout(ok,0))}
 }
 const collator=new Intl.Collator('pt-BR')
 return {total,entries:[...stats.values()].sort((a,b)=>b.count-a.count||b.docs-a.docs||collator.compare(a.term,b.term))}
}
if(typeof module!=='undefined')module.exports={medir,tokens}
