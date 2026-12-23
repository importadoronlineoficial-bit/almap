/* Almap Acessórios — agenda de vendas, caixa e calculadora de preço do painel.
   Uma venda é registrada uma vez só e aparece na agenda, no caixa e na saída de produtos.
   Tudo fica SÓ neste aparelho (localStorage) e nunca entra no dados.js, que é público. */
window.ALMAP_VENDAS = function (ctx) {
'use strict';
const { $, esc, brl, svg, I, head, toast, modal, abrirEditor, fecharEditor, edHead, baixar, redesenhar, irAba } = ctx;
const K = 'almap.vendas';
const PAGS = ['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito'];
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const TIPOS = { p: 'Produto', s: 'Assistência', o: 'Outro' };
/* situação de cada registro; só "vendeu" entra no caixa */
const SITS = { v: 'Vendeu', c: 'No carrinho', r: 'Tirou do carrinho', d: 'Desistiu', x: 'Devolveu' };
/* contas pagas que não são mercadoria (mercadoria é "Entrada de produto") */
const GASTOS = ['Aluguel', 'Luz', 'Água', 'Internet', 'Funcionário', 'Maquininha', 'Entrega', 'Imposto', 'Outra'];
const vendeu = v => v.sit === 'v';
const ponto = k => `<i class="pt pt-${k}"></i>`;
const ESQ = svg('<path d="m15 6-6 6 6 6"/>', 2), DIR = svg('<path d="m9 6 6 6-6 6"/>', 2), CALC = svg('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7.5h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>'), BAIXA = svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'), ENVIA = svg('<path d="M12 15V4M7.5 8 12 3.5 16.5 8M5 12v8h14v-8"/>'), FOLHA = svg('<path d="M6 3h9l4 4v14H6z"/><path d="M9.5 12h6M9.5 16h6M9.5 8h2"/>');

/* ---------- números e datas ---------- */
const cent = v => Math.round(v * 100) / 100;
const dois = n => String(n).padStart(2, '0');
/* aceita 89,90 · 89.90 · 1.234,56; vazio ou inválido vira null */
function valor(v) {
  let t = String(v ?? '').replace(/[R$\s]/g, ''); if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d+(\.\d*)?$/.test(t) ? cent(+t) : null;
}
const campo = v => v == null ? '' : (+v).toFixed(2).replace('.', ',');
const diaDe = d => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const hoje = () => diaDe(new Date());
const agora = () => { const d = new Date(); return dois(d.getHours()) + ':' + dois(d.getMinutes()); };
const dataBR = k => k.split('-').reverse().join('/');
const porExtenso = k => { const [y, m, d] = k.split('-').map(Number); return `${d} de ${MESES[m - 1].toLowerCase()}` + (y === new Date().getFullYear() ? '' : ` de ${y}`); };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- dados ---------- */
const chave = i => i.t === 'o' ? 'o:' + i.n.toLowerCase() : i.t + ':' + i.ref;
const diaOk = d => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d);
const horaOk = h => /^([01]\d|2[0-3]):[0-5]\d$/.test(h);
const nOuNull = v => typeof v === 'number' && isFinite(v) && v >= 0 ? v : null;
function lerItem(i) {
  if (!i || !TIPOS[i.t] || !i.n) return null;
  return { t: i.t, ref: String(i.ref ?? ''), n: String(i.n), q: Math.max(1, Math.round(+i.q) || 1), p: nOuNull(i.p) || 0, c: nOuNull(i.c) };
}
function arrumar(x) {
  const r = { versao: 1, vendas: [], entradas: [], despesas: [], custos: {}, estoque: {} };
  if (!x || typeof x !== 'object') return r;
  (Array.isArray(x.vendas) ? x.vendas : []).forEach(v => {
    const itens = (v && Array.isArray(v.itens) ? v.itens : []).map(lerItem).filter(Boolean);
    if (v && v.id && diaOk(v.dia) && itens.length) r.vendas.push({ id: String(v.id), sit: SITS[v.sit] ? v.sit : 'v', dia: v.dia, hora: horaOk(v.hora) ? v.hora : '00:00', itens, pag: String(v.pag || ''), cliente: String(v.cliente || ''), obs: String(v.obs || '') });
  });
  (Array.isArray(x.entradas) ? x.entradas : []).forEach(e => {
    const i = lerItem(e && e.item);
    if (e && e.id && diaOk(e.dia) && i) r.entradas.push({ id: String(e.id), dia: e.dia, hora: horaOk(e.hora) ? e.hora : '00:00', item: i, obs: String(e.obs || '') });
  });
  (Array.isArray(x.despesas) ? x.despesas : []).forEach(g => {
    if (g && g.id && diaOk(g.dia) && nOuNull(g.v)) r.despesas.push({ id: String(g.id), dia: g.dia, hora: horaOk(g.hora) ? g.hora : '00:00', tipo: GASTOS.includes(g.tipo) ? g.tipo : 'Outra', v: cent(g.v), obs: String(g.obs || '') });
  });
  Object.entries(x.custos || {}).forEach(([k, c]) => { if (nOuNull(c) != null) r.custos[k] = c; });
  Object.entries(x.estoque || {}).forEach(([k, n]) => { if (Number.isInteger(n)) r.estoque[k] = n; });
  return r;
}
function ler() {
  const bruto = localStorage.getItem(K);
  try { return arrumar(JSON.parse(bruto || 'null')); }
  catch (e) { localStorage.setItem(K + '.ilegivel', bruto); return arrumar(null); }
}
/* quantas unidades de cada produto entraram menos as que saíram; devolução e desistência não contam como saída */
function saldos(b) {
  const r = {}, soma = (i, s) => { if (i.t === 'p') r[i.ref] = (r[i.ref] || 0) + s * i.q; };
  b.entradas.forEach(e => soma(e.item, 1)); b.vendas.filter(vendeu).forEach(v => v.itens.forEach(i => soma(i, -1)));
  return r;
}
/* lê de novo antes de gravar, para não apagar o que foi registrado em outra aba.
   Toda mudança em vendas ou entradas ajusta sozinha o estoque dos produtos que já tinham quantidade. */
function mudar(fn) {
  const b = ler(), tinha = Object.keys(b.estoque), antes = saldos(b); fn(b);
  const depois = saldos(b); tinha.forEach(k => { if (k in b.estoque) b.estoque[k] += (depois[k] || 0) - (antes[k] || 0); });
  try { localStorage.setItem(K, JSON.stringify(b)); }
  catch (e) { modal('Sem espaço no aparelho', 'Não deu para salvar. As fotos dos produtos ocupam bastante espaço: remova algumas e tente de novo.'); return false; }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  return true;
}
const ordem = (a, b) => (a.dia + a.hora).localeCompare(b.dia + b.hora);
const totItem = i => cent(i.q * i.p);
const nomeGasto = g => g.tipo === 'Outra' ? g.obs || 'Outra despesa' : g.tipo;
const total = v => cent(v.itens.reduce((s, i) => s + totItem(i), 0));

/* contas de um mês ('2026-12') */
function contas(b, mes) {
  const vendas = b.vendas.filter(v => vendeu(v) && v.dia.startsWith(mes)).sort(ordem), entradas = b.entradas.filter(e => e.dia.startsWith(mes)).sort(ordem), despesas = b.despesas.filter(g => g.dia.startsWith(mes)).sort(ordem);
  const r = { vendas, entradas, despesas, pags: [], gastos: despesas.reduce((s, g) => s + g.v, 0), vendido: 0, lucro: 0, comCusto: 0, semCusto: 0, valorSemCusto: 0, compras: 0, comprasSemCusto: 0, itens: [] };
  const m = new Map(), pega = i => { const k = chave(i); if (!m.has(k)) m.set(k, { t: i.t, n: i.n, entrou: 0, saiu: 0, vendido: 0, lucro: 0, comCusto: 0, semCusto: 0 }); const o = m.get(k); o.n = i.n; return o; };
  entradas.forEach(({ item: i }) => { pega(i).entrou += i.q; if (i.c == null) r.comprasSemCusto++; else r.compras += i.q * i.c; });
  vendas.forEach(v => v.itens.forEach(i => {
    const o = pega(i), t = totItem(i); o.saiu += i.q; o.vendido += t; r.vendido += t;
    if (i.c == null) { o.semCusto += i.q; r.semCusto += i.q; r.valorSemCusto += t; }
    else { const l = t - i.q * i.c; o.comCusto += i.q; o.lucro += l; r.comCusto += i.q; r.lucro += l; }
  }));
  r.itens = [...m.values()].sort((a, b) => b.saiu - a.saiu || b.vendido - a.vendido || b.entrou - a.entrou);
  r.top = r.itens.find(i => i.t !== 's' && i.saiu) || null;
  const pg = new Map(); vendas.forEach(v => { const k = v.pag || 'Não informado', o = pg.get(k) || { n: k, q: 0, v: 0 }; o.q++; o.v = cent(o.v + total(v)); pg.set(k, o); });
  r.pags = [...pg.values()].sort((a, b) => b.v - a.v);
  ['vendido', 'lucro', 'valorSemCusto', 'compras', 'gastos'].forEach(k => { r[k] = cent(r[k]); });
  /* dinheiro: o que entrou menos o que saiu. Resultado: lucro das vendas menos despesas (mercadoria parada não é prejuízo) */
  r.saidas = cent(r.compras + r.gastos); r.saldo = cent(r.vendido - r.saidas);
  r.custoVendido = cent(r.vendido - r.valorSemCusto - r.lucro); r.resultado = cent(r.lucro - r.gastos);
  r.semLucro = !r.comCusto && r.semCusto > 0; r.vazio = !(vendas.length + entradas.length + despesas.length);
  r.itens.forEach(i => { i.vendido = cent(i.vendido); i.lucro = cent(i.lucro); });
  return r;
}

/* ---------- mês na tela ---------- */
let mes = hoje().slice(0, 7), dia = hoje(), modo = 'mes';
const nomeMes = m => `${MESES[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
const maisDias = (k, n) => { const [y, m, d] = k.split('-').map(Number); return diaDe(new Date(y, m - 1, d + n)); };
const semanaDe = k => { const [y, m, d] = k.split('-').map(Number), ini = maisDias(k, -new Date(y, m - 1, d).getDay()); return Array.from({ length: 7 }, (_, i) => maisDias(ini, i)); };
function andar(n) {
  const [y, m] = mes.split('-').map(Number); mes = diaDe(new Date(y, m - 1 + n, 1)).slice(0, 7);
  dia = hoje().startsWith(mes) ? hoje() : (ler().vendas.filter(v => v.dia.startsWith(mes)).sort(ordem)[0] || { dia: mes + '-01' }).dia;
}
const barra = (a, titulo, oque) => `<div class="v-mes"><button class="ib" data-v="${a}:-1" aria-label="${oque} anterior">${ESQ}</button><b aria-live="polite">${titulo}</b><button class="ib" data-v="${a}:1" aria-label="${oque} seguinte">${DIR}</button></div>`;
const barraMes = () => barra('mes', nomeMes(mes), 'Mês');

/* ---------- agenda (mesmo desenho da agenda do louvorHup) ---------- */
function htmlAgenda() {
  const vs = ler().vendas.sort(ordem), hj = hoje(), sem = semanaDe(dia), porDia = {};
  vs.forEach(v => { (porDia[v.dia] = porDia[v.dia] || []).push(v); });
  const celula = k => {
    const l = porDia[k] || [], n = l.filter(vendeu).length, sits = Object.keys(SITS).filter(x => l.some(v => v.sit === x));
    if (modo === 'mes' && !k.startsWith(mes)) return `<span class="v-dia fora" aria-hidden="true"><span>${+k.slice(8)}</span></span>`;
    return `<button class="v-dia${n ? ' vendeu' : ''}${k === hj ? ' hoje' : ''}${k === dia ? ' aberto' : ''}" data-v="dia:${k}" aria-pressed="${k === dia}" aria-label="${porExtenso(k)}${k === hj ? ', hoje' : ''}, ${sits.length ? sits.map(x => `${SITS[x]}: ${l.filter(v => v.sit === x).length}`).join(', ') : 'nada registrado'}"><span>${+k.slice(8)}</span><em>${sits.map(ponto).join('')}</em></button>`;
  };
  let dias = sem;
  if (modo === 'mes') { const ini = semanaDe(mes + '-01')[0]; dias = []; for (let k = ini; k.slice(0, 7) <= mes; k = maisDias(k, 7)) dias.push(...semanaDe(k)); }
  const titulo = modo === 'sem' ? `${+sem[0].slice(8)}${sem[0].slice(0, 7) === sem[6].slice(0, 7) ? '' : ' de ' + MESES[+sem[0].slice(5, 7) - 1].toLowerCase()} a ${porExtenso(sem[6])}` : nomeMes(mes);
  const doMes = Object.keys(porDia).filter(k => k.startsWith(mes)).sort().reverse();
  const doDia = (k, vazio) => { const l = porDia[k] || [], ok = l.filter(vendeu); return `<div class="v-lado-h"><h3>${porExtenso(k)}</h3>${ok.length ? `<p>${plural(ok.length, 'venda', 'vendas')} · <b>${brl(cent(ok.reduce((t, v) => t + total(v), 0)))}</b></p>` : ''}</div>${l.length ? `<ul class="v-lista">${l.map(linhaVenda).join('')}</ul>` : vazio}`; };
  const longe = modo === 'sem' ? !sem.includes(hj) : !hj.startsWith(mes);
  return `<div class="v-cab"><h2>Agenda de vendas</h2><button class="btn acc sm" data-v="venda">${I.plus}Registrar venda</button></div>
<div class="v-agenda"><div class="v-cal"><div class="v-seg">${[['mes', 'Mês'], ['sem', 'Semana'], ['lista', 'Lista']].map(([k, n]) => `<button class="${modo === k ? 'on' : ''}" aria-pressed="${modo === k}" data-v="ver:${k}">${n}</button>`).join('')}</div>
${modo === 'sem' ? barra('semana', titulo, 'Semana') : barraMes()}
${modo === 'lista' ? (doMes.length ? doMes.map(k => `<div class="v-bloco">${doDia(k, '')}</div>`).join('') : '<p class="v-nada">Nada registrado neste mês.</p>')
    : `<div class="v-sem" aria-hidden="true">${[...'DSTQQSS'].map(x => `<span>${x}</span>`).join('')}</div><div class="v-grade">${dias.map(celula).join('')}</div>`}
<div class="v-leg">${Object.entries(SITS).map(([k, n]) => `<span>${ponto(k)}${n}</span>`).join('')}${modo === 'lista' ? '' : '<span><i class="pt hj"></i>Hoje</span>'}${longe ? '<button data-v="hoje">Voltar para hoje</button>' : ''}</div></div>
${modo === 'lista' ? '' : `<div class="v-lado">${doDia(dia, '<p class="v-nada">Nada registrado neste dia.</p>')}
${dia <= hj ? `<button class="btn ghost sm" data-v="venda:${dia}">${I.plus}Registrar neste dia</button>` : ''}</div>`}</div>`;
}
const linhaVenda = v => `<li class="${vendeu(v) ? '' : 'nao'}"><button data-v="editar:${esc(v.id)}"><time>${v.hora}</time><span><b>${v.itens.map(i => (i.q > 1 ? i.q + 'x ' : '') + esc(i.n)).join('<br>')}</b><small><span class="v-sit">${ponto(v.sit)}${SITS[v.sit]}</span>${[v.pag, v.cliente, v.obs].filter(Boolean).map(x => ' · ' + esc(x)).join('')}</small></span><strong>${brl(total(v))}</strong></button></li>`;
const secaoAgenda = () => `<section class="a-sec" id="v-agenda">${htmlAgenda()}</section>`;

const linhaGasto = g => `<li class="ent"><button data-v="editar-despesa:${esc(g.id)}"><time><em>${g.dia.slice(8)}/${g.dia.slice(5, 7)}</em>${g.hora}</time><span><b>${esc(nomeGasto(g))}</b><small>Despesa${g.obs && g.tipo !== 'Outra' ? ' · ' + esc(g.obs) : ''}</small></span><strong>- ${brl(g.v)}</strong></button></li>`;
const avisoCusto = c => c.semCusto ? `<ul class="a-avisos v-aviso"><li><i>${I.warn}</i><span>Falta dizer quanto custou ${plural(c.semCusto, 'item vendido', 'itens vendidos')} (${brl(c.valorSemCusto)} em vendas). Sem isso, o lucro não fica completo.</span><button class="btn ghost sm" data-v="custos">Informar</button></li></ul>` : '';

/* ---------- caixa ---------- */
function telaCaixa() {
  const b = ler(), c = contas(b, mes), max = c.itens.length ? Math.max(1, c.itens[0].saiu) : 1;
  const lucroTit = c.semLucro ? 'Não informado' : brl(c.lucro);
  const lucroSub = c.semLucro ? 'falta o custo dos produtos' : c.semCusto ? 'de lucro até agora, faltam custos' : 'de lucro nas vendas';
  const mov = [...c.vendas.map(v => ({ dia: v.dia, hora: v.hora, v })), ...c.entradas.map(e => ({ dia: e.dia, hora: e.hora, e })), ...c.despesas.map(g => ({ dia: g.dia, hora: g.hora, g }))].sort((a, z) => ordem(z, a));
  $('amain').innerHTML = head('Caixa', 'Quanto a loja vendeu, quanto lucrou e o que mais saiu em cada mês.', `<button class="btn ghost sm" data-v="calculadora">${CALC}Calculadora de preço</button><button class="btn ghost sm" data-v="entrada">${I.plus}Entrada de produto</button><button class="btn ghost sm" data-v="despesa">${I.plus}Despesa</button><button class="btn acc sm" data-v="venda">${I.plus}Registrar venda</button>`) + barraMes() + `
<div class="a-tiles v-tiles"><div class="a-tile"><b>${brl(c.vendido)}</b><span>${c.vendas.length ? 'em ' + plural(c.vendas.length, 'venda', 'vendas') : 'nenhuma venda no mês'}</span></div>
<div class="a-tile"><b>${lucroTit}</b><span>${lucroSub}</span></div>
<div class="a-tile"><b>${brl(c.saidas)}</b><span>saíram: ${brl(c.compras)} em produtos${c.comprasSemCusto ? ' (há entrada sem custo)' : ''} e ${brl(c.gastos)} em despesas</span></div>
<div class="a-tile"><b class="v-nome">${c.top ? esc(c.top.n) : 'Nenhum ainda'}</b><span>${c.top ? `foi o que mais saiu: ${plural(c.top.saiu, 'unidade', 'unidades')}` : 'produto que mais saiu'}</span></div></div>
${cartaoFechamento(mes)}
${avisoCusto(c)}
<p class="a-nota v-perto">Aqui o lucro é o preço de venda menos o custo do produto. O fechamento do mês desconta também as despesas, como aluguel e luz.</p>
<section class="a-sec"><h2>Entrada e saída de produtos</h2>${c.itens.length ? `<div class="v-tab"><table><thead><tr><th>Item</th><th>Entrou</th><th>Saiu</th><th>Vendeu</th><th>Lucro</th></tr></thead><tbody>${c.itens.map(i => `<tr><th scope="row">${esc(i.n)}${i.t === 's' ? '<small>Assistência</small>' : ''}<i style="width:${Math.round(i.saiu / max * 100)}%"></i></th><td data-l="Entrou">${i.t === 's' ? '–' : i.entrou}</td><td data-l="Saiu">${i.saiu}</td><td data-l="Vendeu">${brl(i.vendido)}</td><td data-l="Lucro">${!i.saiu ? '–' : !i.comCusto ? '<small>sem custo</small>' : brl(i.lucro) + (i.semCusto ? '<small>parcial</small>' : '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="v-nada">Nada entrou nem saiu neste mês.</p>'}</section>
<section class="a-sec"><h2>Movimento do mês</h2>${mov.length ? `<ul class="v-lista v-mov">${mov.map(({ v, e, g }) => g ? linhaGasto(g) : v
    ? linhaVenda(v).replace('<time>', `<time><em>${v.dia.slice(8)}/${v.dia.slice(5, 7)}</em>`)
    : `<li class="ent"><button data-v="editar-entrada:${esc(e.id)}"><time><em>${e.dia.slice(8)}/${e.dia.slice(5, 7)}</em>${e.hora}</time><span><b>${e.item.q}x ${esc(e.item.n)}</b><small>Entrada de produto${e.obs ? ' · ' + esc(e.obs) : ''}</small></span><strong>${e.item.c == null ? 'sem custo' : '- ' + brl(e.item.q * e.item.c)}</strong></button></li>`).join('')}</ul>` : '<p class="v-nada">Nenhum registro neste mês.</p>'}</section>
<section class="a-sec"><h2>Planilha</h2><p class="a-nota">Abre no Excel e no Google Planilhas, com vendas, não vendidos, entradas, despesas e resumo.</p><div class="a-atalhos"><button class="btn ghost sm" data-v="planilha:mes" ${mov.length || b.vendas.some(v => v.dia.startsWith(mes)) ? '' : 'disabled'}>${BAIXA}Baixar ${nomeMes(mes).toLowerCase()}</button><button class="btn ghost sm" data-v="planilha:tudo" ${b.vendas.length + b.entradas.length + b.despesas.length ? '' : 'disabled'}>${BAIXA}Baixar tudo</button></div></section>
<section class="a-sec"><h2>Cópia de segurança</h2><p class="a-nota">As vendas ficam guardadas só neste aparelho. Baixe uma cópia de vez em quando. Para usar em outro aparelho, abra a cópia por lá.</p><div class="a-atalhos"><button class="btn ghost sm" data-v="copia">Baixar cópia</button><label class="btn ghost sm">Abrir cópia<input type="file" accept=".json,application/json" id="v-restaurar" hidden></label></div></section>`;
  $('v-restaurar').onchange = e => {
    const f = e.target.files[0]; if (!f) return; e.target.value = '';
    f.text().then(t => {
      const bruto = JSON.parse(t); if (!bruto || !Array.isArray(bruto.vendas)) throw 0; const x = arrumar(bruto);
      modal('Abrir cópia?', `A cópia tem ${plural(x.vendas.length, 'registro', 'registros')}, ${plural(x.entradas.length, 'entrada', 'entradas')} e ${plural(x.despesas.length, 'despesa', 'despesas')}. O que ainda não está neste aparelho será somado. Nada será apagado.`, () => {
        if (mudar(b => { ['vendas', 'entradas', 'despesas'].forEach(k => { const tem = new Set(b[k].map(r => r.id)); x[k].forEach(r => { if (!tem.has(r.id)) { tem.add(r.id); b[k].push(r); } }); }); b.custos = { ...x.custos, ...b.custos }; b.estoque = { ...x.estoque, ...b.estoque }; })) { toast('Cópia aberta'); redesenhar(); }
      }, 'Abrir cópia');
    }).catch(() => toast('Este arquivo não é uma cópia do caixa'));
  };
}

/* ---------- fechamento do mês ---------- */
const cartaoFechamento = m => `<button class="v-fechar" data-v="fechar:${m}"><i>${FOLHA}</i><span><b>Fechamento de ${nomeMes(m).toLowerCase()}</b><small>Entradas, saídas, despesas e o lucro do mês em um relatório só</small></span>${DIR}</button>`;
/* na primeira semana, o que interessa é fechar o mês que acabou */
function secaoFechamento() {
  const h = hoje(), ant = maisDias(h.slice(0, 7) + '-01', -1).slice(0, 7);
  return `<section class="a-sec">${cartaoFechamento(+h.slice(8) <= 7 && !contas(ler(), ant).vazio ? ant : h.slice(0, 7))}</section>`;
}
const andamento = m => m >= hoje().slice(0, 7);
const tituloLucro = c => (c.resultado < 0 && !c.semLucro ? 'Prejuízo do mês' : 'Lucro do mês') + (c.semCusto && !c.semLucro ? ' (faltam custos)' : '');
/* as linhas da conta do lucro; somadas, dão o resultado */
const contaLucro = c => [['Vendas', c.vendido], ...(c.semCusto ? [['Vendas sem custo informado', -c.valorSemCusto]] : []), ['Custo dos produtos vendidos', -c.custoVendido], ['Despesas', -c.gastos]];
const contaDinheiro = c => [['Entrou com vendas', c.vendido], ['Saiu comprando produtos', -c.compras], ['Saiu com despesas', -c.gastos]];
const sinal = v => v < 0 ? '- ' + brl(-v) : brl(v);
function telaFechamento() {
  const c = contas(ler(), mes), antes = maisDias(mes + '-01', -1).slice(0, 7), a = contas(ler(), antes);
  const conta = l => `<dl>${l.map(([n, v]) => `<div><dt>${n}</dt><dd>${sinal(v)}</dd></div>`).join('')}</dl>`;
  const podeEnviar = (() => { try { return navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] }); } catch (e) { return false; } })();
  $('amain').innerHTML = `<button class="v-volta" data-tab="caixa">${ESQ}Voltar para o caixa</button>` + head('Fechamento do mês', andamento(mes) ? 'Este mês ainda não acabou. Os números vão até agora.' : 'Mês encerrado. Confira os números e baixe o relatório.', `<button class="btn ghost sm" data-v="despesa">${I.plus}Despesa</button>${podeEnviar ? `<button class="btn ghost sm" data-v="relatorio:enviar" ${c.vazio ? 'disabled' : ''}>${ENVIA}Enviar</button>` : ''}<button class="btn acc sm" data-v="relatorio:baixar" ${c.vazio ? 'disabled' : ''}>${BAIXA}Baixar relatório</button>`) + barraMes() + (c.vazio ? '<p class="a-vazio">Nada foi registrado neste mês.</p>' : `
<div class="v-fecha"><div class="v-conta"><small>${tituloLucro(c)}</small><strong class="${c.resultado < 0 && !c.semLucro ? 'neg' : ''}">${c.semLucro ? 'Não informado' : sinal(c.resultado)}</strong>${conta(contaLucro(c))}<p>Resultado das vendas, já descontados os custos e as despesas.</p></div>
<div class="v-conta liso"><small>${c.saldo < 0 ? 'Faltou no caixa' : 'Sobrou no caixa'}</small><strong class="${c.saldo < 0 ? 'neg' : ''}">${sinal(c.saldo)}</strong>${conta(contaDinheiro(c))}<p>Dinheiro que entrou menos o que saiu.${c.comprasSemCusto ? ' Há entrada de produto sem custo, que ficou fora desta conta.' : ''}</p></div></div>
${avisoCusto(c)}
${a.vazio || a.semLucro ? '' : `<p class="a-nota v-perto">Em ${nomeMes(antes).toLowerCase()}, a loja vendeu ${brl(a.vendido)} e o ${a.resultado < 0 ? 'prejuízo' : 'lucro'} foi de ${brl(Math.abs(a.resultado))}${a.semCusto ? ', sem contar itens que ficaram sem custo' : ''}.</p>`}
<div class="v-fecha"><section class="a-sec"><h2>Entradas</h2>${c.pags.length ? `<ul class="v-soma">${c.pags.map(p => `<li><span>${esc(p.n)}<small>${plural(p.q, 'venda', 'vendas')}</small></span><b>${brl(p.v)}</b></li>`).join('')}<li class="tot"><span>Total que entrou</span><b>${brl(c.vendido)}</b></li></ul>` : '<p class="v-nada">Nenhuma venda neste mês.</p>'}</section>
<section class="a-sec"><h2>Saídas</h2><ul class="v-soma"><li><span>Compra de produtos<small>${plural(c.entradas.length, 'entrada', 'entradas')}</small></span><b>${brl(c.compras)}</b></li>${c.despesas.map(g => `<li><button data-v="editar-despesa:${esc(g.id)}"><span>${esc(nomeGasto(g))}<small>${dataBR(g.dia).slice(0, 5)}${g.obs && g.tipo !== 'Outra' ? ' · ' + esc(g.obs) : ''}</small></span><b>${brl(g.v)}</b></button></li>`).join('')}<li class="tot"><span>Total que saiu</span><b>${brl(c.saidas)}</b></li></ul>${c.despesas.length ? '' : `<p class="v-nada">Nenhuma despesa lançada. Lance aluguel, luz e outras contas para o lucro ficar certo.</p>`}</section></div>
${c.itens.some(i => i.saiu) ? `<section class="a-sec"><h2>O que mais vendeu</h2><ul class="v-soma">${c.itens.filter(i => i.saiu).slice(0, 5).map(i => `<li><span>${esc(i.n)}<small>${plural(i.saiu, 'unidade', 'unidades')}</small></span><b>${brl(i.vendido)}</b></li>`).join('')}</ul></section>` : ''}
<p class="a-nota">O relatório em PDF traz tudo isto e mais a lista de entradas e saídas, dia a dia. Pode imprimir ou mandar para o contador.</p>`);
}
async function relatorio(enviar) {
  const c = contas(ler(), mes), nome = `fechamento-almap-${mes}.pdf`;
  const mov = [
    ...c.vendas.map(v => ({ dia: v.dia, hora: v.hora, n: v.itens.map(i => (i.q > 1 ? i.q + 'x ' : '') + i.n).join(', ') + (v.pag ? ' (' + v.pag + ')' : ''), entrou: brl(total(v)) })),
    ...c.entradas.map(({ dia, hora, item: i }) => ({ dia, hora, n: `Compra: ${i.q}x ${i.n}`, saiu: i.c == null ? 'sem custo' : brl(i.q * i.c) })),
    ...c.despesas.map(g => ({ dia: g.dia, hora: g.hora, n: 'Despesa: ' + nomeGasto(g) + (g.obs && g.tipo !== 'Outra' ? ', ' + g.obs : ''), saiu: brl(g.v) }))
  ].sort(ordem);
  const linhas = l => l.map(([n, v]) => [n, sinal(v)]);
  const bytes = await window.ALMAP_PDF({
    titulo: 'Fechamento do mês', mes: nomeMes(mes), loja: ctx.dados().loja.nome,
    nota: `${andamento(mes) ? 'Mês em andamento, números parciais. ' : ''}Gerado em ${dataBR(hoje())} às ${agora()}.`,
    quadros: [
      { t: tituloLucro(c), v: c.semLucro ? 'Não informado' : sinal(c.resultado), neg: !c.semLucro && c.resultado < 0, l: linhas(contaLucro(c)) },
      { t: c.saldo < 0 ? 'Faltou no caixa' : 'Sobrou no caixa', v: sinal(c.saldo), neg: c.saldo < 0, l: linhas(contaDinheiro(c)) }],
    avisos: [c.semCusto && `Falta o custo de ${plural(c.semCusto, 'item vendido', 'itens vendidos')} (${brl(c.valorSemCusto)} em vendas). O lucro ainda não está completo.`, c.comprasSemCusto && 'Há entrada de produto sem custo informado, que ficou fora das saídas.'].filter(Boolean),
    tabelas: [
      { t: 'Entradas por forma de pagamento', cols: [['Forma', 0], ['Vendas', 90], ['Total', 110]], l: c.pags.map(p => [p.n, String(p.q), brl(p.v)]), tot: ['Total que entrou', String(c.vendas.length), brl(c.vendido)] },
      { t: 'Saídas', cols: [['O que foi pago', 0], ['Total', 110]], l: [['Compra de produtos', brl(c.compras)], ...c.despesas.map(g => [`${nomeGasto(g)}${g.obs && g.tipo !== 'Outra' ? ', ' + g.obs : ''} (${dataBR(g.dia).slice(0, 5)})`, brl(g.v)])], tot: ['Total que saiu', brl(c.saidas)] },
      { t: 'Produtos e serviços', cols: [['Item', 0], ['Entrou', 55], ['Saiu', 50], ['Vendeu', 90], ['Lucro', 90]], l: c.itens.map(i => [i.n, i.t === 's' ? '-' : String(i.entrou), String(i.saiu), brl(i.vendido), !i.saiu ? '-' : !i.comCusto ? 'sem custo' : sinal(i.lucro) + (i.semCusto ? ' *' : '')]), pe: c.itens.some(i => i.comCusto && i.semCusto) ? '* Lucro parcial: parte das unidades está sem custo.' : '' },
      { t: 'Entradas e saídas, dia a dia', cols: [['Dia', -50], ['O que foi', 0], ['Entrou', 90], ['Saiu', 90]], l: mov.map(m => [dataBR(m.dia).slice(0, 5), m.n, m.entrou || '', m.saiu || '']), tot: ['', 'Total', brl(c.vendido), brl(c.saidas)] }]
  });
  if (enviar) {
    try { await navigator.share({ files: [new File([bytes], nome, { type: 'application/pdf' })], title: 'Fechamento de ' + nomeMes(mes).toLowerCase() }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  baixar(nome, bytes, 'application/pdf'); toast('Relatório baixado');
}

/* ---------- formulários ---------- */
let F = null; // registro em edição
const itemVazio = () => ({ t: '', ref: '', n: '', q: 1, p: null, c: null });
function opcoes(i, soProdutos) {
  const D = ctx.dados(), at = i.t ? i.t + ':' + i.ref : '';
  const op = (v, n) => `<option value="${esc(v)}" ${v === at ? 'selected' : ''}>${esc(n)}</option>`;
  const ps = D.produtos.map(p => ['p:' + p.id, p.n]), ss = soProdutos ? [] : D.servicos.map(s => ['s:' + s.k, s.n]);
  const some = at && i.t !== 'o' && ![...ps, ...ss].some(([v]) => v === at);
  return `<option value="" ${at ? '' : 'selected'} disabled>Toque para escolher</option>${some ? op(at, i.n + ' (saiu do cadastro)') : ''}<optgroup label="Produtos">${ps.map(a => op(...a)).join('')}</optgroup>${ss.length ? `<optgroup label="Assistência técnica">${ss.map(a => op(...a)).join('')}</optgroup>` : ''}${op('o:', 'Outro (escrever o nome)')}`;
}
/* troca o item escolhido e já preenche preço e custo conhecidos */
function escolher(i, v) {
  const D = ctx.dados(), [t, ref] = [v.slice(0, 1), v.slice(2)];
  const x = t === 'p' ? D.produtos.find(p => String(p.id) === ref) : t === 's' ? D.servicos.find(s => String(s.k) === ref) : null;
  const custo = ler().custos[v];
  Object.assign(i, { t, ref, n: x ? x.n : t === 'o' ? '' : i.n, p: x && +x.p ? +x.p : null, c: custo ?? null });
}
const quando = r => `<div class="two"><div><label for="v-dia">Dia</label><input id="v-dia" type="date" required max="${hoje()}" value="${r.dia}"></div><div><label for="v-hora">Horário</label><input id="v-hora" type="time" required value="${r.hora}"></div></div>`;

function abrirVenda(id, noDia) {
  const v = id && ler().vendas.find(x => x.id === id); if (id && !v) return;
  F = v || { id: novoId(), dia: noDia || hoje(), hora: agora(), itens: [itemVazio()], pag: '', cliente: '', obs: '', sit: 'v', novo: true };
  desenharVenda(); abrirEditor();
}
function desenharVenda() {
  $('editor').innerHTML = edHead(F.novo ? 'Registrar venda' : 'Editar registro') + `<form class="f a-form" id="v-form" novalidate><label>O que aconteceu</label><div class="chips v-sits">${Object.entries(SITS).map(([k, n]) => `<button type="button" class="${F.sit === k ? 'on' : ''}" aria-pressed="${F.sit === k}" data-v="sit:${k}">${ponto(k)}${n}</button>`).join('')}</div><p class="hint">Só "Vendeu" entra no caixa. Se o cliente devolver, abra a venda e troque para "Devolveu".</p>${quando(F)}
${F.itens.map((i, n) => `<fieldset class="v-item"><div class="v-item-h"><label for="v-i${n}">${F.itens.length > 1 ? `Item ${n + 1}` : 'Produto ou serviço'}</label>${F.itens.length > 1 ? `<button type="button" class="ib" data-v="tirar:${n}" aria-label="Remover item ${n + 1}">${I.close}</button>` : ''}</div>
<div class="sel"><select id="v-i${n}" data-vi="${n}">${opcoes(i)}</select></div>${i.t === 'o' ? `<label for="v-n${n}">Nome</label><input id="v-n${n}" maxlength="80" value="${esc(i.n)}" placeholder="O que foi vendido">` : ''}
<div class="v-tres"><div><label for="v-q${n}">Quantidade</label><input id="v-q${n}" type="number" inputmode="numeric" min="1" max="9999" step="1" value="${i.q}"></div>
<div><label for="v-p${n}">Preço de cada</label><input id="v-p${n}" inputmode="decimal" value="${campo(i.p)}" placeholder="89,90"></div>
<div><label for="v-c${n}">Custo de cada</label><input id="v-c${n}" inputmode="decimal" value="${campo(i.c)}" placeholder="Opcional"></div></div>${i.t === 'p' && estoqueDe(i.ref) != null ? `<p class="hint">${textoEstoque(i.ref)} agora.</p>` : ''}</fieldset>`).join('')}
<button type="button" class="btn ghost sm" data-v="mais">${I.plus}Adicionar outro item</button><p class="hint">Custo é quanto a loja pagou. Serve para calcular o lucro e só aparece neste painel.</p>
<label>Forma de pagamento</label><div class="chips">${PAGS.map(p => `<button type="button" class="${F.pag === p ? 'on' : ''}" aria-pressed="${F.pag === p}" data-v="pag:${p}">${p}</button>`).join('')}</div>
<label for="v-cli">Cliente</label><input id="v-cli" maxlength="60" value="${esc(F.cliente)}" placeholder="Opcional" autocomplete="off">
<label for="v-obs">Observação</label><input id="v-obs" maxlength="140" value="${esc(F.obs)}" placeholder="Opcional" autocomplete="off">
<div class="a-ft v-ft"><p id="v-total" aria-live="polite"></p>${F.novo ? '' : '<button type="button" class="btn ghost" data-v="excluir">Excluir</button>'}<button class="btn acc" type="submit">Salvar</button></div></form>`;
  const soma = () => { lerVenda(); $('v-total').innerHTML = `Total <b>${brl(total({ itens: F.itens.map(i => ({ ...i, p: i.p || 0, q: i.q || 0 })) }))}</b>`; };
  $('v-form').oninput = soma; soma();
  $('editor').querySelectorAll('[data-vi]').forEach(s => { s.onchange = () => { lerVenda(); const n = s.dataset.vi; escolher(F.itens[+n], s.value); redesenharForm(desenharVenda); $((F.itens[+n].t === 'o' ? 'v-n' : 'v-i') + n).focus(); }; });
  $('v-form').onsubmit = e => {
    e.preventDefault(); lerVenda();
    if (!quandoOk()) return;
    for (const [n, i] of F.itens.entries()) if (!itemOk(i, n, F.sit === 'v' || F.sit === 'x')) return;
    const { novo, ...v } = F;
    if (!mudar(b => { const k = b.vendas.findIndex(x => x.id === v.id); if (k >= 0) b.vendas[k] = v; else b.vendas.push(v); v.itens.forEach(i => { if (i.t !== 'o' && i.c != null) b.custos[chave(i)] = i.c; }); })) return;
    pronto(v, !vendeu(v) ? 'Registro salvo' : v.itens.some(i => i.t === 'p' && estoqueDe(i.ref) < 0) ? 'Venda salva. Confira a quantidade do produto' : 'Venda salva');
  };
}
function redesenharForm(fn) { const y = $('v-form').scrollTop; fn(); $('v-form').scrollTop = y; }
function lerQuando() { F.dia = $('v-dia').value; F.hora = $('v-hora').value.slice(0, 5); F.obs = $('v-obs').value.trim(); }
function lerCampos(i, n) {
  if ($('v-n' + n)) i.n = $('v-n' + n).value.trim();
  const q = +$('v-q' + n).value; i.q = Number.isInteger(q) && q > 0 && q <= 9999 ? q : 0;
  if ($('v-p' + n)) i.p = valor($('v-p' + n).value);
  i.c = valor($('v-c' + n).value);
}
function lerVenda() { lerQuando(); F.cliente = $('v-cli').value.trim(); F.itens.forEach(lerCampos); }
const falta = (msg, id) => { toast(msg); $(id).focus(); return false; };
function quandoOk() {
  if (!diaOk(F.dia)) return falta('Escolha o dia', 'v-dia');
  if (F.dia > hoje()) return falta('Esse dia ainda não chegou', 'v-dia');
  return horaOk(F.hora) || falta('Informe o horário', 'v-hora');
}
function itemOk(i, n, comPreco) {
  if (!i.t) return falta('Escolha o produto', 'v-i' + n);
  if (!i.n) return falta('Escreva o nome', 'v-n' + n);
  if (!i.q) return falta('Confira a quantidade', 'v-q' + n);
  if (comPreco && i.p == null) return falta('Confira o preço', 'v-p' + n);
  if (i.p == null && $('v-p' + n) && $('v-p' + n).value.trim()) return falta('Confira o preço', 'v-p' + n);
  if (i.c == null && $('v-c' + n).value.trim()) return falta('Confira o custo', 'v-c' + n);
  return true;
}
function pronto(r, msg) { dia = r.dia; mes = r.dia.slice(0, 7); fecharEditor(); toast(msg); redesenhar(); }

function abrirEntrada(id) {
  const e = id && ler().entradas.find(x => x.id === id); if (id && !e) return;
  F = e || { id: novoId(), dia: hoje(), hora: agora(), item: itemVazio(), obs: '', novo: true };
  desenharEntrada(); abrirEditor();
}
function desenharEntrada() {
  const i = F.item;
  $('editor').innerHTML = edHead(F.novo ? 'Entrada de produto' : 'Editar entrada') + `<form class="f a-form" id="v-form" novalidate><p class="hint">Use quando chegar mercadoria nova na loja.</p>${quando(F)}
<label for="v-i0">O que chegou</label><div class="sel"><select id="v-i0">${opcoes(i, true)}</select></div>${i.t === 'o' ? `<label for="v-n0">Nome</label><input id="v-n0" maxlength="80" value="${esc(i.n)}" placeholder="O que chegou">` : ''}
<div class="two"><div><label for="v-q0">Quantidade</label><input id="v-q0" type="number" inputmode="numeric" min="1" max="9999" step="1" value="${i.q}"></div><div><label for="v-c0">Custo de cada</label><input id="v-c0" inputmode="decimal" value="${campo(i.c)}" placeholder="Quanto pagou"></div></div>
<p class="hint">O custo fica guardado para calcular o lucro nas próximas vendas. Só aparece neste painel.</p>
<label for="v-obs">Observação</label><input id="v-obs" maxlength="140" value="${esc(F.obs)}" placeholder="Opcional" autocomplete="off">
<div class="a-ft">${F.novo ? '' : '<button type="button" class="btn ghost" data-v="excluir">Excluir</button>'}<button class="btn acc" type="submit">Salvar entrada</button></div></form>`;
  const lerE = () => { lerQuando(); lerCampos(i, 0); };
  $('v-i0').onchange = e => { const v = e.target.value; lerE(); escolher(i, v); i.p = null; redesenharForm(desenharEntrada); $(i.t === 'o' ? 'v-n0' : 'v-i0').focus(); };
  $('v-form').onsubmit = e => {
    e.preventDefault(); lerE(); if (!quandoOk() || !itemOk(i, 0, false)) return;
    const { novo, ...r } = F;
    if (!mudar(b => { const k = b.entradas.findIndex(x => x.id === r.id); if (k >= 0) b.entradas[k] = r; else { b.entradas.push(r); if (i.t === 'p' && !(i.ref in b.estoque)) b.estoque[i.ref] = i.q; } if (i.t !== 'o' && i.c != null) b.custos[chave(i)] = i.c; })) return;
    pronto(r, 'Entrada salva');
  };
}

function abrirDespesa(id) {
  const g = id && ler().despesas.find(x => x.id === id); if (id && !g) return;
  const h = hoje(); F = g || { id: novoId(), dia: h.startsWith(mes) || mes > h ? h : maisDias(maisDias(mes + '-28', 4).slice(0, 7) + '-01', -1), hora: agora(), tipo: '', v: null, obs: '', novo: true };
  $('editor').innerHTML = edHead(F.novo ? 'Lançar despesa' : 'Editar despesa') + `<form class="f a-form" id="v-form" novalidate><p class="hint">Contas da loja, como aluguel e luz. Produto comprado para vender vai em "Entrada de produto".</p>
<label for="v-valor">Quanto pagou (R$)</label><input id="v-valor" inputmode="decimal" value="${campo(F.v)}" placeholder="150,00">
<label>Que conta é</label><div class="chips">${GASTOS.map(t => `<button type="button" class="${F.tipo === t ? 'on' : ''}" aria-pressed="${F.tipo === t}" data-v="tipo:${t}">${t}</button>`).join('')}</div>
<label for="v-obs">Descrição</label><input id="v-obs" maxlength="80" value="${esc(F.obs)}" placeholder="Opcional" autocomplete="off">${quando(F)}
<div class="a-ft">${F.novo ? '' : '<button type="button" class="btn ghost" data-v="excluir">Excluir</button>'}<button class="btn acc" type="submit">Salvar despesa</button></div></form>`;
  $('v-form').onsubmit = e => {
    e.preventDefault(); lerQuando(); F.v = valor($('v-valor').value);
    if (!F.v) { falta('Confira o valor', 'v-valor'); return; }
    if (!F.tipo) { toast('Escolha que conta é'); return; }
    if (F.tipo === 'Outra' && !F.obs) { falta('Escreva o que foi pago', 'v-obs'); return; }
    if (!quandoOk()) return;
    const { novo, ...r } = F;
    if (mudar(b => { const k = b.despesas.findIndex(x => x.id === r.id); if (k >= 0) b.despesas[k] = r; else b.despesas.push(r); })) pronto(r, 'Despesa salva');
  };
  abrirEditor();
}

/* custos que faltam nas vendas do mês */
function abrirCustos() {
  const b = ler(), m = new Map(), doMes = mes;
  b.vendas.filter(v => vendeu(v) && v.dia.startsWith(doMes)).forEach(v => v.itens.forEach(i => { if (i.c == null) { const k = chave(i), o = m.get(k) || { n: i.n, q: 0 }; o.q += i.q; m.set(k, o); } }));
  const l = [...m.entries()];
  $('editor').innerHTML = edHead('Quanto custou?') + `<form class="f a-form" id="v-form" novalidate><p class="hint">Escreva quanto a loja pagou em cada unidade. Pode deixar em branco o que não souber.</p>
${l.map(([k, o], n) => `<label for="v-c${n}">${esc(o.n)} (${plural(o.q, 'vendido', 'vendidos')})</label><input id="v-c${n}" inputmode="decimal" value="${campo(b.custos[k])}" placeholder="Custo de cada, em R$">`).join('')}
<div class="a-ft"><button class="btn acc" type="submit">Salvar custos</button></div></form>`;
  $('v-form').onsubmit = e => {
    e.preventDefault(); const novos = {};
    for (const [n, [k]] of l.entries()) { const t = $('v-c' + n).value.trim(), c = valor(t); if (t && c == null) { falta('Confira o custo', 'v-c' + n); return; } if (c != null) novos[k] = c; }
    if (!mudar(x => { x.vendas.forEach(v => { if (vendeu(v) && v.dia.startsWith(doMes)) v.itens.forEach(i => { if (i.c == null && chave(i) in novos) i.c = novos[chave(i)]; }); }); Object.entries(novos).forEach(([k, c]) => { if (k[0] !== 'o') x.custos[k] = c; }); })) return;
    fecharEditor(); toast('Custos salvos'); redesenhar();
  };
  abrirEditor();
}

/* ---------- calculadora de preço ----------
   lucro em % é sobre o custo total: custou 2.000, quer 50%, vende por 3.000 */
let C = { custo: null, frete: null, modo: 'pct', lucro: null };
const NO_PIX = .95; // a loja mostra 5% de desconto no Pix (app.js)
function calcular({ custo, frete, modo, lucro }) {
  if (custo == null || lucro == null) return null;
  const t = cent(custo + (frete || 0)), l = cent(modo === 'pct' ? t * lucro / 100 : lucro);
  return { total: t, lucro: l, preco: cent(t + l), pct: t ? Math.round(l / t * 1000) / 10 : null };
}
function abrirCalculadora() {
  const ps = ctx.dados().produtos;
  $('editor').innerHTML = edHead('Calculadora de preço') + `<form class="f a-form" id="v-form" novalidate><p class="hint">Descubra por quanto vender para ter o lucro que você quer.</p>
<div class="two"><div><label for="k-custo">Quanto você pagou (R$)</label><input id="k-custo" inputmode="decimal" value="${campo(C.custo)}" placeholder="2.000,00"></div><div><label for="k-frete">Frete (R$)</label><input id="k-frete" inputmode="decimal" value="${campo(C.frete)}" placeholder="Opcional"></div></div>
<label>Quero ganhar</label><div class="chips"><button type="button" data-v="modo:pct">Em porcentagem (%)</button><button type="button" data-v="modo:din">Em dinheiro (R$)</button></div>
<label for="k-lucro" id="k-lt"></label><input id="k-lucro" inputmode="decimal" value="${C.lucro == null ? '' : String(C.lucro).replace('.', ',')}">
<div class="v-conta" id="k-res" aria-live="polite"></div>
<div id="k-usar" hidden><label for="k-prod">Usar em um produto da loja (opcional)</label><div class="sel"><select id="k-prod"><option value="">Escolher produto</option>${ps.map(p => `<option value="${esc(p.id)}">${esc(p.n)} (hoje ${brl(p.p)})</option>`).join('')}</select></div>
<p class="hint">Troca o preço do produto e guarda o custo para o caixa calcular o lucro. O custo não aparece na loja.</p></div>
<div class="a-ft"><button class="btn acc" type="submit" id="k-ok" disabled>Salvar no produto</button></div></form>`;
  $('v-form').oninput = contaTela;
  $('v-form').onsubmit = e => {
    e.preventDefault(); const r = lerConta(), id = $('k-prod').value; if (!r || !id || !(r.preco > 0)) return;
    if (!mudar(b => { b.custos['p:' + id] = r.total; }) || !ctx.mudarPreco(id, r.preco)) return;
    fecharEditor(); toast('Preço salvo. Falta publicar no site'); redesenhar();
  };
  contaTela(); abrirEditor();
}
function lerConta() {
  C.custo = valor($('k-custo').value); C.frete = valor($('k-frete').value); C.lucro = valor($('k-lucro').value.replace('%', ''));
  return ['k-custo', 'k-frete', 'k-lucro'].some(i => $(i).value.trim() && valor($(i).value.replace('%', '')) == null) ? null : calcular(C);
}
function contaTela() {
  const r = lerConta(), pct = C.modo === 'pct', pix = r && cent(r.preco * NO_PIX), sobra = r && cent(pix - r.total);
  $('editor').querySelectorAll('[data-v^="modo:"]').forEach(b => { const on = b.dataset.v === 'modo:' + C.modo; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('k-lt').textContent = pct ? 'Quantos % de lucro' : 'Quantos reais de lucro'; $('k-lucro').placeholder = pct ? '50' : '200,00';
  $('k-res').innerHTML = r ? `<small>Venda por</small><strong>${brl(r.preco)}</strong><dl><div><dt>Você pagou</dt><dd>${brl(C.custo)}</dd></div>${C.frete ? `<div><dt>Frete</dt><dd>+ ${brl(C.frete)}</dd></div>` : ''}<div class="lu"><dt>Seu lucro${r.pct == null ? '' : ` (${String(r.pct).replace('.', ',')}% do custo)`}</dt><dd>+ ${brl(r.lucro)}</dd></div></dl><p>No Pix, a loja dá 5% de desconto: o cliente paga ${brl(pix)} e ${sobra >= 0 ? `seu lucro fica ${brl(sobra)}` : `você perde ${brl(-sobra)}`}.</p>` : '<p>Preencha quanto pagou e quanto quer ganhar. O preço de venda aparece aqui.</p>';
  $('k-usar').hidden = !r; $('k-ok').disabled = !r || !(r.preco > 0) || !$('k-prod').value;
}

/* ---------- planilha (.xlsx sem biblioteca) ---------- */
const NI = 'não informado';
function planilha(tudo) {
  const b = ler(), c = contas(b, tudo ? '' : mes);
  const data = k => { const [y, m, d] = k.split('-').map(Number); return { v: Date.UTC(y, m - 1, d) / 864e5 + 25569, s: 2 }; };
  const hora = h => { const [a, m] = h.split(':').map(Number); return { v: (a * 60 + m) / 1440, s: 3 }; };
  const din = v => v == null ? NI : { v: cent(v), s: 1 }, T = t => ({ t, s: 4 });
  const vendas = [['Data', 'Horário', 'Item', 'Tipo', 'Quantidade', 'Preço de cada', 'Total', 'Custo de cada', 'Lucro', 'Pagamento', 'Cliente', 'Observação'].map(T)];
  c.vendas.forEach(v => v.itens.forEach(i => vendas.push([data(v.dia), hora(v.hora), i.n, TIPOS[i.t], { v: i.q }, din(i.p), din(totItem(i)), din(i.c), din(i.c == null ? null : totItem(i) - i.q * i.c), v.pag, v.cliente, v.obs])));
  const nao = [['Data', 'Horário', 'Situação', 'Item', 'Quantidade', 'Preço de cada', 'Total', 'Cliente', 'Observação'].map(T)];
  b.vendas.filter(v => !vendeu(v) && v.dia.startsWith(tudo ? '' : mes)).sort(ordem).forEach(v => v.itens.forEach(i => nao.push([data(v.dia), hora(v.hora), SITS[v.sit], i.n, { v: i.q }, din(i.p), din(totItem(i)), v.cliente, v.obs])));
  const ent = [['Data', 'Horário', 'Produto', 'Quantidade', 'Custo de cada', 'Total', 'Observação'].map(T)];
  c.entradas.forEach(({ dia, hora: h, item: i, obs }) => ent.push([data(dia), hora(h), i.n, { v: i.q }, din(i.c), din(i.c == null ? null : i.q * i.c), obs]));
  const desp = [['Data', 'Horário', 'Despesa', 'Valor', 'Descrição'].map(T)];
  c.despesas.forEach(g => desp.push([data(g.dia), hora(g.hora), g.tipo, din(g.v), g.obs]));
  const res = [[T('Período'), tudo ? 'Tudo' : nomeMes(mes)], [T('Vendido'), din(c.vendido)], [T(c.semCusto ? 'Lucro (só itens com custo informado)' : 'Lucro nas vendas'), din(c.semLucro ? null : c.lucro)], [T('Itens vendidos sem custo'), { v: c.semCusto }], [T('Gasto comprando produtos'), din(c.compras)], [T('Despesas'), din(c.gastos)], [T('Lucro depois das despesas'), din(c.semLucro ? null : c.resultado)], [T('Sobrou no caixa'), din(c.saldo)], [], ['Item', 'Entrou', 'Saiu', 'Vendido', 'Lucro'].map(T)];
  c.itens.forEach(i => res.push([i.n, { v: i.entrou }, { v: i.saiu }, din(i.vendido), !i.saiu ? '' : din(i.comCusto ? i.lucro : null)]));
  baixar(`almap-vendas-${tudo ? 'tudo' : mes}.xlsx`, xlsx([['Vendas', vendas, [12, 10, 32, 13, 12, 14, 14, 14, 14, 18, 20, 30]], ['Não vendidos', nao, [12, 10, 18, 32, 12, 14, 14, 20, 30]], ['Entradas', ent, [12, 10, 32, 12, 14, 14, 30]], ['Despesas', desp, [12, 10, 18, 14, 40]], ['Resumo', res, [38, 16, 10, 14, 14]]]), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  toast('Planilha baixada');
}
function xlsx(abas) {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006/';
  const txt = t => esc(String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, ''));
  const cel = (x, r, k) => { const ref = String.fromCharCode(65 + k) + (r + 1); if (x === '' || x == null) return ''; if (typeof x === 'string') x = { t: x }; const s = x.s ? ` s="${x.s}"` : ''; return 't' in x ? `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${txt(x.t)}</t></is></c>` : `<c r="${ref}"${s}><v>${x.v}</v></c>`; };
  const arq = {
    '[Content_Types].xml': `${X}<Types xmlns="${PK}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${abas.map((a, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="${PK}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${X}<workbook xmlns="${NS}" xmlns:r="${R}"><sheets>${abas.map((a, i) => `<sheet name="${a[0]}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${PK}relationships">${abas.map((a, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${abas.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
    /* estilos: 1 dinheiro, 2 data, 3 hora, 4 título */
    'xl/styles.xml': `${X}<styleSheet xmlns="${NS}"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;R$&quot;\\ #,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5">${[[0, 0], [164, 0], [165, 0], [20, 0], [0, 1]].map(([n, f]) => `<xf numFmtId="${n}" fontId="${f}" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>`).join('')}</cellXfs></styleSheet>`
  };
  abas.forEach(([, linhas, larg], i) => { arq[`xl/worksheets/sheet${i + 1}.xml`] = `${X}<worksheet xmlns="${NS}"><cols>${larg.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${linhas.map((l, r) => `<row r="${r + 1}">${l.map((x, k) => cel(x, r, k)).join('')}</row>`).join('')}</sheetData></worksheet>`; });
  return zip(arq);
}
/* zip simples, sem compressão */
function zip(arq) {
  const enc = new TextEncoder(), partes = [], indice = []; let pos = 0, n = 0;
  const crc = u => { let c = ~0; for (const x of u) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; };
  const cab = (assin, campos) => { const u = new Uint8Array(campos.reduce((s, [t]) => s + t, 4)), d = new DataView(u.buffer); d.setUint32(0, assin, true); let p = 4; campos.forEach(([t, v]) => { t === 2 ? d.setUint16(p, v, true) : d.setUint32(p, v, true); p += t; }); return u; };
  for (const [nome, texto] of Object.entries(arq)) {
    const nm = enc.encode(nome), u = enc.encode(texto), comum = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x21], [4, crc(u)], [4, u.length], [4, u.length], [2, nm.length], [2, 0]];
    const c = cab(0x04034b50, comum); partes.push(c, nm, u);
    indice.push(cab(0x02014b50, [[2, 20], ...comum, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]), nm);
    pos += c.length + nm.length + u.length; n++;
  }
  const tam = indice.reduce((s, x) => s + x.length, 0), tudo = [...partes, ...indice, cab(0x06054b50, [[2, 0], [2, 0], [2, n], [2, n], [4, tam], [4, pos], [2, 0]])];
  const r = new Uint8Array(tudo.reduce((s, x) => s + x.length, 0)); let p = 0; tudo.forEach(x => { r.set(x, p); p += x.length; }); return r;
}

/* ---------- cliques ---------- */
function marcar(t, perto = t) { perto.parentElement.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); }
function atualizarMes() { if ($('v-agenda')) $('v-agenda').innerHTML = htmlAgenda(); else redesenhar(); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-v]'); if (!t || t.disabled) return;
  const [a, ...resto] = t.dataset.v.split(':'), x = resto.join(':');
  const volta = () => document.querySelector(`[data-v="${a}:${x}"]`)?.focus({ preventScroll: true });
  if (a === 'mes') { andar(+x); atualizarMes(); volta(); }
  else if (a === 'hoje') { dia = hoje(); mes = dia.slice(0, 7); atualizarMes(); }
  else if (a === 'semana') { dia = maisDias(dia, 7 * x); mes = dia.slice(0, 7); atualizarMes(); volta(); }
  else if (a === 'ver') { modo = x; atualizarMes(); volta(); }
  else if (a === 'dia') { dia = x; mes = x.slice(0, 7); atualizarMes(); volta(); }
  else if (a === 'sit') { F.sit = x; marcar(t); }
  else if (a === 'venda') abrirVenda(null, x);
  else if (a === 'editar') abrirVenda(x);
  else if (a === 'entrada') abrirEntrada();
  else if (a === 'editar-entrada') abrirEntrada(x);
  else if (a === 'despesa') abrirDespesa();
  else if (a === 'editar-despesa') abrirDespesa(x);
  else if (a === 'tipo') { F.tipo = x; marcar(t); }
  else if (a === 'fechar') { mes = x; irAba('fechamento'); }
  else if (a === 'relatorio') { t.disabled = true; relatorio(x === 'enviar').catch(() => toast('Não deu para gerar o relatório. Tente de novo')).finally(() => { t.disabled = false; }); }
  else if (a === 'vendi') venderJa(x);
  else if (a === 'custos') abrirCustos();
  else if (a === 'calculadora') abrirCalculadora();
  else if (a === 'modo') { if (C.modo !== x) { C.modo = x; $('k-lucro').value = ''; } contaTela(); $('k-lucro').focus(); }
  else if (a === 'mais') { lerVenda(); F.itens.push(itemVazio()); redesenharForm(desenharVenda); $('v-i' + (F.itens.length - 1)).focus(); }
  else if (a === 'tirar') { lerVenda(); F.itens.splice(+x, 1); redesenharForm(desenharVenda); }
  else if (a === 'pag') { F.pag = F.pag === x ? '' : x; marcar(F.pag ? t : null, t); }
  else if (a === 'excluir') { const r = F, k = r.itens ? 'vendas' : r.item ? 'entradas' : 'despesas'; modal(r.itens ? 'Excluir registro?' : r.item ? 'Excluir entrada?' : 'Excluir despesa?', `O registro de ${dataBR(r.dia)} às ${r.hora} sai da agenda e do caixa.`, () => { if (mudar(b => { b[k] = b[k].filter(v => v.id !== r.id); })) { fecharEditor(); toast('Registro excluído'); redesenhar(); } }, 'Excluir'); }
  else if (a === 'planilha') planilha(x === 'tudo');
  else if (a === 'copia') { baixar(`almap-caixa-${hoje()}.json`, JSON.stringify(ler(), null, 1), 'application/json'); toast('Cópia baixada'); }
});

/* botão "Vendi" da lista de produtos: lança 1 unidade agora, com o preço e o custo do cadastro */
function venderJa(id) {
  const p = ctx.dados().produtos.find(x => String(x.id) === String(id)); if (!p) return;
  const n = estoqueDe(id);
  modal(n != null && n < 1 ? 'Produto esgotado. Lançar mesmo assim?' : 'Lançar venda?', `1x ${p.n} por ${brl(p.p)}, agora.${n > 0 ? ` Depois desta venda, a quantidade fica em ${n - 1}.` : ' A venda vai para a agenda e o caixa.'}`, () => {
    const i = itemVazio(); escolher(i, 'p:' + p.id); i.p = +p.p || 0;
    if (mudar(b => { b.vendas.push({ id: novoId(), sit: 'v', dia: hoje(), hora: agora(), itens: [i], pag: '', cliente: '', obs: '' }); })) { dia = hoje(); mes = dia.slice(0, 7); redesenhar(); toast(n > 0 ? `Venda lançada. Quantidade agora: ${n - 1}` : 'Venda lançada na agenda'); }
  }, 'Vendi');
}
const estoqueDe = id => ler().estoque[id] ?? null;
const textoEstoque = id => { const n = estoqueDe(id); return n < 0 ? `Quantidade ${n}, confira` : n === 0 ? 'Esgotado' : plural(n, 'disponível', 'disponíveis'); };
const seloEstoque = id => { const n = estoqueDe(id); return n == null ? '' : `<small class="v-est${n < 1 ? ' zero' : n < 3 ? ' pouco' : ''}">${textoEstoque(id)}</small>`; };
const guardarEstoque = (id, n) => mudar(b => { if (n == null) delete b.estoque[id]; else b.estoque[id] = n; });
const custoDe = id => campo(ler().custos['p:' + id]);
const guardarCusto = (id, c) => mudar(b => { if (c == null) delete b.custos['p:' + id]; else b.custos['p:' + id] = c; });

/* maior número de produto já usado aqui, para um produto novo não herdar vendas de um excluído */
function maiorProduto() {
  const b = ler(), ids = [...b.vendas.flatMap(v => v.itens), ...b.entradas.map(e => e.item)].filter(i => i.t === 'p').map(i => +i.ref);
  Object.keys(b.custos).forEach(k => { if (k[0] === 'p') ids.push(+k.slice(2)); });
  Object.keys(b.estoque).forEach(k => ids.push(+k));
  return ids.reduce((m, n) => Math.max(m, n || 0), 0);
}
const botaoCalculadora = () => `<button class="btn ghost" data-v="calculadora">${CALC}Calculadora de preço</button>`;
return { secaoAgenda, secaoFechamento, botaoCalculadora, telaCaixa, telaFechamento, maiorProduto, estoqueDe, seloEstoque, guardarEstoque, custoDe, guardarCusto, valor };
};
