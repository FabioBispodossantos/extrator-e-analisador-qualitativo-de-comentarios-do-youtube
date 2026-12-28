import React from 'react'
import {createRoot} from 'react-dom/client'
import {invoke} from '@tauri-apps/api/core'
function Desktop(){
 const [status,setStatus]=React.useState('Área de trabalho local')
 React.useEffect(()=>{invoke<string>('ambiente').then(setStatus).catch(()=>setStatus('Modo navegador'))},[])
 return <><iframe title="Estúdio de pesquisa" src="./Inicio.html"/><footer>{status} · Fábio Bispo dos Santos · EUPL-1.2</footer></>
}
createRoot(document.getElementById('root')!).render(<Desktop/>)
