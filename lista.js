// Fase 2 (passos 1 e 2): categorias que minimizam e cartao A vencer com Ver todas. Nao altera valores, sons nem animacoes.
(()=>{'use strict';
const CHAVE='vd-colapsadas';
let fechadas;try{fechadas=new Set(JSON.parse(localStorage.getItem(CHAVE)||'[]'));}catch(e){fechadas=new Set();}
const guardar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify([...fechadas]));}catch(e){}};
const eh=tr=>tr.children.length===1&&tr.firstElementChild.hasAttribute('colspan');
const nome=tr=>{const c=tr.firstElementChild.cloneNode(true);c.querySelectorAll('.vd-total,.vd-chev').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim();};
const num=t=>{const m=String(t).match(/(\d[\d.,]*)\s*€/);if(!m)return 0;const x=m[1];const v=/,\d{1,2}$/.test(x)?x.replace(/\./g,'').replace(',','.'):x.replace(/,/g,'');const n=parseFloat(v);return isFinite(n)?n:0;};
const fmt=n=>n.toFixed(2).replace('.',',')+' €';
function preparar(tr){
  const td=tr.firstElementChild;
  if(!td.querySelector('.vd-cab')){
    const w=document.createElement('div');w.className='vd-cab';
    const n=document.createElement('span');n.className='vd-nm';
    while(td.firstChild)n.append(td.firstChild);
    const t=document.createElement('span');t.className='vd-total';
    const c=document.createElement('span');c.className='vd-chev';c.setAttribute('aria-hidden','true');
    w.append(n,t,c);td.append(w);
  }
  tr.classList.add('vd-grupo');
  tr.dataset.vdId=nome(tr);
  td.setAttribute('role','button');td.tabIndex=0;
}
function decorar(){
  const tb=document.getElementById('table-body');if(!tb)return;
  const unico=typeof selectedMonthIdx!=='undefined'&&selectedMonthIdx!=='all';
  const linhas=[...tb.children];
  linhas.forEach(tr=>{if(eh(tr))preparar(tr);});
  let cab=null,soma=0,n=0,vis=[];
  const fim=()=>{if(!cab)return;const t=cab.querySelector('.vd-total');if(t){const x=unico&&n?fmt(soma):'';if(t.textContent!==x)t.textContent=x;}vis.forEach((r,i)=>{r.classList.toggle('vd-primeira',i===0);r.classList.toggle('vd-ultima',i===vis.length-1);});};
  linhas.forEach(tr=>{
    if(eh(tr)){fim();cab=tr;soma=0;n=0;vis=[];const aberta=!fechadas.has(tr.dataset.vdId);tr.classList.toggle('vd-fechada',!aberta);tr.firstElementChild.setAttribute('aria-expanded',String(aberta));return;}
    tr.classList.remove('vd-primeira','vd-ultima');
    if(!cab)return;
    const f=fechadas.has(cab.dataset.vdId);
    tr.classList.toggle('vd-oculta',f);
    if(!f&&!tr.hidden)vis.push(tr);
    const b=tr.querySelector('button.status-pending,button.status-separated,button.status-paid');
    if(b){soma+=num(b.textContent);n++;}
  });
  fim();
}
function alternar(tr){const id=tr.dataset.vdId;if(fechadas.has(id))fechadas.delete(id);else fechadas.add(id);guardar();decorar();}
document.addEventListener('click',e=>{
  const td=e.target.closest&&e.target.closest('#table-body tr.vd-grupo>td');if(td){alternar(td.parentElement);return;}
  const v=e.target.closest&&e.target.closest('.vd-ver');if(v){todas=!todas;avisos();}
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const td=e.target.closest&&e.target.closest('#table-body tr.vd-grupo>td');if(!td)return;e.preventDefault();alternar(td.parentElement);});
let tmr=0;
function iniciar(){
  const tb=document.getElementById('table-body');if(!tb)return false;
  if(!tb.dataset.vdLista){tb.dataset.vdLista='1';
    new MutationObserver(()=>{clearTimeout(tmr);tmr=setTimeout(decorar,30);}).observe(tb,{childList:true});
    new MutationObserver(()=>{clearTimeout(tmr);tmr=setTimeout(decorar,30);}).observe(tb,{attributes:true,attributeFilter:['hidden'],subtree:true});
  }
  decorar();return true;
}
let todas=false;
function avisos(){
  const h=document.getElementById('r44-top');if(!h)return;
  const lista=h.querySelector('.r44-list');if(!lista)return;
  const linhas=[...lista.querySelectorAll(':scope > .r44-row')];
  const LIM=3;
  linhas.forEach((r,i)=>r.classList.toggle('vd-extra',!todas&&i>=LIM));
  let b=h.querySelector('.vd-ver');
  if(linhas.length<=LIM){if(b)b.remove();return;}
  if(!b){b=document.createElement('button');b.type='button';b.className='vd-ver';lista.after(b);}
  const txt=todas?'Ver menos':'Ver todas ('+linhas.length+')';
  if(b.textContent!==txt)b.textContent=txt;
}
let ta=0;
function iniciarAvisos(){
  const h=document.getElementById('r44-top');if(!h)return false;
  if(!h.dataset.vdAv){h.dataset.vdAv='1';new MutationObserver(()=>{clearTimeout(ta);ta=setTimeout(avisos,30);}).observe(h,{childList:true});}
  avisos();return true;
}
let k=0,k2=0;
const t1=setInterval(()=>{if(iniciar()||++k>40)clearInterval(t1);},250);
const t2=setInterval(()=>{if(iniciarAvisos()||++k2>40)clearInterval(t2);},250);
})();
