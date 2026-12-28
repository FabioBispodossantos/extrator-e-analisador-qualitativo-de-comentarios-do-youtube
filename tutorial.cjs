const fs=require('fs')
const steps=[
['Escolha o projeto','Entre no Google Cloud com sua conta Google.','Selecione um projeto ou crie um para a pesquisa.','Google Cloud','Selecionar projeto','+ Novo projeto','Use o mesmo projeto em todas as etapas.'],
['Ative a API do YouTube','Abra APIs e serviços → Biblioteca.','Busque YouTube Data API v3 e abra o resultado.','Biblioteca de APIs','YouTube Data API v3','Ativar','Se aparecer “Gerenciar”, a API já está ativa.'],
['Crie a credencial','Em APIs e serviços, abra Credenciais.','Clique em Criar credenciais e escolha Chave de API.','Credenciais','+ Criar credenciais','Chave de API','Se já tem uma chave adequada, use a existente.'],
['Restrinja o uso da chave','Dê um nome à chave, por exemplo, Vozes YouTube.','No seletor de APIs, filtre por YouTube e marque só a opção abaixo.','Selecionar restrições da API','Filtrar    /    YouTube','✓  YouTube Data API v3','Confirme em OK. Não selecione outras APIs.'],
['A lista está vazia?','Confira o projeto e se a API aparece como ativada.','Reabra Credenciais em outra aba e filtre novamente.','APIs e serviços ativados','Projeto da pesquisa','YouTube Data API v3   •   Ativado','Se a API já apareceu, avance para criar a chave.'],
['Copie sua chave','No uso local, selecione Nenhum em Restrições do aplicativo.','Confira a restrição à API do YouTube e clique em Criar.','Chave de API criada','••••  ••••  ••••  ••••','Copiar chave','Não envie a chave por mensagem nem a inclua em capturas.'],
['Teste no Vozes','Em Coleta online, escolha Buscar vídeos ou Usar links.','Cole a chave, leia os termos e clique em Testar chave.','Vozes   /   Coleta online','Chave de API    ••••••••••••','Testar chave','Em computador compartilhado, deixe “Lembrar” desmarcado.']
]
module.exports=steps
if(require.main===module){
 const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true})
 steps.forEach(([h,a,b,c,d,e,f],i)=>{
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" font-family="DejaVu Sans">'
 const box=(x,y,w,h,r,color)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
 const txt=(x,y,v,z,color='#102f44',bold=false)=>s+='<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="'+(bold?'bold':'normal')+'" fill="'+color+'">'+v+'</text>'
 box(0,0,1280,720,0,'#f0f5f6');box(0,0,1280,90,0,'#102f44')
 txt(60,57,'Vozes',34,'#70e5c6',true);txt(206,55,'Guia da chave do YouTube',25,'white');txt(1084,54,'0'+(i+1)+'   /   07',24,'white',true)
 for(let j=0;j<7;j++)box(60+j*167,105,155,6,3,j<=i?'#078574':'#ccdbdf')
 txt(60,181,h,46,'#102f44',true);txt(62,237,a,29);txt(62,280,b,29)
 box(60,320,1160,244,22,'#d6e4ea');box(62,322,1156,240,20,'white')
 txt(100,384,c,29,'#102f44',true);txt(905,380,'TELA ILUSTRATIVA',20,'#53677a')
 box(98,420,502,92,14,'#edf3f6');txt(120,476,d,25)
 box(640,420,538,92,14,'#135ebe');txt(665,476,e,25,'white',true)
 s+='<path d="M1120 486l9 57 13-16 17 21 10-9-17-21 20-5Z" fill="#102f44" stroke="white" stroke-width="4"/>'
 txt(62,628,f,26,'#046d60',true);s+='</svg>'
 fs.writeFileSync(dir+'/'+i+'.svg',s)
 })
}
