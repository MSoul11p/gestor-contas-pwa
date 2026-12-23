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

// NOVO — Menu flutuante inferior: separa o logo do nome em cada aba (o CSS mostra o nome só na aba ativa).
(()=>{'use strict';
function separar(btn){
  if(btn.querySelector(':scope > .menu-nome'))return;
  const span=(classe,texto)=>Object.assign(document.createElement('span'),{className:classe,textContent:texto});
  if(btn.firstElementChild){ // logo escolhido nas definições (imagem ou texto) + nome
    btn.firstElementChild.classList.add('menu-logo');
    const nome=span('menu-nome',[...btn.childNodes].slice(1).map(n=>n.textContent).join(''));
    btn.replaceChildren(btn.firstElementChild,nome);
  }else{ // emoji original + nome
    const m=btn.textContent.match(/^\s*(\S+)(\s+[\s\S]*?)\s*$/);
    if(!m)return;
    btn.replaceChildren(span('menu-logo',m[1]),span('menu-nome',m[2]));
  }
  btn.title=btn.ariaLabel=btn.querySelector('.menu-nome').textContent.trim();
}
const nav=document.querySelector('nav.m3-dock-container');
if(!nav)return;
const tratar=()=>nav.querySelectorAll('.nav-tab-btn').forEach(separar);
new MutationObserver(tratar).observe(nav,{childList:true,subtree:true});
tratar();
})();
