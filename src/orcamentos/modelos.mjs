// Valores iniciais da área de orçamentos. Os textos do Branding vêm da proposta atual do João
// ("Orçamento Identidade Visual 2026"), copiados como estão. Os outros serviços ficam vazios para ele preencher.
// No uso, tudo pode ser editado e salvo no navegador ("Salvar como modelo").

// [nome, valor base] e fatores [id, nome, [[opção, multiplicador]], opção padrão]: calculadora standalone do João
export const PADRAO = {
  jobs: [
    ['Branding completo', 8000],
    ['Desenvolvimento de logotipo', 2500],
    ['Apresentações', 1500],
    ['KV de eventos', 2500],
    ['Criação de papelaria', 1200],
    ['Mídia off', 1000],
    ['Criação de uniforme esportivo', 1800],
    ['Criação de sites', 2000],
  ],
  factors: [
    ['mercado', 'Mercado', [['Capital / grande centro', 1.2], ['Interior / cidade média', 1.0], ['Cidade pequena', 0.85], ['Remoto / online', 0.9]], 1],
    ['exp', 'Sua experiência', [['Começando (0 a 1 ano)', 0.6], ['Intermediário (1 a 3 anos)', 0.8], ['Experiente (3+ anos)', 1.0], ['Referência na área', 1.4]], 1],
    ['cliente', 'Porte do cliente', [['Pessoa física', 0.5], ['Negócio local pequeno', 0.6], ['Empresa média', 1.0], ['Grande empresa / rede', 1.4], ['Agência / intermediário', 1.1]], 1],
    ['comp', 'Complexidade', [['Simples', 0.75], ['Média', 1.0], ['Alta', 1.3], ['Muito alta', 1.6]], 1],
    ['prazo', 'Prazo', [['Normal', 1.0], ['Curto (3 a 5 dias)', 1.2], ['Urgente (menos de 48 h)', 1.5]], 0],
  ],
};

// Modelo de documento por serviço (mesma ordem de PADRAO.jobs).
// Nos textos, **assim** fica em negrito, ==assim== fica no destaque, {prazo} vira o campo Prazo e {extra} o valor da rodada extra.
// Os textos de página 2 dos serviços fora o Branding são rascunhos para o João revisar; o prazo deles fica em branco.
// Itens do tipo 'horas' aparecem no documento como "Incluso"; as horas são só estimativa interna, não vão para o PDF.
const ALTERACOES = {
  tipo: 'cortesia',
  nome: 'Alterações',
  qtd: 2,
  nota: 'Alterações - É concedido 2 alterações grátis!\nApós isto, cada alteração extra custa {extra}.',
};
const modelo = (capa, tituloServ, texto1, texto2, quadro, tituloDoc) => ({
  capa, prazo: '', tituloServ, texto1, texto2, quadro, tituloDoc, itens: [structuredClone(ALTERACOES)],
});

export const MODELOS = [
  {
    capa: 'BRANDING PROFISSIONAL',
    prazo: '8 a 15 dias úteis',
    tituloServ: 'Projeto de Identidade Visual',
    texto1: 'O serviço de criação de uma **Identidade Visual Completa** toma por volta de =={prazo}== para ser concluído com muita dedicação e capricho.',
    texto2: 'Todo projeto demanda, pesquisa de público-alvo e atualidades, isso é feito para que o resultado esteja coerente e embasado, **evitando clichês** e ideias irrelevantes.',
    quadro: 'O **logotipo** é o “ícone” que representa um negócio, já a **identidade visual** fará com que se identifique a marca mesmo quando o logo não estiver presente.',
    tituloDoc: 'Projeto de Criação de **Logo** e **ID Visual**',
    itens: [
      { tipo: 'horas', nome: 'Criação de logo', qtd: 1, horas: 10 },
      { tipo: 'horas', nome: 'Identidade Visual', qtd: 1, horas: 15 },
      { tipo: 'horas', nome: 'Aplicações gráficas', qtd: 8, horas: 1 },
      { tipo: 'horas', nome: 'Apresentação da marca', qtd: 1, horas: 2 },
      {
        tipo: 'fixo',
        nome: 'Registro de anterioridade',
        sub: '(certificado de propriedade da marca, contra cópias)',
        qtd: 1,
        valor: 150,
        opcional: true,
        nota: 'Registro de anterioridade - opcional pago a parte',
      },
      structuredClone(ALTERACOES),
    ],
  },
  modelo(
    'LOGOTIPO',
    'Projeto de Logotipo',
    'A criação de um **logotipo** toma por volta de =={prazo}== para ser concluída com dedicação e capricho.',
    'Antes de desenhar, estudo o negócio, o público e os concorrentes, para que o símbolo seja **fácil de reconhecer** e funcione do cartão de visita à fachada.',
    'O **logotipo** é a assinatura da marca. Ele precisa ser legível em tamanho pequeno, em uma cor só e em qualquer fundo.',
    'Projeto de Criação de **Logotipo**',
  ),
  modelo(
    'APRESENTAÇÕES',
    'Projeto de Apresentação',
    'A criação de uma **apresentação** toma por volta de =={prazo}==, contando o desenho dos slides e a revisão do conteúdo.',
    'Organizo o conteúdo antes do visual: cada slide tem uma ideia, e a hierarquia deixa claro **o que o público precisa lembrar**.',
    'Uma boa apresentação **sustenta a fala**, não compete com ela. O slide mostra; quem apresenta explica.',
    'Projeto de **Apresentação**',
  ),
  modelo(
    'KEY VISUAL',
    'Projeto de Key Visual',
    'A criação do **key visual** de um evento toma por volta de =={prazo}==, da ideia central até as primeiras peças.',
    'O KV parte do tema e do público do evento, e é desenhado para se desdobrar em **todas as peças**: redes sociais, banners, credenciais e telão.',
    'O **key visual** é a imagem que o público associa ao evento. Ele dá unidade a tudo o que for produzido depois.',
    'Projeto de **Key Visual**',
  ),
  modelo(
    'PAPELARIA',
    'Projeto de Papelaria',
    'A criação da **papelaria** toma por volta de =={prazo}==, incluindo a preparação dos arquivos para a gráfica.',
    'Cada peça segue a identidade visual da marca e é pensada para o uso real: **formato, papel e acabamento** são definidos com você antes da arte final.',
    'A **papelaria** é o contato físico do cliente com a marca. Um cartão bem feito passa cuidado antes da primeira conversa.',
    'Projeto de Criação de **Papelaria**',
  ),
  modelo(
    'MÍDIA OFF',
    'Projeto de Mídia Off',
    'A criação das peças de **mídia off** toma por volta de =={prazo}==, com os arquivos entregues no formato de cada veículo.',
    'As peças são pensadas para serem lidas de longe e em poucos segundos: **uma mensagem por peça**, texto curto e contraste alto.',
    'Outdoor, panfleto e cartaz disputam atenção na rua. O que funciona é a **ideia clara**, não o excesso de informação.',
    'Projeto de **Mídia Off**',
  ),
  modelo(
    'UNIFORME ESPORTIVO',
    'Projeto de Uniforme',
    'A criação de um **uniforme esportivo** toma por volta de =={prazo}==, do conceito ao arquivo para a confecção.',
    'O desenho parte da identidade do time e segue o **molde da confecção** escolhida, para que a peça saia como foi aprovada.',
    'O **uniforme** é a marca do time em campo. Ele precisa ser reconhecido de longe e ficar bem em quem veste.',
    'Projeto de Criação de **Uniforme**',
  ),
  modelo(
    'CRIAÇÃO DE SITE',
    'Projeto de Site',
    'A criação de um **site** toma por volta de =={prazo}==, do planejamento das páginas até o site publicado.',
    'Antes do visual, defino com você **o que o visitante precisa encontrar** e em que ordem. O layout parte disso e segue a identidade da marca.',
    'Um bom **site** mostra o essencial rápido e funciona bem no celular e no computador.',
    'Projeto de Criação de **Site**',
  ),
];

// brindes da página 4 (proposta atual); cada um liga e desliga antes de enviar
export const BRINDES = [
  { ativo: true, texto: 'Um **cartão de visita**!' },
  { ativo: true, texto: 'Uma **animação em vídeo** do seu logo!' },
  { ativo: true, texto: 'Um **Uniforme** para sua empresa!' },
];

export const CONDICOES = {
  parcelas: 'Opção de 50% no início e 50% na entrega!',
  pix: '(18) 99146-7500',
  desconto: 7,
  extra: 0, // valor de cada alteração além das inclusas; o João define
};
