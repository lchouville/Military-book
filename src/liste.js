// Page « Liste » : toutes les époques à la suite, depuis Vehicules/*.md (✅ au catalogue, ➕ à ajouter).
import { timeline } from './timeline.js';
const FILES=[['1re Guerre mondiale','1-premiere-guerre-mondiale'],['Entre-deux-guerres','2-entre-deux-guerres'],['2de Guerre mondiale','3-seconde-guerre-mondiale'],['Guerre froide','4-guerre-froide'],['Moderne','5-moderne']];
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// shortcut: sous-ensemble de Markdown (titres, tableaux, liens, gras, code) ; passer à une bibliothèque si les fichiers se compliquent
const inline=s=>esc(s).replace(/\[([^\]]+)\]\((#[^)\s]+|https?:[^)\s]+)\)/g,(_,t,u)=>u[0]==='#'?`<a href="${u}">${t}</a>`:`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
const cells=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
function render(md){
  const L=md.replace(/\r/g,'').split('\n');let out='',open=false;
  for(let i=0;i<L.length;i++){
    const l=L[i];let m;
    if(l.startsWith('|')){
      const head=cells(l);i+=2;let rows='';
      for(;i<L.length&&L[i].startsWith('|');i++)rows+='<tr>'+cells(L[i]).map(c=>`<td>${inline(c)}</td>`).join('')+'</tr>';
      i--;out+=`<table><thead><tr>${head.map(c=>`<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
    }else if(m=l.match(/^### (.*)/)){out+=`${open?'</details>':''}<details><summary>${inline(m[1])}</summary>`;open=true}
    else if(m=l.match(/^# (.*)/)){out+=`<details class="era"><summary>${inline(m[1])}</summary>`}
    else if(m=l.match(/^(#{2,6}) (.*)/)){const n=Math.min(m[1].length+1,6);out+=`<h${n}>${inline(m[2])}</h${n}>`}
    else if(l.trim())out+=`<p>${inline(l)}</p>`;
  }
  return out+(open?'</details>':'')+'</details>';
}
// années couvertes par chaque époque, dans l'ordre des fichiers ; la courbe est le nombre de véhicules listés par année d'époque
const SPAN=[[1914,1918],[1919,1938],[1939,1945],[1946,1991],[1992,2025]];
const PRIO=[['1','Compléter une famille déjà entamée'],['2','Bien documentée (info ≥ 75 %)'],['3','Moyennement documentée (50 à 74 %)'],['4','Peu documentée (< 50 %)']];
export async function initListe(page){
  const nav=page.querySelector('.tabs'),body=page.querySelector('.body'),q=page.querySelector('[name=q]'),st=page.querySelector('[name=status]');
  let prio='';
  const chart=page.querySelector('.timeline');
  function draw(){
    const sections=[...body.querySelectorAll('section')];if(!sections.length)return;
    const counts=[];sections.forEach((s,i)=>{const [a,b]=SPAN[i],n=s.querySelectorAll('details:not(.era):not([hidden]) tbody tr:not([hidden])').length;for(let y=a;y<=b;y++)counts[y-SPAN[0][0]]=n/(b-a+1)});
    // repère : l'époque sous le haut de la liste, puis la fraction déjà défilée de cette époque
    const line=page.getBoundingClientRect().top+page.querySelector('.sticky').offsetHeight;let at=SPAN[0][0];
    sections.forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<=line){const f=Math.min(1,Math.max(0,(line-r.top)/Math.max(r.height,1)));at=SPAN[i][0]+f*(SPAN[i][1]-SPAN[i][0])}});
    timeline(chart,counts,SPAN[0][0],SPAN.at(-1)[1],at,'≈ '+Math.round(at));
  }
  let queued=false;page.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}});
  const filter=()=>{
    const words=q.value.toLowerCase().split(/\s+/).filter(Boolean);
    for(const tr of body.querySelectorAll('tbody tr')){
      const t=tr.textContent.toLowerCase();
      tr.hidden=!words.every(w=>t.includes(w))||(st.value&&!tr.cells[0].textContent.includes(st.value));
    }
    // une famille sans ligne visible (ou d'une autre priorité) disparaît, puis l'époque sans famille visible ; pendant un filtre, ce qui reste s'ouvre
    const active=!!(words.length||st.value||prio);
    for(const d of body.querySelectorAll('details:not(.era)')){d.hidden=!d.querySelector('tbody tr:not([hidden])')||(!!prio&&d.dataset.p!==prio);d.open=active}
    for(const d of body.querySelectorAll('details.era')){d.hidden=!d.querySelector('details:not([hidden])');d.open=active}
    draw();
  };
  page.querySelector('form').addEventListener('input',filter);
  page.querySelector('form').addEventListener('reset',()=>setTimeout(()=>{prio='';page.querySelectorAll('.prio button').forEach(x=>x.setAttribute('aria-pressed','false'));filter()}));
  body.textContent='Chargement…';
  try{
    const docs=await Promise.all(FILES.map(async([,f])=>{const r=await fetch(`Vehicules/${f}.md`);if(!r.ok)throw 0;return render(await r.text())}));
    body.innerHTML=docs.map((h,i)=>`<section id="liste-${i}">${h}</section>`).join('');
    // priorité lue en fin de titre de famille (« · P2 ») ; les familles terminées n'en ont pas
    for(const d of body.querySelectorAll('details:not(.era)')){const m=d.firstChild.textContent.match(/ · P(\d)$/);if(m)d.dataset.p=m[1]}
    const count=p=>body.querySelectorAll(`details[data-p="${p}"]`).length;
    page.querySelector('.prio').innerHTML='<b>Priorité</b><ul>'+PRIO.map(([p,t])=>`<li><button type="button" data-p="${p}" aria-pressed="false">P${p} · ${t} <small>(${count(p)})</small></button></li>`).join('')+'</ul>';
    page.querySelector('.prio').onclick=e=>{const b=e.target.closest('button');if(!b)return;prio=prio===b.dataset.p?'':b.dataset.p;page.querySelectorAll('.prio button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===prio));filter()};
  }catch{body.textContent='Liste introuvable.';return}
  nav.innerHTML=FILES.map(([n],i)=>`<button type="button" data-i="${i}">${n}</button>`).join('');
  nav.onclick=e=>{const b=e.target.closest('button');if(b){const s=body.querySelector('#liste-'+b.dataset.i);s.firstChild.open=true;s.scrollIntoView()}};
  filter();
}
