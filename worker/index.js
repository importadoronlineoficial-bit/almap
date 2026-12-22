/* Contador de visitas da Almap.
   Guarda só totais por mês: nenhum IP, nome, telefone ou identificador de visitante.
   POST /api/contar     { t: 'visita', de, novo } | { t: 'produto', id } | { t: 'whats' }
   POST /api/relatorio  { chave, mes: 'AAAA-MM' } */
import { DurableObject } from 'cloudflare:workers';

const FONTES = ['google', 'instagram', 'whatsapp', 'facebook', 'outros', 'direto'];
const MAX_POR_DIA = 20000;      // trava contra abuso, abaixo do limite gratuito
const MAX_PRODUTOS_MES = 500;
const ROBO = /bot|crawl|spider|slurp|facebookexternalhit|headless|lighthouse/i;

// "2026-12-31", sempre no horário de Brasília
const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

export class Contador extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS total (mes TEXT, tipo TEXT, item TEXT, n INTEGER NOT NULL, PRIMARY KEY (mes, tipo, item)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS info (k TEXT PRIMARY KEY, v TEXT) WITHOUT ROWID;`);
  }

  contar(ev) {
    const dia = hoje(), mes = dia.slice(0, 7);
    const doDia = this.sql.exec("SELECT v FROM info WHERE k = 'dia'").toArray()[0];
    const [d, n] = doDia ? doDia.v.split('|') : [];
    const usados = d === dia ? +n : 0;
    if (usados >= MAX_POR_DIA) return;
    if (ev.t === 'produto') {
      const existe = this.sql.exec("SELECT 1 FROM total WHERE mes = ? AND tipo = 'produto' AND item = ?", mes, ev.id).toArray().length;
      if (!existe && this.sql.exec("SELECT COUNT(*) AS c FROM total WHERE mes = ? AND tipo = 'produto'", mes).one().c >= MAX_PRODUTOS_MES) return;
    }
    this.sql.exec("INSERT INTO info VALUES ('dia', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v", `${dia}|${usados + 1}`);
    this.sql.exec("INSERT OR IGNORE INTO info VALUES ('inicio', ?)", dia);
    const mais = (tipo, item) => this.sql.exec('INSERT INTO total VALUES (?, ?, ?, 1) ON CONFLICT (mes, tipo, item) DO UPDATE SET n = n + 1', mes, tipo, item);
    if (ev.t === 'visita') { mais('fonte', ev.de); if (ev.novo) mais('pessoa', ''); }
    if (ev.t === 'produto') mais('produto', ev.id);
    if (ev.t === 'whats') mais('whats', '');
  }

  relatorio(mes) {
    const ler = m => {
      const r = { mes: m, pessoas: 0, visitas: 0, whats: 0, fontes: {}, produtos: [] };
      for (const { tipo, item, n } of this.sql.exec('SELECT tipo, item, n FROM total WHERE mes = ? ORDER BY n DESC, item', m)) {
        if (tipo === 'pessoa') r.pessoas = n;
        if (tipo === 'whats') r.whats = n;
        if (tipo === 'fonte') { r.fontes[item] = n; r.visitas += n; }
        if (tipo === 'produto' && r.produtos.length < 10) r.produtos.push({ id: item, n });
      }
      return r;
    };
    const [a, m] = mes.split('-').map(Number);
    const antes = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`;
    const ini = this.sql.exec("SELECT v FROM info WHERE k = 'inicio'").toArray()[0];
    return { hoje: hoje(), inicio: ini ? ini.v : null, atual: ler(mes), anterior: ler(antes) };
  }
}

function validar(b) {
  if (!b || typeof b !== 'object') return null;
  if (b.t === 'visita') return { t: 'visita', de: FONTES.includes(b.de) ? b.de : 'outros', novo: b.novo === true };
  if (b.t === 'produto' && /^[\w-]{1,40}$/.test(String(b.id))) return { t: 'produto', id: String(b.id) };
  if (b.t === 'whats') return { t: 'whats' };
  return null;
}

async function hash(txt) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (!pathname.startsWith('/api/')) return new Response('Página não encontrada', { status: 404 });
    const origem = req.headers.get('Origin') || '';
    if (req.method !== 'POST' || !env.ORIGENS.split(',').includes(origem)) return new Response(null, { status: 403 });
    const cab = { 'Access-Control-Allow-Origin': origem, 'Vary': 'Origin', 'Cache-Control': 'no-store' };
    const txt = await req.text();
    let b = null;
    if (txt.length <= 500) try { b = JSON.parse(txt); } catch (e) {}
    const contador = env.CONTADOR.get(env.CONTADOR.idFromName('loja'));

    if (pathname === '/api/contar') {
      const ev = validar(b);
      if (!ev) return new Response(null, { status: 400, headers: cab });
      if (!ROBO.test(req.headers.get('User-Agent') || '')) await contador.contar(ev);
      return new Response(null, { status: 204, headers: cab });
    }
    if (pathname === '/api/relatorio') {
      if (!b || typeof b.chave !== 'string' || await hash(b.chave) !== env.CHAVE_HASH) return new Response(null, { status: 401, headers: cab });
      const mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(b.mes) ? b.mes : hoje().slice(0, 7);
      return Response.json(await contador.relatorio(mes), { headers: cab });
    }
    return new Response(null, { status: 404, headers: cab });
  }
};
