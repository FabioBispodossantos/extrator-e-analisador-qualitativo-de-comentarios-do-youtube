import React from 'react'
import {createRoot} from 'react-dom/client'
import {invoke,isTauri} from '@tauri-apps/api/core'

function Desktop(){
 const [status,setStatus]=React.useState('Área de trabalho local')
 const [fallback,setFallback]=React.useState('')
 const studio=React.useRef<HTMLIFrameElement>(null)
 React.useEffect(()=>{
   invoke<string>('ambiente').then(setStatus).catch(()=>setStatus('Modo navegador'))
   if(!isTauri())return
   function openGuide(e:MessageEvent){
     const root=studio.current?.contentWindow
     if(!root || e.origin!==location.origin || !Array.from(root.frames).includes(e.source as Window))return
     const url=e.data?.googleGuide
     if(typeof url!=='string'||!/^https:\/\/console\.cloud\.google\.com\/(projectcreate|apis\/library\/youtube\.googleapis\.com|apis\/credentials)?$/.test(url))return
     setFallback('')
     invoke('abrir_google',{url}).catch(()=>setFallback(url))
   }
   window.addEventListener('message',openGuide)
   return ()=>window.removeEventListener('message',openGuide)
 },[])
 return <><iframe ref={studio} name={isTauri()?'yt-desktop':'web'} title="Estúdio de pesquisa" src="./Inicio.html"/>
 {fallback&&<dialog open style={{top:40,position:'fixed'}}>Copie e cole no navegador <input readOnly size={68} value={fallback} onFocus={e=>e.target.select()}/><button onClick={()=>setFallback('')}>Fechar</button></dialog>}
 <footer>{status} · Fábio Bispo dos Santos · EUPL-1.2</footer></>
}
createRoot(document.getElementById('root')!).render(<Desktop/>)
