# Extrator e Analisador Qualitativo de Comentários do YouTube

Fábio Bispo dos Santos · versão experimental 0.4.0

## Teste no Windows

Extraia todo o ZIP. Para testar sem instalação, abra public/Inicio.html no Chrome ou Edge. Para instalar a versão local, execute Instalar.cmd. Ele copia o HTML e os avisos para %LOCALAPPDATA%\ExtratorQualitativoYT e cria um atalho na área de trabalho. Para remover, exclua apenas o atalho e essa pasta. Mantenha seus projetos em outra pasta.

1. Na tela inicial Vozes, clique em “Abrir exemplo” ou cole comentários e clique em “Analisar textos”. CSV, TXT, TSV e JSON funcionam sem chave. Experimente uma busca, registre um código e escreva uma nota.
2. Salve o projeto JSON e confira o arquivo em Downloads antes de fechar. Para retomar, abra o JSON em Escolher arquivo. Salve cada etapa separadamente. A análise guarda as mensagens normalizadas e anotações. Mantenha o projeto original para preservar todos os campos e filtros.
3. Em Coleta online, para coleta automática, informe sua própria chave da YouTube Data API v3 na ferramenta em uso. Evite lembrar a chave em computador compartilhado. Pesquise, selecione vídeos e envie os selecionados ao extrator. Confira os links antes de extrair. Os links substituem a lista anterior. A chave não é transferida entre abas.
4. Cada envio à análise substitui o conjunto anterior. A busca mostra conversas completas e não limita o CSV. O CSV usa UTF-8, ponto e vírgula e cabeçalhos. No labiia_quali, selecione Texto como conteúdo e confira ID e Responde a como metadados. A importação nesse software ainda precisa ser testada.

## Uso e privacidade

O programa roda localmente. As pesquisas reais enviam consultas e a chave à API do Google. Consulte https://www.youtube.com/t/terms e https://developers.google.com/youtube/terms/api-services-terms-of-service e https://policies.google.com/privacy antes da coleta. Respeite os limites de uso, os direitos dos participantes e o protocolo de pesquisa. A extração pode ficar incompleta por cotas ou indisponibilidade. Não publique projetos brutos ou chaves.

O CSV pseudonimiza cada exportação separadamente. Texto livre, metadados e notas podem identificar pessoas. Revise antes de divulgar. IDs de respostas sem origem ficam vazios na coluna Responde a e recebem marcação em Sem origem. Uma conversa corresponde à raiz e suas respostas disponíveis. A ferramenta não infere a quem cada réplica se dirige.

## Código e instalação nativa

A interface desktop usa React e TypeScript dentro do Tauri 2 com inicialização em Rust. A coleta e a análise permanecem em JavaScript. Não inclui os motores de R, Magnolia ou as rotinas lexicais do labiia_quali. O processo Windows em .github/workflows/windows.yml gera um instalador NSIS x64 experimental para o usuário atual. Para compilar localmente, use Windows x64 com Node 24, Rust MSVC, Build Tools C++ e WebView2. Na raiz rode, em ordem, npm install, npm test, npx tauri icon marca.svg e npm run desktop. A saída prevista fica em src-tauri/target/release/bundle/nsis. O instalador nativo não foi validado. Confira especialmente os downloads via WebView2.

## Licença e citação

O conjunto integrado é oferecido sob EUPL-1.2, sem garantia, conforme LICENSE. Os componentes originais de https://github.com/FabioBispodossantos/extrator-comentarios-youtube e https://github.com/FabioBispodossantos/pesquisa-reportagens-youtube mantêm os avisos MIT anexos. Alterações incluem comunicação entre abas, normalização e codificação manual. Referência arquitetural independente em https://github.com/cardososampaio/labiia_quali_magnolia. Sem afiliação ao projeto ou ao YouTube.

SANTOS, Fábio Bispo dos. Extrator e Analisador Qualitativo de Comentários do YouTube. Versão 0.4.0. Software, 2026. Consulte CITATION.cff. Não há DOI ou registro oficial atribuído neste pacote.

## Guia visual da chave

Abra Coleta online e escolha Como criar a chave. O vídeo local tem sete etapas, telas ilustrativas e texto em português. Use Anterior e Próxima para pausar em qualquer etapa. Ir ao campo da chave volta à ferramenta de origem. Os arquivos do guia não contêm credenciais.

## Servidor local de teste

Consulte servidor/LEIA-ME.txt. Em desenvolvimento, use Node 24, rode npm test e node servidor/teste.cjs. Injete YOUTUBE_API_KEY apenas no ambiente do processo e inicie node servidor/voz.cjs. Não grave a credencial nos arquivos. Para a distribuição Windows, a automação empacota o runtime e o iniciador DPAPI separadamente do aplicativo. Esta versão opera apenas em loopback. O servidor limita o conjunto de chamadas do processo, sem sincronizar o saldo remoto do Google.

## Frequências e exportação
A versão 0.4.0 inclui contagem local por mensagem, bigramas, trigramas e nuvem em PNG. A lista de exclusão fica em public/lex.js. Abra servidor/LEIA-ME.txt para detalhes. Os pacotes locais não compartilham credenciais, projetos ou cotas entre máquinas. A cota Google continua vinculada ao projeto de origem.
