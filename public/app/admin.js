/* Almap Acessórios — painel administrativo.
   Edita produtos, serviços da assistência, banners e dados da loja.
   O rascunho fica salvo neste aparelho; "Publicar" gera o arquivo dados.js que vai junto com o site. */
(function () {
'use strict';

const PADRAO = window.ALMAP_PADRAO, art = window.ALMAP_ART;
const CATS = PADRAO.cats, MARCAS = PADRAO.marcas;
const ARTES = [['case', 'Capa'], ['film', 'Película'], ['buds', 'Fone sem fio'], ['head', 'Headphone'], ['speaker', 'Caixa de som'], ['charger', 'Carregador'], ['cable', 'Cabo'], ['power', 'Power bank'], ['watch', 'Smartwatch'], ['stand', 'Suporte']];
/* Senha do painel: desligada por enquanto, a pedido do Marcelo (ligar no fim, trocando para true). */
const SENHA_ATIVA = false;
const K_DADOS = 'almap.admin.dados', K_SENHA = 'almap.admin.senha', K_SESSAO = 'almap.admin.sessao';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
/* aceita 89,90 · 89.90 · 1.234,56 */
const num = v => { const t = String(v), n = parseFloat(t.includes(',') || /^\s*\d{1,3}(\.\d{3})+\s*$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t); return isFinite(n) ? Math.round(n * 100) / 100 : 0; };
const fmt = v => (+v || 0) ? String(+v).replace('.', ',') : '';
/* telefone brasileiro: guarda só números com 55 na frente; mostra como (11) 98765-4321 */
const soDDD = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); if (d.length > 11 && d.startsWith('0')) d = d.replace(/^0+/, ''); return d.slice(0, 11); };
const fmtTel = v => { const d = soDDD(v); if (!d) return ''; if (d.length <= 2) return '(' + d; const a = d.slice(0, 2), r = d.slice(2); if (r.length <= 4) return `(${a}) ${r}`; const n = r.length === 9 ? 5 : 4; return `(${a}) ${r.slice(0, n)}${r.length > n || r.length >= 8 ? '-' : ''}${r.slice(n)}`; };
function mascaraTel(inp) {
  inp.addEventListener('keydown', e => { if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !/\d/.test(e.key)) e.preventDefault(); });
  inp.addEventListener('input', () => { inp.value = fmtTel(inp.value); });
  inp.value = fmtTel(inp.value);
}
const clone = o => JSON.parse(JSON.stringify(o));
const svg = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  plus: svg('<path d="M12 5v14M5 12h14"/>', 2), edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  copy: svg('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
  del: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'), close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  up: svg('<path d="m6 15 6-6 6 6"/>'), down: svg('<path d="m6 9 6 6 6-6"/>'), eye: svg('<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'), ok: svg('<path d="m5 12 5 5 9-10"/>', 2), warn: svg('<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>'),
  img: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m3 17 5-4 4 3 3-2 6 4"/>')
};

/* ---------- dados ---------- */
/* o que está no site: o dados.js publicado, ou a última vez que você marcou como publicado neste aparelho */
const publicado = (() => {
  let site = window.ALMAP_DADOS || null, marca = null;
  try { marca = JSON.parse(localStorage.getItem('almap.admin.publicado') || 'null'); } catch (e) {}
  const x = site && (!marca || (site.atualizado || '') >= (marca.atualizado || '')) ? site : marca;
  return x ? clone(x) : null;
})();
const base = () => clone(publicado || { loja: PADRAO.loja, produtos: PADRAO.produtos, servicos: PADRAO.servicos, slides: PADRAO.slides });
let D;
try { D = JSON.parse(localStorage.getItem(K_DADOS) || 'null'); } catch (e) { D = null; }
if (!D || !Array.isArray(D.produtos)) D = base();
D.loja = { ...PADRAO.loja, ...(D.loja || {}) }; D.servicos = D.servicos || []; D.slides = D.slides || [];
D.produtos.forEach(p => { p.m = p.m || ['Universal']; p.cores = p.cores && p.cores.length ? p.cores : [['#1d1f1e', '#1e9bff', '']]; });

const limpo = () => ({ versao: 1, atualizado: D.atualizado || new Date().toISOString(), loja: D.loja, produtos: D.produtos, servicos: D.servicos, slides: D.slides });
const miolo = x => JSON.stringify({ loja: { ...PADRAO.loja, ...(x.loja || {}) }, produtos: x.produtos, servicos: x.servicos || [], slides: x.slides || [] });
const pendente = () => miolo(limpo()) !== miolo(base());
function salvar(msg) {
  D.atualizado = new Date().toISOString();
  try { localStorage.setItem(K_DADOS, JSON.stringify(limpo())); }
  catch (e) { modal('Sem espaço no aparelho', 'As fotos ocupam bastante espaço. Use fotos menores ou remova algumas para continuar salvando.'); return false; }
  $('pend').hidden = !pendente();
  if (msg) toast(msg);
  return true;
}

/* ---------- utilidades de tela ---------- */
let tt; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }
let onOk = null;
function modal(t, p, ok, okLabel) { $('mt').textContent = t; $('mp').textContent = p; onOk = ok || null; $('mok').textContent = okLabel || 'Entendi'; $('mno').hidden = !ok; $('modal').classList.add('on'); setTimeout(() => $('mok').focus(), 50); }
$('mok').onclick = () => { $('modal').classList.remove('on'); const f = onOk; onOk = null; f && f(); };
$('mno').onclick = () => { $('modal').classList.remove('on'); onOk = null; };
$('modal').onclick = e => { if (e.target.id === 'modal') { $('modal').classList.remove('on'); onOk = null; } };
const catName = k => (CATS.find(c => c.k === k) || {}).n || 'Sem categoria';
const thumb = p => p.foto ? `<img class="foto" src="${esc(p.foto)}" alt="">` : art(p.a || (CATS.find(c => c.k === p.c) || {}).a || 'case', p.cores && p.cores[0]);
const sw = (id, on, label) => `<label class="sw-t"><input type="checkbox" ${id} ${on ? 'checked' : ''}><i></i>${label ? `<span>${label}</span>` : ''}</label>`;

/* reduz a foto para caber no aparelho e carregar rápido na loja */
function lerFoto(file, max = 720) {
  return new Promise((ok, erro) => {
    if (!file || !/^image\//.test(file.type)) { erro(new Error('tipo')); return; }
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height)), w = Math.round(im.width * s), h = Math.round(im.height * s);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h); ok(cv.toDataURL('image/jpeg', .82)); };
      im.onerror = erro; im.src = r.result; };
    r.onerror = erro; r.readAsDataURL(file);
  });
}

/* arte do banner: guarda maior que a foto comum, mas com limite de peso para caber no aparelho */
function lerArte(file, maxL, maxA, limite) {
  return new Promise((ok, erro) => {
    if (!file || !/^image\//.test(file.type)) { erro(new Error('tipo')); return; }
    const url = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(url); erro(new Error('imagem')); };
    im.onload = () => {
      let s = Math.min(1, maxL / im.width, maxA / im.height), q = .86, src;
      const cv = document.createElement('canvas'), cx = cv.getContext('2d');
      const pintar = () => { cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cx.fillStyle = '#02050A'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); };
      /* aparelhos que não geram WebP devolvem PNG: nesse caso usa JPEG */
      const gerar = () => { const w = cv.toDataURL('image/webp', q); return w.startsWith('data:image/webp') ? w : cv.toDataURL('image/jpeg', q); };
      pintar(); src = gerar();
      while (src.length > limite && s > .1) { if (q > .6) q -= .08; else { s *= .85; pintar(); } src = gerar(); }
      URL.revokeObjectURL(url); ok({ src, l: im.width, a: im.height });
    };
    im.src = url;
  });
}

/* ---------- senha ----------
   Protege o painel neste aparelho. A senha fica guardada só como código (hash). */
async function hash(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('almap:' + t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function telaEntrar() {
  const novo = !localStorage.getItem(K_SENHA);
  $('entrar').hidden = false; $('painel').hidden = true;
  $('e-tit').textContent = novo ? 'Crie a senha do painel' : 'Painel da loja';
  $('e-sub').textContent = novo ? 'É o primeiro acesso neste aparelho. Escolha uma senha com pelo menos 6 caracteres.' : 'Digite a senha do painel para continuar.';
  $('e-novo').hidden = !novo; $('e-s2').required = novo; $('e-btn').textContent = novo ? 'Criar senha e entrar' : 'Entrar';
  $('e-s1').autocomplete = novo ? 'new-password' : 'current-password';
  setTimeout(() => $('e-s1').focus(), 50);
  $('fentrar').onsubmit = async e => {
    e.preventDefault();
    const s1 = $('e-s1').value, h = await hash(s1);
    if (novo) {
      if (s1 !== $('e-s2').value) { toast('As senhas não são iguais'); return; }
      localStorage.setItem(K_SENHA, h);
    } else if (h !== localStorage.getItem(K_SENHA)) { toast('Senha incorreta'); $('e-s1').select(); return; }
    sessionStorage.setItem(K_SESSAO, h); $('e-s1').value = $('e-s2').value = ''; abrirPainel();
  };
}
$('sair').onclick = () => { sessionStorage.removeItem(K_SESSAO); telaEntrar(); };

/* ---------- navegação ---------- */
let aba = 'resumo';
function abrirPainel() { $('entrar').hidden = true; $('painel').hidden = false; $('pend').hidden = !pendente(); irAba((location.hash.slice(2) || 'resumo')); }
function irAba(t) {
  if (!TELAS[t]) t = 'resumo'; aba = t;
  if (location.hash !== '#/' + t) history.replaceState(null, '', '#/' + t);
  document.querySelectorAll('#anav button').forEach(b => b.classList.toggle('on', b.dataset.tab === (t === 'fechamento' ? 'caixa' : t)));
  TELAS[t](); scrollTo(0, 0);
}
const head = (t, d, acoes = '') => `<header class="a-head"><div><h1>${t}</h1>${d ? `<p>${d}</p>` : ''}</div>${acoes ? `<div class="a-acts">${acoes}</div>` : ''}</header>`;

/* ---------- resumo ---------- */
function telaResumo() {
  const P = D.produtos, at = P.filter(p => p.ativo !== false), of = at.filter(p => +p.o > +p.p);
  const avisos = [];
  if (!D.loja.whatsapp) avisos.push(['O WhatsApp da loja não está preenchido. Sem ele, os pedidos e orçamentos não chegam até você.', 'loja']);
  if (!D.loja.instagram) avisos.push(['O Instagram da loja não está preenchido.', 'loja']);
  const semFoto = at.filter(p => !p.foto).length;
  if (semFoto) avisos.push([`${semFoto} ${semFoto === 1 ? 'produto ativo ainda usa' : 'produtos ativos ainda usam'} ilustração no lugar da foto.`, 'produtos']);
  const zerados = at.filter(p => { const n = V.estoqueDe(p.id); return n != null && n < 1; }).length;
  if (zerados) avisos.push([`${zerados} ${zerados === 1 ? 'produto está esgotado, mas continua' : 'produtos estão esgotados, mas continuam'} aparecendo na loja.`, 'produtos']);
  if (pendente()) avisos.unshift(['Você tem alterações que ainda não foram publicadas no site.', 'publicar']);
  const tile = (n, l, t) => `<button class="a-tile" data-tab="${t}"><b>${n}</b><span>${l}</span></button>`;
  $('amain').innerHTML = head('Olá, lojista', 'Tudo o que aparece na loja Almap se edita por aqui.') + `
<div class="a-tiles">${tile(at.length, at.length === 1 ? 'produto à venda' : 'produtos à venda', 'produtos')}${tile(of.length, of.length === 1 ? 'produto em oferta' : 'produtos em oferta', 'produtos')}
${tile(D.servicos.filter(s => s.ativo !== false).length, 'serviços de assistência', 'servicos')}${tile(D.slides.length, D.slides.length === 1 ? 'banner na capa' : 'banners na capa', 'banners')}</div>
${V.secaoAgenda()}
${V.secaoFechamento()}
<section class="a-sec"><h2>Pendências</h2>${avisos.length ? `<ul class="a-avisos">${avisos.map(([t, a]) => `<li><i>${I.warn}</i><span>${esc(t)}</span><button class="btn ghost sm" data-tab="${a}">Resolver</button></li>`).join('')}</ul>` : `<p class="a-ok">${I.ok} Tudo certo. A loja está publicada e completa.</p>`}</section>
<section class="a-sec"><h2>Atalhos</h2><div class="a-atalhos"><button class="btn acc" data-novo-prod>${I.plus}Novo produto</button>${V.botaoCalculadora()}<button class="btn ghost" data-tab="banners">Trocar banners</button><button class="btn ghost" data-previa>${I.eye}Ver prévia na loja</button></div></section>
<p class="a-nota">Última alteração: ${D.atualizado ? new Date(D.atualizado).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'nenhuma ainda'}${publicado && publicado.atualizado ? ' · publicado em ' + new Date(publicado.atualizado).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : ''}</p>`;
}

/* ---------- produtos ---------- */
let PF = { q: '', cat: '' };
function telaProdutos() {
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const l = D.produtos.filter(p => (!PF.cat || p.c === PF.cat) && (!PF.q || norm(p.n + ' ' + p.s).includes(norm(PF.q))));
  $('amain').innerHTML = head('Produtos', `${D.produtos.length} cadastrados · ${D.produtos.filter(p => p.ativo !== false).length} aparecendo na loja`, `<button class="btn acc sm" data-novo-prod>${I.plus}Novo produto</button>`) + `
<div class="a-bar"><label class="search solo">${I.search}<input id="pq" placeholder="Buscar produto" value="${esc(PF.q)}" autocomplete="off"></label>
<div class="sel"><select id="pcat" aria-label="Categoria"><option value="">Todas as categorias</option>${CATS.map(c => `<option value="${c.k}" ${PF.cat === c.k ? 'selected' : ''}>${esc(c.n)}</option>`).join('')}</select></div></div>
<div class="a-list" id="plist">${l.length ? l.map(p => `<div class="a-row ${p.ativo === false ? 'off' : ''}">
<button class="a-th" data-ed-prod="${p.id}" aria-label="Editar ${esc(p.n)}">${thumb(p)}</button>
<button class="a-inf" data-ed-prod="${p.id}"><b>${esc(p.n)}</b><small>${esc(catName(p.c))}${p.top ? ' · Mais vendido' : ''}${p.ativo === false ? ' · Escondido' : ''}</small>${V.seloEstoque(p.id)}</button>
<div class="a-pr"><b>${brl(p.p)}</b>${+p.o > +p.p ? `<s>${brl(p.o)}</s>` : ''}</div>
${sw(`data-ativo="${p.id}" aria-label="Mostrar na loja"`, p.ativo !== false)}
<div class="a-ic"><button class="btn acc v-vendi" data-v="vendi:${p.id}" aria-label="Lançar venda de ${esc(p.n)}">Vendi</button><button class="ib" data-ed-prod="${p.id}" aria-label="Editar">${I.edit}</button><button class="ib" data-dup="${p.id}" aria-label="Duplicar">${I.copy}</button><button class="ib" data-del-prod="${p.id}" aria-label="Excluir">${I.del}</button></div></div>`).join('') : '<p class="a-vazio">Nenhum produto encontrado.</p>'}</div>`;
  $('pq').oninput = e => { PF.q = e.target.value; const pos = e.target.selectionStart; telaProdutos(); $('pq').focus(); $('pq').setSelectionRange(pos, pos); };
  $('pcat').onchange = e => { PF.cat = e.target.value; telaProdutos(); };
}
const P_ = id => D.produtos.find(p => String(p.id) === String(id));
const novoId = () => D.produtos.reduce((m, p) => Math.max(m, +p.id || 0), V.maiorProduto()) + 1;

let ED = null; // item em edição (cópia)
let custoTxt = '', qtdTxt = ''; // custo e quantidade digitados: ficam fora do produto, porque o dados.js é público
function abrirEditor(html) { if (html != null) $('editor').innerHTML = html; $('editor').classList.add('on'); $('veu').classList.add('on'); document.body.classList.add('lock'); setTimeout(() => $('editor').querySelector('input,textarea')?.focus(), 80); }
function fecharEditor() { $('editor').classList.remove('on'); $('veu').classList.remove('on'); document.body.classList.remove('lock'); ED = null; }
const edHead = t => `<div class="gh"><b>${t}</b><button class="ib" data-fechar aria-label="Fechar">${I.close}</button></div>`;

function editarProduto(id) {
  const p = id ? P_(id) : null;
  const c0 = CATS[0];
  ED = p ? clone(p) : { id: novoId(), n: '', s: '', c: c0.k, a: c0.a, m: ['Universal'], p: 0, v: 0, d: 0, cores: [[c0.c[0], c0.c[1], '']], novo: true };
  custoTxt = p ? V.custoDe(p.id) : ''; qtdTxt = p ? String(V.estoqueDe(p.id) ?? '') : '';
  desenharProduto();
  abrirEditor();
}
function desenharProduto() {
  const p = ED;
  $('editor').innerHTML = edHead(p.novo ? 'Novo produto' : 'Editar produto') + `<form class="f a-form" id="fprod">
<div class="a-foto"><div class="a-prev" id="pprev">${thumb(p)}</div><div><b>Foto do produto</b><p class="hint">Quadrada fica melhor. Sem foto, a loja mostra a ilustração.</p>
<div class="a-fbtn"><label class="btn ghost sm">${I.img}${p.foto ? 'Trocar foto' : 'Enviar foto'}<input type="file" accept="image/*" id="pfoto" hidden></label>${p.foto ? '<button type="button" class="btn link" data-semfoto>Remover foto</button>' : ''}</div></div></div>
<label for="pn">Nome</label><input id="pn" required maxlength="80" value="${esc(p.n)}" placeholder="Ex.: Capa MagSafe Silicone">
<label for="ps">Frase curta</label><input id="ps" maxlength="90" value="${esc(p.s)}" placeholder="Ex.: Toque macio, ímã forte">
<div class="two"><div><label for="pc">Categoria</label><div class="sel"><select id="pc">${CATS.map(c => `<option value="${c.k}" ${p.c === c.k ? 'selected' : ''}>${esc(c.n)}</option>`).join('')}</select></div></div>
<div><label for="pa">Ilustração</label><div class="sel"><select id="pa">${ARTES.map(([k, n]) => `<option value="${k}" ${p.a === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div></div>
<div class="two"><div><label for="pp">Preço (R$)</label><input id="pp" inputmode="decimal" required value="${fmt(p.p)}" placeholder="89,90"></div>
<div><label for="po">Preço antigo (R$)</label><input id="po" inputmode="decimal" value="${fmt(p.o)}" placeholder="Opcional, para oferta"></div></div>
<p class="hint" id="pdesc"></p>
<div class="two"><div><label for="pqtd">Quantidade disponível</label><input id="pqtd" inputmode="numeric" value="${esc(qtdTxt)}" placeholder="Ex.: 10"></div>
<div><label for="pcusto">Quanto você pagou (R$)</label><input id="pcusto" inputmode="decimal" value="${esc(custoTxt)}" placeholder="Opcional"></div></div>
<p class="hint">A quantidade diminui sozinha a cada venda lançada. Os dois campos ficam só neste aparelho e não aparecem na loja.</p>
<label>Compatível com</label><div class="chips" id="pm">${MARCAS.map(m => `<button type="button" class="${p.m.includes(m) ? 'on' : ''}" data-pm="${m}">${m}</button>`).join('')}</div>
<label>Cores</label><div class="a-cores" id="pcores">${p.cores.map((c, i) => `<div class="a-cor"><input type="color" value="${esc(c[0])}" data-cor-hex="${i}" aria-label="Cor ${i + 1}"><input value="${esc(c[2] || '')}" data-cor-nome="${i}" placeholder="Nome da cor" maxlength="24">${p.cores.length > 1 ? `<button type="button" class="ib" data-cor-del="${i}" aria-label="Remover cor">${I.close}</button>` : ''}</div>`).join('')}
<button type="button" class="btn ghost sm" data-cor-add>${I.plus}Adicionar cor</button></div>
<div class="a-sws">${sw('id="ptop"', p.top, 'Mostrar em "Mais vendidos"')}${sw('id="pnovo"', (+p.d || 0) <= 7, 'Mostrar em "Lançamentos" primeiro')}${sw('id="pativo"', p.ativo !== false, 'Aparecer na loja')}</div>
<div class="a-ft">${p.novo ? '' : `<button type="button" class="btn ghost" data-del-prod="${p.id}">Excluir</button>`}<button class="btn pri" type="submit">${p.novo ? 'Cadastrar produto' : 'Salvar alterações'}</button></div></form>`;
  ligarProduto();
}
function lerFormProduto() {
  const p = ED;
  p.n = $('pn').value.trim(); p.s = $('ps').value.trim(); p.c = $('pc').value; p.a = $('pa').value;
  custoTxt = $('pcusto').value.trim(); qtdTxt = $('pqtd').value.trim();
  p.p = num($('pp').value); const o = num($('po').value); if (o > p.p) p.o = o; else delete p.o;
  if ($('ptop').checked) p.top = 1; else delete p.top;
  p.d = $('pnovo').checked ? Math.min(+p.d || 0, 7) : Math.max(+p.d || 0, 30);
  if ($('pativo').checked) delete p.ativo; else p.ativo = false;
  document.querySelectorAll('[data-cor-hex]').forEach(i => { const c = p.cores[+i.dataset.corHex]; c[0] = i.value; });
  document.querySelectorAll('[data-cor-nome]').forEach(i => { const c = p.cores[+i.dataset.corNome]; c[2] = i.value.trim(); });
}
function ligarProduto() {
  const desc = () => { const p = num($('pp').value), o = num($('po').value); $('pdesc').textContent = o > p && p > 0 ? `Oferta: ${Math.round((1 - p / o) * 100)}% de desconto. No Pix sai por ${brl(p * .95)}.` : p ? `No Pix sai por ${brl(p * .95)} · ou 10x de ${brl(p / 10)}.` : ''; };
  $('pp').oninput = $('po').oninput = desc; desc();
  $('pc').onchange = () => { const c = CATS.find(x => x.k === $('pc').value); if (c && !ED.foto) { $('pa').value = c.a; ED.a = c.a; $('pprev').innerHTML = thumb(ED); } };
  $('pa').onchange = () => { ED.a = $('pa').value; $('pprev').innerHTML = thumb(ED); };
  $('pfoto').onchange = async e => { lerFormProduto(); try { ED.foto = await lerFoto(e.target.files[0]); desenharProduto(); } catch (x) { toast('Não foi possível ler esta imagem'); } };
  $('fprod').onsubmit = e => {
    e.preventDefault(); lerFormProduto(); const p = ED;
    if (!p.n) { toast('Escreva o nome do produto'); $('pn').focus(); return; }
    if (!(p.p > 0)) { toast('Informe o preço'); $('pp').focus(); return; }
    const qtdAntes = String(V.estoqueDe(p.id) ?? '');
    if (qtdTxt !== qtdAntes && !/^\d{0,5}$/.test(qtdTxt)) { toast('Confira a quantidade'); $('pqtd').focus(); return; }
    const custo = V.valor(custoTxt);
    if (custoTxt && custo == null) { toast('Confira quanto você pagou'); $('pcusto').focus(); return; }
    if (!p.m.length) p.m = ['Universal'];
    const eraNovo = p.novo; delete p.novo;
    const i = D.produtos.findIndex(x => String(x.id) === String(p.id));
    const antes = i >= 0 ? D.produtos[i] : null;
    if (i >= 0) D.produtos[i] = p; else D.produtos.unshift(p);
    if (!salvar(eraNovo ? 'Produto cadastrado' : 'Alterações salvas')) { if (antes) D.produtos[i] = antes; else D.produtos.shift(); return; }
    if (custoTxt !== V.custoDe(p.id)) V.guardarCusto(p.id, custo);
    if (qtdTxt !== qtdAntes) V.guardarEstoque(p.id, qtdTxt === '' ? null : +qtdTxt);
    fecharEditor(); telaProdutos();
  };
}

/* ---------- serviços da assistência ---------- */
function telaServicos() {
  $('amain').innerHTML = head('Assistência técnica', 'Serviços, preços "a partir de" e prazos que aparecem na página de assistência.', `<button class="btn acc sm" data-novo-serv>${I.plus}Novo serviço</button>`) + `
<div class="a-list">${D.servicos.map((s, i) => `<div class="a-row ${s.ativo === false ? 'off' : ''}"><button class="a-inf" data-ed-serv="${i}"><b>${esc(s.n)}</b><small>${esc(s.d)} · ${esc(s.t)}</small></button>
<div class="a-pr"><b>${+s.p ? brl(s.p) : 'Grátis'}</b>${+s.p ? '<small>a partir de</small>' : ''}</div>${sw(`data-serv-ativo="${i}" aria-label="Mostrar na loja"`, s.ativo !== false)}
<div class="a-ic"><button class="ib" data-mover="servicos:${i}:-1" aria-label="Subir" ${i ? '' : 'disabled'}>${I.up}</button><button class="ib" data-mover="servicos:${i}:1" aria-label="Descer" ${i < D.servicos.length - 1 ? '' : 'disabled'}>${I.down}</button><button class="ib" data-ed-serv="${i}" aria-label="Editar">${I.edit}</button></div></div>`).join('') || '<p class="a-vazio">Nenhum serviço cadastrado.</p>'}</div>`;
}
function editarServico(i) {
  const novo = i == null, s = novo ? { k: '', n: '', d: '', p: 0, t: '' } : clone(D.servicos[i]);
  abrirEditor(edHead(novo ? 'Novo serviço' : 'Editar serviço') + `<form class="f a-form" id="fserv">
<label for="sn">Nome do serviço</label><input id="sn" required maxlength="60" value="${esc(s.n)}" placeholder="Ex.: Troca de tela">
<label for="sd">Descrição</label><textarea id="sd" maxlength="140" placeholder="O que está incluído">${esc(s.d)}</textarea>
<div class="two"><div><label for="sp">A partir de (R$)</label><input id="sp" inputmode="decimal" value="${fmt(s.p)}" placeholder="0 = grátis"></div>
<div><label for="st">Prazo</label><input id="st" maxlength="30" value="${esc(s.t)}" placeholder="Ex.: em até 1 h"></div></div>
<div class="a-ft">${novo ? '' : `<button type="button" class="btn ghost" data-del-serv="${i}">Excluir</button>`}<button class="btn pri" type="submit">${novo ? 'Cadastrar serviço' : 'Salvar alterações'}</button></div></form>`);
  $('fserv').onsubmit = e => {
    e.preventDefault();
    s.n = $('sn').value.trim(); s.d = $('sd').value.trim(); s.p = num($('sp').value); s.t = $('st').value.trim();
    if (!s.n) { toast('Escreva o nome do serviço'); return; }
    if (!s.k) { let k = s.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'servico'; let n = k, j = 2; while (D.servicos.some(x => x.k === n)) n = k + '-' + j++; s.k = n; }
    if (novo) D.servicos.push(s); else D.servicos[i] = s;
    salvar(novo ? 'Serviço cadastrado' : 'Alterações salvas'); fecharEditor(); telaServicos();
  };
}

/* ---------- banners ---------- */
function acaoBanner(s) { return s.open ? 'produto:' + s.open : s.loja ? 'loja:' + s.loja : 'go:' + (s.go || 'assistencia'); }
function nomeAcao(s) { const a = acaoBanner(s), [t, v] = a.split(':'); const pr = P_(v); return t === 'produto' ? 'Abre: ' + (pr ? pr.n + (pr.ativo === false ? ' (escondido da loja!)' : '') : 'produto removido') : t === 'loja' ? 'Abre: ' + (v === 'todas' ? 'todos os produtos' : catName(v)) : 'Abre: assistência técnica'; }
function telaBanners() {
  $('amain').innerHTML = head('Banners da capa', 'Os destaques que giram no topo da página inicial. Use de 1 a 5.', D.slides.length < 5 ? `<button class="btn acc sm" data-novo-banner>${I.plus}Novo banner</button>` : '') + `
<div class="a-bans">${D.slides.map((s, i) => `<article class="a-ban"><div class="a-ban-art">${s.modo === 'larga' && s.larga ? `<img class="arte" src="${esc(s.larga)}" alt="">` : s.foto ? `<img class="foto" src="${esc(s.foto)}" alt="">` : art(s.a, s.c)}</div>
<div class="a-ban-txt">${s.k ? `<span class="kick">${esc(s.k)}</span>` : ''}<h3>${esc(s.t || 'Arte sem título')}</h3><p>${esc(s.d)}</p><small>${s.cta ? esc(s.cta) + ' · ' : ''}${esc(nomeAcao(s))}</small></div>
<div class="a-ic"><button class="ib" data-mover="slides:${i}:-1" aria-label="Subir" ${i ? '' : 'disabled'}>${I.up}</button><button class="ib" data-mover="slides:${i}:1" aria-label="Descer" ${i < D.slides.length - 1 ? '' : 'disabled'}>${I.down}</button><button class="btn acc sm" data-ed-banner="${i}">${I.edit}Editar</button><button class="ib" data-del-banner="${i}" aria-label="Excluir" ${D.slides.length > 1 ? '' : 'disabled'}>${I.del}</button></div></article>`).join('')}</div>`;
}
function editarBanner(i) {
  const novo = i == null; ED = novo ? { k: 'Novidade', t: '', d: '', cta: 'Ver mais', loja: 'todas', a: 'buds', c: ['#f1f2ef', '#1fb5a8'] } : clone(D.slides[i]); ED.__i = i;
  desenharBanner();
}
const ARTE = { larga: { l: 1650, a: 700, peso: 340000 }, alta: { l: 900, a: 1320, peso: 220000 } };
function lerFormBanner() {
  const s = ED; s.k = $('bk').value.trim(); s.t = $('bt').value.trim(); s.d = $('bd').value.trim(); s.cta = $('bcta').value.trim();
  const [t, v] = $('bac').value.split(':'); delete s.open; delete s.loja; delete s.go; if (t === 'produto') s.open = +v || v; else if (t === 'loja') s.loja = v; else s.go = v;
  if ($('ba')) { s.a = $('ba').value; s.c = [$('bc0').value, $('bc1').value]; }
}
function desenharBanner() {
  const s = ED, novo = s.__i == null, acao = acaoBanner(s), larga = s.modo === 'larga', rolagem = $('fban') ? $('fban').scrollTop : 0;
  const opts = [['go:assistencia', 'Página de assistência técnica'], ['loja:todas', 'Todos os produtos'], ['loja:ofertas', 'Ofertas'], ...CATS.map(c => ['loja:' + c.k, 'Categoria: ' + c.n]), ...D.produtos.filter(p => p.ativo !== false).map(p => ['produto:' + p.id, 'Produto: ' + p.n])];
  const arte = (k, tit, dica) => `<div class="a-arte"><b>${tit}</b><p class="hint">${dica}</p>${s.__av && s.__av[k] ? `<p class="hint aviso" role="status">${s.__av[k]}</p>` : ''}
<div class="a-fbtn"><label class="btn ${s[k] ? 'ghost' : 'acc'} sm">${I.img}${s[k] ? 'Trocar arte' : 'Enviar arte'}<input type="file" accept="image/*" data-arte="${k}" hidden></label>${s[k] && k === 'alta' ? '<button type="button" class="btn link" data-semfoto-b="alta">Remover</button>' : ''}</div></div>`;
  const imagem = larga
    ? arte('larga', 'Arte do computador', 'Tamanho ideal: 1650 de largura por 700 de altura, com uma folga nas beiradas.') + arte('alta', 'Arte do celular (opcional)', 'Tamanho ideal: 900 de largura por 1320 de altura. Sem ela, o celular mostra a arte do computador inteira, só que menor.')
    : `<div class="a-foto"><div class="a-prev dark" id="bprev">${s.foto ? `<img class="foto" src="${esc(s.foto)}" alt="">` : art(s.a, s.c)}</div><div><b>Imagem</b><p class="hint">Foto quadrada, de 900 por 900, ou uma ilustração.</p>
<div class="a-fbtn"><label class="btn ghost sm">${I.img}${s.foto ? 'Trocar foto' : 'Enviar foto'}<input type="file" accept="image/*" id="bfoto" hidden></label>${s.foto ? '<button type="button" class="btn link" data-semfoto-b="foto">Remover foto</button>' : ''}</div></div></div>
${s.foto ? '' : `<div class="two"><div><label for="ba">Ilustração</label><div class="sel"><select id="ba">${ARTES.map(([k, n]) => `<option value="${k}" ${s.a === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
<div><label>Cores</label><div class="a-cor"><input type="color" id="bc0" value="${esc(s.c[0])}" aria-label="Cor principal"><input type="color" id="bc1" value="${esc(s.c[1])}" aria-label="Cor de destaque"></div></div></div>`}`;
  abrirEditor(edHead(novo ? 'Novo banner' : 'Editar banner') + `<form class="f a-form" id="fban">
<div class="a-ver" aria-hidden="true"><figure class="pc-v"><div class="a-tela"><iframe id="bv-pc" data-l="1320" tabindex="-1" title="Prévia no computador"></iframe></div><figcaption>No computador</figcaption></figure><figure class="cel-v"><div class="a-tela"><iframe id="bv-cel" data-l="354" tabindex="-1" title="Prévia no celular"></iframe></div><figcaption>No celular</figcaption></figure></div>
<fieldset class="a-modo" aria-label="Formato do banner">
<label><input type="radio" name="bmodo" value="" ${larga ? '' : 'checked'}><svg viewBox="0 0 120 52" aria-hidden="true"><rect width="120" height="52" rx="7" fill="currentColor" opacity=".25"/><path d="M12 17h38M12 25h28" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="12" y="33" width="20" height="8" rx="4" fill="currentColor"/><rect x="72" y="9" width="34" height="34" rx="6" fill="currentColor"/></svg>Imagem ao lado do texto</label>
<label><input type="radio" name="bmodo" value="larga" ${larga ? 'checked' : ''}><svg viewBox="0 0 120 52" aria-hidden="true"><rect width="120" height="52" rx="7" fill="currentColor" opacity=".7"/><circle cx="92" cy="16" r="6" fill="#fff" opacity=".6"/><path d="m0 46 34-24 24 17 20-13 42 22" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/></svg>Arte cobrindo o banner todo</label></fieldset>
${imagem}
${larga ? '<p class="hint">Se a sua arte já tem texto, deixe os campos abaixo em branco.</p>' : ''}
<label for="bk">Etiqueta pequena</label><input id="bk" maxlength="24" value="${esc(s.k)}" placeholder="Ex.: Novo, Oferta">
<label for="bt">Título (letras grandes)</label><input id="bt" ${larga ? '' : 'required'} maxlength="60" value="${esc(s.t)}" placeholder="Ex.: Som que acompanha você.">
<label for="bd">Frase</label><textarea id="bd" maxlength="140">${esc(s.d)}</textarea>
<div class="two"><div><label for="bcta">Texto do botão</label><input id="bcta" ${larga ? '' : 'required'} maxlength="24" value="${esc(s.cta)}" placeholder="Ex.: Conhecer"></div>
<div><label for="bac">Ao tocar no ${larga ? 'banner' : 'botão'}</label><div class="sel"><select id="bac">${opts.map(([v, n]) => `<option value="${esc(v)}" ${v === acao ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div></div></div>
<div class="a-ft">${novo ? '' : `<button type="button" class="btn ghost" data-del-banner="${s.__i}" ${D.slides.length > 1 ? '' : 'disabled'}>Excluir</button>`}<button class="btn pri" type="submit">${novo ? 'Adicionar banner' : 'Salvar alterações'}</button></div></form>`);
  const f = $('fban'); f.scrollTop = rolagem;
  ligarVer(s);
  f.oninput = e => { if (e.target.type === 'file' || e.target.name === 'bmodo') return; lerFormBanner(); if ($('ba')) $('bprev').innerHTML = art(s.a, s.c); verBanner(s); };
  f.querySelectorAll('[name=bmodo]').forEach(r => r.onchange = () => {
    lerFormBanner(); if (r.value) s.modo = r.value; else delete s.modo;
    /* banner novo ainda sem título: não deixa os textos prontos por cima da arte */
    if (novo && r.value && !s.t && s.k === 'Novidade' && s.cta === 'Ver mais') s.k = s.cta = '';
    else if (novo && !r.value && !s.k && !s.cta) { s.k = 'Novidade'; s.cta = 'Ver mais'; }
    desenharBanner();
  });
  if ($('bfoto')) $('bfoto').onchange = async e => { lerFormBanner(); try { const x = await lerFoto(e.target.files[0], 900); if (ED !== s) return; lerFormBanner(); s.foto = x; desenharBanner(); } catch (x) { toast('Não foi possível ler esta imagem'); } };
  f.querySelectorAll('[data-arte]').forEach(inp => inp.onchange = async () => {
    const k = inp.dataset.arte, m = ARTE[k], tinha = s.larga; let x;
    try { x = await lerArte(inp.files[0], m.l, m.a, m.peso); } catch (y) { toast('Não foi possível ler esta imagem'); return; }
    if (ED !== s) return;
    lerFormBanner(); s[k] = x.src; const prop = (x.l / x.a) / (m.l / m.a), av = [];
    if (prop < .92 || prop > 1.08) av.push(`Sua imagem tem ${x.l} por ${x.a}. Ela aparece inteira, e as sobras ganham um fundo desfocado.`);
    if (x.l < m.l * .6) av.push('A imagem é pequena e pode ficar embaçada.');
    s.__av = { ...(s.__av || {}), [k]: av.join(' ') };
    if (k === 'larga' && tinha && s.alta) s.__av.alta = 'Você trocou a arte do computador. Troque ou remova esta também.';
    if (k === 'alta' && !av.length) s.__av.alta = '';
    desenharBanner();
  });
  f.onsubmit = e => {
    e.preventDefault(); lerFormBanner();
    if (larga && !s.larga) { toast('Envie a arte do computador'); return; }
    if (!larga && !s.t) { toast('Escreva o título'); return; }
    const i = s.__i, x = clone(s), antes = D.slides; delete x.__i; delete x.__av;
    if (larga) delete x.foto; else { delete x.larga; delete x.alta; }
    D.slides = i == null ? [...antes, x] : antes.map((y, j) => j === i ? x : y);
    if (!salvar(i == null ? 'Banner adicionado' : 'Alterações salvas')) { D.slides = antes; return; }
    fecharEditor(); telaBanners();
  };
}
/* mostra o banner como ele fica na loja, com o mesmo desenho e o mesmo CSS, em tamanho reduzido */
function ligarVer(s) {
  const css = [...document.querySelectorAll('link[rel=stylesheet]')].filter(l => !/admin\.css|vendas\.css/.test(l.href)).map(l => `<link rel="stylesheet" href="${esc(l.href)}">`).join('');
  ['bv-pc', 'bv-cel'].forEach(id => {
    const q = $(id); q.style.width = q.dataset.l + 'px';
    q.onload = () => { if (ED === s) verBanner(s); };
    q.srcdoc = `<!DOCTYPE html><html lang="pt-BR"><head>${css}<style>html,body{min-height:0;overflow:hidden}.hero{margin:0!important;border-radius:0}*,*::before,*::after{animation:none!important;transition:none!important}</style></head><body><div class="hero"><div class="slides"></div></div></body></html>`;
  });
}
function verBanner(s) {
  ['bv-pc', 'bv-cel'].forEach(id => {
    const q = $(id), doc = q && q.contentDocument, alvo = doc && doc.querySelector('.slides'); if (!alvo) return;
    alvo.innerHTML = window.ALMAP_SLIDE(s, true);
    const medir = () => { const a = doc.querySelector('.hero').offsetHeight, z = q.parentElement.clientWidth / +q.dataset.l; q.style.height = a + 'px'; q.style.transform = `scale(${z})`; q.parentElement.style.height = Math.round(a * z) + 'px'; };
    medir(); alvo.querySelectorAll('img').forEach(im => { if (!im.complete) im.onload = medir; });
  });
}

/* ---------- dados da loja ---------- */
function telaLoja() {
  const L = D.loja;
  $('amain').innerHTML = head('Dados da loja', 'Contatos, redes sociais e regras de frete e parcelamento.') + `
<form class="f a-form a-panel" id="floja">
<label for="ln">Nome da loja</label><input id="ln" maxlength="60" value="${esc(L.nome)}">
<label for="lw">WhatsApp</label><input id="lw" type="tel" inputmode="numeric" autocomplete="tel-national" value="${esc(fmtTel(L.whatsapp))}" placeholder="(11) 98765-4321"><p class="hint">Os pedidos do carrinho e os orçamentos da assistência abrem direto nesta conversa.</p>
<div class="two"><div><label for="li">Instagram</label><input id="li" value="${esc(L.instagram)}" placeholder="@almapacessorios"></div>
<div><label for="lf">Facebook (link da página)</label><input id="lf" inputmode="url" value="${esc(L.facebook)}" placeholder="https://facebook.com/..."></div></div>
<div class="two"><div><label for="lfg">Frete grátis acima de (R$)</label><input id="lfg" inputmode="decimal" value="${fmt(L.freteGratis)}"></div>
<div><label for="lpa">Parcelas sem juros</label><div class="sel"><select id="lpa">${[1, 2, 3, 4, 5, 6, 8, 10, 12].map(n => `<option ${+L.parcelas === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div></div>
<div class="a-ft"><button class="btn pri" type="submit">Salvar dados da loja</button></div></form>`;
  mascaraTel($('lw'));
  $('floja').onsubmit = e => {
    e.preventDefault();
    const d = soDDD($('lw').value), w = d ? '55' + d : '';
    if (d && (d.length < 10 || d.length > 11)) { toast('Confira o WhatsApp: DDD + número'); $('lw').focus(); return; }
    let f = $('lf').value.trim(); if (f && !/^https?:\/\//i.test(f)) f = 'https://' + f;
    Object.assign(L, { nome: $('ln').value.trim() || 'Almap Acessórios', whatsapp: w, instagram: $('li').value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, ''), facebook: f, freteGratis: num($('lfg').value), parcelas: +$('lpa').value });
    salvar('Dados da loja salvos'); telaLoja();
  };
}

/* ---------- publicar ---------- */
function baixar(nome, texto, tipo) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function telaPublicar() {
  const pend = pendente(), kb = Math.round(new Blob([JSON.stringify(limpo())]).size / 1024);
  $('amain').innerHTML = head('Publicar no site', 'Suas alterações ficam salvas neste aparelho até você publicar.') + `
<div class="a-pub"><div class="a-estado ${pend ? 'pend' : ''}"><i>${pend ? I.warn : I.ok}</i><div><b>${pend ? 'Há alterações não publicadas' : 'O site está em dia com o painel'}</b><span>${pend ? 'Veja a prévia e, se estiver tudo certo, publique.' : 'Nada novo para publicar.'}</span></div></div>
<ol class="a-passos"><li><b>Confira a prévia</b><p>Abre a loja com as suas alterações. Só você vê, neste aparelho.</p><button class="btn ghost sm" data-previa>${I.eye}Ver prévia na loja</button></li>
<li><b>Baixe o arquivo de dados</b><p>Gera o arquivo <code>dados.js</code> (${kb} KB) com tudo o que está no painel.</p><button class="btn acc sm" data-baixar>Baixar dados.js</button></li>
<li><b>Envie para o site</b><p>No Cloudflare, abra o projeto <b>almap</b>, crie um novo envio (New deployment) com a pasta do site e troque o <code>dados.js</code> antigo pelo que você baixou. Em 1 minuto a loja mostra as mudanças.</p><button class="btn ghost sm" data-ja-enviei>Já enviei, marcar como publicado</button></li></ol></div>
<section class="a-sec"><h2>Cópia de segurança</h2><p class="a-nota">Guarde uma cópia ou leve o painel para outro aparelho.</p>
<div class="a-atalhos"><button class="btn ghost sm" data-backup>Baixar cópia</button><label class="btn ghost sm">Restaurar cópia<input type="file" accept=".json,application/json" id="restaurar" hidden></label></div></section>
<section class="a-sec"><h2>Desfazer</h2><div class="a-atalhos">${pend ? '<button class="btn ghost sm" data-descartar>Descartar alterações não publicadas</button>' : ''}<button class="btn ghost sm" data-exemplos>Voltar aos produtos de exemplo</button>${SENHA_ATIVA ? '<button class="btn ghost sm" data-trocar-senha>Trocar senha do painel</button>' : ''}</div></section>`;
  $('restaurar').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const x = JSON.parse(r.result); if (!Array.isArray(x.produtos)) throw 0; modal('Restaurar cópia?', `A cópia tem ${x.produtos.length} produtos e vai substituir o que está no painel agora.`, () => { D = { ...base(), ...x }; salvar('Cópia restaurada'); telaPublicar(); }, 'Restaurar'); } catch (y) { toast('Este arquivo não é uma cópia do painel'); } }; r.readAsText(f); };
}
function gerarDadosJs() {
  const d = limpo();
  return '/* Dados publicados pelo painel administrativo da Almap (admin.html). Gerado em ' + new Date().toLocaleString('pt-BR') + '.\n   Não edite à mão: use o painel e baixe um novo arquivo. */\nwindow.ALMAP_DADOS = ' + JSON.stringify(d) + ';\n';
}

function mudarPreco(id, preco) {
  const p = P_(id); if (!p) return false;
  const antes = { p: p.p, o: p.o }; p.p = preco; if (!(+p.o > preco)) delete p.o;
  if (salvar()) return true;
  p.p = antes.p; if (antes.o != null) p.o = antes.o; return false;
}
/* agenda de vendas, caixa e calculadora: ver vendas.js (os dados ficam fora do dados.js) */
const V = window.ALMAP_VENDAS({ $, esc, brl, svg, I, head, toast, modal, abrirEditor, fecharEditor, edHead, baixar, dados: () => D, mudarPreco, irAba, redesenhar: () => TELAS[aba]() });

const TELAS = { resumo: telaResumo, caixa: V.telaCaixa, fechamento: V.telaFechamento, produtos: telaProdutos, servicos: telaServicos, banners: telaBanners, loja: telaLoja, publicar: telaPublicar };

/* ---------- cliques ---------- */
document.addEventListener('click', e => {
  if (e.target.id === 'veu') { fecharEditor(); return; }
  const t = e.target.closest('button,[data-tab]'); if (!t || t.disabled) return; const d = t.dataset;
  if (d.tab) { irAba(d.tab); return; }
  if ('fechar' in d) { fecharEditor(); return; }
  if ('novoProd' in d) { editarProduto(null); return; }
  if (d.edProd) { editarProduto(d.edProd); return; }
  if (d.dup) { const p = clone(P_(d.dup)); p.id = novoId(); p.n += ' (cópia)'; p.ativo = false; D.produtos.splice(D.produtos.indexOf(P_(d.dup)) + 1, 0, p); salvar('Cópia criada, escondida da loja'); telaProdutos(); return; }
  if (d.delProd) { const p = P_(d.delProd); modal('Excluir produto?', `"${p.n}" sai da loja e do painel. Se quiser só tirar da loja por um tempo, use o botão "Aparecer na loja".`, () => { D.produtos = D.produtos.filter(x => x !== p); D.slides.forEach(s => { if (String(s.open) === String(p.id)) { delete s.open; s.loja = p.c; } }); salvar('Produto excluído'); fecharEditor(); telaProdutos(); }, 'Excluir'); return; }
  if (d.pm) { const m = d.pm; ED.m = ED.m.includes(m) ? ED.m.filter(x => x !== m) : [...ED.m.filter(x => m === 'Universal' ? false : x !== 'Universal'), m]; t.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', ED.m.includes(b.dataset.pm))); return; }
  if ('corAdd' in d) { lerFormProduto(); const c = CATS.find(x => x.k === ED.c) || CATS[0]; ED.cores.push(['#1d1f1e', c.c[1], '']); desenharProduto(); return; }
  if (d.corDel) { lerFormProduto(); ED.cores.splice(+d.corDel, 1); desenharProduto(); return; }
  if ('semfoto' in d) { lerFormProduto(); delete ED.foto; desenharProduto(); return; }
  if (d.semfotoB) { lerFormBanner(); delete ED[d.semfotoB]; delete ED.__av; desenharBanner(); return; }
  if ('novoServ' in d) { editarServico(null); return; }
  if (d.edServ) { editarServico(+d.edServ); return; }
  if (d.delServ) { const s = D.servicos[+d.delServ]; modal('Excluir serviço?', `"${s.n}" sai da página de assistência.`, () => { D.servicos.splice(+d.delServ, 1); salvar('Serviço excluído'); fecharEditor(); telaServicos(); }, 'Excluir'); return; }
  if ('novoBanner' in d) { editarBanner(null); return; }
  if (d.edBanner) { editarBanner(+d.edBanner); return; }
  if (d.delBanner) { modal('Excluir banner?', 'Ele deixa de aparecer na capa da loja.', () => { D.slides.splice(+d.delBanner, 1); salvar('Banner excluído'); fecharEditor(); telaBanners(); }, 'Excluir'); return; }
  if (d.mover) { const [k, i, dd] = d.mover.split(':'), a = D[k], j = +i + +dd; [a[+i], a[j]] = [a[j], a[+i]]; salvar(); TELAS[aba](); return; }
  if ('previa' in d) { if (!salvar()) return; localStorage.setItem('almap.previa', '1'); window.open('./#/inicio', '_blank'); return; }
  if ('baixar' in d) { baixar('dados.js', gerarDadosJs(), 'text/javascript'); toast('Arquivo dados.js baixado'); return; }
  if ('jaEnviei' in d) { modal('Marcar como publicado?', 'Faça isso só depois de enviar o novo dados.js para o site. Depois, abra a loja e confira.', () => { localStorage.setItem('almap.admin.publicado', JSON.stringify(limpo())); localStorage.removeItem('almap.previa'); toast('Marcado como publicado'); location.reload(); }, 'Marcar'); return; }
  if ('backup' in d) { baixar('almap-painel-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(limpo(), null, 1), 'application/json'); return; }
  if ('descartar' in d) { modal('Descartar alterações?', 'O painel volta a ficar igual ao que está publicado no site.', () => { D = base(); localStorage.removeItem(K_DADOS); localStorage.removeItem('almap.previa'); $('pend').hidden = true; toast('Alterações descartadas'); telaPublicar(); }, 'Descartar'); return; }
  if ('exemplos' in d) { modal('Voltar aos exemplos?', 'Todos os produtos, serviços e banners do painel voltam a ser os de exemplo. Os dados da loja (contatos) ficam como estão.', () => { const L = D.loja; D = clone({ loja: L, produtos: PADRAO.produtos, servicos: PADRAO.servicos, slides: PADRAO.slides }); salvar('Exemplos restaurados'); telaPublicar(); }, 'Voltar aos exemplos'); return; }
  if ('trocarSenha' in d) { modal('Trocar senha?', 'Você vai sair do painel e criar uma senha nova neste aparelho.', () => { localStorage.removeItem(K_SENHA); sessionStorage.removeItem(K_SESSAO); telaEntrar(); }, 'Trocar senha'); return; }
});
document.addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.ativo) { const p = P_(d.ativo); if (e.target.checked) delete p.ativo; else p.ativo = false; salvar(e.target.checked ? 'Produto aparece na loja' : 'Produto escondido da loja'); telaProdutos(); }
  if (d.servAtivo) { const s = D.servicos[+d.servAtivo]; if (e.target.checked) delete s.ativo; else s.ativo = false; salvar(e.target.checked ? 'Serviço aparece na loja' : 'Serviço escondido da loja'); telaServicos(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('modal').classList.contains('on')) $('mno').click(); else fecharEditor(); } });
addEventListener('hashchange', () => { if (!$('painel').hidden) irAba(location.hash.slice(2)); });

const s = sessionStorage.getItem(K_SESSAO);
$('sair').hidden = !SENHA_ATIVA;
if (!SENHA_ATIVA || (s && s === localStorage.getItem(K_SENHA))) abrirPainel(); else telaEntrar();
})();
