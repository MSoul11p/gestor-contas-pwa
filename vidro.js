// Fase 1 (vidro fosco leve): cor da barra de estado, icones e grupos das Definicoes. Nao mexe em sons nem animacoes.
(()=>{'use strict';
const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
const meta=document.querySelector('meta[name=theme-color]');
function barra(){if(!meta||!document.body)return;const c=getComputedStyle(document.body).backgroundColor;if(c&&c!=='rgba(0, 0, 0, 0)')meta.setAttribute('content',c);}
function observar(){const f=()=>{barra();setTimeout(barra,450);};const o=new MutationObserver(f);o.observe(document.documentElement,{attributes:true,attributeFilter:['class']});o.observe(document.body,{attributes:true,attributeFilter:['class']});barra();setTimeout(barra,600);}
const MAPA={'personalizacao':'🖼️','animacoes e som':'🎵','guardar e atualizar':'☁️','calendarizacao':'📅'};
function icones(){document.querySelectorAll('#settings-modal summary').forEach(s=>{const n=[...s.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(!n)return;let t=n.textContent.trim();const m=t.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);if(m)t=t.slice(m[0].length);const ic=(s.dataset.icone&&s.dataset.icone!=='⚙️')?s.dataset.icone:(m?m[1]:(MAPA[norm(t)]||'⚙️'));s.dataset.icone=ic;if(n.textContent!==t)n.textContent=t;});}
function grupos(){const p=document.querySelector('#settings-modal .settings-panel');if(!p)return;p.querySelectorAll(':scope > .r40-h').forEach(h=>{const t=norm(h.textContent);if(t==='calendario'||t==='contas e ganhos')h.remove();else if(t==='dados e sincronizacao')h.textContent='Dados, calendário e contas';});}
function definicoes(){try{icones();grupos();}catch(e){console.error('vidro',e);}}
function agendar(){[150,500].forEach(t=>setTimeout(definicoes,t));}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#settings-open,#menu-def .menu-linha');if(a)agendar();});
function iniciar(){observar();const m=document.getElementById('settings-modal');if(m)new MutationObserver(()=>{if(!m.hidden)agendar();}).observe(m,{attributes:true,attributeFilter:['hidden']});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
