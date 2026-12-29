# Vozes: Extrator e Analisador Qualitativo de Comentários do YouTube

[![Downloads de arquivos](https://img.shields.io/github/downloads/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube/total?label=Downloads)](https://github.com/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube/releases)
![Estrelas](https://img.shields.io/github/stars/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube?label=Estrelas)
![Forks](https://img.shields.io/github/forks/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube?label=Forks)
[![Versão](https://img.shields.io/github/v/release/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube?label=Vers%C3%A3o)](https://github.com/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube/releases/latest)
![Último commit](https://img.shields.io/github/last-commit/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube?label=Atualiza%C3%A7%C3%A3o)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-EUPL--1.2-087064)](LICENSE)

**[Baixar o Vozes](https://github.com/FabioBispodossantos/extrator-e-analisador-qualitativo-de-comentarios-do-youtube/releases/latest)** · [Como citar](CITATION.cff) · DOI: [10.5281/zenodo.25731122](https://doi.org/10.5281/zenodo.25731122)

O contador soma downloads de arquivos anexados às versões. Uma pessoa pode baixar vários arquivos. Os indicadores têm atualização periódica.

## Vozes 0.9.1

O Vozes reúne coleta de comentários públicos do YouTube, leitura de conversas, nuvem de palavras, codificação temática e análise de concordância entre avaliadores. A versão também lê PDF, Word e texto, transcreve vídeo e áudio no computador do pesquisador, lê comentários do Instagram de contas próprias ou autorizadas e classifica emoções com leitura humana ou apoio de IA. Permite filtrar comentários por período e comparar curtidas. A estimativa opcional de avaliações negativas de vídeos vem de um serviço externo e deve ser identificada como estimativa.

### Qual arquivo baixar?

- **Vozes-0.9.1.html** abre no navegador. Use uma base local ou explore o exemplo fictício.
- **Vozes-Local-Windows-0.9.1.zip** contém o servidor local. Extraia a pasta inteira e abra Iniciar.cmd.
- **Vozes-Setup-0.9.1.exe** instala o aplicativo em Windows x64. O instalador não tem assinatura digital de fornecedor.
- **Vozes-Fonte-0.9.1.zip** inclui código, licença, créditos e testes com identificadores fictícios.

A coleta online exige uma chave própria da YouTube Data API v3. Não compartilhe sua chave nem publique projetos brutos. Confira as somas SHA-256 no arquivo de verificação.

### Autoria e referências

Fábio Bispo dos Santos · [ORCID](https://orcid.org/0009-0002-4879-0876) · EUPL-1.2.

O [labiia_quali](https://cardososampaio.github.io/labiia_quali/), desenvolvido pelo professor **Rafael Cardoso Sampaio**, serviu de referência para a arquitetura desktop com Tauri, Rust e React e para a escolha do CSV como formato de intercâmbio. O Vozes realiza suas análises de forma independente. A importação no labiia_quali deve ser conferida pelo pesquisador.

SAMPAIO, Rafael Cardoso. *labiia_quali*. Software. [DOI do labiia_quali](https://doi.org/10.5281/zenodo.24987273) · [Código-fonte](https://github.com/cardososampaio/labiia_quali_magnolia).

## Teste no Windows

Extraia todo o ZIP. Para testar sem instalação, abra public/Inicio.html no Chrome ou Edge. Para instalar a versão local, execute Instalar.cmd. Ele copia o HTML e os avisos para %LOCALAPPDATA%\ExtratorQualitativoYT e cria um atalho na área de trabalho. Para remover, exclua apenas o atalho e essa pasta. Mantenha seus projetos em outra pasta.

1. Na tela inicial Vozes, clique em “Abrir exemplo” ou cole comentários e clique em “Analisar textos”. CSV, TXT, TSV e JSON funcionam sem chave. Experimente uma busca, registre um código e escreva uma nota.
2. Salve o projeto JSON e confira o arquivo em Downloads antes de fechar. Para retomar, abra o JSON em Escolher arquivo. Salve cada etapa separadamente. A análise guarda as mensagens normalizadas e anotações. Mantenha o projeto original para preservar todos os campos e filtros.
3. Em Coleta online, para coleta automática, informe sua própria chave da YouTube Data API v3 na ferramenta em uso. Evite lembrar a chave em computador compartilhado. Pesquise, selecione vídeos e envie os selecionados ao extrator. Confira os links antes de extrair. Os links substituem a lista anterior. A chave não é transferida entre abas.
4. Cada envio à análise substitui o conjunto anterior. A busca preserva o contexto das conversas. Selecione o recorte desejado antes de exportar. O CSV usa UTF-8, ponto e vírgula e cabeçalhos. No labiia_quali, selecione Texto como conteúdo e confira ID e Responde a como metadados. A importação nesse software ainda precisa ser testada.

## Uso e privacidade

O programa roda localmente. As pesquisas reais enviam consultas e a chave à API do Google. Consulte https://www.youtube.com/t/terms e https://developers.google.com/youtube/terms/api-services-terms-of-service e https://policies.google.com/privacy antes da coleta. Respeite os limites de uso, os direitos dos participantes e o protocolo de pesquisa. A extração pode ficar incompleta por cotas ou indisponibilidade. Não publique projetos brutos ou chaves.

O CSV pseudonimiza cada exportação separadamente. Texto livre, metadados e notas podem identificar pessoas. Revise antes de divulgar. IDs de respostas sem origem ficam vazios na coluna Responde a e recebem marcação em Sem origem. Uma conversa corresponde à raiz e suas respostas disponíveis. A ferramenta não infere a quem cada réplica se dirige.

## Código e instalação nativa

A interface desktop usa React e TypeScript dentro do Tauri 2 com inicialização em Rust. A coleta e a análise permanecem em JavaScript. Não inclui os motores de R, Magnolia ou as rotinas lexicais do labiia_quali. O processo Windows em .github/workflows/windows.yml gera um instalador NSIS x64 experimental para o usuário atual. Para compilar localmente, use Windows x64 com Node 24, Rust MSVC, Build Tools C++ e WebView2. Na raiz rode, em ordem, npm install, npm test, npx tauri icon marca.svg e npm run desktop. A saída prevista fica em src-tauri/target/release/bundle/nsis. O instalador nativo não foi validado. Confira especialmente os downloads via WebView2.

## Licença e citação

O conjunto integrado é oferecido sob EUPL-1.2, sem garantia, conforme LICENSE. Os componentes originais de https://github.com/FabioBispodossantos/extrator-comentarios-youtube e https://github.com/FabioBispodossantos/pesquisa-reportagens-youtube mantêm os avisos MIT anexos. Alterações incluem comunicação entre abas, normalização e codificação manual. Referência arquitetural independente em https://github.com/cardososampaio/labiia_quali_magnolia. Sem afiliação ao projeto ou ao YouTube.

SANTOS, Fábio Bispo dos. **Vozes**: Extrator e Analisador Qualitativo de Comentários do YouTube. Versão 0.9.1. [S. l.]: Zenodo, 2026. Software. DOI: [10.5281/zenodo.25731122](https://doi.org/10.5281/zenodo.25731122). Para citar todas as versões: [10.5281/zenodo.25731121](https://doi.org/10.5281/zenodo.25731121).

## Guia visual da chave

Abra Coleta online e escolha Como criar a chave. O vídeo local tem sete etapas, telas ilustrativas e texto em português. Use Anterior e Próxima para pausar em qualquer etapa. Ir ao campo da chave volta à ferramenta de origem. Os arquivos do guia não contêm credenciais.

## Servidor local de teste

Consulte servidor/LEIA-ME.txt. Em desenvolvimento, use Node 24, rode npm test e node servidor/teste.cjs. Injete YOUTUBE_API_KEY apenas no ambiente do processo e inicie node servidor/voz.cjs. Não grave a credencial nos arquivos. Para a distribuição Windows, a automação empacota o runtime e o iniciador DPAPI separadamente do aplicativo. Esta versão opera apenas em loopback. O servidor limita o conjunto de chamadas do processo, sem sincronizar o saldo remoto do Google.

## Frequências e exportação
Desde a versão 0.4.0, o Vozes inclui contagem local por mensagem, bigramas, trigramas e nuvem em PNG. A lista de exclusão fica em public/lex.js. Abra servidor/LEIA-ME.txt para detalhes. Os pacotes locais não compartilham credenciais, projetos ou cotas entre máquinas. A cota Google continua vinculada ao projeto de origem.

## Análise de conteúdo
A versão 0.5.0 acrescenta, em Minha análise, seis etapas: livro de códigos, dicionário, amostra, codificação, concordância e resultados. O modelo inicial reproduz o livro e o dicionário do repositório feminicidio-youtube-2006-2026 (public/livro.js). Qualquer outro tema pode partir de um livro em branco.

- Expressões do dicionário: uma por linha. Texto simples aceita `*`. Entre barras, `/.../`, é expressão regular aplicada ao texto sem acentos e em minúsculas.
- Amostra aleatória estratificada com semente. A mesma base e a mesma semente geram a mesma amostra. O sorteio não reproduz o do pandas: para usar a amostra do artigo, importe seu CSV original. A amostra de testes foi reordenada e usa identificadores fictícios.
- Segundo avaliador: gere a folha às cegas, que sai sem perfis e sem códigos, e importe o CSV devolvido. O programa calcula concordância, κ de Cohen e divergências.
- Estatística: IC95% de Wilson, qui-quadrado de Pearson sem correção de continuidade, proporção ponderada por estrato com correção de população finita.
- Exportação em Excel, figura em PNG e rascunho do texto do método. O projeto salvo guarda tudo.

Testes: `node teste-conteudo.cjs` confere o motor com os resultados publicados. `node interface-conteudo.cjs` percorre as telas no Edge (requer playwright-core).

## Emoções (0.6.0)
A etapa 4 também codifica emoção predominante, polaridade, ironia, ambiguidade, gíria, subcategoria e justificativa. Modelos: Ekman, Plutchik e GoEmotions, cada um com neutro e indeterminado. A etapa 3 faz a triagem. A etapa 7 traz frequências, cruzamento entre tema e emoção, itens para revisão humana e síntese. A etapa 5 calcula κ também para emoção, polaridade e ironia.

O programa não classifica emoções sozinho nem envia dados. Ele gera um roteiro por lotes para colar em um assistente de IA e valida a resposta: recusa códigos fora do livro e separa citações que não estão no texto. Não há dicionário de emoções para a base inteira, porque nenhum foi validado para este corpus.

## Período e curtidas (0.7.0)
A busca da tela inicial funciona com chave própria, sem o servidor. O período da coleta avançada também filtra a lista já encontrada. Em Minha análise, “Período dos comentários” restringe toda a análise, e o projeto salvo guarda a base completa e o período escolhido.

“Curtidas e não gostei” mostra as curtidas de vídeos e comentários. A API não informa “não gostei” a terceiros (https://developers.google.com/youtube/v3/revision_history). A estimativa opcional vem de Return YouTube Dislike (https://returnyoutubedislike.com), que recebe só os IDs dos vídeos. Comentários não têm esse número: use a polaridade codificada.

## Outras fontes (0.8.0)
- Documentos: PDF com texto, DOCX, ODT e TXT, lidos localmente. Unidade de análise: parágrafo, frase, página ou documento. Sem OCR.
- Vídeo e áudio: transcrição local com Whisper (base ou small) por Transformers.js 4.4.0. O áudio não sai do computador. O código vem de cdn.jsdelivr.net e o modelo de huggingface.co. Também lê SRT e VTT.
- Instagram: texto copiado da tela, CSV ou JSON da API oficial. O programa não coleta comentários de terceiros no Instagram.

O leitor de PDF é o PDF.js 4.10.38, da Mozilla, licença Apache 2.0 (vendor/LICENCA-PDFJS.txt).

## Instagram pelo link (0.9.0)
Extrai comentários e respostas pela API oficial (graph.instagram.com, Instagram Login), com o código de acesso da conta profissional que fez a publicação. O código não é salvo. A API não entrega comentários de publicações de terceiros, e o programa não faz raspagem, vedada pelos termos do Instagram.
