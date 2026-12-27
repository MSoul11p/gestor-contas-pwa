// Fase 1 (vidro fosco leve): cor da barra de estado, icones e grupos das Definicoes. Nao mexe em sons nem animacoes.
(()=>{'use strict';
const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
const meta=document.querySelector('meta[name=theme-color]');
function barra(){if(!meta||!document.body)return;const c=getComputedStyle(document.body).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)')meta.setAttribute('content',c);}
function observar(){const f=()=>{barra();setTimeout(barra,450);};const o=new MutationObserver(f);o.observe(document.documentElement,{attributes:true,attributeFilter:['class']});o.observe(document.body,{attributes:true,attributeFilter:['class']});barra();setTimeout(barra,600);}
const MAPA={'personalizacao':'🖼️','animacoes e som':'🎵','guardar e atualizar':'🔄','calendarizacao':'📅'};
function icones(){document.querySelectorAll('#settings-modal summary').forEach(s=>{const n=[...s.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(!n)return;let t=n.textContent.trim();const m=t.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);if(m)t=t.slice(m[0].length);const ic=(s.dataset.icone&&s.dataset.icone!=='⚙️')?s.dataset.icone:(m?m[1]:(MAPA[norm(t)]||'⚙️'));s.dataset.icone=ic;if(n.textContent!==t)n.textContent=t;});}
function grupos(){const p=document.querySelector('#settings-modal .settings-panel');if(!p)return;p.querySelectorAll(':scope > .r40-h').forEach(h=>{const t=norm(h.textContent);if(t==='calendario'||t==='contas e ganhos')h.remove();else if(t==='dados e sincronizacao')h.textContent='Dados, calendário e contas';});}
function definicoes(){try{icones();grupos();}catch(e){console.error('vidro',e);}}
let tmr=0;
function agendar(){clearTimeout(tmr);tmr=setTimeout(definicoes,60);}
function vigiar(){const p=document.querySelector('#settings-modal .settings-panel');if(!p)return false;if(!p.dataset.vidro){p.dataset.vidro='1';new MutationObserver(agendar).observe(p,{childList:true,subtree:true});}definicoes();return true;}
function iniciar(){observar();let n=0;const t=setInterval(()=>{if(vigiar()||++n>40)clearInterval(t);},250);document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#settings-open,#menu-def .menu-linha'))[150,500,1200].forEach(x=>setTimeout(vigiar,x));});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();

// Fase 2: carrega a lista com categorias que minimizam.
(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='lista.css';document.head.append(l);const s=document.createElement('script');s.src='lista.js';document.head.append(s);})();

// Creditos: Material 3 Expressive com cor por titular (M azul, S rosa, ambos verde). Nao altera valores.
(()=>{'use strict';
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const num=e=>{let t=(e&&e.textContent||'').replace(/[^\d.,-]/g,'');if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');return parseFloat(t)||0;};
const põe=(e,a,v)=>{if(e&&v&&e.getAttribute(a)!==v)e.setAttribute(a,v);};
function info(){
  const m={carro:{owner:'M'},casa:{owner:'BOTH'},credito_ab:{owner:'M'}};
  ler('contas_manual_credits_v1',[]).forEach(c=>m[c.id]=c);
  (ler('contas_debts_v36',{}).items||[]).forEach(c=>m[c.id]=c);
  return m;
}
function vista(h,m){
  if(!h)return;
  let sel=null;
  h.querySelectorAll('button[onclick^="selectCreditSubTab"],button[onclick^="D36.pick"]').forEach(b=>{
    if(b.closest('#r36-panel')&&h.id!=='r36-panel')return;
    const id=(b.getAttribute('onclick').match(/'([^']+)'/)||[])[1],c=m[id];
    põe(b,'data-dono',c&&c.owner);b.classList.add('vc-chip');
    const on=b.classList.contains('bg-amber-400');b.classList.toggle('vc-on',on);if(on)sel=c;
  });
  h.querySelectorAll('button[onclick*="Filter("]').forEach(b=>{
    if(b.closest('#r36-panel')&&h.id!=='r36-panel')return;
    b.classList.add('vc-filtro');põe(b,'data-dono',(b.getAttribute('onclick').match(/'(\w+)'/)||[])[1]);
    b.classList.toggle('vc-on',!b.classList.contains('bg-slate-800'));
  });
  const g=h.querySelector(':scope > .grid,:scope > #r39-credito > .grid');
  if(!sel&&h.id==='credit-container'&&!document.getElementById('r36-panel')){
    const chips=h.querySelectorAll('button[onclick^="selectCreditSubTab"]');
    if(chips.length){chips[0].click();return;}
    const f=h.querySelector('button.vc-filtro.vc-on[data-dono]');
    if(f&&f.dataset.dono!=='ALL'){
      põe(h,'data-dono',f.dataset.dono);
      h.querySelectorAll(':scope > #r39-credito,:scope > #credit-history-table-wrapper,:scope > #r35-ledger,:scope > .vc-prog').forEach(e=>e.style.display='none');
      if(!h.querySelector(':scope > .vc-vazio')){const d=document.createElement('div');d.className='vc-vazio';d.textContent='Sem créditos para este titular.';f.parentElement.parentElement.after(d);}
      return;
    }
  }
  if(!sel){h.removeAttribute('data-dono');return;}
  põe(h,'data-dono',sel.owner);
  if(!g||g.classList.contains('vc-kpis'))return;
  g.classList.add('vc-kpis');
  const f=h.querySelector('button.vc-filtro');if(f)f.parentElement.parentElement.classList.add('vc-filtros');
  if(g.nextElementSibling)g.nextElementSibling.classList.add('vc-mes');
  const k=g.children;if(k.length<3)return;
  const sub=(k[0].children[2]||{}).textContent||'',v=sub.match(/Contrato:\s*(.+?)\s*·\s*liquidado\s*(.+)$/);
  const q=t=>num({textContent:t});
  const total=v?q(v[1]):Number(sel.total);
  if(!(total>0))return;
  const pago=v?q(v[2]):total-num(k[0].children[1]);
  const p=Math.max(0,Math.min(100,Math.round(pago/total*100))),x=(p*3).toFixed(0);
  const onda='M-56 10'+'q7.5 -8 15 0t15 0'.repeat(13);
  const id='vc-c-'+h.id;
  const d=document.createElement('div');d.className='vc-prog';
  d.innerHTML='<div><span>Progresso</span><strong>'+p+'% pago</strong></div><svg viewBox="0 0 304 20" role="img" aria-label="'+p+'% pago"><clipPath id="'+id+'"><rect width="'+x+'" height="20"/></clipPath><path class="vc-resto" d="M'+Math.min(+x+8,300)+' 10H300"/><g clip-path="url(#'+id+')"><path class="vc-onda" d="'+onda+'"/></g></svg>';
  g.before(d);
}
function tudo(){const c=document.getElementById('credit-container');if(!c)return;const m=info();vista(c,m);vista(document.getElementById('r36-panel'),m);}
let n=0,tm=0;const t=setInterval(()=>{const c=document.getElementById('credit-container');if(c){new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(tudo,30);}).observe(c,{childList:true,subtree:true});tudo();}if(c||++n>40)clearInterval(t);},250);
})();

// Regras de 2027 para Casa e Carro (ficheiro proprio).
document.head.append(Object.assign(document.createElement('script'),{src:'creditos2027.js'}));
