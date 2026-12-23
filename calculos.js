// Cálculos das contas. Procura aqui primeiro quando um valor não bater certo.

function shares(a) {
    if(a.payer==='BOTH')return {
        M:Number(a.amountM ?? a.amount/2),S:Number(a.amountS ?? a.amount/2)
    };
    if(a.payer==='CUSTOM')return {
        M:Number(a.amountM||0),S:Number(a.amountS||0)
    };
    return {
        [a.payer]:Number(a.amount||0)
    };
}

function serial11(v){
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(v||'')))return null;
    const [y,m]=v.split('-').map(Number);
    return y*12+m-1;
}

function split11(payer,total,m=0,s=0){
    if(payer==='CUSTOM'){
        if(Math.abs(m+s-total)>.005)throw Error('M + S tem de corresponder ao total.');
        return {
            M:m,S:s
        };
    }
    if(payer==='BOTH'){
        const cents=Math.round(total*100),half=Math.floor(cents/2);
        return {
            M:half/100,S:(cents-half)/100
        };
    }
    return {
        [payer]:total
    };
}

function parts11(a,y,m){
    return {
        ...(a.monthlyValues?.[String(y)+':'+Number(m)]?.shares??shares(a))
    };
}

function total11(a,y,m){
    return Object.values(parts11(a,y,m)).reduce((n,v)=>n+Number(v||0),0);
}

function keyMonth10(y,m){
    return String(y)+':'+Number(m);
}

function parts10(a,m,y=selectedYear){
    return {
        ...(a.monthlyValues?.[keyMonth10(y,m)]?.shares??shares(a))
    };
}

function total10(a,m,y=selectedYear){
    return Object.values(parts10(a,m,y)).reduce((n,x)=>n+Number(x||0),0);
}

function recalcCreditBalances(list){
    if(!Array.isArray(list)||!list.length)return false;
    let bal=Number((list.find(x=>x.status==='BEGINNING')||list[0]).balance)||0,changed=false;
    list.forEach(r=>{
        if(r.status==='BEGINNING')return;
        if(r.status==='PAID'){const am=Number(r.amort ?? r.amortization);bal-=(Number.isFinite(am)&&am>0)?am:Number(r.installment||0);}
        const nb=Math.round(bal*100)/100;
        if(r.balance!==nb){r.balance=nb;changed=true;}
    });
    return changed;
}

// Ganhos adicionais antigos de um mês (0 = janeiro), em cêntimos. Usado pelo extrato.
function ganhosAdicionaisCents(registos,ano,mes,tab){
  return (registos||[]).reduce((total,g)=>{
    if(g.deleted||Number(g.date.slice(0,4))!==Number(ano)||Number(g.date.slice(5,7))-1!==Number(mes))return total;
    const v=Math.round(Number(g.amount||0)*100),dono=String(g.owner).toUpperCase();
    if(tab==='semperfif')return total+(dono==='SEMPERFIF'?v:0);
    if(dono==='SEMPERFIF')return total;
    const m=dono==='BOTH'?Math.floor(v/2):dono==='M'?v:0,s=dono==='BOTH'?v-m:dono==='S'?v:0;
    return total+(tab==='m'?m:tab==='s'?s:m+s);
  },0);
}

// Por pagar, Separado e Pago do período (usa appData, currentTab e selectedYear).
function somaEstados(meses){
    const t={PENDING:0,SEPARATED:0,PAID:0},who=currentTab==='m'?'M':currentTab==='s'?'S':null;
    appData.accounts.filter(a=>currentTab==='geral'?a.scope!=='semperfif':currentTab==='semperfif'?a.payer==='SEMPERFIF':meses.some(m=>Number(parts11(a,selectedYear,m)[who]||0)>0)).forEach(a=>meses.forEach(m=>{
        if(!occurs11(a,selectedYear,m))return;
        const st=personStates(a,m);
        Object.entries(parts11(a,selectedYear,m)).forEach(([w,n])=>{
            if(!who||who===w)t[st[w]||'PENDING']+=Number(n);
        });
    }));
    return t;
}

// Base do Saldo previsto, em cêntimos: despesas e ganhos (sem os «ganhos adicionais»).
function somaOrcamento(meses){
    let expense=0,income=0;
    const who=currentTab==='m'?'M':currentTab==='s'?'S':null;
    for(const m of meses){
        for(const a of appData.accounts){
            if(!occurs11(a,selectedYear,m))continue;
            const p=parts11(a,selectedYear,m);
            const conta=currentTab==='geral'?a.scope!=='semperfif':currentTab==='semperfif'?a.payer==='SEMPERFIF':Number(p[who]||0)>0;
            if(!conta)continue;
            for(const [pessoa,v] of Object.entries(p))if(!who||pessoa===who)expense+=Math.round(Number(v||0)*100);
        }
        income+=ganhosBaseCents(currentTab,m);
    }
    return {expense,income};
}

// Ganhos base de um mês em cêntimos (usado no Saldo previsto e no extrato).
function ganhosBaseCents(tab,m){
    let c=window.customGainsCents36?customGainsCents36(m,false):0;
    if(Number(selectedYear)<=2027)for(const k of tab==='geral'?['m','s']:[tab])
        c+=window.ganhosLegacy37?ganhosLegacy37(k,m):Math.round(Number(appData.ganhos[k]?.[m]||0)*100);
    return c;
}
