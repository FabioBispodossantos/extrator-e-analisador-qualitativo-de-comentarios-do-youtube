// Percurso completo da análise de conteúdo no navegador. VOZES_CHROME aponta um executável alternativo ao Edge.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve('public/Inicio.html')).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vozes-'))
;(async()=>{
 const b=await chromium.launch(process.env.VOZES_CHROME?{executablePath:process.env.VOZES_CHROME}:{channel:'msedge'}),erros=[]
 try{
  const nova=async()=>{const p=await (await b.newContext({acceptDownloads:true})).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>erros.push(e.message));p.on('dialog',d=>d.accept());await p.goto(url);return p}
  const abre=async(p,f)=>{await p.setInputFiles('#file',f);await p.waitForSelector('main:not([hidden])');if(!await p.evaluate(()=>document.getElementById('cont').open))await p.click('#cont>summary');await p.waitForSelector('#passo>*')}
  const passo=(p,n)=>p.click('#passos button:nth-child('+n+')'),botao=(p,t)=>p.locator('#passo button',{hasText:t}).first()
  const baixa=async(p,t)=>{const [d]=await Promise.all([p.waitForEvent('download'),botao(p,t).click()]);const f=path.join(tmp,d.suggestedFilename());await d.saveAs(f);return f}
  const envia=async(p,t,f)=>{await botao(p,t).click();await p.setInputFiles('#acfile',f)}
  const frases=['Ela procurou isso','Que tristeza, meus sentimentos','Pena de morte para ele','e os homens, ninguém fala?','A culpa é dele, isso é machismo','Quando foi o crime?']
  const titulos=['Homem mata ex-mulher','Mulher é agredida','Medida protetiva descumprida']
  const base=path.join(tmp,'base.csv')
  fs.writeFileSync(base,'ID do vídeo;Título;Canal;Caso de repercussão;Tipo;ID do comentário;Responde a;Autor;Comentário;Curtidas;Respostas;Data do comentário\n'+Array.from({length:180},(_,i)=>['v'+i%3,titulos[i%3],'TV','',i%6>2?'resposta':'comentário','c'+i,i%6>2?'c'+(i-3):'','P'+i%40,'"'+frases[(i*7)%6]+' '+i+'"',i%9,0,'202'+i%7+'-05-01 0'+i%9+':00:00'].join(';')).join('\n'))
  const p=await nova();await abre(p,base)
  assert.equal(await p.locator('#passo .cat .letra').count()>=10,true)
  await p.fill('#passo input[aria-label="Testar frase"]','a culpa é da vítima');assert.match(await p.textContent('#passo'),/Culpabilização da vítima/)
  await passo(p,2);await botao(p,'Aplicar o dicionário').click();await p.waitForSelector('h3:has-text("Comparar partes da base")')
  assert.match(await p.textContent('#passo tbody tr:first-child'),/Total: viés machista60333,3/)
  for(const v of await p.locator('select[aria-label="Comparar por"] option').evaluateAll(o=>o.map(x=>x.value)))await p.selectOption('select[aria-label="Comparar por"]',v)
  assert((await p.locator('#passo mark').count())>0)
  await passo(p,3);await p.fill('input[aria-label="Itens por estrato"]','10');await botao(p,'Sortear amostra').click()
  await passo(p,4)
  const letra=t=>/procurou/.test(t)?'c':/homens/.test(t)?'v':/morte/.test(t)?'k':/machismo/.test(t)?'x':'n'
  for(let i=0;i<30;i++)await p.keyboard.press(letra(await p.textContent('#item .fala')))
  assert.match(await p.textContent('#passo'),/30 de 30 codificados/)
  await passo(p,5);await p.fill('input[aria-label="Percentual da amostra"]','50');await botao(p,'Sortear parte').click()
  const folha=await baixa(p,'Gerar folha'),cega=JSON.parse(fs.readFileSync(folha,'utf8'))
  assert.equal(cega.conteudo.amostra.length,15);assert(!/"c1"|"autor"/.test(JSON.stringify(cega)))
  const q=await nova();await abre(q,folha)
  for(let i=0;i<15;i++)await q.keyboard.press(i?letra(await q.textContent('#item .fala')):'p')
  const cods=await baixa(q,'Exportar meus códigos')
  await envia(p,'Importar códigos do segundo',cods);await p.waitForSelector('text=Divergências (1)')
  assert.match(await p.textContent('#passo'),/93,3%/)
  await p.selectOption('select[aria-label="Consenso"]','N')
  await botao(p,'Sortear marcados').click();for(let i=0;i<4;i++)await botao(p,i?'Acertou':'Errou').click();assert.match(await p.textContent('#passo'),/Precisão: 3 de 4/)
  await passo(p,6);await p.waitForSelector('#fig')
  const texto=await p.inputValue('#passo textarea');assert.match(texto,/amostra aleatória estratificada por grupo do vídeo/);assert.match(texto,/κ de Cohen/)
  assert.equal(fs.readFileSync(await baixa(p,'Exportar tudo')).toString('ascii',0,2),'PK');assert(fs.statSync(await baixa(p,'Salvar figura')).size>8000)
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]),proj=path.join(tmp,'projeto.json');await d.saveAs(proj)
  const r=await nova();await abre(r,proj);await passo(r,6);assert.equal((await r.inputValue('#passo textarea')).split('RESULTADOS')[1],texto.split('RESULTADOS')[1])
  // Extrator: links recebidos da pesquisa e envio dos comentários à análise
  const x=await nova();await x.route('**/youtube/v3/**',r=>{const u=r.request().url(),c=(id,t)=>({id,snippet:{textOriginal:t,authorDisplayName:'A',likeCount:2,publishedAt:'2026-01-01T00:00:00Z'}});r.fulfill({headers:{'access-control-allow-origin':'*'},json:u.includes('commentThreads')?{items:[{id:'t1',snippet:{totalReplyCount:1,topLevelComment:c('t1','a culpa é da mãe')},replies:{comments:[c('t1.r','não é')]}}]}:{items:[{id:'teste000001',snippet:{title:'Mulher é agredida',channelTitle:'TV'},statistics:{commentCount:2}}]}})})
  await x.click('#online');await x.click('#linksOnline');const ex=x.frameLocator('iframe[title="Extrator"]')
  assert(!await x.isVisible('#previa'))
  await x.evaluate(()=>document.querySelector("iframe[title=Extrator]").contentWindow.postMessage({kind:'links',ids:['teste000001']},'*'));await x.waitForTimeout(200);assert.match(await ex.locator('#urls').inputValue(),/teste000001/)
  await ex.locator('#key').fill('AIzaTESTE');await ex.locator('#go').click();await ex.locator('text=Concluído: 2 itens').waitFor()
  await ex.locator('#sendRows').click();await x.waitForSelector('main:not([hidden])');assert.match(await x.textContent('#stats'),/^2 mensagens • 1 conversas/)
  await x.click('#cont>summary');await x.waitForSelector('#passo>*');assert.match(await x.textContent('#passo'),/Mulher é agredida/)
  // Amostra publicada do artigo
  await passo(p,3);await envia(p,'Importar amostra',path.resolve('testes/amostra_codigos.csv'));await p.waitForSelector('text=480 itens importados')
  await passo(p,6);const art=await p.inputValue('#passo textarea')
  for(const x of ['9,2% (44 de 480; IC95%: 6,9–12,1)','κ de Cohen = 0,95','98,3%','χ² = 4,70; gl = 5; p = 0,453'])assert(art.includes(x),x+'\n'+art)
  if(process.env.VOZES_FOTOS){await p.setViewportSize({width:1200,height:900});for(const n of [1,2,4,5,6]){await passo(r,n);if(n===2){await botao(r,'Aplicar').click();await r.waitForSelector('h3:has-text("Comparar partes")')}await r.locator('#cont').screenshot({path:process.env.VOZES_FOTOS+'/e'+n+'.png'})}await p.locator('#cont').screenshot({path:process.env.VOZES_FOTOS+'/art.png'});await r.setViewportSize({width:390,height:800});await passo(r,4);await r.locator('#cont').screenshot({path:process.env.VOZES_FOTOS+'/cel.png'})}
  assert.deepEqual(erros,[]);console.log('Navegador OK: livro, dicionário, amostra, codificação, segundo avaliador, resultados, exportação e projeto')
  if(process.env.VOZES_XLSX)fs.copyFileSync(path.join(tmp,'analise-de-conteudo.xlsx'),process.env.VOZES_XLSX)
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
