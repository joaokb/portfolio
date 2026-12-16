// Worker do site: tudo é estático, exceto
//   /ir/<id>      conta o clique e redireciona para o destino (lista em /links-destinos.json, gerada no build)
//   /ir/_visita   recebe o aviso de visita enviado pela página /links (POST)
//   /numeros      página privada com visitas e cliques por mês (senha no secret SENHA_NUMEROS)
//   /briefing/enviar  guarda uma cópia do briefing de identidade visual (POST); /briefings lista, com a mesma senha
// Contagem fica no KV CLIQUES, chave "n:<AAAA-MM>:<id>", com o número também nos metadados para listar sem ler um por um.

const ROBO = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|slurp|curl|wget/i;

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/ir/')) return ir(req, env, ctx, url);
    if (url.pathname.replace(/\/$/, '') === '/numeros') return numeros(req, env);
    if (url.pathname === '/briefing/enviar') return guardarBriefing(req, env);
    if (url.pathname.replace(/\/$/, '') === '/briefings') return briefings(req, env);
    if (url.pathname === '/orcamentos' || url.pathname.startsWith('/orcamentos/')) return orcamentos(req, env);
    return env.ASSETS.fetch(req);
  },
};

const mes = () => new Date().toISOString().slice(0, 7);

async function contar(env, id) {
  // shortcut: ler e gravar no KV não é atômico; dois cliques no mesmo instante podem contar um. Serve para volume de bio.
  const chave = `n:${mes()}:${id}`;
  const atual = Number((await env.CLIQUES.get(chave)) ?? 0) + 1;
  await env.CLIQUES.put(chave, String(atual), { metadata: { n: atual } });
}

async function ir(req, env, ctx, url) {
  const id = decodeURIComponent(url.pathname.slice(4).replace(/\/$/, ''));
  const robo = ROBO.test(req.headers.get('user-agent') ?? '');

  if (id === '_visita') {
    if (req.method === 'POST' && !robo) ctx.waitUntil(contar(env, '_visita'));
    return new Response(null, { status: 204 });
  }

  const destinos = await (await env.ASSETS.fetch(new Request(new URL('/links-destinos.json', url)))).json();
  const destino = destinos[id];
  if (!destino) return Response.redirect(new URL('/links/', url), 302);
  if (!robo) ctx.waitUntil(contar(env, id));
  return Response.redirect(new URL(destino, url), 302);
}

// Briefing de identidade visual (/briefing/): cópia de cada envio no KV, chave "b:<data ISO>:<aleatório>",
// para nada se perder se o e-mail (Web3Forms, enviado pelo navegador) falhar. Lista em /briefings, com a mesma senha de /numeros.
async function guardarBriefing(req, env) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return new Response(null, { status: 415 });
  const bruto = await req.text();
  if (bruto.length > 60000) return new Response(null, { status: 413 });
  let d;
  try {
    d = JSON.parse(bruto);
  } catch {
    return new Response(null, { status: 400 });
  }
  // campo isca: só robô preenche; responde como se tivesse dado certo
  if (d.site) return Response.json({ ok: true });
  const email = String(d.email ?? '').slice(0, 200);
  const marca = String(d.marca ?? '').slice(0, 200);
  const texto = String(d.texto ?? '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !marca || texto.length < 20) return new Response(null, { status: 422 });
  const quando = new Date().toISOString();
  await env.CLIQUES.put(`b:${quando}:${crypto.randomUUID().slice(0, 8)}`, texto, { metadata: { marca, email, quando } });
  return Response.json({ ok: true });
}

// área de orçamentos: a página estática só sai depois da senha (a mesma de /numeros)
async function orcamentos(req, env) {
  if (!senhaOk(req, env)) {
    return new Response('Acesso restrito.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Numeros", charset="UTF-8"', 'cache-control': 'no-store' },
    });
  }
  const pagina = await env.ASSETS.fetch(req);
  const res = new Response(pagina.body, pagina);
  res.headers.set('cache-control', 'no-store');
  res.headers.set('x-robots-tag', 'noindex, nofollow');
  return res;
}

async function briefings(req, env) {
  if (!senhaOk(req, env)) {
    return new Response('Acesso restrito.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Numeros", charset="UTF-8"', 'cache-control': 'no-store' },
    });
  }
  const chaves = [];
  let cursor;
  do {
    const r = await env.CLIQUES.list({ prefix: 'b:', cursor });
    chaves.push(...r.keys);
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor);
  chaves.reverse();
  // shortcut: lê os 30 mais recentes por inteiro; passa a paginar se juntar muitos briefings
  const itens = await Promise.all(
    chaves.slice(0, 30).map(async (k) => {
      const m = k.metadata ?? {};
      const texto = (await env.CLIQUES.get(k.name)) ?? '';
      const data = new Date(m.quando ?? 0).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
      return `<details><summary><b>${esc(m.marca ?? '')}</b> ${esc(m.email ?? '')} <span>${esc(data)}</span></summary><pre>${esc(texto)}</pre></details>`;
    }),
  );
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Briefings recebidos</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#e4e5e0;color:#000;max-width:46rem;margin:0 auto;padding:2rem 1rem}
h1{font-size:1.6rem;margin:0 0 1.5rem}details{border-bottom:1px solid #bfc1ba;padding:.7rem 0}summary{cursor:pointer}summary span{color:#5b5d57}
pre{white-space:pre-wrap;font:inherit;font-size:.95rem;margin:.8rem 0 0}</style>
<h1>Briefings recebidos (${chaves.length})</h1>${itens.join('') || '<p>Nenhum briefing recebido ainda.</p>'}</html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

// compara sem revelar pelo tempo de resposta quantos caracteres batem
function iguais(a, b) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let dif = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) dif |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return dif === 0;
}

function senhaOk(req, env) {
  if (!env.SENHA_NUMEROS) return false;
  const [tipo, valor] = (req.headers.get('authorization') ?? '').split(' ');
  if (tipo !== 'Basic' || !valor) return false;
  let texto = '';
  try {
    texto = atob(valor);
  } catch {
    return false;
  }
  return iguais(texto.slice(texto.indexOf(':') + 1), env.SENHA_NUMEROS);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function numeros(req, env) {
  if (!senhaOk(req, env)) {
    return new Response('Acesso restrito.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Numeros", charset="UTF-8"', 'cache-control': 'no-store' },
    });
  }

  const linhas = {};
  let cursor;
  do {
    const r = await env.CLIQUES.list({ prefix: 'n:', cursor });
    for (const k of r.keys) {
      const [, m, id] = k.name.split(':');
      (linhas[m] ??= {})[id] = k.metadata?.n ?? 0;
    }
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor);

  const meses = Object.keys(linhas).sort().reverse();
  const tabelas = meses
    .map((m) => {
      const { _visita = 0, ...cliques } = linhas[m];
      const total = Object.values(cliques).reduce((s, n) => s + n, 0);
      const itens = Object.entries(cliques)
        .sort((a, b) => b[1] - a[1])
        .map(([id, n]) => `<tr><td>${esc(id)}</td><td>${n}</td></tr>`)
        .join('');
      return `<h2>${esc(m)}</h2><p>${_visita} visitas na página de links, ${total} cliques</p><table>${itens}</table>`;
    })
    .join('');

  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Números da página de links</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#e4e5e0;color:#000;max-width:36rem;margin:0 auto;padding:2rem 1rem}
h1{font-size:1.6rem;margin:0 0 1.5rem}h2{font-size:1.1rem;margin:2rem 0 .25rem}p{color:#5b5d57;margin:0 0 .5rem}
table{width:100%;border-collapse:collapse}td{padding:.45rem 0;border-bottom:1px solid #bfc1ba}td:last-child{text-align:right;font-variant-numeric:tabular-nums}</style>
<h1>Números da página de links</h1>${tabelas || '<p>Nenhuma visita ou clique registrado ainda.</p>'}</html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
