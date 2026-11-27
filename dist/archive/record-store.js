window.RecordArchive=(()=>{
 let connection,catalog,urls=[];
 const db=()=>connection||=(new Promise((resolve,reject)=>{const r=indexedDB.open('image-class-personal',1);r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}));
 async function records(){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('items').objectStore('items').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 async function put(item){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('items','readwrite');t.objectStore('items').put(item);t.oncomplete=resolve;t.onerror=t.onabort=()=>reject(t.error)})}
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const actor=()=>read('archive-actor','Local contributor');
 function log(photoId,action,detail){const key='archive-history:'+photoId,entry={id:crypto.randomUUID(),actor:actor(),at:new Date().toISOString(),action,detail};const list=read(key,[]);list.push(entry);localStorage.setItem(key,JSON.stringify(list));window.dispatchEvent(new CustomEvent('archive-history-change',{detail:{photoId}}));return entry}
 function history(photoId){return read('archive-history:'+photoId,[])}
 async function personalPhotos(rows,publicCount){
   const ordered=rows.filter(p=>p.kind!=='public-override').sort((a,b)=>a.created-b.created||a.id.localeCompare(b.id));
   const visible=ordered.map((p,i)=>({...p,code:String(publicCount+i+1),initialPixels:p.initialPixels||p.imported})).filter(p=>!p.deleted);
   return Promise.all(visible.map(p=>window.ArchiveImportDescription.correct(p)));
 }
 async function load(){catalog??=fetch('archive/catalog.json').then(r=>{if(!r.ok)throw Error('Archive could not be loaded.');return r.json()});const data=await catalog;let rows=[];try{rows=await records()}catch{}const overrides=new Map(rows.filter(r=>r.kind==='public-override').map(r=>[r.photoId,r]));urls.splice(0).forEach(u=>URL.revokeObjectURL(u));const publicPhotos=data.photos.filter(p=>!overrides.get(p.id)?.deleted).map(p=>({...p,...overrides.get(p.id)?.patch,initialPixels:p.imported,originalSource:p.source}));const personal=await personalPhotos(rows,data.photos.length);const photos=[...publicPhotos,...personal];for(const p of photos)if(p.blob){p.src=URL.createObjectURL(p.blob);urls.push(p.src)}return photos}
 const cleanDate=value=>{const s=String(value||'').replace(/\s*(?:date\s+)?QS:.*$/i,'').replace(/^Photographed\s*/i,'').trim();return s||'Not recorded'};
 function pixelState(p){return {initial:p.initialPixels||p.imported,current:p.imported}}
 const dimensions=s=>s?.width&&s?.height?`${s.width} × ${s.height} px`:'Not recorded';
 return {records,put,load,personalPhotos,actor,setActor(name){localStorage.setItem('archive-actor',JSON.stringify(name.trim()||'Local contributor'))},log,history,cleanDate,pixelState,dimensions,code:(p,total)=>'/'+String(Number(p.code)).padStart(String(Math.max(total,1)).length,'0'),date:iso=>new Date(iso).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})};
})();
