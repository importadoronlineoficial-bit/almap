/* Relatório mensal de visitas. Abre com a chave no link: relatorio.html#k=CHAVE */
(function () {
'use strict';
const el = document.getElementById('rel');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => n.toLocaleString('pt-BR');
const nomeMes = m => { const t = new Date(m + '-15T12:00:00Z').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }); return t[0].toUpperCase() + t.slice(1); };
const data = d => d.split('-').reverse().join('/');
const muda = (m, k) => { const [a, b] = m.split('-').map(Number), d = new Date(Date.UTC(a, b - 1 + k, 1)); return d.toISOString().slice(0, 7); };
const FONTES = { google: 'Google', instagram: 'Instagram', whatsapp: 'WhatsApp', facebook: 'Facebook', outros: 'Outros sites', direto: 'Direto ou não identificado' };

const pad = window.ALMAP_PADRAO || {}, pub = window.ALMAP_DADOS || {};
const nomes = Object.fromEntries((pub.produtos || pad.produtos || []).map(p => [String(p.id), p.n]));
const loja = Object.assign({}, pad.loja, pub.loja);

const chave = new URLSearchParams(location.hash.slice(1)).get('k') || '';
let R = null, pedido = 0;

function aviso(t, p, repetir) {
  el.innerHTML = `<div class="r-msg"><h1>${t}</h1><p>${p}</p>${repetir ? '<button class="btn pri" data-r="de-novo">Tentar de novo</button>' : ''}</div>`;
}

let mesAtual;
async function abrir(mes) {
  mesAtual = mes;
  const n = ++pedido;
  let r;
  try { r = await fetch(window.ALMAP_API + '/api/relatorio', { method: 'POST', body: JSON.stringify({ chave, mes }) }); }
  catch (e) { if (n === pedido) aviso('Não foi possível abrir', 'Confira a internet e tente de novo.', true); return; }
  if (n !== pedido) return;
  if (r.status === 401) return aviso('Link incompleto', 'Abra o relatório pelo link completo, com a chave no final.');
  if (!r.ok) return aviso('Não foi possível abrir', 'O contador não respondeu. Tente de novo em alguns minutos.', true);
  try { localStorage.setItem('almap.dono', '1'); } catch (e) {} /* não conta as visitas deste aparelho */
  R = await r.json();
  desenhar();
}

/* só compara com um mês que foi contado inteiro, e só depois que o mês do relatório terminou */
function compara(k) {
  const { atual, anterior, hoje, inicio } = R;
  if (atual.mes === hoje.slice(0, 7) || !inicio || inicio > anterior.mes + '-01') return '';
  const a = atual[k], b = anterior[k], d = a - b;
  return `<small>${d === 0 ? 'Igual ao mês anterior' : `${num(Math.abs(d))} a ${d > 0 ? 'mais' : 'menos'} que no mês anterior (${num(b)})`}</small>`;
}

const lista = itens => { const max = Math.max(...itens.map(i => i[1])); return `<ol class="r-lista">${itens.map(([t, n]) => `<li><p><span>${esc(t)}</span><b>${num(n)}</b></p><i style="width:${n / max * 100}%"></i></li>`).join('')}</ol>`; };
const fontes = () => Object.entries(R.atual.fontes).sort((a, b) => b[1] - a[1]).map(([k, n]) => [FONTES[k] || k, n]);
const produtos = () => R.atual.produtos.map(p => [nomes[p.id] || 'Produto que saiu da loja', p.n]);

function periodo() {
  const { atual, hoje, inicio } = R, corrente = atual.mes === hoje.slice(0, 7);
  const partes = [];
  if (corrente) partes.push(`Mês em andamento, contado até ${data(hoje)}.`);
  if (inicio && inicio.slice(0, 7) === atual.mes) partes.push(`A contagem começou em ${data(inicio)}.`);
  if (!inicio) partes.push('Nenhuma visita contada até agora.');
  return partes.join(' ') || 'Mês completo.';
}

function desenhar() {
  const { atual, hoje, inicio } = R, f = fontes(), p = produtos();
  el.innerHTML = `<div class="r-top"><img src="app/logo-mark.jpg" alt=""><span>Almap Acessórios</span></div>
<h1>Visitas em ${esc(nomeMes(atual.mes).toLowerCase())}</h1><p class="r-per">${periodo()}</p>
<div class="r-mes"><button class="btn ghost sm" data-r="-1" ${!inicio || atual.mes <= inicio.slice(0, 7) ? 'disabled' : ''}>Mês anterior</button><button class="btn ghost sm" data-r="1" ${atual.mes >= hoje.slice(0, 7) ? 'disabled' : ''}>Próximo mês</button></div>
<div class="r-num"><div><span>Pessoas que visitaram o site</span><b>${num(atual.pessoas)}</b>${compara('pessoas')}</div>
<div><span>Visitas no total</span><b>${num(atual.visitas)}</b>${compara('visitas')}</div>
<div><span>Toques no WhatsApp</span><b>${num(atual.whats)}</b>${compara('whats')}</div></div>
<h2>Produtos mais vistos</h2>${p.length ? lista(p) : '<p class="r-vazio">Nenhum produto aberto neste mês.</p>'}
<h2>De onde vieram as visitas</h2>${f.length ? lista(f) : '<p class="r-vazio">Nenhuma visita neste mês.</p>'}
<div class="r-acts"><button class="btn pri" data-r="copiar">Copiar resumo</button><button class="btn ghost" data-r="pdf">Salvar em PDF</button></div>
<div class="r-nota">${loja.whatsapp ? '' : '<p>O número do WhatsApp da loja ainda não foi cadastrado: os toques são contados, mas a conversa ainda não abre.</p>'}
<p>Cada aparelho conta como uma pessoa no mês, então os números são aproximados. Aparelhos que abriram o painel ou este relatório não contam.</p>
<p>O relatório guarda só totais, sem nenhum dado pessoal dos visitantes.</p></div>`;
}

function resumo() {
  const a = R.atual, l = i => i.map(([t, n]) => `- ${t}: ${num(n)}`).join('\n');
  return [`Relatório do site da Almap: ${nomeMes(a.mes)}`, periodo(), '',
    `Pessoas que visitaram: ${num(a.pessoas)}`, `Visitas no total: ${num(a.visitas)}`, `Toques no WhatsApp: ${num(a.whats)}`,
    ...(a.produtos.length ? ['', 'Produtos mais vistos:', l(produtos().slice(0, 5))] : []),
    ...(a.visitas ? ['', 'De onde vieram:', l(fontes())] : [])].join('\n');
}

el.addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b) return;
  const r = b.dataset.r;
  if (r === 'de-novo') abrir(mesAtual);
  if (r === '-1' || r === '1') abrir(muda(R.atual.mes, +r));
  if (r === 'pdf') window.print();
  if (r === 'copiar') { const ok = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Copiar resumo'; }, 2500); }; try { navigator.clipboard.writeText(resumo()).then(() => ok('Resumo copiado'), () => ok('Não foi possível copiar')); } catch (x) { ok('Não foi possível copiar'); } }
});
addEventListener('hashchange', () => location.reload());
el.innerHTML = '<div class="r-msg"><p>Abrindo o relatório…</p></div>';
if (chave) abrir(); else aviso('Link incompleto', 'Abra o relatório pelo link completo, com a chave no final.');
})();
