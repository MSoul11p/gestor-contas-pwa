// Fase 2 (passos 1 a 4) e Fase 3 passo 2: categorias que minimizam, A vencer com Ver todas, cor e animacao da linha por estado, nota em folha deslizante e calendario recolhivel no telemovel. Nao altera valores nem sons.
(()=>{'use strict';
const CHAVE='vd-colapsadas';
let fechadas;try{fechadas=new Set(JSON.parse(localStorage.getItem(CHAVE)||'[]'));}catch(e){fechadas=new Set();}
const guardar=()=>{try{localStorage.setItem(CHAVE,JSON.stringify([...fechadas]));}catch(e){}};
const eh=tr=>tr.children.length===1&&tr.firstElementChild.hasAttribute('colspan');
const nome=tr=>{const c=tr.firstElementChild.cloneNode(true);c.querySelectorAll('.vd-total,.vd-chev').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim();};
const num=t=>{const m=String(t).match(/(\d[\d.,]*)\s*€/);if(!m)return 0;const x=m[1];const v=/,\d{1,2}$/.test(x)?x.replace(/\./g,'').replace(',','.'):x.replace(/,/g,'');const n=parseFloat(v);return isFinite(n)?n:0;};
const fmt=n=>n.toFixed(2).replace('.',',')+' €';
const estado=b=>b.classList.contains('status-pending')?0:b.classList.contains('status-separated')?1:b.classList.contains('status-paid')?2:-1;
const umMes=()=>typeof selectedMonthIdx!=='undefined'&&selectedMonthIdx!=='all';
const reduz=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.motion30==='off';
let ultimo=null;
function pulsar(tb){
  if(!ultimo)return;
  if(Date.now()-ultimo.t>2000){ultimo=null;return;}
  const b=[...tb.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===ultimo.oc);
  if(!b)return;
  ultimo=null;
  const tr=b.closest('tr');if(!tr)return;
  tr.classList.remove('vd-pulso');void tr.offsetWidth;tr.classList.add('vd-pulso');
  setTimeout(()=>tr.classList.remove('vd-pulso'),1000);
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#table-body button.status-pending,#table-body button.status-separated,#table-body button.status-paid');
  if(b&&umMes())ultimo={oc:b.getAttribute('onclick'),t:Date.now()};
},true);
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
  const unico=umMes();
  const linhas=[...tb.children];
  linhas.forEach(tr=>{if(eh(tr))preparar(tr);});
  let cab=null,soma=0,n=0,vis=[];
  const fim=()=>{if(!cab)return;const t=cab.querySelector('.vd-total');if(t){const x=unico&&n?fmt(soma):'';if(t.textContent!==x)t.textContent=x;}vis.forEach((r,i)=>{r.classList.toggle('vd-primeira',i===0);r.classList.toggle('vd-ultima',i===vis.length-1);});};
  linhas.forEach(tr=>{
    if(eh(tr)){fim();cab=tr;soma=0;n=0;vis=[];const aberta=!fechadas.has(tr.dataset.vdId);tr.classList.toggle('vd-fechada',!aberta);tr.firstElementChild.setAttribute('aria-expanded',String(aberta));return;}
    tr.classList.remove('vd-primeira','vd-ultima','vd-e0','vd-e1','vd-e2');
    if(!cab)return;
    if(tr.classList.contains('gain-row')){tr.classList.remove('vd-oculta');return;}
    const f=fechadas.has(cab.dataset.vdId);
    tr.classList.toggle('vd-oculta',f);
    if(!f&&!tr.hidden)vis.push(tr);
    const b=tr.querySelector('button.status-pending,button.status-separated,button.status-paid');
    if(b){soma+=num(b.textContent);n++;if(unico){const k=estado(b);if(k>=0)tr.classList.add('vd-e'+k);}}
  });
  fim();
  pulsar(tb);
}
function alternar(tr){const id=tr.dataset.vdId;if(fechadas.has(id))fechadas.delete(id);else fechadas.add(id);guardar();decorar();}
document.addEventListener('click',e=>{
  const td=e.target.closest&&e.target.closest('#table-body tr.vd-grupo>td');if(td){alternar(td.parentElement);return;}
  const v=e.target.closest&&e.target.closest('.vd-ver');if(v){todas=!todas;avisos();return;}
  const ch=e.target.closest&&e.target.closest('#calendar-drawer>div:first-child');
  if(ch&&!matchMedia('(min-width:900px)').matches){const sl=ch.closest('.r45-s');if(sl)sl.classList.toggle('vd-aberto');}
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
function folha(){
  const d=document.getElementById('reader11');if(!d)return false;
  if(d.dataset.vdFolha)return true;d.dataset.vdFolha='1';
  const fechar=()=>{
    if(!d.open||d.classList.contains('vd-fecha'))return;
    if(reduz()){d.close();return;}
    let feito=false;const fim=()=>{if(feito)return;feito=true;d.classList.remove('vd-fecha');if(d.open)d.close();};
    d.classList.add('vd-fecha');d.addEventListener('animationend',fim,{once:true});setTimeout(fim,450);
  };
  d.addEventListener('click',e=>{if(e.target===d)fechar();});
  d.addEventListener('cancel',e=>{e.preventDefault();fechar();});
  const x=document.getElementById('reader-close11');
  if(x)x.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();fechar();},true);
  return true;
}
let k=0,k2=0,k3=0;
const t1=setInterval(()=>{if(iniciar()||++k>40)clearInterval(t1);},250);
const t2=setInterval(()=>{if(iniciarAvisos()||++k2>40)clearInterval(t2);},250);
const t3=setInterval(()=>{if(folha()||++k3>40)clearInterval(t3);},250);
})();
