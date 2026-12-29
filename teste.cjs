const model=require('./public/model.js'),p=require('./public/nucleo.js'),assert=require('node:assert/strict')
const a={videoId:'v',id:'1',text:'Olá; "mundo" 😃',author:'A'},b={videoId:'v',id:'2',texto:'Resposta',idPai:'1'}
const d=model([b,a,a])
assert.equal(d.duplicates,1);assert.equal(d.groups.size,1);assert.equal(d.rows[0].id,'1');assert.equal(model([b]).orphans,1)
assert.equal(model([{...b,idPai:null,parentId:'1'},a]).orphans,0)
assert.throws(()=>model([a,{...a,text:'outra'}]))
assert.equal(model([{...a,videoId:'x'},a]).groups.size,2)
const rows=p.pseudonimizar(d.rows);assert.equal(rows[1].idPai,rows[0].id)
assert.match(p.csv(rows,[['texto','Texto']]),/Olá; ""mundo"" 😃/)
assert.equal(model(JSON.parse(JSON.stringify(d.rows))).rows.length,2)
const large=model(Array.from({length:347336},(_,i)=>({videoId:'x',id:String(i),text:'Exemplo',parentId:i%4?String(i-i%4):''})))
assert.equal(large.groups.size,86834);assert.equal(large.orphans,0)
console.log('OK • 347336 mensagens sintéticas • 86834 conversas')
const fs=require('fs'),vm=require('vm')
const urls=['','projectcreate','apis/library/youtube.googleapis.com','apis/credentials'].map(x=>'https://console.cloud.google.com/'+x)
const built=fs.readFileSync('public/Inicio.html','utf8')
for(const i of [0,1]){
 const line=built.split('\n').find(x=>x.startsWith('frames['+i+'].srcdoc='))
 const html=JSON.parse(line.slice(line.indexOf('=')+1,-1))
 assert.deepEqual([...html.matchAll(/href="(https:\/\/console.cloud.google.com\/[^"]*)"/g)].map(m=>m[1]),urls)
 const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1]
 for(const native of [true,false]){
  const sent=[],origin='http://tauri.localhost',top={location:{origin},postMessage:(d,o)=>{assert.equal(o,origin);sent.push(d.googleGuide)}}
  const links=urls.map(href=>({href,addEventListener(_,cb){this.cb=cb},after(b){assert.equal(b.textContent,'Copiar link')}}))
  vm.runInNewContext(js,{location:{origin},window:{parent:native?{name:'yt-desktop'}:top,top},document:{querySelectorAll:()=>links,createElement:()=>({style:{}})}})
  for(const link of links){let stopped=false;link.cb({preventDefault(){stopped=true}});assert.equal(stopped,native)}
  assert.deepEqual(sent,native?urls:[])
 }
}
assert.equal(require('./src-tauri/tauri.conf.json').bundle.publisher,'Fábio Bispo dos Santos')
console.log('OK: 4 destinos nas duas abas, modo desktop e navegador, fornecedor')
const parse=model.importar
const csv='ID do vídeo;Vídeo;ID do comentário;Responde a;Texto\r\nv;Tema;1;;"a;b\nC"\r\nv;Tema;2;1;"sim ""oi"""'
assert.equal(model(parse(csv,'csv')).groups.size,1)
assert.equal(parse(csv,'csv')[1].texto,'sim "oi"')
assert.equal(parse('Comentário\tID\nola\t2','tsv')[0].id,'2')
assert.equal(parse('a\n\nb').length,2)
assert.equal(parse('{"comentarios":[{"text":"olá"}]}','json')[0].text,'olá')
assert.throws(()=>parse('id;nome\na;b','csv'))
assert.throws(()=>parse('texto;id\n"ab;1','csv'))
;(async()=>{
 const {medir}=require('./public/lex.js')
 const r=['Educação, educação não!','A EDUCAÇÃO do país','não é @perfil https://teste.com'].map(texto=>({texto}))
 const m=await medir(r)
 assert.deepEqual(m.entries.map(v=>[v.term,v.count,v.docs]),[['educação',3,2],['não',2,2],['país',1,1]])
 assert.equal((await medir(r,{size:3})).entries.some(x=>x.term==='educação do país'),true)
 assert.equal((await medir(r,{size:2,extra:'do'})).entries.some(x=>x.term==='educação país'),false)
 const large=await medir(Array(347336).fill({texto:'Pesquisa, pesquisa e educação.'}))
 assert.equal(large.entries[0].count,694672)
 assert.equal(large.entries[0].docs,347336)
 console.log('Contagem OK: acentos, exclusões, expressões e 347.336 mensagens sintéticas')
})().catch(e=>{console.error(e);process.exitCode=1})
