// Editor da área de orçamentos. A página junta calculo.mjs + modelos.mjs + este arquivo num só <script type="module">
// dentro do HTML protegido, por isso as funções deles (preco, documento, brl, PADRAO, MODELOS...) já estão no escopo.
/* global preco, documento, brl, PADRAO, MODELOS, BRINDES, CONDICOES, NOME, CARGO, FOTO, FAIXA */

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
// **negrito** e ==destaque== nos textos do documento
const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\n/g, '<br>');
const num = (n) => (+n || 0).toLocaleString('pt-BR');
const clone = (o) => structuredClone(o);
const ler = (k, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? padrao;
  } catch {
    return padrao;
  }
};
const gravar = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

const CAMPOS_MODELO = ['capa', 'prazo', 'tituloServ', 'texto1', 'texto2', 'quadro', 'tituloDoc', 'itens'];
let cfg = ler('kb-orc-cfg', clone(PADRAO));
// v2: os modelos e o rascunho da v1 citavam o valor por hora
let modelos = ler('kb-orc-modelos-v2', clone(MODELOS));
// serviço novo no código entra no fim da lista já salva no navegador, sem mexer nos valores ajustados
const completar = () => {
  PADRAO.jobs.slice(cfg.jobs.length).forEach((j) => cfg.jobs.push(clone(j)));
  MODELOS.slice(modelos.length).forEach((m) => modelos.push(clone(m)));
};
completar();
const novoDoc = (s) => ({
  servico: s,
  cliente: '',
  projeto: '',
  ano: new Date().getFullYear(),
  preco: 0,
  ...clone(CONDICOES),
  brindes: clone(BRINDES),
  mostrarBrindes: true,
  ...clone(modelos[s]),
});
let doc = ler('kb-orc-doc-v2', null) ?? novoDoc(0);
const salvarDoc = () => gravar('kb-orc-doc-v2', doc);
const textosDoServico = () => clone(Object.fromEntries(CAMPOS_MODELO.map((k) => [k, doc[k]])));

/* ───────── calculadora ───────── */
let textoCopia = '';
function montarCalculadora() {
  $('#servico').innerHTML = cfg.jobs.map((j, i) => `<option value="${i}">${esc(j[0])}</option>`).join('');
  $('#servico').value = doc.servico;
  $('#base').value = cfg.jobs[doc.servico][1];
  $('#fatores').innerHTML = cfg.factors
    .map(
      ([id, nome, opts, d]) =>
        `<label>${esc(nome)}<select id="f-${id}">` +
        opts.map((o, i) => `<option value="${i}"${i === d ? ' selected' : ''}>${esc(o[0])}</option>`).join('') +
        `</select></label>`,
    )
    .join('');
  $('#ajustes').innerHTML =
    `<fieldset><legend>Valor base por serviço (R$)</legend>` +
    cfg.jobs.map((j, i) => `<label>${esc(j[0])}<input type="number" step="50" min="0" value="${j[1]}" data-j="${i}"></label>`).join('') +
    `</fieldset>` +
    cfg.factors
      .map(
        ([, nome, opts], fi) =>
          `<fieldset><legend>${esc(nome)}</legend>` +
          opts.map((o, oi) => `<label>${esc(o[0])}<input type="number" step="0.05" min="0" value="${o[1]}" data-f="${fi}" data-o="${oi}"></label>`).join('') +
          `</fieldset>`,
      )
      .join('');
}

function calcular() {
  const base = +$('#base').value || 0;
  const sel = cfg.factors.map(([id, nome, opts]) => [nome, opts[+$('#f-' + id).value]]);
  const custos = +$('#custos').value || 0;
  const imp = Math.min(Math.max(+$('#imposto').value || 0, 0), 60);
  const p = preco(base, sel.map((s) => s[1][1]), custos, imp);
  const faixas = [
    ['Econômico', p.eco],
    ['Recomendado', p.rec],
    ['Premium', p.prem],
  ];
  $('#faixas').innerHTML = faixas
    .map(
      ([n, [a, b]]) =>
        `<li${n === 'Recomendado' ? ' class="rec"' : ''}><span>${n}</span><b>${brl(a)} a ${brl(b)}</b><button type="button" data-usar="${a}">Usar ${brl(a)}</button></li>`,
    )
    .join('');
  const linhas = [
    ['Valor base', brl(base)],
    ...sel.map(([n, o]) => [`${n}: ${o[0]}`, '×' + o[1]]),
    ['Fator total', '×' + p.fator.toFixed(2)],
    ['Honorário', brl(p.hon)],
    ['Custos diretos', '+ ' + brl(custos)],
    [`Imposto ${imp}% (por dentro)`, '÷ ' + (1 - imp / 100).toFixed(3)],
    ['Preço de referência', brl(p.preco)],
  ];
  $('#detalhe').innerHTML = linhas.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('');
  textoCopia =
    `Orçamento: ${cfg.jobs[doc.servico][0]}\n` +
    linhas.map((l) => l.join(': ')).join('\n') +
    '\n\n' +
    faixas.map(([n, [a, b]]) => `${n}: ${brl(a)} a ${brl(b)}`).join('\n');
}

/* ───────── editor do documento ───────── */
function preencherCampos() {
  for (const el of document.querySelectorAll('[data-campo]')) {
    const v = doc[el.dataset.campo];
    if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v ?? '';
  }
}

function montarItens() {
  $('#itens').innerHTML = doc.itens
    .map(
      (it, i, a) => `<fieldset class="item" data-pos="${i}"><legend><span class="alca" draggable="true" data-arrastar="${i}" title="Arraste para mudar a ordem" aria-hidden="true">⠿</span> Item ${i + 1}</legend>
  <div class="linha2">
    <label>Tipo<select data-item="${i}" data-k="tipo">
      ${['horas', 'fixo', 'cortesia'].map((t) => `<option${t === it.tipo ? ' selected' : ''} value="${t}">${{ horas: 'Incluso', fixo: 'Valor fixo', cortesia: 'Cortesia' }[t]}</option>`).join('')}
    </select></label>
    <label>Qtd<input type="number" min="0" step="1" value="${esc(it.qtd ?? 1)}" data-item="${i}" data-k="qtd"></label>
    ${it.tipo === 'horas' ? `<label>Horas cada (só para você)<input type="number" min="0" step="0.5" value="${esc(it.horas ?? 0)}" data-item="${i}" data-k="horas"></label>` : ''}
    ${it.tipo === 'fixo' ? `<label>Valor (R$)<input type="number" min="0" step="10" value="${esc(it.valor ?? 0)}" data-item="${i}" data-k="valor"></label>` : ''}
  </div>
  <label>Serviço<input value="${esc(it.nome)}" data-item="${i}" data-k="nome"></label>
  <label>Subtítulo (opcional)<input value="${esc(it.sub)}" data-item="${i}" data-k="sub"></label>
  ${it.tipo === 'fixo' ? `<label class="marca"><input type="checkbox"${it.opcional ? ' checked' : ''} data-item="${i}" data-k="opcional"> Opcional, pago à parte (fica fora do total)</label>` : ''}
  <label>Nota de rodapé (opcional, ganha asterisco)<textarea rows="2" data-item="${i}" data-k="nota">${esc(it.nota)}</textarea></label>
  <div class="item-acoes">
    <button type="button" class="fraco" data-mover="${i}" data-para="${i - 1}"${i === 0 ? ' disabled' : ''}>Subir</button>
    <button type="button" class="fraco" data-mover="${i}" data-para="${i + 1}"${i === a.length - 1 ? ' disabled' : ''}>Descer</button>
    <button type="button" class="fraco" data-remover="${i}">Remover item</button>
  </div>
</fieldset>`,
    )
    .join('');
}

// a ordem dos itens no editor é a ordem da tabela de preço
function moverItem(de, para) {
  if (de === para || para < 0 || para >= doc.itens.length) return;
  doc.itens.splice(para, 0, ...doc.itens.splice(de, 1));
  montarItens();
  tudo();
}

// arrastar pela alça (mouse); no toque e no teclado ficam os botões Subir e Descer
let arrastando = null;
$('#itens').addEventListener('dragstart', (e) => {
  const alca = e.target.closest?.('[data-arrastar]');
  if (!alca) return;
  arrastando = +alca.dataset.arrastar;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', '');
  e.dataTransfer.setDragImage(alca.closest('.item'), 20, 20);
  alca.closest('.item').classList.add('arrastando');
});
$('#itens').addEventListener('dragover', (e) => {
  if (arrastando === null) return;
  const alvo = e.target.closest('.item');
  if (!alvo) return;
  e.preventDefault();
  document.querySelectorAll('#itens .sobre').forEach((f) => f !== alvo && f.classList.remove('sobre'));
  alvo.classList.add('sobre');
});
$('#itens').addEventListener('drop', (e) => {
  const alvo = e.target.closest('.item');
  if (arrastando === null || !alvo) return;
  e.preventDefault();
  const de = arrastando;
  arrastando = null;
  moverItem(de, +alvo.dataset.pos);
});
$('#itens').addEventListener('dragend', () => {
  arrastando = null;
  document.querySelectorAll('#itens .arrastando, #itens .sobre').forEach((f) => f.classList.remove('arrastando', 'sobre'));
});

function montarBrindes() {
  $('#brindes').innerHTML = doc.brindes
    .map(
      (b, i) => `<div class="brinde-ed">
  <label class="marca"><input type="checkbox"${b.ativo ? ' checked' : ''} data-brinde="${i}" data-k="ativo"> Oferecer</label>
  <input value="${esc(b.texto)}" data-brinde="${i}" data-k="texto" aria-label="Texto do brinde ${i + 1}">
</div>`,
    )
    .join('');
}

/* ───────── prévia A4 ───────── */
// {prazo} e {extra} nos textos; sem valor, fica um aviso visível no lugar
const campos = (s) =>
  String(s ?? '')
    .replaceAll('{prazo}', doc.prazo?.trim() || '[prazo]')
    .replaceAll('{extra}', +doc.extra ? brl(+doc.extra) : '[valor da alteração extra]');
const txt = (s) => fmt(campos(s));
// a fonte da assinatura não tem letras acentuadas: ã/õ viram a letra + o "~" da fonte por cima (CSS .til); outros acentos caem
const assinatura = (s) =>
  [...String(s).normalize('NFD').replace(/[\u0300-\u0302\u0304-\u036f]/g, '')]
    .map((c, i, a) => (c === '\u0303' ? '' : a[i + 1] === '\u0303' ? `<span class="til">${esc(c)}</span>` : esc(c)))
    .join('');

function previa() {
  const d = documento(doc.itens, doc.preco, doc.desconto);
  const comNota = doc.itens.filter((i) => i.nota?.trim());
  const ast = (i) => (comNota.includes(i) ? '*'.repeat(comNota.indexOf(i) + 1) : '');
  const brindes = doc.mostrarBrindes ? doc.brindes.filter((b) => b.ativo && b.texto.trim()) : [];
  const temPag2 = [doc.tituloServ, doc.texto1, doc.texto2, doc.quadro].some((t) => t?.trim());
  const rodapeCapa = `<p class="capa-sobre"><b>ORÇAMENTO ${esc(doc.ano)}</b><br>${esc(doc.capa)}</p>`;

  const linhas = doc.itens
    .map((it, i) => {
      const qtd = `${num(it.qtd ?? 1)}x`;
      const valor = it.tipo === 'fixo' ? brl(+it.valor || 0) : it.tipo === 'cortesia' ? 'Cortesia' : 'Incluso';
      return `<tr><td class="n">${i + 1}</td><td class="serv"><b>${esc(it.nome)}${ast(it)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</td><td>${qtd}</td><td><b>${valor}</b></td></tr>`;
    })
    .join('');

  const paginas = [
    `<section class="pg pg-capa">
      <p class="capa-sobre"><b>ORÇAMENTO ${esc(doc.ano)}</b><br><span>${esc(doc.capa)}</span></p>
      <div class="capa-centro">
        <div class="capa-id">
          ${FOTO ? `<figure class="capa-foto"><img src="${esc(FOTO)}" alt=""></figure>` : ''}
          <div>
            <p class="capa-nome">${esc(NOME).replace(' ', '<span>')}</span></p>
            ${CARGO ? `<p class="capa-cargo">${esc(CARGO)}</p>` : ''}
          </div>
        </div>
        <p class="capa-projeto">Projeto de<br><span>${esc(doc.projeto) || '[nome do projeto]'}</span></p>
      </div>
      <p class="capa-faixa" aria-hidden="true">${[...FAIXA, ...FAIXA].map((f) => `<span>${esc(f)}</span>`).join('')}</p>
    </section>`,
    temPag2 &&
      `<section class="pg pg-escura pg-texto">
      <h2>${esc(doc.tituloServ)}</h2>
      ${doc.texto1 ? `<p>${txt(doc.texto1)}</p>` : ''}
      ${doc.texto2 ? `<p>${txt(doc.texto2)}</p>` : ''}
      ${doc.quadro ? `<p class="quadro">${txt(doc.quadro)}</p>` : ''}
      <p class="assina-pe">${esc(NOME)}</p>
    </section>`,
    `<section class="pg pg-orc">
      <header class="orc-cab"><span>Orçamento</span><span class="orc-cliente"><b>Cliente:</b> ${esc(doc.cliente) || '[cliente]'}</span></header>
      <h2 class="orc-tit">${txt(doc.tituloDoc)}</h2>
      <table class="orc-tab">
        <thead><tr><th class="faixa" colspan="2">Serviços</th><th>Qtd</th><th>Valor</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table>
      ${comNota.length ? `<div class="notas">${comNota.map((it, k) => `<p>${'*'.repeat(k + 1)}${txt(it.nota)}</p>`).join('')}</div>` : ''}
      <div class="orc-pe">
        <div class="assin"><p class="assin-nome" aria-label="${esc(NOME)}">${assinatura(NOME)}</p><p>${esc(CARGO)}</p></div>
        <div class="invest">
          <p><b>Investimento:</b></p>
          <p class="total">TOTAL: <b>${brl(d.total)}</b></p>
          ${doc.parcelas ? `<p class="parc">${esc(doc.parcelas)}</p>` : ''}
        </div>
      </div>
      <footer class="orc-rod">
        ${doc.pix ? `<b>PIX: ${esc(doc.pix)}</b>` : ''}
        ${+doc.desconto ? `<span>Desconto de ${num(doc.desconto)}% à vista (${brl(d.avista)})</span>` : ''}
      </footer>
    </section>`,
    brindes.length &&
      `<section class="pg pg-brinde">
      <p class="brinde-extra">Extra</p>
      <h2>${brindes.length > 1 ? 'Escolha o seu <mark>brinde!</mark>' : 'Seu <mark>brinde!</mark>'}</h2>
      <ul class="brinde-lista">${brindes.map((b) => `<li>${fmt(b.texto)}</li>`).join('')}</ul>
      <p>Nós gostamos sempre de entregar <strong>mais do que o cliente espera!</strong></p>
      <p>${
        brindes.length > 1
          ? `Então, apresentamos a você <strong>${brindes.length} opções de brindes</strong> que você pode escolher para receber junto à entrega do projeto, totalmente grátis!`
          : 'Então, apresentamos a você <strong>um brinde</strong> para receber junto à entrega do projeto, totalmente grátis!'
      }</p>
    </section>`,
    `<section class="pg pg-escura pg-fim">
      <p class="assina-grande" aria-hidden="true">${esc(NOME).replace(' ', '<br>')}</p>
      <p class="fim-obrigado">Obrigado<br>pela sua <span>atenção :)</span></p>
      ${rodapeCapa}
    </section>`,
  ].filter(Boolean);
  $('#previa').innerHTML = paginas.join('');
  $('#resumo-doc').textContent = `${paginas.length} páginas, total ${brl(d.total)}`;
  // estimativa só para o João conferir se o preço cobre o tempo; não vai para o PDF
  $('#estimativa').textContent = d.horas ? `Estimativa interna: ${num(d.horas)} h, ${brl(d.valorHora)} por hora.` : '';
}

function tudo() {
  calcular();
  previa();
  salvarDoc();
}

/* ───────── eventos ───────── */
const editor = $('#editor');
editor.addEventListener('input', (e) => {
  const t = e.target;
  const valor = t.type === 'checkbox' ? t.checked : t.type === 'number' ? +t.value : t.value;
  if (t.id === 'servico') {
    // troca de serviço: carrega o modelo dele, mantém cliente, projeto, preço e condições
    // as edições de cada serviço ficam guardadas: voltar a ele traz o texto editado, não o modelo
    const s = +t.value;
    const rascunhos = { ...doc.rascunhos, [doc.servico]: textosDoServico() };
    doc = { ...doc, servico: s, rascunhos, ...clone(rascunhos[s] ?? modelos[s]) };
    $('#base').value = cfg.jobs[s][1];
    preencherCampos();
    montarItens();
  }
  if (t.dataset.campo) doc[t.dataset.campo] = valor;
  if (t.dataset.item) {
    doc.itens[+t.dataset.item][t.dataset.k] = valor;
    if (t.dataset.k === 'tipo') montarItens();
  }
  if (t.dataset.brinde) doc.brindes[+t.dataset.brinde][t.dataset.k] = valor;
  if (t.dataset.j) {
    cfg.jobs[+t.dataset.j][1] = +t.value || 0;
    if (+t.dataset.j === doc.servico) $('#base').value = t.value;
    gravar('kb-orc-cfg', cfg);
  }
  if (t.dataset.f) {
    cfg.factors[+t.dataset.f][2][+t.dataset.o][1] = +t.value || 0;
    gravar('kb-orc-cfg', cfg);
  }
  tudo();
});

const aviso = (txt) => {
  $('#aviso').textContent = txt;
};

editor.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.usar) {
    doc.preco = +b.dataset.usar;
    $('[data-campo="preco"]').value = doc.preco;
    aviso(`Preço do orçamento: ${brl(doc.preco)}.`);
  } else if (b.dataset.mover) {
    const de = +b.dataset.mover;
    const para = +b.dataset.para;
    moverItem(de, para);
    // o foco segue o item; no topo ou no fim, vai para o botão que ainda funciona
    const bs = [...document.querySelectorAll(`[data-pos="${para}"] [data-mover]`)];
    const alvo = bs[para < de ? 0 : 1];
    (alvo.disabled ? bs.find((x) => !x.disabled) : alvo)?.focus();
  } else if (b.dataset.remover) {
    doc.itens.splice(+b.dataset.remover, 1);
    montarItens();
  } else if (b.id === 'add-item') {
    doc.itens.push({ tipo: 'horas', nome: '', qtd: 1, horas: 0 });
    montarItens();
  } else if (b.id === 'copiar') {
    try {
      await navigator.clipboard.writeText(textoCopia);
      aviso('Copiado.');
    } catch {
      aviso('Não foi possível copiar aqui.');
    }
  } else if (b.id === 'salvar-modelo') {
    modelos[doc.servico] = textosDoServico();
    gravar('kb-orc-modelos-v2', modelos);
    aviso(`Modelo de ${cfg.jobs[doc.servico][0]} salvo neste navegador.`);
  } else if (b.id === 'restaurar-modelo') {
    if (!confirm('Trocar os textos e itens deste serviço pelo modelo salvo?')) return;
    Object.assign(doc, clone(modelos[doc.servico]));
    preencherCampos();
    montarItens();
  } else if (b.id === 'novo') {
    if (!confirm('Começar um orçamento novo? O atual será apagado deste navegador.')) return;
    doc = novoDoc(doc.servico);
    preencherCampos();
    montarItens();
    montarBrindes();
  } else if (b.id === 'reset-valores') {
    cfg = clone(PADRAO);
    gravar('kb-orc-cfg', cfg);
    montarCalculadora();
  } else if (b.id === 'exportar') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ cfg, modelos, doc }, null, 2)], { type: 'application/json' }));
    a.download = `orcamentos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } else if (b.id === 'imprimir') {
    // o nome do arquivo do PDF sai do título da página
    const titulo = document.title;
    document.title = ['Orçamento', doc.projeto, doc.cliente].filter(Boolean).join(' - ');
    print();
    document.title = titulo;
  }
  tudo();
});

$('#importar').addEventListener('change', async (e) => {
  const arq = e.target.files[0];
  if (!arq) return;
  try {
    const d = JSON.parse(await arq.text());
    if (!d.cfg?.jobs || !d.modelos || !d.doc) throw new Error('formato');
    ({ cfg, modelos, doc } = d);
    completar();
    gravar('kb-orc-cfg', cfg);
    gravar('kb-orc-modelos-v2', modelos);
    montarCalculadora();
    preencherCampos();
    montarItens();
    montarBrindes();
    tudo();
    aviso('Backup importado.');
  } catch {
    aviso('Esse arquivo não é um backup dos orçamentos.');
  }
  e.target.value = '';
});

montarCalculadora();
preencherCampos();
montarItens();
montarBrindes();
tudo();
