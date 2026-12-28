for(const link of document.querySelectorAll('a[href^="https://console.cloud.google.com/"]')){
 const url=link.href
 link.title='Abrir no navegador padrão'
 link.addEventListener('click',event=>{
   if(window.parent===window.top||window.parent.name!=='yt-desktop')return
   event.preventDefault()
   window.top.postMessage({googleGuide:url},location.origin==='null'?'*':window.top.location.origin)
 })
 const copy=document.createElement('button')
 copy.type='button'
 copy.textContent='Copiar link'
 copy.style.cssText='font:12px system-ui;padding:3px 7px;margin:0 4px'
 copy.onclick=async()=>{
   try{
     await navigator.clipboard.writeText(url)
     copy.textContent='Copiado'
     setTimeout(()=>copy.textContent='Copiar link',1800)
   }catch{
     const field=document.createElement('input')
     field.readOnly=true;field.value=url;field.style.width='95%'
     copy.replaceWith(field);field.focus();field.select()
   }
 }
 link.after(copy)
}
