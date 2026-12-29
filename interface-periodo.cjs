// Período (vídeos e comentários), busca com chave própria, curtidas e estimativa de "não gostei".
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('node:url')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vozes-'))
const V=[['aaaaaaaaaa1','Caso de 2020','2020-05-10'],['aaaaaaaaaa2','Caso de 2023','2023-03-31'],['aaaaaaaaaa3','Caso de 2025','2025-08-01']]
;(async()=>{
 const b=await chromium.launch(process.env.VOZES_CHROME?{executablePath:process.env.VOZES_CHROME}:{channel:'msedge'}),erros=[],buscas=[],ryd=[],dlg=[]
 try{
  const p=await (await b.newContext({acceptDownloads:true})).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>erros.push(e.message));p.on('dialog',d=>{dlg.push(d.message());d.accept()})
  await p.route('http://127.0.0.1:47831/**',r=>r.abort())
  await p.route('**/youtube/v3/**',r=>{
   const u=new URL(r.request().url()),q=u.searchParams,h={'access-control-allow-origin':'*'},ok=json=>r.fulfill({headers:h,json})
   if(u.pathname.endsWith('/search')){buscas.push([q.get('publishedAfter'),q.get('publishedBefore')]);return ok({items:V.filter(v=>(!q.get('publishedAfter')||v[2]+'T12'>=q.get('publishedAfter'))&&(!q.get('publishedBefore')||v[2]+'T12'<q.get('publishedBefore'))).map(v=>({id:{videoId:v[0]}}))})}
   if(u.pathname.endsWith('/videos'))return ok({items:V.filter(v=>q.get('id').split(',').includes(v[0])).map((v,i)=>({id:v[0],snippet:{title:v[1],channelTitle:'TV',publishedAt:v[2]+'T12:00:00Z'},statistics:{viewCount:'1000',likeCount:'90',commentCount:'3'}}))})
   const id=q.get('videoId'),c=(n,t,l,d)=>({id:id+n,snippet:{textOriginal:t,authorDisplayName:'P'+n,likeCount:l,publishedAt:d}})
   ok({items:[['1','Que alegria',5,'2023-04-01T10:00:00Z'],['2','Que raiva',20,'2023-04-05T23:30:00Z'],['3','Que coisa',0,'2024-01-01T00:00:00Z']].map(x=>({id:id+x[0],snippet:{totalReplyCount:0,topLevelComment:c(...x)}}))})
  })
  await p.route('https://returnyoutubedislikeapi.com/**',r=>{ryd.push(r.request().url());r.fulfill({headers:{'access-control-allow-origin':'*'},json:{likes:90,dislikes:30,rawLikes:8,rawDislikes:2,viewCount:1000}})})
  await p.goto(pathToFileURL(path.resolve('public/Inicio.html')).href)
  // tela inicial: sem servidor e sem chave, orienta; com chave, pesquisa no período
  await p.fill('#subject','violência');await p.fill('#from','2023-01-01');await p.fill('#to','2023-12-31');await p.click('#findBtn');await p.waitForFunction(()=>/Cole sua chave/.test(document.getElementById('notice').textContent));assert.equal(buscas.length,0)
  await p.fill('#homeKey','AIzaTESTE');await p.click('#findBtn');await p.waitForSelector('#choices input')
  assert.deepEqual(buscas[0],['2023-01-01T00:00:00Z','2024-01-01T00:00:00Z']);assert.equal(await p.locator('#choices label').count(),1);assert.match(await p.textContent('#choices'),/Caso de 2023.*90 curtidas/)
  await p.click('#collect');await p.waitForSelector('main:not([hidden])');assert.match(await p.textContent('#stats'),/^3 mensagens/)
  if(process.env.VOZES_FOTOS){await p.click('#start');await p.screenshot({path:process.env.VOZES_FOTOS+'/p0.png'});await p.click('#resume')}
  // período dos comentários: limites inclusivos, em UTC
  assert.match(await p.textContent('#perinfo'),/01\/04\/2023 a 01\/01\/2024/)
  await p.fill('#cde','2023-04-05');await p.fill('#cate','2023-04-01');await p.click('#perok');assert.match(await p.textContent('#perinfo'),/depois da final/)
  await p.fill('#cde','2023-04-01');await p.fill('#cate','2023-04-05');await p.click('#perok');assert.match(await p.textContent('#stats'),/^2 mensagens.*período de 01\/04\/2023 até 05\/04\/2023/)
  // curtidas e estimativa
  await p.click('#reac>summary');await p.waitForSelector('#rvid tr');assert.match(await p.textContent('#rcom'),/Todas as mensagens225/)
  await p.click('#rbusca');await p.waitForFunction(()=>/1 vídeo\(s\) com estimativa/.test(document.getElementById('rst').textContent));assert.equal(ryd.length,1);assert(ryd[0].endsWith('?videoId=aaaaaaaaaa2'));assert(dlg.some(x=>/serviço externo/.test(x)))
  assert.match(await p.textContent('#rvid'),/estimativa fraca \(10 votos lidos\)75,0%/)
  await p.fill('#rvid input','10');await p.press('#rvid input','Tab');assert.match(await p.textContent('#rvid'),/informado90,0%/)
  // curtidas por polaridade
  await p.click('#cont>summary');await p.waitForSelector('#passo>*');await p.click('#passos button:nth-child(3)');await p.locator('#passo button',{hasText:'Usar todos'}).click();await p.click('#passos button:nth-child(4)');await p.locator('#passo label',{hasText:'Codificar também'}).locator('input').check()
  for(let i=0;i<2;i++){const a=/alegria/.test(await p.textContent('#item .fala'));await p.keyboard.press('n');await p.keyboard.press(a?'1':'3');await p.keyboard.press('Enter')}
  await p.click('#reac>summary');await p.click('#reac>summary');await p.waitForFunction(()=>/Polaridade positiva/.test(document.getElementById('rcom').textContent));const rc=await p.textContent('#rcom');assert.match(rc,/Polaridade positiva \(codificados\)15/);assert.match(rc,/Polaridade negativa \(codificados\)120/)
  if(process.env.VOZES_FOTOS){await p.setViewportSize({width:1200,height:900});await p.locator('main').evaluate(e=>{document.getElementById('cont').open=false});await p.screenshot({path:process.env.VOZES_FOTOS+'/p1.png',fullPage:true})}
  const [x]=await Promise.all([p.waitForEvent('download'),p.click('#rxls')]);assert.equal(fs.readFileSync(await x.path()).toString('ascii',0,2),'PK')
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]),pj=path.join(tmp,'p.json');await d.saveAs(pj);const j=JSON.parse(fs.readFileSync(pj,'utf8'));assert.equal(j.comentarios.length,3);assert.equal(j.periodo.de,'2023-04-01')
  await p.setInputFiles('#file',pj);await p.waitForTimeout(300);assert.match(await p.textContent('#stats'),/^2 mensagens/);assert.equal(await p.evaluate(()=>Conteudo.estado().amostra.length),2)
  await p.click('#perfim');assert.match(await p.textContent('#stats'),/^3 mensagens/);assert.equal(await p.evaluate(()=>Conteudo.estado().amostra.length),0)
  // coleta avançada: a segunda busca não mistura o período anterior
  await p.click('#online');await p.click('#searchOnline');const f=p.frameLocator('iframe[title="Pesquisa de reportagens"]')
  await f.locator('#key').fill('AIzaTESTE');await f.locator('#aceito').check();await f.locator('#termos').fill('caso');await f.locator('#buscar').click();await f.locator('#cv',{hasText:'3 listadas'}).waitFor()
  await f.locator('#todos').click();await f.locator('#de').fill('2023-01-01');await f.locator('#ate').fill('2023-12-31');await f.locator('#cv',{hasText:'1 listadas'}).waitFor();assert.match(await f.locator('#cv').innerText(),/1 selecionadas · 2 fora do período/)
  await f.locator('#buscar').click();await f.locator('#status',{hasText:'1 vídeos encontrados'}).waitFor();assert.deepEqual(buscas.at(-1),['2023-01-01T00:00:00Z','2024-01-01T00:00:00Z']);assert.equal(await f.locator('#tv tr').count(),1)
  await f.locator('#extrair').click();await f.locator('#status',{hasText:'1 de 1 reportagens'}).waitFor();await f.locator('#sendRows').click();await p.waitForSelector('main:not([hidden])');assert.match(await p.textContent('#stats'),/^3 mensagens/);await p.evaluate(()=>{const r=document.getElementById('reac');r.open=false;r.open=true});await p.waitForSelector('#rvid tr');assert.match(await p.textContent('#rvid'),/Caso de 2023/)
  // data digitada pela metade
  await p.click('#online');await p.click('#searchOnline');await f.locator('#de').fill('');await f.locator('#de').focus();await p.keyboard.type('01');await f.locator('#buscar').click();assert.match(await f.locator('#status').innerText(),/data incompleta/)
  assert.deepEqual(erros,[]);console.log('Período e curtidas OK')
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
