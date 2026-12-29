// PDF, Word, ODT, transcrição (com modelo simulado), legendas e Instagram.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('node:url'),F=require('./public/fontes.js')
// ---- funções puras
const ig=`Foto do perfil de maria.silva
maria.silva
 
2 sem
Que absurdo isso!
Tem que denunciar
15 curtidas
Responder
Ver tradução
Ver todas as 3 respostas
joao_99
Editado • 3 d
absurdo
1,2 mil curtidas
Responder
ana.b
5 h
@maria.silva concordo 👏
Responder`
const r=F.instagramTexto(ig,'Post');assert.deepEqual(r.map(x=>[x.autor,x.texto,x.curtidas]),[['maria.silva','Que absurdo isso!\nTem que denunciar',15],['joao_99','absurdo',1200],['ana.b','@maria.silva concordo 👏',0]])
const r2=F.instagramTexto('maria.silva\nQue absurdo\n2 sem 15 curtidas Responder\njoao_99\nÉ verdade\n3 d Responder','P');assert.deepEqual(r2.map(x=>[x.autor,x.texto,x.curtidas]),[['maria.silva','Que absurdo',15],['joao_99','É verdade',0]])
assert.throws(()=>F.instagramTexto('um texto qualquer, sem formato','P'),/Não reconheci/)
const api=F.instagramApi({data:[{id:'1',text:'Oi',username:'a',timestamp:'2026-01-01T00:00:00+0000',like_count:3,replies:{data:[{id:'2',text:'Olá',username:'b'}]}}]},'P');assert.deepEqual(api.map(x=>[x.id,x.idPai,x.curtidas]),[['1','',3],['2','1',0]])
assert.deepEqual(F.legenda('WEBVTT\n\n1\n00:00:01.000 --> 00:00:03.000\n<i>Bom dia</i>\n\n00:00:03.000 --> 00:00:05.000\na todos.\n\n01:02:03,500 --> 01:02:05,000\nFim.'),[{s:1,t:'Bom dia a todos.'},{s:3723.5,t:'Fim.'}])
assert.deepEqual(F.doRoteiro('[00:01] Bom dia\ncontinua\n[1:02:03] Fim','v').map(x=>[x.id,x.texto]),[['min. 00:01','Bom dia continua'],['min. 1:02:03','Fim']])
assert.deepEqual(F.frases('O art. 5º da CF. A Dra. Ana falou. Fim!'),['O art. 5º da CF.','A Dra. Ana falou.','Fim!'])
const som=new Float32Array(16000*60).fill(.1);som.fill(0,16000*25,16000*26);const bl=F.blocos(som);assert(bl[0][1]>=16000*25&&bl[0][1]<=16000*26);assert.equal(bl.at(-1)[1],som.length);assert.equal(F.blocos(new Float32Array(16000*5)).length,0);assert(F.repetitivo('obrigado '.repeat(20)))
assert.deepEqual(F.textoWord('<w:p><w:r><w:t>Olá &amp; </w:t></w:r><w:del w:id="1"><w:r><w:delText>x</w:delText></w:r></w:del><w:ins><w:r><w:t xml:space="preserve">mundo</w:t></w:r></w:ins></w:p><w:p/><w:p w:x="1"><w:r><w:t>B</w:t><w:tab/><w:t>C</w:t></w:r></w:p>'),['Olá & mundo','B C'])
// ---- arquivos de teste
const crc=b=>{let c,r=-1;for(const x of b){c=(r^x)&255;for(let k=0;k<8;k++)c=c&1?c>>>1^0xEDB88320:c>>>1;r=r>>>8^c}return (r^-1)>>>0}
function zip(nome,txt){const z=require('zlib'),d=Buffer.from(txt),c=z.deflateRawSync(d),n=Buffer.from(nome),h=Buffer.alloc(30),e=Buffer.alloc(46),f=Buffer.alloc(22);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(8,8);h.writeUInt32LE(crc(d),14);h.writeUInt32LE(c.length,18);h.writeUInt32LE(d.length,22);h.writeUInt16LE(n.length,26);e.writeUInt32LE(0x02014b50,0);e.writeUInt16LE(8,10);e.writeUInt32LE(crc(d),16);e.writeUInt32LE(c.length,20);e.writeUInt32LE(d.length,24);e.writeUInt16LE(n.length,28);f.writeUInt32LE(0x06054b50,0);f.writeUInt16LE(1,8);f.writeUInt16LE(1,10);f.writeUInt32LE(46+n.length,12);f.writeUInt32LE(30+n.length+c.length,16);return Buffer.concat([h,n,c,e,n,f])}
function pdf(linhas){const o=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>'],s='BT /F1 12 Tf 85 750 Td 20 TL '+linhas.map(l=>'('+l+") Tj T* ").join('')+'ET';o.push('<</Length '+s.length+'>>stream\n'+s+'\nendstream','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');let t='%PDF-1.4\n';const p=[];o.forEach((x,i)=>{p.push(t.length);t+=(i+1)+' 0 obj'+x+'endobj\n'});const q=t.length;return Buffer.from(t+'xref\n0 6\n0000000000 65535 f \n'+p.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer<</Size 6/Root 1 0 R>>\nstartxref\n'+q+'\n%%EOF','latin1')}
function wav(s){const n=16000*s,b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(16000,24);b.writeUInt32LE(32000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)b.writeInt16LE(8000*Math.sin(i/10)|0,44+i*2);return b}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vozes-')),arq=(n,d)=>{const f=path.join(tmp,n);fs.writeFileSync(f,d);return f}
;(async()=>{
 const b=await chromium.launch(process.env.VOZES_CHROME?{executablePath:process.env.VOZES_CHROME}:{channel:'msedge'}),erros=[]
 try{
  const p=await (await b.newContext({acceptDownloads:true})).newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>erros.push(e.message));p.on('dialog',d=>d.accept())
  const CT={'access-control-allow-origin':'*','content-type':'text/javascript'}
  await p.context().route('https://cdn.jsdelivr.net/**',r=>r.fulfill({headers:CT,body:"let n=0;export const env={};export const pipeline=async(t,m,o)=>{o.progress_callback({status:'progress',file:'a',loaded:5e6,total:1e7});return async(a,q)=>{if(!(a instanceof Float32Array))throw Error('sem áudio');n++;return {text:'',chunks:[{timestamp:[0,2],text:' Trecho '+n+' em'},{timestamp:[2,4],text:' '+q.language+'.'}]}}}"}))
  await p.goto(pathToFileURL(path.resolve('public/Inicio.html')).href)
  const msg=t=>p.waitForFunction(t=>document.getElementById('fmsg').textContent.includes(t),t)
  // documentos
  await p.click('#odoc');await p.setInputFiles('#fadoc',[arq('laudo.pdf',pdf(['A culpa e da vitima, disse a testemunha.','O reu negou.'])),arq('ata.docx',zip('word/document.xml','<w:p><w:r><w:t>Primeira frase. Segunda frase.</w:t></w:r></w:p><w:p><w:r><w:t>Outro parágrafo.</w:t></w:r></w:p>')),arq('nota.odt',zip('content.xml','<text:p>Texto<text:s/>ODT</text:p>')),arq('velho.doc','x'),arq('vazio.pdf',pdf([]))]);await msg('3 documento(s) lido(s)')
  const m=await p.textContent('#fmsg');assert.match(m,/velho\.doc: Formato \.doc antigo/);assert.match(m,/vazio\.pdf: Este PDF não tem texto/)
  await p.selectOption('#funi','frase');assert.match(await p.textContent('#fver'),/6 unidades de análise em 3 documento/)
  await p.selectOption('#funi','paragrafo');await p.click('#fusar');await p.waitForSelector('main:not([hidden])');assert.match(await p.textContent('#cards'),/laudo · Principal · pág\. 1 · par\. 1/);const nd=Number((await p.textContent('#stats')).match(/^(\d+)/)[1]);assert(nd===5||nd===4)
  // transcrição somada à base
  await p.selectOption('#maisfonte','midia');assert(await p.isChecked('#fsoma'));await p.setInputFiles('#famid',[arq('fala.wav',wav(40)),arq('x.mp4','nada')]);await p.click('#fgo');await msg('Transcrição concluída');assert.match(await p.textContent('#fmsg'),/x\.mp4: o navegador não conseguiu/)
  assert.match(await p.inputValue('.transc'),/^\[00:00\] Trecho 1 em portuguese\.\n\[00:2\d\] Trecho 2 em portuguese\.$/)
  if(process.env.VOZES_FOTOS)await p.screenshot({path:process.env.VOZES_FOTOS+'/o1.png'})
  await p.click('#fusar');assert.match(await p.textContent('#stats'),new RegExp('^'+(nd+2)+' mensagens'))
  await p.selectOption('#maisfonte','midia');await p.setInputFiles('#famid',arq('leg.srt','1\n00:00:01,000 --> 00:00:02,000\nLegenda pronta.'));await p.waitForSelector('.transc');await p.click('#fusar')
  // Instagram
  await p.selectOption('#maisfonte','insta');await p.fill('#ftxt',ig);await p.click('#fler');await msg('Dê um nome');await p.fill('#fnome','Post 180');await p.click('#fler');await msg('3 comentário(s)')
  if(process.env.VOZES_FOTOS)await p.screenshot({path:process.env.VOZES_FOTOS+'/o2.png'})
  await p.click('#fusar');assert.match(await p.textContent('#stats'),new RegExp('^'+(nd+6)+' mensagens'))
  await p.selectOption('#maisfonte','insta');await p.fill('#fnome','Post CSV');await p.setInputFiles('#fains',arq('c.csv','username;text;likesCount\nana;Oi, tudo;4'));await msg('1 comentário(s)');await p.click('#fusar')
  // Instagram pelo link: paginação, respostas, publicação de terceiro e código vencido
  const chamadas=[];await p.route('https://graph.instagram.com/**',r=>{const u=new URL(r.request().url()),q=u.searchParams,ok=(json,status=200)=>r.fulfill({status,headers:{'access-control-allow-origin':'*'},json});chamadas.push(u.pathname)
   if(q.get('access_token')!=='IGbom')return ok({error:{code:190,message:'x '+q.get('access_token')}},400)
   if(u.pathname.endsWith('/me'))return ok({user_id:'9',username:'patrulha'})
   if(u.pathname.endsWith('/me/media'))return q.get('after')?ok({data:[{id:'77',permalink:'https://www.instagram.com/reel/ABC_1-x/',caption:'Campanha 180',timestamp:'2026-03-01T10:00:00+0000',like_count:50,comments_count:4}]}):ok({data:[{id:'70',permalink:'https://www.instagram.com/p/OUTRA/'}],paging:{next:u.origin+u.pathname+'?after=1&access_token=IGbom'}})
   const c=(id,t,x={})=>({id,text:t,timestamp:'2026-03-02T10:00:00+0000',username:'u'+id,like_count:3,...x})
   if(u.pathname.endsWith('/77/comments'))return q.get('after')?ok({data:[c('4','último')]}):ok({data:[c('1','A culpa é da vítima',{replies:{data:[c('2','não é')],paging:{next:u.origin+'/v26.0/1/replies?after=2&access_token=IGbom'}}})],paging:{next:u.origin+u.pathname+'?after=1&access_token=IGbom'}})
   if(u.pathname.endsWith('/1/replies'))return ok({data:[c('3','de novo')]})
   ok({error:{code:100,message:'?'}},400)})
  await p.selectOption('#maisfonte','insta');await p.click('#fext');await msg('Cole o link');await p.fill('#flink','https://www.instagram.com/metropoles/reel/ABC_1-x/?igsh=1\nhttps://www.instagram.com/p/TERCEIRO/');await p.click('#fext');await msg('Falta o código');assert.equal(chamadas.length,0)
  await p.fill('#ftok','IGruim');await p.click('#fext');await msg('está errado ou venceu');assert(!(await p.textContent('#fmsg')).includes('IGruim'))
  await p.fill('#ftok','IGbom');await p.click('#fext');await msg('4 comentários e respostas extraídos de @patrulha');assert.match(await p.textContent('#fmsg'),/TERCEIRO não é de @patrulha/)
  if(process.env.VOZES_FOTOS)await p.screenshot({path:process.env.VOZES_FOTOS+'/ig.png'})
  const antes=Number((await p.textContent('#stats')).match(/^(\d+)/)[1]);await p.click('#fusar');assert.equal(Number((await p.textContent('#stats')).match(/^(\d+)/)[1]),antes+4)
  const est=await p.evaluate(()=>({r:db.rows.filter(x=>x.videoId==='ABC_1-x').map(x=>[x.id,x.idPai,x.curtidas]),v:Conteudo.estado().videos['ABC_1-x'].curt,tudo:JSON.stringify([method,Conteudo.estado(),db.rows])}));assert.deepEqual(est.r,[['1','',3],['2','1',3],['3','1',3],['4','',3]]);assert.equal(est.v,50);assert(!est.tudo.includes('IGbom'))
  // o método descreve cada fonte
  await p.click('#cont>summary').catch(()=>{});await p.waitForSelector('#passo>*');await p.click('#passos button:nth-child(3)');await p.locator('#passo button',{hasText:'Usar todos'}).click();await p.click('#passos button:nth-child(4)');for(let i=0;i<nd+11;i++)await p.keyboard.press('n');await p.click('#passos button:nth-child(6)')
  const t=await p.inputValue('[aria-label="Texto do método e dos resultados"]');for(const x of [nd+' trechos de 3 documento(s)','3 trechos de fala transcritos de 2 vídeo(s) ou áudio(s)','8 comentários de 3 publicação(ões) do Instagram'])assert(t.includes(x),x+'\n'+t.slice(0,900))
  // arquivo escolhido pela tela inicial
  await p.click('#start');if(process.env.VOZES_FOTOS)await p.screenshot({path:process.env.VOZES_FOTOS+'/o0.png',fullPage:true})
  await p.setInputFiles('#file',path.join(tmp,'laudo.pdf'));await msg('1 documento(s)');assert.match(await p.textContent('#fver'),/unidades/)
  if(process.env.VOZES_PDF){await p.setInputFiles('#fadoc',process.env.VOZES_PDF);await p.waitForFunction(()=>/unidades/.test(document.getElementById('fver').textContent)&&document.getElementById('fprog').hidden);console.log(await p.textContent('#fver p'))}
  // Página restrita, como a pré-visualização de um aplicativo: o PDF também precisa abrir
  const srv=require('http').createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');if(q.url==='/v'){r.setHeader('Content-Security-Policy',"default-src 'self' data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'");r.end(fs.readFileSync('public/Inicio.html'))}else r.end('<iframe name=v sandbox="allow-scripts" src=/v style="width:1200px;height:700px"></iframe>')});await new Promise(k=>srv.listen(0,k))
  try{const y=await b.newPage();y.setDefaultTimeout(15000);await y.goto('http://127.0.0.1:'+srv.address().port+'/');const v=y.frame('v');await v.waitForSelector('#odoc');await v.click('#odoc');await v.setInputFiles('#fadoc',path.join(tmp,'laudo.pdf'));await v.waitForFunction(()=>/1 documento\(s\) lido/.test(document.getElementById('fmsg').textContent));await v.click('#fusar');assert.match(await v.textContent('#stats'),/mensagens/);await y.close()}finally{srv.closeAllConnections();srv.close()}
  assert.deepEqual(erros,[]);console.log('Outras fontes OK: PDF, Word, ODT, transcrição, legenda e Instagram')
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
