// Fase 2, passo 1: categorias que minimizam na lista de despesas. Nao altera valores, sons nem animacoes.
(()=>{'use strict';
const CHAVE='vd-colapsadas';
let fechadas;try{fechadas=new Set(JSON.parse(localStorage.getItem(CHAVE)||'[]'));}catch(e){fechadas=new Set();}
const guardar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify([...fechadas]));}catch(e){}};
const eh=tr=>tr.children.length===1&&tr.firstElementChild.hasAttribute('colspan');
const nome=tr=>{const c=tr.firstElementChild.cloneNode(true);c.querySelectorAll('.vd-total,.vd-chev').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim();};
const num=t=>{const m=String(t).match(/(\d[\d.,]*)\s*€/);if(!m)return 0;const x=m[1];const v=/,\d{1,2}$/.test(x)?x.replace(/\./g,'').replace(',','.'):x.replace(/,/g,'');const n=parseFloat(v);return isFinite(n)?n:0;};
const fmt=n=>n.toFixed(2).replace('.',',')+' €';
function decorar(){
  const tb=document.getElementById('table-body');if(!tb)return;
  const unico=typeof selectedMonthIdx!=='undefined'&&selectedMonthIdx!=='all';
  const linhas=[...tb.children];
  linhas.forEach(tr=>{if(!eh(tr))return;const td=tr.firstElementChild;tr.classList.add('vd-grupo');tr.dataset.vdId=nome(tr);td.setAttribute('role','button');td.tabIndex=0;if(!td.querySelector('.vd-chev')){const c=document.createElement('span');c.className='vd-chev';c.textContent='⌄';c.setAttribute('aria-hidden','true');td.append(c);}if(!td.querySelector('.vd-total')){const t=document.createElement('span');t.className='vd-total';td.append(t);}});
  let cab=null,soma=0,n=0;
  const fim=()=>{if(!cab)return;const t=cab.querySelector('.vd-total');if(!t)return;const x=unico&&n?fmt(soma):'';if(t.textContent!==x)t.textContent=x;};
  linhas.forEach(tr=>{
    if(eh(tr)){fim();cab=tr;soma=0;n=0;const aberta=!fechadas.has(tr.dataset.vdId);tr.classList.toggle('vd-fechada',!aberta);tr.firstElementChild.setAttribute('aria-expanded',String(aberta));return;}
    if(!cab)return;
    tr.classList.toggle('vd-oculta',fechadas.has(cab.dataset.vdId));
    const b=tr.querySelector('button.status-pending,button.status-separated,button.status-paid');
    if(b){soma+=num(b.textContent);n++;}
  });
  fim();
}
function alternar(tr){const id=tr.dataset.vdId;if(fechadas.has(id))fechadas.delete(id);else fechadas.add(id);guardar();decorar();}
document.addEventListener('click',e=>{const td=e.target.closest&&e.target.closest('#table-body tr.vd-grupo>td');if(td)alternar(td.parentElement);});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const td=e.target.closest&&e.target.closest('#table-body tr.vd-grupo>td');if(!td)return;e.preventDefault();alternar(td.parentElement);});
let tmr=0;
function iniciar(){const tb=document.getElementById('table-body');if(!tb)return false;if(!tb.dataset.vdLista){tb.dataset.vdLista='1';new MutationObserver(()=>{clearTimeout(tmr);tmr=setTimeout(decorar,30);}).observe(tb,{childList:true});}decorar();return true;}
let k=0;const t=setInterval(()=>{if(iniciar()||++k>40)clearInterval(t);},250);
})();
