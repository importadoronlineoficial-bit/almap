/* Almap Acessórios — app de amostra da loja (eletrônicos, acessórios para celular e assistência técnica).
   Estrutura baseada no app da Importador Online. Os produtos são de exemplo e ficam no próprio arquivo;
   carrinho e favoritos ficam guardados no aparelho. */
(function () {
'use strict';

/* ---------- dados da loja: troque aqui ---------- */
const LOJA = {
  nome: 'Almap Acessórios',
  instagram: '',   // ex.: 'almapacessorios' (sem @)
  facebook: '',    // oculto: página invadida. Quando recuperar, use 'https://www.facebook.com/almap.acessorios'
  whatsapp: '5527999884971',    // ex.: '5511999999999' (DDI + DDD + número)
  endereco: 'R. Padre Simão Civalero, 96, Centro, São Gabriel da Palha, ES, 29780-000',
  freteGratis: 199,
  parcelas: 10
};
const VERSAO = '0.4.0';

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const svg = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

/* ---------- ilustrações dos produtos (sem foto) ---------- */
let uid = 0;
function art(kind, c = ['#1d1f1e', '#1e9bff']) {
  const id = 'a' + (uid++), [m, a] = c;
  const defs = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<radialGradient id="r${id}" cx=".3" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  const k = {
    case: `<g transform="rotate(-10 100 100)"><rect x="56" y="18" width="88" height="166" rx="22" fill="${m}"/><rect x="56" y="18" width="88" height="166" rx="22" fill="url(#g${id})"/>
<rect x="66" y="30" width="40" height="42" rx="12" fill="#000" fill-opacity=".28"/><circle cx="78" cy="42" r="7.5" fill="#0d0f0e"/><circle cx="78" cy="61" r="7.5" fill="#0d0f0e"/><circle cx="96" cy="51" r="7.5" fill="#0d0f0e"/>
<circle cx="78" cy="42" r="3" fill="${a}" fill-opacity=".55"/><circle cx="78" cy="61" r="3" fill="${a}" fill-opacity=".55"/><circle cx="96" cy="51" r="3" fill="${a}" fill-opacity=".55"/>
<circle cx="100" cy="122" r="15" fill="none" stroke="${a}" stroke-opacity=".7" stroke-width="2.5"/><rect x="56" y="18" width="88" height="166" rx="22" fill="none" stroke="#fff" stroke-opacity=".25"/></g>`,
    film: `<g transform="rotate(-8 100 100)"><rect x="66" y="26" width="84" height="156" rx="20" fill="${m}" fill-opacity=".9"/><rect x="50" y="18" width="84" height="156" rx="20" fill="#e9f4ff" fill-opacity=".55" stroke="#fff" stroke-width="2"/>
<path d="M62 60 108 24M62 96 128 40" stroke="#fff" stroke-width="7" stroke-opacity=".7" stroke-linecap="round"/><rect x="82" y="26" width="20" height="6" rx="3" fill="#0d0f0e" fill-opacity=".35"/><rect x="50" y="18" width="84" height="156" rx="20" fill="url(#r${id})"/></g>`,
    buds: `<g transform="rotate(-14 74 92)"><rect x="61" y="52" width="26" height="36" rx="13" fill="#f3f4f2"/><rect x="61" y="52" width="26" height="36" rx="13" fill="url(#g${id})"/><rect x="67" y="80" width="12" height="40" rx="6" fill="#e6e8e4"/><circle cx="74" cy="66" r="5" fill="#0d0f0e" fill-opacity=".8"/></g>
<g transform="rotate(14 126 92)"><rect x="113" y="52" width="26" height="36" rx="13" fill="#f3f4f2"/><rect x="113" y="52" width="26" height="36" rx="13" fill="url(#g${id})"/><rect x="119" y="80" width="12" height="40" rx="6" fill="#e6e8e4"/><circle cx="126" cy="66" r="5" fill="#0d0f0e" fill-opacity=".8"/></g>
<rect x="36" y="100" width="128" height="76" rx="34" fill="${m}"/><rect x="36" y="100" width="128" height="76" rx="34" fill="url(#g${id})"/><path d="M40 122h120" stroke="#000" stroke-opacity=".14" stroke-width="2"/><rect x="36" y="100" width="128" height="76" rx="34" fill="none" stroke="#000" stroke-opacity=".08"/>
<circle cx="100" cy="152" r="3" fill="${a}"/>`,
    head: `<path d="M48 118V96a52 52 0 0 1 104 0v22" fill="none" stroke="${m}" stroke-width="12" stroke-linecap="round"/><path d="M48 118V96a52 52 0 0 1 104 0v22" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>
<rect x="30" y="106" width="40" height="66" rx="18" fill="${m}"/><rect x="130" y="106" width="40" height="66" rx="18" fill="${m}"/><rect x="30" y="106" width="40" height="66" rx="18" fill="url(#g${id})"/><rect x="130" y="106" width="40" height="66" rx="18" fill="url(#g${id})"/>
<rect x="62" y="114" width="10" height="50" rx="5" fill="${a}"/><rect x="128" y="114" width="10" height="50" rx="5" fill="${a}"/>`,
    charger: `<rect x="58" y="66" width="84" height="98" rx="20" fill="${m}"/><rect x="58" y="66" width="84" height="98" rx="20" fill="url(#g${id})"/><rect x="80" y="40" width="8" height="28" rx="3" fill="#9aa09d"/><rect x="112" y="40" width="8" height="28" rx="3" fill="#9aa09d"/>
<rect x="86" y="134" width="28" height="10" rx="5" fill="#0d0f0e" fill-opacity=".75"/><text x="100" y="114" text-anchor="middle" font-family="Geist,system-ui" font-weight="700" font-size="20" fill="${a}">20W</text>`,
    cable: `<path d="M48 150c-10-40 30-58 56-42s50 2 44-30-48-34-58-10" fill="none" stroke="${m}" stroke-width="9" stroke-linecap="round"/><path d="M48 150c-10-40 30-58 56-42s50 2 44-30-48-34-58-10" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/>
<rect x="36" y="146" width="24" height="34" rx="7" fill="#dfe2df"/><rect x="42" y="176" width="12" height="12" rx="3" fill="#a9ada9"/><rect x="78" y="44" width="34" height="22" rx="7" fill="#dfe2df" transform="rotate(-30 95 55)"/><circle cx="48" cy="156" r="3" fill="${a}"/>`,
    watch: `<rect x="74" y="16" width="52" height="56" rx="14" fill="${m}"/><rect x="74" y="128" width="52" height="56" rx="14" fill="${m}"/><rect x="58" y="52" width="84" height="96" rx="26" fill="#1a1c1b"/><rect x="58" y="52" width="84" height="96" rx="26" fill="url(#g${id})"/>
<rect x="66" y="60" width="68" height="80" rx="19" fill="#0a0b0a"/><circle cx="100" cy="100" r="22" fill="none" stroke="${a}" stroke-width="6" stroke-dasharray="100 140" stroke-linecap="round" transform="rotate(-90 100 100)"/><circle cx="100" cy="100" r="13" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5"/><rect x="142" y="84" width="6" height="18" rx="3" fill="#2b2e2c"/>`,
    power: `<g transform="rotate(-12 100 100)"><rect x="56" y="28" width="88" height="148" rx="20" fill="${m}"/><rect x="56" y="28" width="88" height="148" rx="20" fill="url(#g${id})"/>
<circle cx="86" cy="150" r="3.5" fill="${a}"/><circle cx="96" cy="150" r="3.5" fill="${a}"/><circle cx="106" cy="150" r="3.5" fill="${a}"/><circle cx="116" cy="150" r="3.5" fill="#fff" fill-opacity=".3"/>
<text x="100" y="98" text-anchor="middle" font-family="Geist,system-ui" font-weight="700" font-size="17" fill="#fff" fill-opacity=".85">10000</text><text x="100" y="114" text-anchor="middle" font-family="Geist Mono,monospace" font-size="9" fill="#fff" fill-opacity=".55">mAh</text></g>`,
    speaker: `<rect x="62" y="28" width="76" height="148" rx="38" fill="${m}"/><rect x="62" y="28" width="76" height="148" rx="38" fill="url(#g${id})"/>
<g fill="#000" fill-opacity=".28">${Array.from({ length: 9 }, (x, r) => Array.from({ length: 5 }, (y, cc) => `<circle cx="${80 + cc * 10}" cy="${60 + r * 10}" r="2.4"/>`).join('')).join('')}</g><rect x="84" y="150" width="32" height="8" rx="4" fill="${a}"/>`,
    stand: `<path d="M62 178h76" stroke="${m}" stroke-width="10" stroke-linecap="round"/><path d="M100 178 120 110" stroke="${m}" stroke-width="10" stroke-linecap="round"/><g transform="rotate(14 110 80)"><rect x="80" y="22" width="62" height="118" rx="14" fill="#151716"/><rect x="85" y="28" width="52" height="106" rx="10" fill="${a}" fill-opacity=".85"/><rect x="85" y="28" width="52" height="106" rx="10" fill="url(#r${id})"/></g>`
  }[kind] || '';
  return `<svg class="art-svg" viewBox="0 0 200 200" aria-hidden="true">${defs}${k}</svg>`;
}

/* ---------- catálogo de exemplo ---------- */
const CATS = [
  { k: 'capas', n: 'Capas e películas', a: 'case', c: ['#2f3b35', '#1e9bff'] },
  { k: 'audio', n: 'Fones e áudio', a: 'buds', c: ['#f1f2ef', '#1fb5a8'] },
  { k: 'energia', n: 'Carregadores e cabos', a: 'charger', c: ['#f4f5f2', '#0d0f0e'] },
  { k: 'smart', n: 'Smartwatches', a: 'watch', c: ['#c9cfc9', '#1e9bff'] },
  { k: 'power', n: 'Power banks', a: 'power', c: ['#1d2120', '#1e9bff'] },
  { k: 'acess', n: 'Suportes e mais', a: 'stand', c: ['#2a2d2c', '#1fb5a8'] }
];
const DEPTS = [...CATS.map(c => ({ k: c.k, n: c.n })), { k: 'ofertas', n: 'Ofertas' }, { k: 'novo', n: 'Lançamentos' }];
const MARCAS = ['iPhone', 'Samsung', 'Motorola', 'Xiaomi', 'Universal'];
const P = [
  { id: 1, n: 'Capa MagSafe Silicone', s: 'Toque macio, ímã forte', c: 'capas', a: 'case', m: ['iPhone'], p: 89.9, o: 129.9, v: 412, top: 1, d: 12, cores: [['#2f3b35', '#1e9bff', 'Musgo'], ['#e7e2da', '#0d0f0e', 'Areia'], ['#16181a', '#1fb5a8', 'Grafite'], ['#c64a32', '#f4f5f2', 'Terracota']] },
  { id: 2, n: 'Fone Bluetooth Air Pro', s: 'Cancelamento de ruído ativo', c: 'audio', a: 'buds', m: ['Universal'], p: 249.9, o: 329.9, v: 388, top: 1, d: 3, cores: [['#f1f2ef', '#1fb5a8', 'Branco'], ['#1b1d1c', '#1e9bff', 'Preto']] },
  { id: 3, n: 'Carregador Turbo USB-C 20W', s: 'Carga rápida PD 3.0', c: 'energia', a: 'charger', m: ['iPhone', 'Samsung', 'Motorola', 'Xiaomi'], p: 79.9, v: 530, top: 1, d: 30, cores: [['#f4f5f2', '#0d0f0e', 'Branco'], ['#1b1d1c', '#1e9bff', 'Preto']] },
  { id: 4, n: 'Smartwatch Pulse S2', s: 'Tela AMOLED, GPS e 7 dias de bateria', c: 'smart', a: 'watch', m: ['Universal'], p: 399.9, o: 499.9, v: 214, top: 1, d: 6, cores: [['#c9cfc9', '#1e9bff', 'Névoa'], ['#1b1d1c', '#1fb5a8', 'Meia-noite'], ['#d8b9a4', '#c64a32', 'Rosé']] },
  { id: 5, n: 'Película 3D Vidro Temperado', s: 'Cobertura total, borda curva', c: 'capas', a: 'film', m: ['iPhone', 'Samsung', 'Motorola', 'Xiaomi'], p: 39.9, v: 801, top: 1, d: 40, cores: [['#1c1e1d', '#1e9bff', 'Borda preta']] },
  { id: 6, n: 'Power Bank Slim 10.000 mAh', s: 'Duas saídas, carga rápida', c: 'power', a: 'power', m: ['Universal'], p: 149.9, o: 179.9, v: 266, top: 1, d: 9, cores: [['#1d2120', '#1e9bff', 'Grafite'], ['#e8e6df', '#1fb5a8', 'Gelo']] },
  { id: 7, n: 'Cabo USB-C Trançado 2 m', s: 'Nylon reforçado, 60W', c: 'energia', a: 'cable', m: ['Samsung', 'Motorola', 'Xiaomi', 'iPhone'], p: 49.9, v: 344, d: 20, cores: [['#2b2e2c', '#1e9bff', 'Grafite'], ['#c64a32', '#f4f5f2', 'Terracota']] },
  { id: 8, n: 'Headphone Studio Wave', s: 'Over-ear, 40 h de bateria', c: 'audio', a: 'head', m: ['Universal'], p: 329.9, v: 97, d: 1, cores: [['#2a2d2c', '#1e9bff', 'Grafite'], ['#e7e2da', '#c64a32', 'Areia']] },
  { id: 9, n: 'Caixa de Som Pocket', s: 'À prova d’água IPX7', c: 'audio', a: 'speaker', m: ['Universal'], p: 189.9, o: 229.9, v: 158, d: 2, cores: [['#1f5f57', '#1e9bff', 'Petróleo'], ['#1b1d1c', '#1fb5a8', 'Preto']] },
  { id: 10, n: 'Capa Antichoque Clear', s: 'Transparente, cantos reforçados', c: 'capas', a: 'case', m: ['Samsung', 'Motorola', 'Xiaomi'], p: 59.9, v: 290, d: 15, cores: [['#cfd8d6', '#1fb5a8', 'Transparente'], ['#16181a', '#1e9bff', 'Fumê']] },
  { id: 11, n: 'Suporte de Mesa Articulado', s: 'Alumínio, ajuste de altura', c: 'acess', a: 'stand', m: ['Universal'], p: 69.9, v: 120, d: 4, cores: [['#2a2d2c', '#1fb5a8', 'Grafite'], ['#bfc3bf', '#1e9bff', 'Prata']] },
  { id: 12, n: 'Fone Bluetooth Lite', s: 'Leve, 24 h com o estojo', c: 'audio', a: 'buds', m: ['Universal'], p: 119.9, v: 201, d: 8, cores: [['#1b1d1c', '#1e9bff', 'Preto'], ['#d9e7e2', '#1fb5a8', 'Menta']] },
  { id: 13, n: 'Carregador Duplo 35W', s: 'USB-C + USB-A', c: 'energia', a: 'charger', m: ['iPhone', 'Samsung', 'Motorola', 'Xiaomi'], p: 129.9, o: 159.9, v: 76, d: 0, cores: [['#1b1d1c', '#1e9bff', 'Preto']] },
  { id: 14, n: 'Smartwatch Kids Track', s: 'Localização e chamadas', c: 'smart', a: 'watch', m: ['Universal'], p: 229.9, v: 44, d: 0, cores: [['#1fb5a8', '#1e9bff', 'Turquesa'], ['#c64a32', '#f4f5f2', 'Coral']] }
];
const SERVICOS = [
  { k: 'tela', n: 'Troca de tela', d: 'Tela original ou premium, com película de brinde', p: 189, t: 'a partir de 1 h' },
  { k: 'bateria', n: 'Troca de bateria', d: 'Bateria nova com teste de saúde', p: 129, t: 'em até 1 h' },
  { k: 'conector', n: 'Conector de carga', d: 'Para quando o carregador não encaixa ou não carrega', p: 99, t: 'no mesmo dia' },
  { k: 'camera', n: 'Câmera e vidro traseiro', d: 'Lente trincada, foto embaçada ou tampa quebrada', p: 149, t: 'em até 2 dias' },
  { k: 'software', n: 'Software e limpeza', d: 'Formatação, backup, atualização e limpeza interna', p: 79, t: 'no mesmo dia' },
  { k: 'avaliacao', n: 'Avaliação', d: 'Diagnóstico completo do aparelho, sem compromisso', p: 0, t: 'na hora' }
];

const SLIDES0 = [
  { modo: 'larga', larga: 'banners/1w.jpg', alta: 'banners/1m.jpg', loja: 'todas', a: 'case', c: ['#2f3b35', '#1e9bff'] },
  { modo: 'larga', larga: 'banners/2w.jpg', alta: 'banners/2m.jpg', loja: 'audio', a: 'head', c: ['#2a2d2c', '#1e9bff'] },
  { modo: 'larga', larga: 'banners/3w.jpg', alta: 'banners/3m.jpg', go: 'assistencia', a: 'stand', c: ['#2a2d2c', '#1e9bff'] }
];

/* ---------- banner da capa ----------
   Dois formatos: imagem ao lado do texto (padrão) ou s.modo 'larga', com a arte cobrindo o banner.
   Na arte larga, s.larga é a imagem do computador e s.alta (opcional) a do celular; os textos são opcionais.
   O painel usa esta mesma função para mostrar como o banner vai ficar. */
const arrowI = svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 1.8);
function slideHTML(s, on) {
  const larga = s.modo === 'larga' && s.larga, link = s.open ? `data-open="${esc(s.open)}"` : s.loja ? `data-loja="${esc(s.loja)}"` : `data-go="${esc(s.go || 'assistencia')}"`;
  const txt = (s.k ? `<span class="kick">${esc(s.k)}</span>` : '') + (s.t ? `<h1>${esc(s.t)}</h1>` : '') + (s.d ? `<p>${esc(s.d)}</p>` : '') + (s.cta ? `<button class="btn acc" ${link}>${esc(s.cta)} ${arrowI}</button>` : '');
  if (!larga) return `<div class="slide ${on ? 'on' : ''}" aria-hidden="${!on}"><div class="stxt">${txt}</div><div class="sart">${s.foto ? `<img class="foto" src="${esc(s.foto)}" alt="">` : art(s.a, s.c)}</div></div>`;
  const pic = (cls, alt) => `<picture class="${cls}">${s.alta ? `<source media="(max-width:599px)" srcset="${esc(s.alta)}">` : ''}<img src="${esc(s.larga)}" alt="${esc(alt)}"></picture>`;
  return `<div class="slide larga ${s.alta ? 'alta' : ''} ${txt ? 'txt' : ''} ${on ? 'on' : ''}" aria-hidden="${!on}">${pic('sbg', '')}${pic('sfg', s.t ? '' : s.k || 'Promoção da loja')}<button class="slink" ${link} aria-label="${esc(s.t || s.cta || 'Ver a promoção')}"></button>${txt ? `<div class="stxt">${txt}</div>` : ''}</div>`;
}

/* exemplos de fábrica, usados pelo painel para começar e para restaurar */
window.ALMAP_PADRAO = JSON.parse(JSON.stringify({ loja: LOJA, produtos: P, servicos: SERVICOS, slides: SLIDES0, cats: CATS, marcas: MARCAS }));
window.ALMAP_ART = art;
window.ALMAP_SLIDE = slideHTML;
if (window.ALMAP_ADMIN) return;

/* ---------- dados do painel administrativo ----------
   O painel (admin.html) gera o arquivo dados.js com produtos, serviços, banners e dados da loja.
   Se o painel estiver em modo prévia neste aparelho, usa o rascunho salvo aqui. */
const PREVIA = (() => { try { return localStorage.getItem('almap.previa') === '1' && JSON.parse(localStorage.getItem('almap.admin.dados') || 'null'); } catch (e) { return null; } })();
const DADOS = PREVIA || window.ALMAP_DADOS || null;
const TODOS = [...P];
if (DADOS) {
  if (DADOS.loja) Object.assign(LOJA, DADOS.loja);
  if (Array.isArray(DADOS.produtos)) TODOS.splice(0, TODOS.length, ...DADOS.produtos);
  if (Array.isArray(DADOS.servicos)) SERVICOS.splice(0, SERVICOS.length, ...DADOS.servicos.filter(x => x.ativo !== false));
  if (Array.isArray(DADOS.slides) && DADOS.slides.length) SLIDES0.splice(0, SLIDES0.length, ...DADOS.slides);
}
P.splice(0, P.length, ...TODOS.filter(p => p.ativo !== false).map(p => ({ m: ['Universal'], v: 0, d: 0, ...p, cores: p.cores && p.cores.length ? p.cores : [['#1d1f1e', '#1e9bff', '']] })));

const catName = k => (DEPTS.find(c => c.k === k) || {}).n || '';
const P_ = id => P.find(x => String(x.id) === String(id));
const pic = (p, i = 0) => { if (p.foto) return `<img class="foto" src="${esc(p.foto)}" alt="" loading="lazy">`; const c = (p.cores && (p.cores[i] || p.cores[0])) || []; return art(p.a, c); };
const parc = v => `${LOJA.parcelas}x de ${brl(v / LOJA.parcelas)}`;

/* ---------- estado salvo no aparelho ---------- */
let st = { cart: [], fav: [] };
try { Object.assign(st, JSON.parse(localStorage.getItem('almap.loja') || '{}')); } catch (e) {}
st.fav = (st.fav || []).map(String);
const save = () => { try { localStorage.setItem('almap.loja', JSON.stringify({ cart: st.cart, fav: st.fav })); } catch (e) {} };

/* ---------- ícones ---------- */
const heart = svg('<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9C20 15.4 12 20 12 20z"/>');
const plusI = svg('<path d="M12 5v14M5 12h14"/>', 2);
const closeI = svg('<path d="M6 6l12 12M18 6 6 18"/>');
const bagI = svg('<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>', 1.5);
const toolI = svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>');
const SOC = {
  instagram: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
  facebook: svg('<path d="M14 8.5h2.5V5H14c-2.2 0-3.5 1.5-3.5 3.7V11H8v3.4h2.5V21H14v-6.6h2.4L17 11h-3V9.2c0-.4.3-.7.7-.7z"/>'),
  whatsapp: svg('<path d="M4 20l1.2-4A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.8-.9-.8.7c-1-.4-2-1.4-2.4-2.4l.7-.8-.9-1.8z"/>')
};
const socUrl = k => k === 'instagram' ? (LOJA.instagram && 'https://instagram.com/' + encodeURIComponent(LOJA.instagram.replace(/^@/, '')))
  : k === 'facebook' ? (/^https:\/\//.test(LOJA.facebook) ? LOJA.facebook : '')
  : (LOJA.whatsapp && 'https://wa.me/' + LOJA.whatsapp.replace(/\D/g, ''));
const socBtn = (k, label) => `<button data-soc="${k}" aria-label="${label}">${SOC[k]}</button>`;

/* ---------- vitrine ---------- */
function tagOf(p) {
  if (+p.o > +p.p) return `<span class="tag o">−${Math.round((1 - p.p / p.o) * 100)}%</span>`;
  if (p.d <= 2) return '<span class="tag n">Novo</span>';
  return '';
}
const card = p => `<article class="pc" data-open="${p.id}" role="button" tabindex="0" aria-label="${esc(p.n)}">
<div class="img">${tagOf(p)}<button class="hrt ${st.fav.includes(String(p.id)) ? 'on' : ''}" data-fav="${p.id}" aria-label="Favoritar">${heart}</button>${pic(p)}<button class="qadd" data-open="${p.id}" aria-label="Ver e comprar">${plusI}</button></div>
<div class="meta"><small>${esc(catName(p.c))}</small><h3>${esc(p.n)}</h3><div class="pr"><b>${brl(p.p)}</b>${+p.o > +p.p ? `<s>${brl(p.o)}</s>` : ''}</div><span class="parc">ou ${parc(p.p)}</span>${p.cores.length > 1 ? `<span class="sw">${p.cores.map(c => `<i style="background:${c[0]}"></i>`).join('')}</span>` : ''}</div></article>`;

const SLIDES = SLIDES0;
function renderHero() {
  $('slides').innerHTML = SLIDES.map((s, i) => slideHTML(s, i === bi)).join('');
  $('dots').innerHTML = SLIDES.map((s, i) => `<button class="${i === bi ? 'on' : ''}" data-bi="${i}" aria-label="Destaque ${i + 1}"><i></i></button>`).join('');
}
let bi = 0, bAte = 0;
function irBanner(n, mao) {
  bi = (n + SLIDES.length) % SLIDES.length; if (mao) bAte = Date.now() + 9000;
  document.querySelectorAll('.slide').forEach((s, i) => { s.classList.toggle('on', i === bi); s.setAttribute('aria-hidden', i !== bi); });
  document.querySelectorAll('#dots button').forEach((s, i) => s.classList.toggle('on', i === bi));
}
setInterval(() => { if (Date.now() < bAte || document.hidden || !$('inicio').classList.contains('on')) return; irBanner(bi + 1); }, 6000);
let tx = 0;
$('hero').addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
$('hero').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) irBanner(bi + (dx < 0 ? 1 : -1), true); }, { passive: true });

function renderHome() {
  $('perks').innerHTML = [
    ['<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>', 'Frete grátis', 'acima de ' + brl(LOJA.freteGratis)],
    ['<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>', LOJA.parcelas + 'x sem juros', 'no cartão de crédito'],
    ['<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>', 'Garantia', 'em todos os produtos'],
    [toolI.replace(/<\/?svg[^>]*>/g, ''), 'Assistência técnica', 'com garantia de 90 dias']
  ].map(([i, b, s]) => `<li>${svg(i, 1.6)}<span><b>${b}</b>${s}</span></li>`).join('');
  $('cats').innerHTML = CATS.map(c => `<button data-loja="${c.k}"><i>${art(c.a, c.c)}</i><span>${esc(c.n)}</span></button>`).join('');
  const tops = P.filter(p => p.top).slice(0, 4);
  $('top').innerHTML = tops.map(card).join('');
  $('assist').innerHTML = `<div class="as-txt"><span class="kick">Assistência técnica</span><h2>Conserto rápido, com peça boa e garantia.</h2><p>Traga seu celular ou chame a gente. Fazemos a avaliação na hora e você só aprova se estiver de acordo.</p>
<div class="as-cta"><button class="btn acc" data-go="assistencia">Pedir orçamento ${arrowI}</button><button class="btn line" data-go="assistencia">Ver serviços</button></div></div>
<ul class="as-list">${SERVICOS.slice(0, 4).map(s => `<li><button data-go="assistencia/${s.k}"><span><b>${esc(s.n)}</b><small>${esc(s.t)}</small></span><em>${s.p ? 'a partir de <strong>' + brl(s.p) + '</strong>' : '<strong>Grátis</strong>'}</em></button></li>`).join('')}</ul>`;
  $('marcas').innerHTML = MARCAS.map(m => `<button data-marca="${m}"><b>${m}</b><small>${P.filter(p => p.m.includes(m)).length} produtos</small>${arrowI}</button>`).join('');
  const off = P.filter(p => +p.o > +p.p).sort((a, b) => (b.o - b.p) / b.o - (a.o - a.p) / a.o)[0];
  $('promo').hidden = !off;
  if (off) $('promo').innerHTML = `<div class="pm-txt"><span class="kick">Oferta da semana</span><h2>${esc(off.n)}</h2><p>De <s>${brl(off.o)}</s> por <b>${brl(off.p)}</b> ou ${parc(off.p)} sem juros.</p><button class="btn pri" data-open="${off.id}">Aproveitar ${arrowI}</button></div><div class="pm-art">${pic(off)}</div><span class="seal">−${Math.round((1 - off.p / off.o) * 100)}%</span>`;
  $('lista').innerHTML = [...P].filter(p => !tops.includes(p)).sort((a, b) => a.d - b.d).slice(0, 8).map(card).join('');
  $('faixas').innerHTML = [49, 99, 199, 399].map(v => `<button data-max="${v + 1}"><small>até</small><b>${brl(v).replace(',00', '')}</b><span>${P.filter(p => p.p <= v + 1).length} produtos</span></button>`).join('');
}

/* ---------- catálogo e filtros ---------- */
let BF = { cat: 'todas', marca: '', max: 0, ord: 'top' };
const match = (p, q) => !q || norm(p.n + ' ' + p.s + ' ' + catName(p.c) + ' ' + p.m.join(' ')).includes(norm(q));
function abrirLoja(o) { BF = { cat: 'todas', marca: '', max: 0, ord: 'top', ...o }; $('q2').value = o.q || ''; fecharGavetas(); if ($('busca').classList.contains('on')) { renderBusca(); scrollTo(0, 0); } else go('busca'); }
function renderBusca() {
  const f = BF, q = $('q2').value.trim();
  let l = P.filter(p => match(p, q) && (f.cat === 'todas' || f.cat === 'novo' || (f.cat === 'ofertas' ? +p.o > +p.p : p.c === f.cat)) && (!f.marca || p.m.includes(f.marca)) && (!f.max || +p.p < f.max));
  const ord = f.cat === 'novo' && f.ord === 'top' ? 'novo' : f.ord;
  const cmp = { top: (a, b) => (b.top || 0) - (a.top || 0) || b.v - a.v, novo: (a, b) => a.d - b.d, menor: (a, b) => a.p - b.p, maior: (a, b) => b.p - a.p, az: (a, b) => a.n.localeCompare(b.n, 'pt') }[ord];
  l = [...l].sort(cmp); $('bord').value = ord;
  const tit = f.marca ? 'Para ' + f.marca : (f.cat !== 'todas' ? catName(f.cat) : '') || (q ? 'Busca: “' + q + '”' : 'Todos os produtos');
  $('bh').textContent = tit + (f.max ? ' até ' + brl(f.max - 1).replace(',00', '') : ''); $('btit').textContent = tit;
  $('bcnt').textContent = l.length + (l.length === 1 ? ' produto' : ' produtos');
  const ch = (on, attr, label) => `<button class="${on ? 'on' : ''}" ${attr}>${esc(label)}</button>`;
  $('filtros').innerHTML = `<h5>Categoria</h5>${ch(f.cat === 'todas', 'data-fcat="todas"', 'Todas')}${DEPTS.map(d => ch(f.cat === d.k, `data-fcat="${d.k}"`, d.n)).join('')}
<h5>Aparelho</h5>${ch(!f.marca, 'data-fmarca=""', 'Todos')}${MARCAS.map(m => ch(f.marca === m, `data-fmarca="${m}"`, m)).join('')}
<h5>Preço</h5>${ch(!f.max, 'data-fmax="0"', 'Qualquer preço')}${[50, 100, 200, 400].map(v => ch(f.max === v, `data-fmax="${v}"`, 'Até ' + brl(v - 1).replace(',00', ''))).join('')}`;
  $('fcat').innerHTML = [ch(f.cat === 'todas' && !f.marca && !f.max, 'data-fcat="todas"', 'Tudo'), ...DEPTS.map(d => ch(f.cat === d.k, `data-fcat="${d.k}"`, d.n))].join('')
    + (f.marca ? ch(true, 'data-fmarca=""', f.marca + '  ✕') : '') + (f.max ? ch(true, 'data-fmax="0"', 'Até ' + brl(f.max - 1).replace(',00', '') + '  ✕') : '');
  $('lista2').innerHTML = l.length ? l.map(card).join('') : `<div class="empty">${svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 1.4)}<b>Nada por aqui</b><p>Tente outra categoria, aparelho ou faixa de preço.</p><button class="btn ghost sm" data-loja="todas">Ver todos os produtos</button></div>`;
}
const crumb = (t, mid) => `<div class="crumb"><button data-go="inicio">Início</button>${mid || ''}<span>${esc(t)}</span></div>`;
function renderFav() {
  const l = P.filter(p => st.fav.includes(String(p.id)));
  $('favoritos').innerHTML = `<div class="phead">${crumb('Favoritos')}<h1>Favoritos</h1><span class="cnt">${l.length ? l.length + (l.length === 1 ? ' item salvo' : ' itens salvos') : ''}</span></div>
<div class="grid">${l.length ? l.map(card).join('') : `<div class="empty">${heart}<b>Nenhum favorito ainda</b><p>Toque no coração de um produto para guardar aqui.</p><button class="btn ghost sm" data-loja="todas">Explorar a loja</button></div>`}</div>`;
}

/* ---------- produto ---------- */
let cur = null;
function drawProduto(id) {
  const p = P_(id); if (!p) { location.hash = '#/inicio'; return; }
  if (!cur || String(cur.id) !== String(id)) cur = { id: p.id, cor: 0, mod: p.m.length > 1 ? null : p.m[0], q: 1 };
  const fav = st.fav.includes(String(p.id));
  let rel = P.filter(x => x !== p && x.c === p.c); rel = rel.concat(P.filter(x => x !== p && !rel.includes(x) && x.top)).slice(0, 4);
  const specs = { capas: [['Material', 'Silicone e policarbonato'], ['Proteção', 'Quedas de até 2 m'], ['Garantia', '90 dias']], audio: [['Conexão', 'Bluetooth 5.3'], ['Bateria', 'Até 30 h'], ['Garantia', '1 ano']], energia: [['Potência', p.n.match(/\d+W/) ? p.n.match(/\d+W/)[0] : '60W'], ['Entrada', 'USB-C'], ['Garantia', '1 ano']], smart: [['Tela', 'AMOLED 1,8"'], ['Bateria', 'Até 7 dias'], ['Garantia', '1 ano']], power: [['Capacidade', '10.000 mAh'], ['Saídas', 'USB-C e USB-A'], ['Garantia', '1 ano']], acess: [['Material', 'Alumínio'], ['Ajuste', '270°'], ['Garantia', '90 dias']] }[p.c] || [];
  $('produto').innerHTML = `<div class="pwrap">${crumb(p.n, `<button data-loja="${p.c}">${esc(catName(p.c))}</button>`)}
<div class="stage"><div class="glow" style="--c:${p.cores[cur.cor][0]}"></div>${tagOf(p)}<div class="art">${pic(p, cur.cor)}</div>
<button class="ib share" data-share aria-label="Compartilhar">${svg('<path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/>')}</button></div>
<div class="pinfo"><span class="eyebrow">${esc(catName(p.c))}</span><h1>${esc(p.n)}</h1><p class="sub">${esc(p.s)}</p>
<div class="rating">${svg('<path d="m12 2.5 2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z"/>', 0).replace('fill="none"', 'fill="currentColor"')}<b>4,8</b><span>${p.v} avaliações</span></div>
<div class="price">${+p.o > +p.p ? `<s>${brl(p.o)}</s>` : ''}<b>${brl(p.p)}</b><span>ou ${parc(p.p)} sem juros · <em>${brl(p.p * .95)} no Pix</em></span></div>
${p.cores.length > 1 || p.cores[0][2] ? `<div class="opt"><h5>Cor <span>${esc(p.cores[cur.cor][2] || '')}</span></h5><div class="colors">${p.cores.map((c, i) => `<button class="${i === cur.cor ? 'on' : ''}" data-cor="${i}" aria-label="${esc(c[2])}" style="--c:${c[0]}"></button>`).join('')}</div></div>` : ''}
${p.m.length > 1 ? `<div class="opt"><h5>Compatível com <span>${cur.mod ? esc(cur.mod) : 'Escolha o aparelho'}</span></h5><div class="chips">${p.m.map(m => `<button class="${m === cur.mod ? 'on' : ''}" data-mod="${m}">${m}</button>`).join('')}</div></div>` : ''}
<div class="buy"><div class="qty"><button data-pq="-1" aria-label="Menos">−</button><span>${cur.q}</span><button data-pq="1" aria-label="Mais">+</button></div><button class="btn acc" data-add>${bagI}Adicionar ao carrinho</button><button class="ib fav ${fav ? 'on' : ''}" data-fav="${p.id}" aria-label="Favoritar">${heart}</button></div>
<ul class="pvant"><li>${svg('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>', 1.6)}<span><b>${p.p >= LOJA.freteGratis ? 'Frete grátis' : 'Frete grátis acima de ' + brl(LOJA.freteGratis)}</b>Entrega para todo o Brasil</span></li>
<li>${svg('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>', 1.6)}<span><b>Garantia Almap</b>Troca fácil em até 7 dias</span></li></ul>
<dl class="specs">${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<p class="desc">${esc(p.s)}. Produto testado pela nossa equipe técnica antes do envio, com nota fiscal e suporte pelo WhatsApp.</p></div></div>
${rel.length ? `<div class="sec"><div><span class="eyebrow">Combina com</span><h2>Você também pode gostar</h2></div></div><div class="row">${rel.map(card).join('')}</div>` : ''}`;
}
const inCart = id => st.cart.filter(i => String(i.id) === String(id)).reduce((a, i) => a + i.q, 0);
function addCart() {
  const p = P_(cur.id);
  if (!cur.mod) { toast('Escolha o modelo do seu aparelho'); document.querySelector('[data-mod]')?.focus(); return; }
  const k = [p.id, cur.cor, cur.mod].join('|'), f = st.cart.find(i => i.k === k);
  if (f) f.q += cur.q; else st.cart.push({ k, id: String(p.id), cor: cur.cor, mod: cur.mod, q: cur.q });
  save(); badge(); abrirGaveta();
}

/* ---------- carrinho ---------- */
function renderCart(alvo = 'carrinho') {
  st.cart = st.cart.filter(i => P_(i.id));
  const gav = alvo === 'gaveta';
  const head = gav ? `<div class="gh"><b>Carrinho</b><button class="ib" data-fechar aria-label="Fechar">${closeI}</button></div>` : `<div class="phead">${crumb('Carrinho')}<h1>Carrinho</h1></div>`;
  if (!st.cart.length) { $(alvo).innerHTML = `${head}<div class="empty">${bagI}<b>Seu carrinho está vazio</b><p>Escolha um produto e ele aparece aqui.</p><button class="btn pri sm" data-loja="todas">Ver produtos</button></div>`; return; }
  let sub = 0;
  const rows = st.cart.map((i, n) => { const p = P_(i.id); sub += p.p * i.q;
    return `<div class="ci"><button class="img" data-open="${p.id}" aria-label="${esc(p.n)}">${pic(p, i.cor)}</button><div class="cinf"><h4>${esc(p.n)}</h4><small>${esc((p.cores[i.cor] || [])[2] || '')}${i.mod && i.mod !== 'Universal' ? ' · ' + esc(i.mod) : ''}</small>
<div class="qty sm"><button data-q="${n}" data-d="-1" aria-label="Menos">−</button><span>${i.q}</span><button data-q="${n}" data-d="1" aria-label="Mais">+</button></div></div><b>${brl(p.p * i.q)}</b></div>`; }).join('');
  const gratis = sub >= LOJA.freteGratis;
  $(alvo).innerHTML = `${head}<div class="gbody"><div class="citens">${rows}</div><div class="cres">
${!gratis ? `<div class="frete"><span>Faltam <b>${brl(LOJA.freteGratis - sub)}</b> para o frete grátis</span><div class="meter"><i style="width:${Math.min(100, sub / LOJA.freteGratis * 100)}%"></i></div></div>` : `<div class="frete ok"><span>${svg('<path d="m5 12 5 5 9-10"/>', 2)} Você ganhou frete grátis</span></div>`}
<div class="sum"><div><span>Entrega</span><span>${gratis ? 'Grátis' : 'A combinar'}</span></div><div class="g"><span>Total${gratis ? '' : ' dos produtos'}</span><span>${brl(sub)}</span></div><small>ou ${parc(sub)} sem juros</small></div>
<button class="btn acc" data-checkout>${SOC.whatsapp}Enviar pedido pelo WhatsApp</button><p class="hint c">Você combina o pagamento e a entrega na conversa.</p>${gav ? '<button class="btn link" data-go="carrinho">Ver carrinho completo</button>' : ''}</div></div>`;
}
/* o pedido vira uma mensagem pronta; pagamento e entrega são combinados na conversa */
function msgPedido() {
  let sub = 0;
  const itens = st.cart.map(i => { const p = P_(i.id), op = [(p.cores[i.cor] || [])[2], i.mod !== 'Universal' && i.mod].filter(Boolean).join(', '); sub += p.p * i.q;
    return `${i.q}x ${p.n}${op ? ` (${op})` : ''}: ${brl(p.p * i.q)}`; });
  return `Olá! Quero fazer este pedido pelo site da ${LOJA.nome}:\n\n${itens.join('\n')}\n\nTotal dos produtos: ${brl(sub)}\nEntrega: ${sub >= LOJA.freteGratis ? 'grátis' : 'a combinar'}\n\nComo faço para pagar e receber?`.replace(/\u00a0/g, ' ');
}
function enviarPedido() {
  st.cart = st.cart.filter(i => P_(i.id)); if (!st.cart.length) return;
  const msg = msgPedido();
  if (window.ALMAP_CONTAR) window.ALMAP_CONTAR.whats();
  if (!LOJA.whatsapp) { modal('Pedido montado', 'O WhatsApp da loja ainda não foi configurado nesta amostra. Quando estiver, esta mensagem abre direto na conversa:\n\n' + msg); return; }
  window.open(socUrl('whatsapp') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  modal('Falta só tocar em enviar', 'Seu pedido está escrito na conversa do WhatsApp. Se você já enviou, pode esvaziar o carrinho.', () => { st.cart = []; save(); badge(); fecharGavetas(); if ($('carrinho').classList.contains('on')) renderCart(); }, 'Esvaziar', 'Manter');
}
function badge() { const n = st.cart.reduce((a, i) => a + i.q, 0); ['nb', 'nb2'].forEach(k => { const b = $(k); b.hidden = !n; b.textContent = n; }); }
let tt; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }
let onOk = null;
function modal(t, p, ok, okLabel, noLabel) { $('mt').textContent = t; $('mp').textContent = p; onOk = ok || null; $('mok').textContent = okLabel || 'Entendi'; $('mno').textContent = noLabel || 'Cancelar'; $('mno').hidden = !ok; $('modal').classList.add('on'); setTimeout(() => $('mok').focus(), 50); }
$('mok').onclick = () => { $('modal').classList.remove('on'); const f = onOk; onOk = null; f && f(); };
$('mno').onclick = () => { $('modal').classList.remove('on'); onOk = null; };
$('modal').onclick = e => { if (e.target.id === 'modal') { $('modal').classList.remove('on'); onOk = null; } };

/* ---------- assistência técnica ---------- */
let AS = { serv: '', marca: '', modelo: '', desc: '' };
function renderAssist(arg) {
  if (arg && SERVICOS.some(s => s.k === arg)) AS.serv = arg;
  $('assistencia').innerHTML = `<div class="ahero"><div>${crumb('Assistência técnica')}<span class="kick">Assistência técnica</span><h1>Seu celular de volta, funcionando como novo.</h1>
<p>Avaliação na hora, orçamento antes de qualquer serviço e garantia de 90 dias em peças e mão de obra.</p>
<ul class="steps"><li><b>1</b>Conte o problema</li><li><b>2</b>Receba o orçamento</li><li><b>3</b>Retire pronto</li></ul></div></div>
<div class="awrap"><div><div class="sec flat"><div><span class="eyebrow">Serviços</span><h2>O que fazemos</h2></div></div>
<ul class="servs">${SERVICOS.map(s => `<li><button class="${AS.serv === s.k ? 'on' : ''}" data-serv="${s.k}"><span><b>${esc(s.n)}</b><small>${esc(s.d)}</small></span><em>${s.p ? '<small>a partir de</small>' + brl(s.p) : 'Grátis'}<small>${esc(s.t)}</small></em></button></li>`).join('')}</ul></div>
<form class="f orc" id="forc"><h3>Pedir orçamento</h3><p class="hint">Respondemos em poucos minutos no horário de atendimento.</p>
<label for="as-s">Serviço</label><div class="sel"><select id="as-s"><option value="">Escolha o serviço</option>${SERVICOS.map(s => `<option value="${s.k}" ${AS.serv === s.k ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</select></div>
<div class="two"><div><label for="as-m">Marca</label><div class="sel"><select id="as-m"><option value="">Marca</option>${MARCAS.slice(0, 4).concat('Outra').map(m => `<option ${AS.marca === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div></div>
<div><label for="as-mo">Modelo</label><input id="as-mo" placeholder="Ex.: iPhone 13" value="${esc(AS.modelo)}"></div></div>
<label for="as-d">O que aconteceu?</label><textarea id="as-d" placeholder="Ex.: caiu e a tela trincou, mas o toque funciona">${esc(AS.desc)}</textarea>
<button class="btn acc" type="submit">${SOC.whatsapp}Enviar pelo WhatsApp</button><p class="hint c">Ou fale com a gente no ${socBtn('instagram', 'Instagram')}Instagram</p></form></div>`;
  $('as-s').onchange = e => { AS.serv = e.target.value; document.querySelectorAll('[data-serv]').forEach(b => b.classList.toggle('on', b.dataset.serv === AS.serv)); };
  $('as-m').onchange = e => AS.marca = e.target.value;
  $('as-mo').oninput = e => AS.modelo = e.target.value;
  $('as-d').oninput = e => AS.desc = e.target.value;
  $('forc').onsubmit = e => {
    e.preventDefault();
    if (!AS.serv) { toast('Escolha o serviço'); $('as-s').focus(); return; }
    const s = SERVICOS.find(x => x.k === AS.serv);
    const msg = `Olá, Almap! Quero um orçamento de ${s.n}.\nAparelho: ${[AS.marca, AS.modelo].filter(Boolean).join(' ') || 'não informado'}\n${AS.desc ? 'Problema: ' + AS.desc : ''}`;
    contar.whats();
    if (!LOJA.whatsapp) { modal('Pedido anotado', 'O WhatsApp da loja ainda não foi configurado nesta amostra. Quando estiver, esta mensagem abre direto na conversa:\n\n' + msg); return; }
    window.open('https://wa.me/' + LOJA.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };
  if (arg) setTimeout(() => document.querySelector('.servs .on')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
}

/* ---------- conta, pedidos, ajuda ---------- */
const li = (attrs, icon, label, sub) => `<button class="li" ${attrs}><i>${svg(icon)}</i><span>${label}${sub ? `<small>${sub}</small>` : ''}</span>${svg('<path d="m9 6 6 6-6 6"/>')}</button>`;
function renderPerfil() {
  $('perfil').innerHTML = `<div class="phead">${crumb('Minha conta')}<h1>Olá!</h1><p class="lead">Entre para acompanhar pedidos e consertos.</p></div>
<div class="pgrid"><div class="pcta"><button class="btn pri" data-go="login">Entrar</button><button class="btn ghost" data-go="login/cadastro">Criar conta</button></div>
<div class="list"><span class="lh">Compras</span>
${li('data-go="pedidos"', '<path d="M4 7h16v13H4zM9 7V5h6v2"/>', 'Meus pedidos', 'Combinados pelo WhatsApp')}
${li('data-go="favoritos"', '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9C20 15.4 12 20 12 20z"/>', 'Favoritos', st.fav.length ? st.fav.length + ' salvos' : '')}
${li('data-soon', '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', 'Endereços')}
<span class="lh">Serviços</span>
${li('data-go="assistencia"', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>', 'Assistência técnica', 'Orçamento e acompanhamento')}
<span class="lh">Ajuda</span>
${li('data-go="ajuda"', '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>', 'Central de ajuda', 'Frete, trocas, garantia e pagamento')}
${li('data-instalar', '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 8v6M9.5 11.5 12 14l2.5-2.5"/>', 'Instalar o app', 'Acesso rápido na tela do celular')}</div></div>
<p class="ver">Almap · versão de amostra ${VERSAO}</p>`;
}
function renderConta() {
  const it = (attr, t) => `<button role="menuitem" ${attr}>${t}</button>`;
  $('cmenu').innerHTML = it('data-go="login"', '<b>Entrar</b>') + it('data-go="login/cadastro"', 'Criar conta') + '<hr>' + it('data-go="pedidos"', 'Meus pedidos') + it('data-go="assistencia"', 'Assistência técnica') + it('data-go="ajuda"', 'Ajuda');
}
function renderLogin(arg) {
  const cad = arg === 'cadastro';
  $('login').innerHTML = `<div class="auth"><div class="auth-art"><span class="mark big" aria-hidden="true"></span><h2>${cad ? 'Crie sua conta Almap' : 'Bem-vindo de volta'}</h2><p>Acompanhe pedidos e consertos, salve endereços e receba ofertas primeiro.</p></div>
<form class="f" id="flogin"><div class="seg"><button type="button" class="${cad ? '' : 'on'}" data-go="login">Entrar</button><button type="button" class="${cad ? 'on' : ''}" data-go="login/cadastro">Criar conta</button></div>
${cad ? '<label for="ln">Nome</label><input id="ln" autocomplete="name" required placeholder="Como podemos te chamar?">' : ''}
<label for="le">E-mail</label><input id="le" type="email" autocomplete="email" required placeholder="voce@email.com">
<label for="lp">Senha</label><input id="lp" type="password" autocomplete="${cad ? 'new-password' : 'current-password'}" required minlength="6" placeholder="Mínimo 6 caracteres">
<button class="btn pri" type="submit">${cad ? 'Criar conta' : 'Entrar'}</button></form></div>`;
  $('flogin').onsubmit = e => { e.preventDefault(); modal('Quase pronto', 'Nesta versão de amostra as contas ainda não estão ativas. Elas entram junto com pedidos e pagamento.'); };
}
function renderPedidos() {
  $('pedidos').innerHTML = `<div class="phead">${crumb('Meus pedidos')}<h1>Meus pedidos</h1></div>
<div class="empty">${svg('<path d="M4 7h16v13H4zM9 7V5h6v2"/>', 1.4)}<b>Seus pedidos ficam no WhatsApp</b><p>Você envia o pedido pelo carrinho e acompanha tudo na conversa com a loja.</p><div class="ebtns"><button class="btn pri sm" data-loja="todas">Ver produtos</button><button class="btn ghost sm" data-go="login">Entrar</button></div></div>`;
}
const AJUDA = [
  ['comprar', 'Como comprar', 'Escolha o produto, a cor e o modelo do seu aparelho. Toque em "Adicionar ao carrinho" e depois em "Enviar pedido pelo WhatsApp". A mensagem já vai pronta, é só tocar em enviar.'],
  ['frete', 'Frete e prazo de entrega', 'Enviamos para todo o Brasil. O frete é grátis nas compras acima de R$ 199. O valor e o prazo são combinados pelo WhatsApp, de acordo com o seu endereço.'],
  ['trocas', 'Trocas e devoluções', 'Você pode pedir a troca em até 7 dias depois de receber, com o produto sem uso e na embalagem original.'],
  ['garantia', 'Garantia', 'Todos os produtos têm garantia do fabricante. Serviços da assistência técnica têm 90 dias de garantia em peças e mão de obra.'],
  ['pagamento', 'Formas de pagamento', 'Pix com 5% de desconto, cartão de crédito em até 10x sem juros e boleto. O pagamento é combinado pelo WhatsApp depois que você envia o pedido.'],
  ['contato', 'Fale conosco', 'Atendimento pelo WhatsApp, Instagram e Facebook, de segunda a sábado.']
];
function renderAjuda(arg) {
  $('ajuda').innerHTML = `<div class="phead">${crumb('Ajuda')}<h1>Central de ajuda</h1><p class="lead">Respostas rápidas para as dúvidas mais comuns.</p></div>
<div class="faq">${AJUDA.map(([k, t, d]) => `<details id="aj-${k}" ${arg === k ? 'open' : ''}><summary>${esc(t)}<i>${plusI}</i></summary><div><p>${esc(d)}</p>${k === 'contato' ? `<div class="social inl">${socBtn('whatsapp', 'WhatsApp')}${socBtn('instagram', 'Instagram')}${socBtn('facebook', 'Facebook')}</div>` : ''}</div></details>`).join('')}</div>`;
  if (arg) setTimeout(() => { const d = $('aj-' + arg); d && d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
}

/* ---------- menus ---------- */
function renderDept() {
  $('dept').innerHTML = `<div class="dwrap">${DEPTS.map(d => `<button data-loja="${d.k}" class="${d.k === 'ofertas' ? 'hot' : ''}">${esc(d.n)}</button>`).join('')}<span class="sp"></span><button data-go="assistencia" class="srv">${toolI}Assistência técnica</button></div>`;
  $('menu').innerHTML = `<div class="gh"><button class="brand" data-go="inicio"><span class="mark" aria-hidden="true"></span><b>almap</b></button><button class="ib" data-fechar aria-label="Fechar">${closeI}</button></div>
<div class="mlist"><span class="lh">Loja</span>${CATS.map(c => `<button data-loja="${c.k}"><i>${art(c.a, c.c)}</i>${esc(c.n)}</button>`).join('')}
<button data-loja="ofertas" class="plain">Ofertas</button><button data-loja="novo" class="plain">Lançamentos</button>
<span class="lh">Serviços</span><button data-go="assistencia" class="plain">Assistência técnica</button>
<span class="lh">Conta</span><button data-go="login" class="plain">Entrar ou criar conta</button><button data-go="pedidos" class="plain">Meus pedidos</button><button data-go="ajuda" class="plain">Ajuda</button>
<div class="social">${socBtn('instagram', 'Instagram')}${socBtn('facebook', 'Facebook')}${socBtn('whatsapp', 'WhatsApp')}</div></div>`;
  /* botão que acompanha a página; só aparece com o número preenchido */
  if ($('zap')) { $('zap').innerHTML = SOC.whatsapp + '<span>Fale conosco</span>'; $('zap').hidden = !LOJA.whatsapp; }
  $('endereco').textContent = LOJA.endereco || '';
  $('social').innerHTML = socBtn('instagram', 'Instagram') + socBtn('facebook', 'Facebook') + socBtn('whatsapp', 'WhatsApp');
}

/* ---------- navegação (#/tela) ---------- */
const NAVOF = { pedidos: 'perfil', ajuda: 'perfil', produto: 'inicio', login: 'perfil', favoritos: 'perfil' };
function route() {
  let [v, arg] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/');
  arg = arg ? decodeURIComponent(arg) : arg;
  if (!$(v) || !$(v).classList.contains('view')) v = 'inicio';
  const was = document.querySelector('.view.on');
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === v));
  const nv = NAVOF[v] || v;
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.go === nv));
  document.querySelectorAll('#dept button').forEach(b => b.classList.toggle('on', (v === 'busca' && b.dataset.loja === BF.cat && BF.cat !== 'todas') || (v === 'assistencia' && b.dataset.go === 'assistencia')));
  document.body.dataset.view = v;
  fecharGavetas(); fecharConta(); renderConta();
  if (v === 'inicio') renderHome();
  if (v === 'busca') renderBusca();
  if (v === 'favoritos') renderFav();
  if (v === 'carrinho') renderCart();
  if (v === 'produto') { drawProduto(arg); if (P_(arg)) contar.produto(arg); } else contar.visita();
  if (v === 'assistencia') renderAssist(arg);
  if (v === 'login') renderLogin(arg);
  if (v === 'pedidos') renderPedidos();
  if (v === 'ajuda') renderAjuda(arg);
  if (v === 'perfil') renderPerfil();
  if (!was || was.id !== v) scrollTo(0, 0);
}
/* relatório de visitas (contador.js); sem ele a loja funciona igual */
const contar = window.ALMAP_CONTAR || { visita() {}, produto() {}, whats() {} };
const go = (v, arg) => { location.hash = '#/' + v + (arg ? '/' + encodeURIComponent(arg) : ''); };
function fecharConta() { $('conta').classList.remove('on'); $('conta').firstElementChild.setAttribute('aria-expanded', 'false'); }
window.addEventListener('hashchange', route);

document.addEventListener('click', e => {
  if (e.target.id === 'veu') { fecharGavetas(); return; }
  if (!e.target.closest('#conta')) fecharConta();
  const t = e.target.closest('button,[data-open]'); if (!t || t.disabled) return; const d = t.dataset;
  if (d.fav) { e.stopPropagation(); const id = String(d.fav); st.fav = st.fav.includes(id) ? st.fav.filter(x => x !== id) : [...st.fav, id]; save(); toast(st.fav.includes(id) ? 'Salvo nos favoritos' : 'Removido dos favoritos'); document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => b.classList.toggle('on', st.fav.includes(id))); if ($('favoritos').classList.contains('on')) renderFav(); return; }
  if (d.open) { e.stopPropagation(); cur = null; go('produto', d.open); return; }
  if (d.go) { if (d.go === 'inicio' && $('inicio').classList.contains('on')) { fecharGavetas(); scrollTo({ top: 0, behavior: 'smooth' }); return; } if (location.hash === '#/' + d.go) { route(); return; } go(...d.go.split('/')); return; }
  if (d.loja) { abrirLoja(d.loja === 'todas' ? {} : { cat: d.loja }); return; }
  if (d.marca) { abrirLoja({ marca: d.marca }); return; }
  if (d.max) { abrirLoja({ max: +d.max, ord: 'menor' }); return; }
  if (d.fcat) { BF.cat = d.fcat; if (d.fcat === 'todas') { BF.marca = ''; BF.max = 0; } renderBusca(); route(); return; }
  if ('fmarca' in d) { BF.marca = d.fmarca; renderBusca(); return; }
  if (d.fmax) { BF.max = +d.fmax; renderBusca(); return; }
  if ('gaveta' in d) { abrirGaveta(); return; }
  if (d.bn) { irBanner(bi + +d.bn, true); return; }
  if (d.bi) { irBanner(+d.bi, true); return; }
  if ('conta' in d) { const on = $('conta').classList.toggle('on'); t.setAttribute('aria-expanded', on); return; }
  if ('menu' in d) { $('menu').classList.add('on'); $('veu').classList.add('on'); document.body.classList.add('lock'); return; }
  if ('fechar' in d) { fecharGavetas(); return; }
  if ('instalar' in d) { if (instEv) { instEv.prompt(); instEv = null; } else modal('Instalar no celular', 'No Android: abra o menu do Chrome (⋮) e toque em "Instalar app". No iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início".'); return; }
  if (d.soc) { if (d.soc === 'whatsapp') contar.whats(); let u = socUrl(d.soc); if (u && 'ola' in d) u += '?text=' + encodeURIComponent('Olá! Vim pelo site da ' + LOJA.nome + ' e quero falar com vocês.'); if (u) window.open(u, '_blank', 'noopener'); else modal('Em breve', 'O ' + { instagram: 'Instagram', facebook: 'Facebook', whatsapp: 'WhatsApp' }[d.soc] + ' da loja ainda não foi configurado nesta amostra.'); return; }
  if ('share' in d) { const url = location.href; if (navigator.share) navigator.share({ title: document.title, url }).catch(() => {}); else { try { navigator.clipboard.writeText(url).then(() => toast('Link copiado'), () => toast('Não foi possível copiar')); } catch (x) { toast('Não foi possível copiar'); } } return; }
  if (d.cor) { cur.cor = +d.cor; drawProduto(cur.id); return; }
  if (d.mod) { cur.mod = d.mod; drawProduto(cur.id); return; }
  if (d.pq) { cur.q = Math.max(1, Math.min(10, cur.q + +d.pq)); drawProduto(cur.id); return; }
  if ('add' in d) { addCart(); return; }
  if (d.q) { const i = st.cart[+d.q]; i.q += +d.d; if (i.q < 1) st.cart.splice(+d.q, 1); save(); badge(); renderCart($('gaveta').classList.contains('on') ? 'gaveta' : 'carrinho'); return; }
  if ('checkout' in d) { enviarPedido(); return; }
  if ('soon' in d) { modal('Em breve', 'Esta tela entra nas próximas etapas do app.'); return; }
  if (d.serv) { AS.serv = d.serv; $('as-s').value = d.serv; document.querySelectorAll('[data-serv]').forEach(b => b.classList.toggle('on', b === t)); if (innerWidth < 1000) $('forc').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.open && e.target.tagName !== 'BUTTON') go('produto', e.target.dataset.open);
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('q1').focus(); }
  if (e.key === 'Escape') { if ($('modal').classList.contains('on')) $('mno').click(); else { fecharGavetas(); fecharConta(); } }
});
$('q2').oninput = renderBusca;
$('bord').onchange = e => { BF.ord = e.target.value; renderBusca(); };
$('q1').addEventListener('keydown', e => { if (e.key === 'Enter') { const q = $('q1').value.trim(); e.target.blur(); abrirLoja({ q }); } });
function abrirGaveta() { renderCart('gaveta'); $('gaveta').classList.add('on'); $('veu').classList.add('on'); document.body.classList.add('lock'); }
function fecharGavetas() { ['gaveta', 'menu', 'veu'].forEach(k => $(k).classList.remove('on')); document.body.classList.remove('lock'); }
let instEv = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; });
/* topo encolhe ao rolar */
let lastY = 0; addEventListener('scroll', () => { const y = scrollY; document.body.classList.toggle('scrolled', y > 8); lastY = y; }, { passive: true });

if (PREVIA) { const b = document.createElement('div'); b.className = 'previa'; b.innerHTML = '<span>Prévia do painel: só você vê estas mudanças.</span><a href="admin.html">Voltar ao painel</a><button type="button">Sair da prévia</button>'; b.querySelector('button').onclick = () => { localStorage.removeItem('almap.previa'); location.reload(); }; document.body.prepend(b); }
renderDept(); renderHero(); badge(); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
