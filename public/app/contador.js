/* Conta visitas, produtos abertos e toques no WhatsApp para o relatório mensal (relatorio.html).
   Não envia nada que identifique a pessoa: só "houve uma visita vinda de tal lugar".
   O aparelho guarda para si a data da última visita, para não contar a mesma pessoa duas vezes no mês. */
(function () {
'use strict';
const WORKER = 'https://almap.louvorhup.workers.dev';
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.origin === WORKER;
window.ALMAP_API = LOCAL ? '' : WORKER;

const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
/* aparelho de quem cuida da loja (abriu o painel ou o relatório) ou prévia do painel: não conta */
const fora = () => ler('almap.dono') === '1' || ler('almap.previa') === '1' || navigator.webdriver;
const enviar = d => {
  if (fora()) return;
  try { fetch(window.ALMAP_API + '/api/contar', { method: 'POST', body: JSON.stringify(d), keepalive: true, mode: 'no-cors', credentials: 'omit' }).catch(() => {}); } catch (e) {}
};

function fonte() {
  const de = (new URLSearchParams(location.search).get('de') || '').toLowerCase();
  if (['google', 'instagram', 'whatsapp', 'facebook'].includes(de)) return de;
  let h = '';
  try { h = new URL(document.referrer).hostname; } catch (e) {}
  if (h === location.hostname) h = '';
  if (/(^|\.)google\./.test(h) || /android\.googlequicksearchbox/.test(h)) return 'google';
  if (/instagram/.test(h) || /Instagram/.test(navigator.userAgent)) return 'instagram';
  if (/whatsapp|^wa\.me$/.test(h)) return 'whatsapp';
  if (/facebook|^fb\./.test(h) || /FBAN|FBAV/.test(navigator.userAgent)) return 'facebook';
  return h ? 'outros' : 'direto';
}

/* uma visita termina depois de 30 minutos sem uso */
function visita() {
  if (fora()) return;
  const agora = Date.now(), [ult, mesAnt] = (ler('almap.visita') || '').split('|');
  const mes = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora).slice(0, 7);
  if (!ult || agora - ult > 30 * 60e3 || mesAnt !== mes) enviar({ t: 'visita', de: fonte(), novo: mesAnt !== mes });
  gravar('almap.visita', agora + '|' + mes);
}

let ultimo = '';
window.ALMAP_CONTAR = {
  visita,
  produto(id) { visita(); if (String(id) !== ultimo) enviar({ t: 'produto', id: String(id) }); ultimo = String(id); },
  whats() { visita(); enviar({ t: 'whats' }); }
};
})();
