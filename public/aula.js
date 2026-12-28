;(()=>{
 const key=document.getElementById('key')
 const learn=document.createElement('button')
 learn.type='button';learn.id='seeGuide'
 learn.style.cssText='display:block;margin:10px 0;background:#0c6259;color:white;padding:10px 16px;border-radius:9px;border:0;cursor:pointer;font-weight:600'
 learn.textContent='▶ Como criar a chave · 1 min 03 s'
 learn.onclick=()=>parent.postMessage({kind:'tutorial'},'*')
 const guide=document.getElementById('guia')||document.getElementById('guide')
 guide.before(learn)
 window.addEventListener('message',e=>{
  if(e.source===parent&&e.data?.kind==='focusKey'){
   key.scrollIntoView({block:'center'});key.focus()
  }
 })
})()
