/* Almap — monta o PDF do fechamento do mês (A4, sem biblioteca).
   Recebe os textos já prontos de vendas.js e devolve os bytes do arquivo. */
window.ALMAP_PDF = async function (R) {
'use strict';
const L = 595, A = 842, M = 40, FIM = A - 52; // página e margens, em pontos
const AZUL = '0.04 0.44 0.84', TINTA = '0.07 0.11 0.17', CINZA = '0.38 0.44 0.52', RISCO = '0.86 0.89 0.93', FUNDO = '0.95 0.97 0.99', VERM = '0.80 0.13 0.22', BRANCO = '1 1 1', PRETO = '0 0 0';

/* larguras da Helvetica, do espaço ao ~ */
const W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
/* a fonte padrão do PDF só tem letras latinas; emoji e outros sinais saem */
const limpar = s => String(s).replace(/[\u00a0\u2009\u202f\t\n]/g, ' ').replace(/[\u2012-\u2015\u2212]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\u0020-\u007e\u00a1-\u00ff]/g, '');
const largura = (s, t) => [...s].reduce((n, c) => n + (W[c.normalize('NFD').charCodeAt(0) - 32] || 556), 0) * t / 1000;
function quebrar(s, w, t) {
  const r = []; let l = '';
  limpar(s).split(' ').forEach(p => {
    if (l && largura(l + ' ' + p, t) > w) { r.push(l); l = ''; }
    while (largura(p, t) > w) { let n = p.length; while (n > 1 && largura(p.slice(0, n), t) > w) n--; r.push(p.slice(0, n)); p = p.slice(n); }
    l = l ? l + ' ' + p : p;
  });
  r.push(l); return r;
}

/* ---------- desenho: y conta de cima para baixo ---------- */
const paginas = []; let P, y;
const nova = () => { P = []; paginas.push(P); y = M + 8; };
const ret = (x, yy, w, h, c) => P.push(`${c} rg ${x} ${(A - yy - h).toFixed(2)} ${w} ${h} re f`);
function txt(x, yy, s, { t = 10, b = false, c = TINTA, d = false } = {}) {
  s = limpar(s); if (!s) return; if (d) x -= largura(s, t);
  P.push(`BT /F${b ? 2 : 1} ${t} Tf ${c} rg ${x.toFixed(2)} ${(A - yy).toFixed(2)} Td (${s.replace(/[\\()]/g, '\\$&')}) Tj ET`);
}
const cabe = h => { if (y + h > FIM) { nova(); return false; } return true; };

nova();
let logo = null;
try { const r = await fetch('app/logo-mark.jpg'); if (r.ok) { const u = new Uint8Array(await r.arrayBuffer()); logo = { u, ...medir(u) }; } } catch (e) { /* sem a logo, o relatório sai do mesmo jeito */ }
/* tamanho do JPEG, lido do próprio arquivo */
function medir(u) {
  for (let i = 2; i < u.length;) { const m = u[i + 1], n = u[i + 2] << 8 | u[i + 3]; if (m >= 0xC0 && m <= 0xC3) return { a: u[i + 5] << 8 | u[i + 6], l: u[i + 7] << 8 | u[i + 8], k: u[i + 9] }; i += 2 + n; }
  throw new Error('jpeg');
}
ret(0, 0, L, 96, PRETO);
if (logo) P.push(`q 56 0 0 56 ${M} ${A - 76} cm /Logo Do Q`);
const tx = logo ? M + 70 : M;
txt(tx, 46, R.titulo, { t: 20, b: true, c: BRANCO }); txt(tx, 66, R.loja, { t: 11, c: '0.66 0.71 0.79' });
txt(L - M, 46, R.mes, { t: 14, b: true, c: '0.36 0.73 1', d: true });
y = 118; txt(M, y, R.nota, { t: 9, c: CINZA }); y += 14;

/* os dois quadros do topo */
const qw = (L - 2 * M - 14) / 2, qh = 74 + 16 * Math.max(...R.quadros.map(q => q.l.length));
R.quadros.forEach((q, i) => {
  const x = M + i * (qw + 14); ret(x, y, qw, qh, FUNDO); ret(x, y, 3, qh, q.neg ? VERM : AZUL);
  txt(x + 16, y + 22, q.t, { t: 9.5, c: CINZA }); txt(x + 16, y + 46, q.v, { t: 21, b: true, c: q.neg ? VERM : TINTA });
  q.l.forEach(([n, v], k) => { txt(x + 16, y + 70 + 16 * k, n, { t: 9, c: CINZA }); txt(x + qw - 12, y + 70 + 16 * k, v, { t: 9, d: true }); });
});
y += qh + 6;
R.avisos.forEach(a => quebrar(a, L - 2 * M, 9).forEach(l => { y += 13; txt(M, y, l, { t: 9, c: VERM }); }));

/* tabelas: coluna com largura 0 ocupa o que sobra; negativa alinha à esquerda */
R.tabelas.forEach(T => {
  if (!T.l.length) return;
  const sobra = L - 2 * M - T.cols.reduce((s, c) => s + Math.abs(c[1]), 0); let x = M;
  const cols = T.cols.map(([n, w]) => { const c = { n, x, w: Math.abs(w) || sobra, d: w > 0 }; x += c.w; return c; });
  const linha = (cel, est) => cols.forEach((c, k) => [].concat(cel[k]).forEach((s, n) => txt(c.d ? c.x + c.w : c.x, y + 13 + 12 * n, s, { ...est, d: c.d })));
  const topo = () => { linha(cols.map(c => c.n), { t: 8.5, c: CINZA }); y += 19; ret(M, y, L - 2 * M, .8, AZUL); };
  if (y + 96 > FIM) nova(); else y += 30;
  txt(M, y, T.t, { t: 13, b: true }); y += 6; topo();
  T.l.forEach(l => {
    const cel = l.map((s, k) => cols[k].d ? s : quebrar(s, cols[k].w - 10, 9.5)), h = 7 + 12 * Math.max(...cel.map(c => Array.isArray(c) ? c.length : 1));
    if (!cabe(h)) topo();
    linha(cel, { t: 9.5 }); y += h; ret(M, y, L - 2 * M, .5, RISCO);
  });
  if (T.tot) { if (!cabe(22)) topo(); ret(M, y, L - 2 * M, 21, FUNDO); y += 1; linha(T.tot, { t: 9.5, b: true }); y += 20; }
  if (T.pe) { cabe(16); y += 14; txt(M, y, T.pe, { t: 8.5, c: CINZA }); }
});
paginas.forEach((p, i) => { P = p; txt(M, A - 26, `${R.titulo}, ${R.mes}`, { t: 8, c: CINZA }); txt(L - M, A - 26, `Página ${i + 1} de ${paginas.length}`, { t: 8, c: CINZA, d: true }); });

/* ---------- arquivo ---------- */
const bin = s => Uint8Array.from(s, c => c.charCodeAt(0)), partes = [], pos = []; let tam = 0;
const por = x => { const u = typeof x === 'string' ? bin(x) : x; partes.push(u); tam += u.length; };
const obj = (n, d, fluxo) => { pos[n] = tam; por(`${n} 0 obj\n`); if (fluxo) { por(`<<${d}/Length ${fluxo.length}>>\nstream\n`); por(fluxo); por('\nendstream'); } else por(`<<${d}>>`); por('\nendobj\n'); };
por('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
const p0 = 6, fonte = n => `/Type/Font/Subtype/Type1/BaseFont/${n}/Encoding/WinAnsiEncoding`;
obj(1, '/Type/Catalog/Pages 2 0 R/Lang(pt-BR)');
obj(2, `/Type/Pages/Count ${paginas.length}/Kids[${paginas.map((_, i) => `${p0 + 2 * i} 0 R`).join(' ')}]`);
obj(3, fonte('Helvetica')); obj(4, fonte('Helvetica-Bold'));
if (logo) obj(5, `/Type/XObject/Subtype/Image/Width ${logo.l}/Height ${logo.a}/BitsPerComponent 8/ColorSpace/${logo.k === 1 ? 'DeviceGray' : 'DeviceRGB'}/Filter/DCTDecode`, logo.u); else obj(5, '');
paginas.forEach((p, i) => {
  obj(p0 + 2 * i, `/Type/Page/Parent 2 0 R/MediaBox[0 0 ${L} ${A}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>${logo ? '/XObject<</Logo 5 0 R>>' : ''}>>/Contents ${p0 + 2 * i + 1} 0 R`);
  obj(p0 + 2 * i + 1, '', bin(p.join('\n')));
});
const n = p0 + 2 * paginas.length, ini = tam;
por(`xref\n0 ${n}\n0000000000 65535 f \n${pos.slice(1).map(x => String(x).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${ini}\n%%EOF`);
const r = new Uint8Array(tam); let k = 0; partes.forEach(u => { r.set(u, k); k += u.length; }); return r;
};
