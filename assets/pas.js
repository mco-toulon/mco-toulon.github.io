/* MCO Toulon – CEJM : sujets d'examen en mode pas à pas */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const KEY='mco-toulon-cejm-sujets';
const all=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const CAT={acteur:'Acteurs',chiffre:'Chiffres et dates',probleme:'Problèmes, enjeux',notion:'Notions du programme'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const METH={
 Droit:['Présentez les <b>faits</b> utiles en 2 ou 3 phrases (qui, quoi, quel litige).','Formulez le <b>problème juridique</b> sous forme de question générale (sans les noms des personnes).','Énoncez les <b>règles</b> de droit : article, définition, conditions, exceptions, jurisprudence des annexes.','<b>Appliquez</b> chaque condition aux faits : « en l’espèce… ».','Donnez une <b>solution</b> claire qui répond à la question posée.'],
 Économie:['Définissez les <b>notions économiques</b> de la question.','Expliquez le <b>mécanisme</b> (causes → conséquences) avec des connecteurs logiques.','Appuyez chaque idée sur une <b>donnée chiffrée</b> ou un fait des annexes (citez l’annexe).','Reliez toujours à <b>l’entreprise du sujet</b> et concluez.'],
 Management:['Mobilisez le <b>concept ou l’auteur</b> du programme (définition, théorie).','Confrontez-le aux <b>faits du cas</b> : un argument = une idée + une preuve tirée d’une annexe.','Un <b>tableau</b> est souvent bienvenu (diagnostic, avantages / inconvénients).','Concluez par une <b>réponse nette</b> à la question, éventuellement nuancée.']
};
window.initSujet=function(S){
  const db=all(); const st=db[S.id]||{ctx:null,an:{},ans:{},done:{},ev:{}}; db[S.id]=st;
  const save=()=>{const d=all();d[S.id]=st;put(d)};
  const QS=S.missions.flatMap(m=>m.qs.map(q=>Object.assign({m:m.n},q)));

  /* étapes */
  $$('.steps5 button').forEach(b=>b.onclick=()=>go(b.dataset.s));
  function go(s){$$('.steps5 button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));$$('.st-pane').forEach(p=>p.classList.toggle('on',p.id==='s-'+s));
    if(s==='bilan')bilan(); window.scrollTo({top:$('.steps5').offsetTop-80,behavior:'smooth'});}
  window.goStep=go;

  /* chrono 4 h */
  let t0=null,acc=+(sessionStorage.getItem('chr'+S.id)||0),run=null;
  function show(){const s=Math.floor((acc+(t0?Date.now()-t0:0))/1000);const r=Math.max(0,4*3600-s);
    const f=x=>String(x).padStart(2,'0');$('#chr').textContent=`${Math.floor(r/3600)} h ${f(Math.floor(r%3600/60))} min ${f(r%60)} s`;
    const p=$('#chrp');if(p){const m=Math.floor(s/60);p.textContent=m<20?'Phase 1 : lecture et annotation (20 min)':m<95?'Phase 2 : mission 1 (≈ 75 min)':m<170?'Phase 3 : mission 2 (≈ 75 min)':m<225?'Phase 4 : mission 3 (≈ 55 min)':'Phase 5 : relecture (15 min)';}}
  const cb=$('#chrgo'); if(cb){cb.onclick=()=>{if(t0){acc+=Date.now()-t0;t0=null;clearInterval(run);cb.textContent='▶ Reprendre';}else{t0=Date.now();run=setInterval(show,1000);cb.textContent='⏸ Pause';}sessionStorage.setItem('chr'+S.id,acc)};
    $('#chrz').onclick=()=>{acc=0;t0=null;clearInterval(run);cb.textContent='▶ Lancer le chrono';sessionStorage.removeItem('chr'+S.id);show()};show();}

  /* annotation */
  const ctx=$('#ctx'); let tool='acteur';
  const base=S.contexte.map(p=>`<p>${esc(p)}</p>`).join('');
  ctx.innerHTML=st.ctx||base;
  $$('.legend button[data-t]').forEach(b=>b.onclick=()=>{tool=b.dataset.t;$$('.legend button[data-t]').forEach(x=>x.classList.toggle('sel',x===b))});
  ctx.addEventListener('mouseup',mark); ctx.addEventListener('touchend',()=>setTimeout(mark,30));
  function mark(){const sel=window.getSelection();if(!sel.rangeCount||sel.isCollapsed||tool==='eff')return;const r=sel.getRangeAt(0);
    if(!ctx.contains(r.commonAncestorContainer))return; if(r.toString().trim().length<2)return;
    const m=document.createElement('mark');m.className='hl-'+tool;m.title=CAT[tool];
    try{r.surroundContents(m)}catch(e){const f=r.extractContents();$$('mark',f).forEach(x=>x.replaceWith(...x.childNodes));m.appendChild(f);r.insertNode(m)}
    sel.removeAllRanges();keep();}
  ctx.addEventListener('click',e=>{const m=e.target.closest('mark');if(m&&tool==='eff'){m.replaceWith(...m.childNodes);ctx.normalize();keep()}});
  function keep(){st.ctx=ctx.innerHTML;save();count()}
  function count(){const c={};$$('mark',ctx).forEach(m=>{const k=m.className.slice(3);c[k]=(c[k]||0)+1});
    $('#annc').textContent=Object.keys(CAT).map(k=>`${CAT[k]} : ${c[k]||0}`).join(' · ');}
  count();
  $('#annr').onclick=()=>{if(confirm('Effacer toutes vos annotations ?')){ctx.innerHTML=base;st.ctx=null;save();count()}};
  $('#annm').onclick=()=>{const box=$('#ctxm');if(box.dataset.ok){box.classList.toggle('on');return}
    let h=base;const items=[];Object.entries(S.annot).forEach(([k,arr])=>arr.forEach(t=>items.push([k,t])));
    items.sort((a,b)=>b[1].length-a[1].length).forEach(([k,t])=>{const e=esc(t);const i=h.indexOf(e);if(i>=0&&!/<mark[^>]*>[^<]*$/.test(h.slice(0,i)))h=h.slice(0,i)+`<mark class="hl-${k}" title="${CAT[k]}">${e}</mark>`+h.slice(i+e.length)});
    box.innerHTML='<h3 class="sec sec-navy">L’annotation du professeur</h3><div class="ctx model">'+h+'</div>';box.dataset.ok=1;box.classList.add('on');box.scrollIntoView({behavior:'smooth'})};

  /* analyse des questions */
  const an=$('#anal');
  an.innerHTML=S.missions.map(m=>`<h3 class="sec sec-orange">Mission ${m.n} · ${esc(m.titre)}</h3>`+m.qs.map(q=>{const v=st.an[q.id]||{};return `<div class="anq" data-q="${q.id}">
   <p class="qq2">${q.id} ${esc(q.q)}</p>
   <div class="grid4"><div><label>Domaine</label><select data-k="dom"><option value="">—</option>${['Économie','Droit','Management'].map(d=>`<option ${v.dom===d?'selected':''}>${d}</option>`).join('')}</select></div>
   <div><label>Consigne (verbe)</label><input data-k="verbe" value="${esc(v.verbe||'')}" placeholder="ex. Analyser"></div>
   <div><label>Notions à mobiliser</label><input data-k="not" value="${esc(v.not||'')}" placeholder="ex. croissance interne"></div>
   <div><label>Annexes utiles</label><input data-k="anx" value="${esc(v.anx||'')}" placeholder="ex. 5 et 6"></div></div>
   <button class="btn sm line" style="margin-top:10px" data-m>Comparer avec l’analyse du professeur</button>
   <div class="model"><b>Domaine :</b> <span class="tag ${q.dom}">${q.dom}</span> · <b>Consigne :</b> ${esc(q.verbe)}<br><b>Notions :</b> ${esc(q.notions)}<br><b>Annexes :</b> ${esc(q.annexes)}<br><b>Forme attendue :</b> ${esc(q.forme)}</div></div>`}).join('')).join('');
  an.addEventListener('input',e=>{const box=e.target.closest('.anq');if(!box)return;const id=box.dataset.q;st.an[id]=st.an[id]||{};st.an[id][e.target.dataset.k]=e.target.value;save()});
  an.addEventListener('click',e=>{if(e.target.matches('[data-m]'))e.target.nextElementSibling.classList.toggle('on')});

  /* réponses */
  const rp=$('#rep');
  rp.innerHTML=S.missions.map(m=>`<div class="mission"><div><small>MISSION ${m.n} · ${esc(m.annexes)}</small><h3>${esc(m.titre)}</h3></div></div><div class="mintro">${esc(m.intro)}</div>`+m.qs.map(q=>`<div class="pq" data-q="${q.id}">
   <h4>${q.id} ${esc(q.q)}</h4><p class="info"><span class="tag ${q.dom}">${q.dom}</span> · Annexes utiles : ${esc(q.annexes)}</p>
   <button class="chip" data-tm>🧭 Méthode ${q.dom==='Droit'?'du raisonnement juridique':'de la réponse argumentée'}</button>
   <div class="tipm"><ol>${METH[q.dom].map(x=>`<li>${x}</li>`).join('')}</ol><b>Forme attendue :</b> ${esc(q.forme)}</div>
   <textarea placeholder="Rédigez votre réponse (enregistrée automatiquement sur cet appareil)…">${esc(st.ans[q.id]||'')}</textarea>
   <div class="finish"><button class="btn" data-c>✔ J’ai répondu : voir le corrigé</button><span class="msg"></span></div>
   <div class="cor"><h5>✅ Proposition de corrigé</h5><div class="content">${q.cor}</div>
   <div class="eval"><b>Je compare et je m’évalue :</b><button data-v="1" class="v1">Réussi</button><button data-v="0.5" class="v5">En partie</button><button data-v="0" class="v0">À revoir</button></div></div></div>`).join('')).join('');
  rp.addEventListener('input',e=>{const p=e.target.closest('.pq');if(!p||e.target.tagName!=='TEXTAREA')return;st.ans[p.dataset.q]=e.target.value;save();state(p)});
  rp.addEventListener('click',e=>{const p=e.target.closest('.pq');if(!p)return;const id=p.dataset.q;
    if(e.target.matches('[data-tm]'))$('.tipm',p).classList.toggle('on');
    if(e.target.matches('[data-c]')){st.done[id]=1;save();state(p);$('.cor',p).scrollIntoView({behavior:'smooth',block:'start'})}
    const ev=e.target.closest('.eval button');if(ev){st.ev[id]=+ev.dataset.v;save();state(p)}});
  function state(p){const id=p.dataset.q;const n=(st.ans[id]||'').trim().length;const b=$('[data-c]',p);
    $('.cor',p).classList.toggle('on',!!st.done[id]);b.style.display=st.done[id]?'none':'';b.disabled=n<60;
    $('.msg',p).textContent=st.done[id]?'':n<60?'Rédigez votre réponse (au moins quelques lignes) pour débloquer le corrigé.':'Vous pouvez débloquer le corrigé.';
    $$('.eval button',p).forEach(x=>x.classList.toggle('sel',st.ev[id]!==undefined&&+x.dataset.v===st.ev[id]));}
  $$('.pq',rp).forEach(state);

  /* bilan */
  function pct(){let g=0;QS.forEach(q=>{if(st.ev[q.id]!==undefined)g+=st.ev[q.id]});return Math.round(g/QS.length*100)}
  function bilan(){const ann=$$('mark',ctx).length;const nan=Object.keys(st.an).length;
    $('#bil').innerHTML=`<div class="score">${window.ringSVG?ringSVG(pct(),90,'#fff'):''}<div><b>${pct()} %</b><br><small>Réussite sur les ${QS.length} questions (questions non évaluées = 0) · ${ann} annotation${ann>1?'s':''} · ${nan} question${nan>1?'s':''} analysée${nan>1?'s':''}.</small></div></div>
     <div class="tw"><table><thead><tr><th>Question</th><th>Domaine</th><th>Réponse</th><th>Auto-évaluation</th></tr></thead><tbody>${QS.map(q=>`<tr><td>${q.id} ${esc(q.q)}</td><td>${q.dom}</td><td>${(st.ans[q.id]||'').trim()?'rédigée':'—'}</td><td><b>${st.ev[q.id]===1?'Réussi':st.ev[q.id]===0.5?'En partie':st.ev[q.id]===0?'À revoir':'—'}</b></td></tr>`).join('')}</tbody></table></div>
     <div class="btns" style="margin-top:16px"><button class="btn navy" onclick="window.print()">🖨 Imprimer mon travail</button><button class="btn line" id="rz">Recommencer ce sujet</button></div>`;
    $('#rz').onclick=()=>{if(confirm('Effacer vos annotations, analyses et réponses pour ce sujet ?')){const d=all();delete d[S.id];put(d);location.reload()}};}
};
})();
