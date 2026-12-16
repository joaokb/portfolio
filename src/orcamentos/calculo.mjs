// Contas da área de orçamentos (/orcamentos/). Sem DOM: o teste roda no Node (node --test src/orcamentos/).
// A página inclui este arquivo inteiro dentro do HTML protegido por senha (nada vai para /_astro/, que é público).

export const r50 = (n) => Math.round(n / 50) * 50;

// calculadora: base × fatores, + custos diretos, imposto por dentro, 3 faixas (lógica da calculadora standalone do João)
export function preco(base, mults, custos, imposto) {
  const fator = mults.reduce((a, m) => a * m, 1);
  const hon = base * fator;
  const p = (hon + custos) / (1 - imposto / 100);
  const faixa = (k) => [r50(p * k), r50(p * 1.3 * k)];
  return { fator, hon, preco: p, eco: faixa(0.75), rec: faixa(1), prem: faixa(1.4) };
}

// documento: o preço vem primeiro e o valor da hora sai dele.
// Linhas "fixo" opcionais ficam fora do total; as fixas obrigatórias somam ao total, sem entrar no valor da hora.
export function documento(itens, precoAlvo, descontoPct) {
  const horas = itens.filter((i) => i.tipo === 'horas').reduce((s, i) => s + (+i.qtd || 0) * (+i.horas || 0), 0);
  const fixos = itens.filter((i) => i.tipo === 'fixo' && !i.opcional).reduce((s, i) => s + (+i.valor || 0), 0);
  const total = (+precoAlvo || 0) + fixos;
  const valorHora = horas ? Math.round(((+precoAlvo || 0) / horas) * 100) / 100 : 0;
  const avista = Math.round(total * (1 - (+descontoPct || 0) / 100) * 100) / 100;
  return { horas, valorHora, total, avista };
}

const reais = (casas) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
// R$ 800 sem centavos quando é inteiro; R$ 22,86 quando não é
export const brl = (n) => reais(Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2).format(n);
