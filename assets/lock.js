/* MCO Toulon – accès réservé par code (contenu chiffré AES-256) */
(function(){
'use strict';
const SALT='VIZCH6vLWLks/h3BzPTHTw==', ITER=200000, KEY='mco-toulon-acces';
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const tob64=u=>{let s='';new Uint8Array(u).forEach(c=>s+=String.fromCharCode(c));return btoa(s)};
async function derive(code){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code.trim().toLowerCase()),'PBKDF2',false,['deriveBits']);
  return crypto.subtle.deriveBits({name:'PBKDF2',salt:b64(SALT),iterations:ITER,hash:'SHA-256'},base,256);
}
async function keyOf(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])}
async function decBytes(key,bytes){return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))}
function cached(){try{const r=localStorage.getItem(KEY);return r?b64(r):null}catch(e){return null}}
async function show(key,data){
  const html=new TextDecoder().decode(await decBytes(key,b64(data)));
  document.open();document.write(html);document.close();
}
window.MCOLOCK={
  async page(data){
    const raw=cached();
    if(raw){try{await show(await keyOf(raw),data);return}catch(e){try{localStorage.removeItem(KEY)}catch(_){}}}
    const f=document.getElementById('lockf'), msg=document.getElementById('lockm');
    document.getElementById('lockbox').style.display='block';
    f.addEventListener('submit',async ev=>{ev.preventDefault();msg.textContent='Vérification…';
      try{const r=await derive(document.getElementById('lockc').value);const k=await keyOf(r);
        await decBytes(k,b64(data));try{localStorage.setItem(KEY,tob64(r))}catch(_){}
        await show(k,data);}
      catch(e){msg.textContent='Code incorrect. Demandez le code d’accès à M. Bensaad.'}});
    document.getElementById('lockc').focus();
  },
  /* téléchargements chiffrés : dl/… → dl/….enc */
  links(){
    document.addEventListener('click',async e=>{
      const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
      if(!/(^|\/)dl\//.test(h)||/^https?:/.test(h))return;e.preventDefault();
      const raw=cached();if(!raw){location.reload();return}
      const old=a.style.opacity;a.style.opacity=.5;
      try{const r=await fetch(h.split('#')[0]+'.enc');const buf=new Uint8Array(await r.arrayBuffer());
        const out=await decBytes(await keyOf(raw),buf);const name=decodeURIComponent(h.split('/').pop());
        const type=/\.pdf$/i.test(name)?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        const url=URL.createObjectURL(new Blob([out],{type}));
        const d=document.createElement('a');d.href=url;d.download=name;document.body.appendChild(d);d.click();d.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }catch(err){alert('Téléchargement impossible, réessayez.')}
      a.style.opacity=old;
    });
  },
  logout(){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}
};
})();
