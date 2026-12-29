// Gerado a partir de analise/lexico.py e analise/classificar.py do repositório feminicidio-youtube-2006-2026
const LIVRO_ARTIGO={
 "nome": "Violência contra a mulher (artigo)",
 "foco": "viés machista",
 "cortes": [
  2014,
  2019,
  2022
 ],
 "categorias": [
  {
   "id": "culpabilizacao",
   "letra": "C",
   "nome": "Culpabilização da vítima",
   "papel": "foco",
   "descricao": "Atribui à mulher a responsabilidade pela violência sofrida (conduta, escolhas, “alguma coisa ela fez”).",
   "negavel": true,
   "padroes": [
    "/\\b(ela|a mulher|essa mulher|a vitima|a mae|a esposa) (procurou|provocou|mereceu|merece|cavou|buscou)\\b/",
    "/\\bprocurou (isso|o que achou|a morte|sarna)\\b/",
    "/\\bpediu (pra|para) (morrer|apanhar|isso)\\b/",
    "/\\bse colocou nessa\\b/",
    "/\\bbem feito (pra|para) ela\\b/",
    "/\\b(procurou|pediu),? (achou|encontrou)\\b/",
    "/\\b(a culpa|culpa) (e|foi|tambem e|tambem foi) (dela|da mulher|da mae|da esposa|da vitima)\\b/",
    "/\\bculpada (tambem|tb)\\b/",
    "/\\b(ela|a mae|a mulher) (tambem )?(tem|teve) (culpa|parcela de culpa)\\b/",
    "/\\bnada justifica,? mas\\b/",
    "/\\bnao justifica,? mas\\b/",
    "/\\bnao defendo,? mas\\b/",
    "/\\bmulher(es)? (de hoje|hoje em dia|moderna)s?\\b/",
    "/\\bescolheu (mal|errado)\\b/",
    "/\\bdedo podre\\b/",
    "/\\bgosta de apanhar\\b/",
    "/\\bgostam de apanhar\\b/",
    "/\\bvolta(ou|m)? pro agressor\\b.{0,40}\\b(merece|culpa)\\b/"
   ]
  },
  {
   "id": "ofensa_moral_sexual",
   "letra": "O",
   "nome": "Ofensa moral ou sexual",
   "papel": "foco",
   "descricao": "Desqualifica a vítima ou as mulheres com termos morais ou sexuais.",
   "negavel": false,
   "padroes": [
    "/\\bvagabunda/",
    "/\\bpiranha\\b/",
    "/\\bputa\\b(?! (que|merda|falta|sacanagem|vida|tristeza|covardia|monstro|absurdo|maldade|crueldade))/",
    "/\\bvadia/",
    "/\\bsafada/",
    "/\\bvaca\\b/",
    "/\\bbiscate/",
    "/\\bmulher de (programa|vida facil)\\b/",
    "/\\brapariga/",
    "/\\bquenga/",
    "/\\bmeretriz/",
    "/\\bpiriguete/",
    "/\\bdesqualificada/"
   ]
  },
  {
   "id": "vitimizacao_masculina",
   "letra": "V",
   "nome": "Vitimização masculina e ataque à lei",
   "papel": "foco",
   "descricao": "Apresenta homens como vítimas do sistema; trata a Lei Maria da Penha ou o feminicídio como mentira, exagero ou instrumento de “falsas acusações”.",
   "negavel": false,
   "padroes": [
    "/\\be os homens\\b/",
    "/\\bhomens? tambem (sofre|apanha|morre|e vitima)/",
    "/\\bmulher(es)? tambem (mata|matam|agride|agridem|bate|batem)\\b/",
    "/\\bfalsa(s)? (denuncia|acusac)/",
    "/\\bdenuncia(s)? falsa/",
    "/\\bmaria da penha (e|so) (injusta|privilegio|para mulher)/",
    "/\\blei (so|que so) (protege|beneficia) (a )?mulher/",
    "/\\b(lei|maria da penha|mulheres?) (e|sao|tem) privilegi/",
    "/\\bfeminazi/",
    "/\\bfeminismo (e|destruiu|acabou)/",
    "/\\bfeministas?\\b.{0,30}\\b(hipocrit|lixo|odeiam|destro|culpa)/",
    "/\\bpensao\\b.{0,30}\\b(golpe|interesse)/",
    "/\\binteresseira/",
    "/\\bmisandria\\b/",
    "/\\bhomem nao tem (direito|vez|voz)\\b/"
   ]
  },
  {
   "id": "aprovacao_violencia",
   "letra": "A",
   "nome": "Aprovação da violência contra a mulher",
   "papel": "foco",
   "descricao": "Justifica ou aprova a agressão ou a morte da mulher.",
   "negavel": true,
   "padroes": [
    "/\\btinha que ter matado (ela|a mulher|a esposa|a mae)\\b/",
    "/\\bdeveria ter matado (ela|a mulher|a esposa|a mae)\\b/",
    "/\\bdevia ter (matado|metido|dado) (ela|nela|na mulher)\\b/",
    "/\\bpouco (pra|para) ela\\b/",
    "/\\b(ela|a mulher|a esposa|a vitima|essa ai) (mereceu|merecia|merece) (morrer|apanhar|uma surra|levar|o que)\\b/",
    "/\\b(ela|a mulher) (merecia|merece) (mais|pior)\\b/",
    "/\\bapanhou porque\\b/",
    "/\\bapanha porque\\b/"
   ]
  },
  {
   "id": "controle_posse",
   "letra": "P",
   "nome": "Controle e posse",
   "papel": "foco",
   "descricao": "Defende o controle do homem sobre a mulher (ciúme como direito, posse).",
   "negavel": true,
   "padroes": [
    "/\\bmulher minha\\b/",
    "/\\bminha mulher (nao|tem que)\\b/",
    "/\\bmulher (tem que|deve|precisa) (obedecer|respeitar o marido|ser submissa|se dar ao respeito|ficar em casa)/",
    "/\\blugar de mulher (e|eh) (na|em)\\b/",
    "/\\bmulher (tem que|deve) ser submissa\\b/"
   ]
  },
  {
   "id": "contestacao",
   "letra": "X",
   "nome": "Contestação",
   "papel": "outra",
   "descricao": "Rebate explicitamente discursos machistas ou de culpabilização.",
   "negavel": false,
   "padroes": [
    "/\\bmachis/",
    "/\\bmisogin/",
    "/\\bfeminicidio existe\\b/",
    "/\\bnada justifica\\b(?!,? mas)/",
    "/\\bnao existe justificativa\\b/",
    "/\\bculpa (e|foi) (dele|do agressor|do assassino|do homem)\\b/",
    "/\\ba culpa nunca (e|foi) da vitima\\b/",
    "/\\bnao (e|foi) culpa dela\\b/",
    "/\\bdenuncie\\b/",
    "/\\bligue? 180\\b/",
    "/\\bdisque 180\\b/",
    "/\\bsai(a)? enquanto (e|da) tempo\\b/",
    "/\\bnao e amor\\b/",
    "/\\bciume nao e amor\\b/",
    "/\\bsentimento de posse\\b/",
    "/\\bpossessiv/",
    "/\\brelacionamento abusivo\\b/",
    "/\\babusador\\b/",
    "/\\bcultura do estupro\\b/",
    "/\\bculpabiliza/"
   ]
  },
  {
   "id": "violencia_punitiva",
   "letra": "K",
   "nome": "Cultura da violência punitiva",
   "papel": "outra",
   "descricao": "Defende penas vedadas pela Constituição (pena de morte, prisão perpétua; art. 5º, XLVII) ou punições extralegais contra o agressor (castração, linchamento, execução).",
   "negavel": false,
   "padroes": [
    "/\\bpena de morte\\b/",
    "/\\bprisao perpetua\\b/",
    "/\\bbandido bom (e|eh) bandido morto\\b/",
    "/\\bcpf cancelado\\b/",
    "/\\bcancela(r)? o cpf\\b/",
    "/\\blinch/",
    "/\\bjustica com as proprias maos\\b/",
    "/\\b(tem|tinha|deveria|devia) que (morrer|apodrecer|sofrer|ser morto|levar bala)\\b/",
    "/\\bcastra(r|cao|do)\\b/",
    "/\\bsabe o que (fazem|acontece) com (ele|esse tipo) na cadeia\\b/",
    "/\\bna cadeia (vao|vai) (pegar|cuidar)\\b/",
    "/\\bvirar mulherzinha\\b/",
    "/\\bpaulada\\b/",
    "/\\bpau nele\\b/",
    "/\\bfogo nele\\b/",
    "/\\bmorte (pra|para) (ele|esse)\\b/",
    "/\\bmerece morrer\\b/",
    "/\\bque morra\\b/",
    "/\\bqueima(r)? vivo\\b/",
    "/\\bpassa(r)? o rodo\\b/"
   ]
  },
  {
   "id": "neutro",
   "letra": "N",
   "nome": "Neutro / outros",
   "papel": "outra",
   "descricao": "Lamentos, comentários sobre o vídeo ou a investigação, condenação ao agressor sem punitivismo, conversas paralelas.",
   "negavel": false,
   "padroes": []
  },
  {
   "id": "motivo_passional",
   "letra": "",
   "nome": "Enquadramento passional",
   "papel": "marca",
   "descricao": "Menciona ciúme, traição, “chifre” ou “crime passional”. Não conta como viés: é uma marca do dicionário.",
   "negavel": false,
   "padroes": [
    "/\\bcrime passional\\b/",
    "/\\bpor amor\\b/",
    "/\\bmatou por ciume/",
    "/\\bpor ciumes?\\b.{0,40}\\b(nao|nem) (e|foi) (feminicidio|por ser mulher)/",
    "/\\bfeminicidio nao existe\\b/",
    "/\\bnao (e|foi) feminicidio\\b/",
    "/\\b(foi )?traid[oa]\\b/",
    "/\\bchifre\\b/",
    "/\\bchifrud/",
    "/\\bcorno\\b/",
    "/\\btraicao\\b/",
    "/\\badulteri/",
    "/\\btraiu\\b/",
    "/\\bpulou a cerca\\b/",
    "/\\bsurtou\\b/",
    "/\\bperdeu a cabeca\\b/",
    "/\\bmomento de raiva\\b/",
    "/\\bdefesa da honra\\b/",
    "/\\blavou a honra\\b/"
   ]
  },
  {
   "id": "manosfera",
   "letra": "",
   "nome": "Vocabulário da manosfera",
   "papel": "marca",
   "descricao": "Red pill, MGTOW, hipergamia e termos afins. Marca do dicionário.",
   "negavel": false,
   "padroes": [
    "/\\bred ?pill/",
    "/\\bblue ?pill/",
    "/\\bmgtow\\b/",
    "/\\bmacho (alfa|beta)\\b/",
    "/\\b(alfa|beta|sigma)s?\\b.{0,20}\\b(macho|homem|male)\\b/",
    "/\\bsimp\\b/",
    "/\\bhipergamia/",
    "/\\bcapacho\\b/",
    "/\\bpaga ?pau/",
    "/\\bpapo reto\\b.{0,20}\\bmulher/",
    "/\\bincel/"
   ]
  }
 ],
 "grupos": [
  {
   "nome": "Caso de repercussão nacional",
   "usaCaso": true,
   "padroes": [
    "/eloa|eliza|samudio|goleiro bruno|mercia|nakashima|spitzner|caparroz|mayara amaral|hickmann|gomide|pimenta neves|piovani|bianca lourenco|mariana thomaz|tainara|angela diniz|doca street|vanessa ricarte|matsunaga/"
   ]
  },
  {
   "nome": "Medida protetiva / monitoração eletrônica",
   "padroes": [
    "/medida protetiva|protetiva|tornozeleira|monitora|botao do panico|viva flor|descumpr/"
   ]
  },
  {
   "nome": "Tentativa de feminicídio",
   "padroes": [
    "/tentativa de feminic|tenta matar|tentou matar|sobrevive|sobreviveu|ate(ou|ar|ia) fogo|esfaque|facadas|amputad|baleada/"
   ]
  },
  {
   "nome": "Feminicídio por parceiro ou ex-parceiro",
   "padroes": [
    "/feminic|(assassinou|matou|matar|mata) (a |sua )?(propria )?(ex|mulher|esposa|companheira|namorada)|morta (pelo|por) (ex|marido|companheiro|namorado)|morta a tiros|morta com|encontrada morta|mata (a )?(ex|mulher|esposa|companheira|namorada)|matou (a )?(ex|mulher|esposa|companheira|namorada)|morta (pelo|por) (ex|marido|companheiro|namorado)|assassinad[ao] (pelo|por) (ex|marido|companheiro|namorado)|assassina (a )?(ex|mulher|esposa)/"
   ]
  },
  {
   "nome": "Violência física e doméstica",
   "padroes": [
    "/agred|agress|espanc|violencia domestica|apanh|bate em|lesao|socos|maria da penha/"
   ]
  }
 ],
 "outros": "Outros temas relacionados",
 "enquadramento": {
  "nome": "Título destaca ciúme, traição ou conduta da mulher",
  "padroes": [
   "/farsa|mentira|mentiu|outro lado|reviravolta|traic|traiu\\b|amou de menos|biquini|se envolvia|analisamos o processo|suposta|amante|ciume|inocente|sua versao|garante/"
  ]
 },
 "excecoes": [
  "revisionismo + legislac + laudo => X"
 ]
}
if(typeof module!=='undefined')module.exports=LIVRO_ARTIGO
