// Casa e Carro: a partir de janeiro de 2027, 200 € por mês ficam Pendentes até serem marcados Pagos.
// O saldo só desce nos meses Pagos (regra da app). A última prestação ajusta-se ao que faltar.
(()=>{'use strict';
const VALOR=200,INICIO='2027-01';
function preparar(){
  let ledger={};try{ledger=JSON.parse(localStorage.getItem('contas_credit_ledger_v35'))||{};}catch(e){}
  [['casa',CREDIT_CASA_DATA],['carro',CREDIT_CARRO_DATA]].forEach(([id,list])=>{
    if(!list.length)return;
    recalcCreditBalances(list);
    const pagas=list.filter(r=>r.status==='PAID'),base=list.find(r=>r.status==='BEGINNING')||list[0];
    let resta=Number((pagas[pagas.length-1]||base).balance)||0;
    ((ledger[id]||{}).mov||[]).forEach(m=>{if(m.kind==='EXTRA'&&!m.void)resta-=Number(m.amount)||0;});
    list.forEach(r=>{
      if(r.status==='BEGINNING'||r.status==='PAID'||r.date.slice(0,7)<INICIO)return;
      r.installment=Math.max(0,Math.min(VALOR,Math.round(resta*100)/100));
      resta-=r.installment;
    });
  });
}
const antes=window.renderUnifiedCreditsScreen;
window.renderUnifiedCreditsScreen=function(){try{preparar();}catch(e){console.error('2027',e);}return antes.apply(this,arguments);};
window.prepararCreditos2027=preparar;
try{window.renderUnifiedCreditsScreen();}catch(e){}
})();
