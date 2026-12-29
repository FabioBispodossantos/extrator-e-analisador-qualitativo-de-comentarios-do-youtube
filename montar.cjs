const fs=require('fs'),read=p=>fs.readFileSync('public/'+p,'utf8')
const inline=s=>s.replace(/<script src="(nucleo.js|model.js)"><\/script>/g,(_,p)=>'<script>'+read(p)+'</script>')
const gz=n=>require('zlib').gzipSync(fs.readFileSync('vendor/'+n),{level:9}).toString('base64')
const frames=['pesquisa','extrator'].map((n,i)=>{
 let s=inline(read(n+'.html'))
 if(!i)s=s.replace("aba('videos');\n})();","aba('videos');")
 if(i)s=s.replace(/\}\s*<\/script>(?![\s\S]*<\/script>)/,'</script>') // o código do extrator vive em um bloco; a ponte precisa ficar dentro dele
 let bridge=i?`window.addEventListener('message',e=>{if(e.source===parent&&e.data?.kind==='links')$('urls').value=e.data.ids.map(id=>'https://www.youtube.com/watch?v='+encodeURIComponent(id)).join('\\n')})`:`document.getElementById('sendLinks').onclick=()=>parent.postMessage({kind:'links',ids:[...sel]},'*')`
 s=s.replace('<body>','<body><div style="padding:10px;background:#dcece9;text-align:center">'+(i?'':'<button id="sendLinks">Enviar selecionados ao extrator</button> ')+'<button id="sendRows">Analisar todos os comentários →</button></div>')
 s=s.replace(/<\/script>(?![\s\S]*<\/script>)/,()=>`\n;${bridge};document.getElementById('sendRows').onclick=()=>parent.postMessage(${i?"{kind:'rows',rows:all,videos:Object.entries(videos).map(([id,v])=>({id,title:v.title,channel:v.channel,views:v.views,likes:v.likes}))}":"pacote()"},'*')\n${i?"}":"})();"}</script>`)
 s=s.replace("</body>",()=>"<script>"+read("aula.js")+"</script><script>"+read("guia.js")+"</script></body>")
 check(s)
 return 'frames['+i+'].srcdoc='+JSON.stringify(s).replaceAll('<','\\u003c')+';'
})
function check(s){for(const [,js]of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(js)}
const html=inline(read('studio.html')).replace('VIDEO_DATA','data:video/mp4;base64,'+fs.readFileSync('public/tutorial.mp4').toString('base64')).replace('GUIDE_STEPS',()=>JSON.stringify(require('./tutorial.cjs'))).replace('/*LEX*/',()=>read('lex.js')+'\n'+read('analise.js')).replace('/*CONTEUDO*/',()=>['livro.js','conteudo.js','emocoes.js','conteudo-tela.js','reacoes.js'].map(read).join('\n')).replace('/*FONTES*/',()=>read('fontes.js')+'\n'+read('fontes-tela.js')).replace('PDFJS_A',()=>gz('pdf.iife.js')).replace('/*BUSCA*/',()=>read('coleta.js')).replace('/*FRAMES*/',()=>frames.join('\n'));check(html)
fs.writeFileSync('public/Inicio.html',html)
