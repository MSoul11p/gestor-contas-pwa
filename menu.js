// Menu superior: animações, claro/escuro, definições e estado de gravação.
(()=>{'use strict';
const $=id=>document.getElementById(id);
const el=(tag,props={},...filhos)=>{const e=Object.assign(document.createElement(tag),props);e.append(...filhos);return e;};
const clicar=id=>{const x=$(id);if(x)x.click();};
const mudar=(id,valor)=>{const s=$(id);if(!s)return;s.value=valor;s.dispatchEvent(new Event('change'));};
// Usa uma entrada do menu antigo «⋯», que continua a existir (escondido).
const antigo=texto=>{clicar('r44-more');const b=[...document.querySelectorAll('#r44-menu button')].find(x=>x.textContent.includes(texto));if(b)b.click();};
const semAnim=()=>document.documentElement.dataset.motion30==='off';
const escuro=()=>document.documentElement.classList.contains('dark');

function definicoes(){
  let d=$('menu-def');
  if(!d){d=el('dialog',{id:'menu-def'});document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close();});}
  const linha=(icone,titulo,fn)=>el('button',{type:'button',className:'menu-linha',onclick:()=>{d.close();setTimeout(fn,0);}},el('span',{textContent:icone}),el('span',{textContent:titulo}));
  const grupo=(titulo,...linhas)=>el('section',{},el('h3',{textContent:titulo}),el('div',{className:'menu-grupo'},...linhas));
  const ano=$('r42-btn');
  d.replaceChildren(
    el('header',{},el('h2',{textContent:'Definições'}),el('button',{type:'button',textContent:'×',ariaLabel:'Fechar',onclick:()=>d.close()})),
    ...(ano&&!ano.hidden?[grupo('Ano',linha('🗓️',ano.textContent.replace(/^\S+\s/,''),()=>ano.click()))]:[]),
    grupo('Contas',linha('🔍','Pesquisar despesas',()=>antigo('Pesquisar')),linha('📤','Extrato do mês',()=>antigo('Extrato')),linha('📊','Resumo e gráficos',()=>antigo('Resumo'))),
    grupo('Dados',linha('🔄','Atualizar do Sheets',()=>antigo('Atualizar')),linha('💾','Backup (JSON)',()=>antigo('Backup'))),
    grupo('Aplicação',linha('🎨','Aparência, calendário e mais',()=>clicar('settings-open')),linha('❓','Ajuda',()=>antigo('Ajuda')))
  );
  d.showModal();
}

function montar(){
  const topo=document.querySelector('header > div'),estado=$('sync-status');
  if(!topo||!estado||$('menu-barra'))return !!$('menu-barra');
  const anim=el('button',{type:'button',id:'menu-anim'}),tema=el('button',{type:'button',id:'menu-tema'});
  const def=el('button',{type:'button',textContent:'⚙️',title:'Definições',ariaLabel:'Definições',onclick:definicoes});
  const pintar=()=>{
    anim.textContent=semAnim()?'⏸️':'✨';anim.title=anim.ariaLabel=semAnim()?'Ligar animações':'Desligar animações';
    tema.textContent=escuro()?'☀️':'🌙';tema.title=tema.ariaLabel=escuro()?'Mudar para claro':'Mudar para escuro';
  };
  anim.onclick=()=>mudar('r30-motion',semAnim()?'full':'off');
  tema.onclick=()=>mudar('theme-mode26',escuro()?'light':'dark');
  topo.append(el('div',{id:'menu-barra'},anim,tema,def,estado));
  new MutationObserver(pintar).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-motion30']});
  pintar();return true;
}
let n=0;const t=setInterval(()=>{if(montar()||++n>40)clearInterval(t);},250);
})();

// NOVO: barra de baixo só com logos, e ícones coloridos nos submenus.
(()=>{'use strict';
function logos(){
  document.querySelectorAll('#glass-dock .nav-tab-btn').forEach(b=>{
    if(b.querySelector('.aba-nome'))return;
    const texto=b.textContent.trim();let logo=b.firstElementChild,nome;
    if(logo)nome=b.textContent.slice(logo.textContent.length);
    else{const i=texto.indexOf(' ');if(i<0)return;logo=Object.assign(document.createElement('span'),{textContent:texto.slice(0,i)});nome=texto.slice(i);}
    logo.classList.add('aba-logo');
    b.title=nome.trim();b.setAttribute('aria-label',nome.trim());
    b.replaceChildren(logo,Object.assign(document.createElement('span'),{className:'aba-nome',textContent:nome}));
  });
}
function icones(){
  document.querySelectorAll('#settings-modal summary:not([data-icone])').forEach(s=>{
    const n=s.firstChild;if(!n||n.nodeType!==3)return;
    const m=n.textContent.trim().match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
    s.dataset.icone=m?m[1]:'⚙️';
    if(m)n.textContent=n.textContent.trim().slice(m[0].length);
  });
}
document.addEventListener('click',e=>{if(e.target.closest?.('#settings-open'))setTimeout(icones,100);});
new MutationObserver(logos).observe(document.body,{childList:true,subtree:true});
logos();
})();

// NOVO (fase 1, vidro fosco): carrega o estilo e o script novos.
(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='vidro.css';document.head.append(l);const s=document.createElement('script');s.src='vidro.js';document.head.append(s);})();
