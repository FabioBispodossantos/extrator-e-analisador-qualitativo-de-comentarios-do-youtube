/* Análise de conteúdo: livro de códigos, dicionário, amostragem, confiabilidade e estatística. Sem dependências. */
const AC=(()=>{
 const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'').replace(/\s+/g,' ')
 const leet=s=>norm(s).replace(/[4013]/g,c=>({4:'a',0:'o',1:'i',3:'e'})[c])
 // Uma expressão por linha. Texto simples aceita * no fim ou no meio. Entre barras, é expressão regular.
 function fonte(p){
  p=p.trim()
  if(p.length>2&&p[0]==='/'&&p.at(-1)==='/')return p.slice(1,-1)
  const w=norm(p).trim().replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'[a-z0-9]*')
  return '(?<![a-z0-9])'+w+'(?![a-z0-9])'
 }
 function regex(padroes,onde='',flags='g'){
  const ps=(padroes||[]).filter(p=>p.trim())
  for(const p of ps)try{new RegExp(fonte(p))}catch{throw Error('Expressão inválida'+(onde?' em “'+onde+'”':'')+': '+p)}
  return ps.length?new RegExp(ps.map(fonte).join('|'),flags):null
 }
 function validar(l){
  if(!l||!Array.isArray(l.categorias)||!l.categorias.length)throw Error('O livro de códigos precisa ter categorias.')
  if(l.categorias.length>30)throw Error('Use até 30 categorias.')
  const letras=new Set(),ids=new Set()
  for(const c of l.categorias){
   if(!String(c.nome||'').trim())throw Error('Há uma categoria sem nome.')
   if(ids.has(c.id)||!c.id)throw Error('Identificador de categoria repetido ou vazio: '+c.nome)
   ids.add(c.id)
   if(c.papel==='marca')continue
   if(!/^[A-Z0-9]$/.test(c.letra||''))throw Error('A categoria “'+c.nome+'” precisa de uma letra de A a Z ou um número.')
   if(letras.has(c.letra))throw Error('Letra repetida no livro: '+c.letra)
   letras.add(c.letra)
  }
  return l
 }
 function compilar(l){
  validar(l)
  const cats=l.categorias.map((c,i)=>({...c,bit:1<<i,rx:regex(c.padroes,c.nome)}))
  const exc=(l.excecoes||[]).filter(x=>x.trim()).map(x=>{
   const m=x.split('=>'),alvo=cats.find(c=>c.letra&&c.letra===(m[1]||'').trim().toUpperCase())
   const termos=m[0].split('+').map(t=>norm(t).trim()).filter(Boolean)
   if(m.length!==2||!alvo||!termos.length)throw Error('Exceção inválida: '+x+'. Use o formato: termo + termo => LETRA')
   return {termos,bit:alvo.bit}
  })
  const mask=p=>cats.filter(c=>c.papel===p).reduce((s,c)=>s|c.bit,0)
  return {livro:l,cats,exc,foco:mask('foco'),marca:mask('marca'),
   grupos:(l.grupos||[]).map(g=>({nome:g.nome,usaCaso:!!g.usaCaso,rx:regex(g.padroes,g.nome,'')})),
   enq:l.enquadramento?regex(l.enquadramento.padroes,l.enquadramento.nome,''):null}
 }
 function acha(c,t){
  if(!c.rx)return null
  c.rx.lastIndex=0
  let m
  while((m=c.rx.exec(t))){
   if(!m[0]){c.rx.lastIndex++;continue}
   if(c.negavel&&/\b(nao|nunca|jamais|ninguem)\b/.test(t.slice(Math.max(0,m.index-25),m.index)))continue
   return m
  }
  return null
 }
 function bits(comp,texto){
  const t=norm(texto)
  let b=0
  for(const c of comp.cats)if(acha(c,t))b|=c.bit
  for(const e of comp.exc)if(e.termos.every(x=>t.includes(x)))b=(b&~(comp.foco|comp.marca))|e.bit
  return b
 }
 async function marcar(rows,comp,progress=()=>{}){
  const out=new Int32Array(rows.length)
  for(let i=0;i<rows.length;i++){
   out[i]=bits(comp,rows[i].texto)
   if(i%2000===1999){progress(i+1);await new Promise(ok=>setTimeout(ok,0))}
  }
  return out
 }
 function grupoDe(comp,v,manual){
  if(manual)return manual
  if(v.grupo)return v.grupo
  const t=leet(v.titulo)
  for(const g of comp.grupos)if((g.usaCaso&&v.caso)||(g.rx&&g.rx.test(t)))return g.nome
  return comp.livro.outros||'Sem grupo'
 }
 // ---------------------------------------------------------------- estatística
 function wilson(k,n,z=1.96){
  if(!n)return [0,0]
  const p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
  return [Math.max(0,c-h),Math.min(1,c+h)]
 }
 function lgama(x){
  const g=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5]
  let y=x,s=1.000000000190015
  const t=x+5.5-(x+.5)*Math.log(x+5.5)
  for(const c of g)s+=c/++y
  return -t+Math.log(2.5066282746310005*s/x)
 }
 function gamaQ(a,x){
  if(x<=0)return 1
  const f=Math.exp(-x+a*Math.log(x)-lgama(a))
  if(x<a+1){let s=1/a,d=s,n=a;for(let i=0;i<1000;i++){d*=x/++n;s+=d;if(d<s*1e-14)break}return Math.max(0,1-s*f)}
  let b=x+1-a,c=1e300,d=1/b,h=d
  for(let i=1;i<1000;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const q=d*c;h*=q;if(Math.abs(q-1)<1e-14)break}
  return f*h
 }
 function chi2(tab){
  const L=tab.filter(l=>l.some(x=>x)),nc=tab[0]?.length||0
  const col=Array.from({length:nc},(_,j)=>L.reduce((s,l)=>s+l[j],0)),ok=col.map((x,j)=>j).filter(j=>col[j])
  const n=col.reduce((a,b)=>a+b,0),gl=(L.length-1)*(ok.length-1)
  if(gl<1)return null
  let x=0,min=Infinity
  for(const l of L){const tl=l.reduce((a,b)=>a+b,0);for(const j of ok){const e=tl*col[j]/n;min=Math.min(min,e);x+=(l[j]-e)**2/e}}
  return {chi2:x,gl,p:gamaQ(gl/2,x/2),min}
 }
 function kappa(pares){
  const n=pares.length
  if(!n)return null
  const a={},b={}
  let o=0
  for(const [x,y] of pares){if(x===y)o++;a[x]=(a[x]||0)+1;b[y]=(b[y]||0)+1}
  const po=o/n,pe=Object.keys(a).reduce((s,k)=>s+a[k]*(b[k]||0),0)/(n*n)
  const k=pe===1?null:(po-pe)/(1-pe),ep=pe===1?0:Math.sqrt(po*(1-po)/n)/(1-pe)
  return {n,iguais:o,po,k,ic:k===null?null:[Math.max(-1,k-1.96*ep),Math.min(1,k+1.96*ep)]}
 }
 const forca=k=>k===null?'não calculável':k<0?'pobre':k<=.2?'leve':k<=.4?'razoável':k<=.6?'moderada':k<=.8?'substancial':'quase perfeita'
 function quantil(xs,q){const s=Float64Array.from(xs).sort(),h=(s.length-1)*q,i=Math.floor(h);return s.length?s[i]+(h-i)*((s[i+1]??s[i])-s[i]):NaN}
 // ---------------------------------------------------------------- amostragem
 function gerador(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 function embaralhar(xs,seed){const r=gerador(seed),a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const chave=c=>c.videoId+'/'+c.id
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
 // A ordem de importação não altera o sorteio: os itens são ordenados pela chave antes de embaralhar.
 function sortear(itens,n,seed){
  const por=new Map()
  for(const x of itens){if(!por.has(x.estrato))por.set(x.estrato,[]);por.get(x.estrato).push(x)}
  const out=[]
  for(const [e,xs] of [...por].sort((a,b)=>a[0]<b[0]?-1:1)){
   xs.sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0)
   const emb=embaralhar(xs,(seed^hash(e))>>>0)
   out.push(...(n?emb.slice(0,n):emb))
  }
  return embaralhar(out,seed)
 }
 function prevalencia(itens,ehFoco,pop){
  const por=new Map()
  for(const x of itens){if(!por.has(x.estrato))por.set(x.estrato,{nome:x.estrato,n:0,k:0});const g=por.get(x.estrato);g.n++;if(ehFoco(x.cod))g.k++}
  const grupos=[...por.values()].map(g=>({...g,p:g.k/g.n,ic:wilson(g.k,g.n),N:pop?.get(g.nome)||0})).sort((a,b)=>b.N-a.N||(a.nome<b.nome?-1:1))
  const n=itens.length,k=grupos.reduce((s,g)=>s+g.k,0)
  const r={n,k,p:n?k/n:0,ic:wilson(k,n),grupos,teste:grupos.length>1?chi2(grupos.map(g=>[g.k,g.n-g.k])):null,pond:null}
  const N=grupos.reduce((s,g)=>s+g.N,0)
  if(N&&grupos.length>1&&grupos.every(g=>g.N&&g.n>1)&&[...pop.keys()].every(e=>por.has(e))){
   const p=grupos.reduce((s,g)=>s+g.N/N*g.p,0),ep=Math.sqrt(grupos.reduce((s,g)=>s+(g.N/N)**2*(1-g.n/g.N)*g.p*(1-g.p)/(g.n-1),0))
   r.pond={p,ic:[Math.max(0,p-1.96*ep),Math.min(1,p+1.96*ep)]}
  }
  return r
 }
 const data=s=>{const t=String(s||'').trim().replace(' ','T');return t?Date.parse(/T.*(Z|[+-]\d\d:?\d\d)$/.test(t)||!t.includes('T')?t:t+'Z'):NaN}
 // Texto original com o trecho encontrado, para mostrar o motivo da marcação
 function trecho(c,texto){
  let t='',map=[],i=0,esp=false
  for(const ch of texto){
   for(const x of ch.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'')){
    if(/\s/.test(x)){if(!esp){t+=' ';map.push(i)}esp=true}else{esp=false;t+=x;for(let j=0;j<x.length;j++)map.push(i)}
   }
   i+=ch.length
  }
  const m=acha(c,t)
  if(!m)return null
  return [map[m.index],map[m.index+m[0].length]??texto.length]
 }
 return {norm,leet,fonte,regex,validar,compilar,acha,bits,marcar,grupoDe,wilson,chi2,kappa,forca,quantil,embaralhar,sortear,prevalencia,chave,data,trecho}
})()
if(typeof module!=='undefined')module.exports=AC
