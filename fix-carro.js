/* Correção pontual do Crédito Carro (14/12/2026).
 * - Jan e Mar de 2026 (sem pagamento): voltam a Por pagar, prestação 0 €.
 * - Saldos recalculados a partir das prestações pagas (Nov/2026 passa a 4 000 €).
 * - Plano prolongado até 2028-07 (como na folha).
 * Corre uma só vez por conjunto de dados (marca appData.fixCarro20261214). */
(function () {
  'use strict';
  var FLAG = 'fixCarro20261214';
  var ZERO_MONTHS = ['2026-01-01', '2026-03-01'];
  var END = '2028-07-01';

  function addMonth(iso) {
    var y = +iso.slice(0, 4), m = +iso.slice(5, 7);
    m += 1; if (m > 12) { m = 1; y += 1; }
    return y + '-' + String(m).padStart(2, '0') + '-01';
  }

  function fix() {
    if (typeof appData === 'undefined' || !appData || typeof CREDIT_CARRO_DATA === 'undefined') return false;
    if (appData[FLAG]) return false;
    var rows = CREDIT_CARRO_DATA;
    if (!rows.length || rows[0].status !== 'BEGINNING') return false;

    appData.linkedCreditUpdates = appData.linkedCreditUpdates || {};
    ZERO_MONTHS.forEach(function (date) {
      var r = rows.find(function (x) { return x.date === date; });
      if (r) { r.status = 'PENDING'; r.installment = 0; }
      delete appData.linkedCreditUpdates['carro:' + date];
    });

    var run = Number(rows[0].balance);
    rows.forEach(function (r, i) {
      if (i === 0) return;
      if (r.status === 'PAID') run = Math.round((run - Number(r.installment || 0)) * 100) / 100;
      r.balance = run;
    });

    var last = rows[rows.length - 1].date;
    while (last < END) {
      last = addMonth(last);
      rows.push({ date: last, status: 'PENDING', installment: 0, balance: run });
    }

    var cfg = appData.creditTools30 && appData.creditTools30.configs && appData.creditTools30.configs.carro;
    if (cfg) cfg.end = END;

    appData[FLAG] = true;
    try { saveDataToLocalStorage(); } catch (e) { console.error('fix-carro: guardar', e); }
    try { renderApp(); } catch (e) {}
    return true;
  }

  function hook() {
    if (typeof PWASync === 'undefined' || !PWASync || typeof PWASync.loaded !== 'function') return false;
    var prev = PWASync.loaded;
    PWASync.loaded = function () {
      var r = prev.apply(this, arguments);
      try { fix(); } catch (e) { console.error('fix-carro', e); }
      return r;
    };
    return true;
  }

  if (!hook()) document.addEventListener('DOMContentLoaded', hook);
  window.fixCarro20261214 = fix;
})();
