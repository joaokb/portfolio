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
// Nos textos, **assim** fica em negrito e ==assim== fica no quadro de destaque.
const vazio = (nome) => ({ capa: nome.toUpperCase(), tituloServ: '', texto1: '', texto2: '', quadro: '', tituloDoc: '', itens: [] });

export const MODELOS = [
  {
    capa: 'BRANDING PROFISSIONAL',
    tituloServ: 'Projeto de Identidade Visual',
    texto1: 'O serviço de criação de uma **Identidade Visual Completa** toma por volta de ==8 a 15 dias úteis== para ser concluído com muita dedicação e capricho.',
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
      {
        tipo: 'cortesia',
        nome: 'Alterações',
        qtd: 2,
        nota: 'Alterações - É concedido 2 alterações grátis!\nApós isto, será cobrado o valor por hora para cada alteração necessária.',
      },
    ],
  },
  vazio('Desenvolvimento de logotipo'),
  vazio('Apresentações'),
  vazio('KV de eventos'),
  vazio('Criação de papelaria'),
  vazio('Mídia off'),
  vazio('Criação de uniforme esportivo'),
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
};
