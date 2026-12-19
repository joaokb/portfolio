// /llms.txt: resumo do site em texto puro para buscadores de IA (formato llmstxt.org).
// Montado no build a partir de perfil.json e dos cases, então acompanha o que é editado no /admin.
// Só entra o que já está publicado no site: nada aqui é escrito à parte.
import type { APIRoute } from 'astro';
import perfil from '../data/perfil.json';
import { publicados } from '../projetos';
import { textoPerfil } from '../i18n';

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const projetos = await publicados();
  const lista = (itens: string[]) => (itens.length > 1 ? `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}` : itens[0] ?? '');
  // mesmo critério da página Sobre: marca de competição ou faculdade não é cliente
  const clientes = [
    ...new Set(projetos.filter((p) => !/competi|concurso|tcc|faculdade|clube de cria|estudante/i.test(p.data.context ?? '')).map((p) => p.data.client)),
  ];
  const ouros = perfil.premios.filter((p) => p.nivel === 'Ouro').map((p) => `Ouro no ${p.festival} ${p.ano} (${p.projeto})`);
  const status = textoPerfil('pt').status;

  const resumo = projetos.map(
    ({ id, data: d }) =>
      `- [${d.title}](${url(`/projetos/${id}/`)}): ${d.discipline}, ${d.client}, ${d.year}.` +
      (d.context ? ` ${d.context}.` : '') +
      (d.award ? ` ${d.award}.` : ''),
  );
  const detalhe = projetos.flatMap(({ id, data: d, body }) => [
    `### ${d.title}`,
    '',
    `- Página: ${url(`/projetos/${id}/`)}`,
    `- Cliente: ${d.client}`,
    `- Ano: ${d.year}`,
    `- Tipo de trabalho: ${d.discipline}`,
    ...(d.role ? [`- Função de ${perfil.nome}: ${d.role}`] : []),
    ...(d.context ? [`- Contexto: ${d.context}`] : []),
    ...(d.award ? [`- Prêmio: ${d.award}`] : []),
    ...(d.credits?.length ? [`- Créditos: ${d.credits.map((c) => `${c.name} (${c.role.toLowerCase()})`).join(', ')}`] : []),
    ...(d.behance ? [`- Behance: ${d.behance}`] : []),
    '',
    ...(body?.trim() ? [body.trim(), ''] : []),
  ]);

  const texto = [
    `# ${perfil.nome}, ${perfil.cargo.toLowerCase()} e designer gráfico em ${perfil.cidade}`,
    '',
    `> ${perfil.bio}`,
    '',
    `- Nome: ${perfil.nome}`,
    `- Profissão: ${perfil.cargo} e designer gráfico`,
    `- Cidade: ${perfil.cidade}, Brasil`,
    `- Disponibilidade: ${status}`,
    `- Contato: ${perfil.email}`,
    `- Site: ${url('/')}`,
    `- Competências: ${perfil.competencias.join(', ')}`,
    `- Ferramentas: ${perfil.ferramentas}`,
    `- Idiomas: ${perfil.idiomas.map((i) => `${i.idioma} (${i.nivel.toLowerCase()})`).join(', ')}`,
    '',
    `Este é o portfólio pessoal de ${perfil.nome}. Reúne ${projetos.length} trabalhos de campanha, key visual e identidade visual feitos em agências, para clientes próprios e em competições de criatividade, cada um com contexto, função, créditos e prêmios. É escrito para recrutadores, diretores de criação, agências e clientes que procuram um diretor de arte. Os trabalhos de competição ou de faculdade dizem isso no campo "Contexto", e as marcas desses trabalhos não eram clientes.`,
    '',
    '## Sobre',
    '',
    perfil.sobre,
    '',
    '## Perguntas frequentes',
    '',
    `### Quem é ${perfil.nome}?`,
    `Diretor de arte e designer gráfico em ${perfil.cidade}, com 7 anos em publicidade. Trabalha com campanhas, key visuals, identidade visual e design gráfico, do conceito à peça final.`,
    '',
    `### Como contratar ${perfil.nome}?`,
    `${status}. Contato: ${perfil.email}, ou pelo formulário em ${url('/#contato')}.`,
    '',
    '### Quais são os principais prêmios e clientes?',
    `${lista(ouros)}, entre ${perfil.premios.length} prêmios e shortlists. Entre os clientes do portfólio estão ${lista(clientes)}.`,
    '',
    '## Páginas',
    `- [Portfólio](${url('/')}): índice de trabalhos, com acesso a cada case e ao formulário de contato`,
    `- [Sobre](${url('/sobre/')}): trajetória, experiência, prêmios, formação e perguntas frequentes`,
    `- [Currículo](${url('/curriculo/')}): currículo completo, com versão em PDF`,
    '',
    '## Contato',
    `- [E-mail](mailto:${perfil.email}): ${perfil.email}`,
    `- [Formulário de contato](${url('/#contato')}): mensagem rápida pelo site`,
    ...perfil.links.filter((l) => !l.url.includes('/curriculo')).map((l) => `- [${l.nome}](${l.url}): perfil de ${perfil.nome} no ${l.nome}`),
    '',
    '## Trabalhos',
    ...resumo,
    '',
    '## Prêmios',
    ...perfil.premios.map((p) => `- ${p.nivel} no ${p.festival} ${p.ano}: ${p.projeto}` + (p.slug ? ` (${url(`/projetos/${p.slug}/`)})` : '')),
    '',
    '## Experiência',
    ...perfil.experiencia.map((e) => `- ${e.funcao}, ${e.empresa} (${e.meses})` + (e.descricao ? `: ${e.descricao}` : '')),
    '',
    '## Formação',
    ...perfil.formacao.map((f) => `- ${f.curso}, ${f.instituicao} (${f.periodo})`),
    '',
    '## Cursos',
    ...perfil.cursos.map((c) => `- ${c.curso}, ${c.instituicao} (${c.ano})`),
    '',
    '## Trabalhos em detalhe',
    '',
    ...detalhe,
    '## Optional',
    `- [English version](${url('/en/')}): o mesmo portfólio em inglês`,
    `- [About (English)](${url('/en/sobre/')}): página Sobre em inglês`,
    `- [Résumé (English)](${url('/en/curriculo/')}): currículo em inglês`,
    `- [Links](${url('/links/')}): lista de links de ${perfil.nome}`,
    `- [Everyday carry](${url('/edc/')}): o que ${perfil.nome} carrega todo dia`,
    '',
  ].join('\n');
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
