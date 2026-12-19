/* Grava cada contato liberado no formulário "Landing /plano" do site Edifica (Wix Forms). */
(function () {
  var CLIENTE = 'a68b3e3e-b618-4396-aee4-0b28c7da3ec9';
  var FORMULARIO = 'a1dcdc11-ca4d-41cc-ac29-7aaa9487faa0';
  var API = 'https://www.wixapis.com';
  var CHAVE = 'edifica_plano_rt';

  function json(url, corpo, token) {
    var cab = { 'Content-Type': 'application/json' };
    if (token) cab.Authorization = token;
    return fetch(url, { method: 'POST', headers: cab, body: JSON.stringify(corpo) }).then(function (r) {
      return r.json().then(function (d) { if (!r.ok) throw new Error(r.status + ' ' + JSON.stringify(d).slice(0, 300)); return d; });
    });
  }

  function token() {
    var rt = null;
    try { rt = localStorage.getItem(CHAVE); } catch (e) {}
    var pedido = rt
      ? json(API + '/oauth2/token', { clientId: CLIENTE, grantType: 'refresh_token', refreshToken: rt })
      : Promise.reject(new Error('sem token'));
    return pedido.catch(function () {
      return json(API + '/oauth2/token', { clientId: CLIENTE, grantType: 'anonymous' });
    }).then(function (d) {
      try { if (d.refresh_token) localStorage.setItem(CHAVE, d.refresh_token); } catch (e) {}
      return d.access_token;
    });
  }

  function telefone(t) {
    var d = String(t || '').replace(/\D/g, '');
    if (d.length >= 10 && d.length <= 11) d = '55' + d;
    return '+' + d;
  }

  window.edificaLead = function (c) {
    var valores = {
      nome_1701: c.nome,
      telefone_3855: telefone(c.telefone),
      email_a707: c.email,
      plano_a3a8: c.plano || 'Nenhuma manutenção marcada ainda'
    };
    return token().then(function (t) {
      return json(API + '/form-submission-service/v4/submissions', { submission: { formId: FORMULARIO, submissions: valores } }, t);
    }).then(function (d) {
      window.__edificaLeadOk = d && d.submission ? d.submission.id : true;
      return d;
    }).catch(function (e) {
      window.__edificaLeadErro = String(e && e.message || e);
      if (window.console) console.warn('Edifica: contato não gravado', e);
    });
  };
})();
