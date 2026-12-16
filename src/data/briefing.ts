// Perguntas do briefing de identidade visual (/briefing/). Vieram do formulário que o João usava com clientes.
export type Pergunta = {
  id: string;
  label: string;
  type: 'text' | 'email' | 'textarea' | 'radio' | 'chips';
  required?: boolean;
  ph?: string;
  hint?: string;
  opts?: string[];
};
export type Secao = { title: string; desc: string; questions: Pergunta[] };

export const secoes: Secao[] = [
  {
    title: 'A empresa',
    desc: 'Contexto do negócio, origem e propósito. Quanto mais claro isso estiver, mais precisa será a identidade.',
    questions: [
      { id: 'email', label: 'E-mail de contato', type: 'email', required: true, ph: 'seu@email.com' },
      { id: 'nome_marca', label: 'Nome da marca a ser desenvolvida', type: 'text', required: true, ph: 'Ex.: Studio Flor, Grupo Alpha, Clínica Vital' },
      { id: 'significado', label: 'Por que a marca tem esse nome? O que ele representa?', type: 'textarea', ph: 'Conte a origem, a história, o que há por trás do nome.' },
      { id: 'necessidade', label: 'Por que as pessoas precisam da sua empresa?', type: 'textarea', ph: 'Qual problema concreto você resolve? Que transformação entrega?' },
      { id: 'descricao', label: 'Em 2 ou 3 frases, descreva o que é sua empresa.', type: 'textarea', ph: 'Como explicaria para um desconhecido no elevador.' },
      { id: 'tempo', label: 'Há quanto tempo sua empresa existe?', type: 'text', ph: 'Ex.: 3 anos, desde 2019, ainda está sendo fundada' },
      { id: 'produtos', label: 'Quais produtos ou serviços sua empresa oferece?', type: 'textarea', ph: 'Liste os principais, do mais relevante ao complementar.' },
      { id: 'diferencial', label: 'O que torna sua empresa insubstituível?', type: 'textarea', ph: 'O que você entrega que o concorrente não consegue copiar?' },
      { id: 'slogan', label: 'Sua empresa tem slogan ou tagline?', type: 'text', ph: 'Deixe em branco se ainda não tiver.' },
    ],
  },
  {
    title: 'Mercado e concorrência',
    desc: 'Entender o cenário competitivo define onde sua marca precisa se posicionar.',
    questions: [
      { id: 'concorrentes', label: 'Quem são seus principais concorrentes?', type: 'textarea', ph: 'Liste marcas, sites ou nomes, diretos e indiretos.' },
      { id: 'conc_diferenca', label: 'O que eles oferecem que você ainda não oferece?', type: 'textarea', ph: 'Seja honesto. Isso ajuda a construir a diferenciação.' },
      { id: 'conc_fraqueza', label: 'Qual fraqueza clara você enxerga nos seus concorrentes?', type: 'textarea', ph: 'Onde eles falham com os clientes? Qual brecha você pode ocupar?' },
      { id: 'mvv', label: 'Missão, visão e valores da sua empresa.', type: 'textarea', ph: 'Se ainda não estiverem formalizados, descreva com suas palavras o que guia as decisões.' },
    ],
  },
  {
    title: 'Público-alvo',
    desc: 'A identidade visual é uma linguagem e precisa ser nativa para quem você quer atrair.',
    questions: [
      { id: 'classe_social', label: 'Classe social do seu público principal', type: 'text', ph: 'Ex.: classe A/B, média-alta, classe C urbana' },
      { id: 'faixa_etaria', label: 'Faixa etária predominante', type: 'text', ph: 'Ex.: 25 a 40 anos, jovens adultos' },
      { id: 'genero', label: 'Gênero predominante do seu público', type: 'radio', opts: ['Feminino', 'Masculino', 'Predominantemente feminino', 'Predominantemente masculino', 'Ambos de forma equilibrada'] },
      { id: 'publico_desc', label: 'Descreva seu cliente ideal com detalhes.', type: 'textarea', ph: 'Rotina, valores, o que consome, como se comunica, o que o motiva.' },
      { id: 'descricao_marca', label: 'Como você quer que seus clientes descrevam sua marca?', type: 'textarea', ph: 'Ex.: "a referência premium do setor", "acessível e confiável"' },
      { id: 'como_encontra', label: 'Como seu cliente vai encontrar sua empresa?', type: 'textarea', ph: 'Redes sociais, Google, indicação, evento, loja física, marketplace' },
      { id: 'onde_logo', label: 'Onde o logotipo vai aparecer com mais frequência?', type: 'textarea', ph: 'Ex.: Instagram, embalagem, site, uniforme, outdoor, cartão, sacola' },
    ],
  },
  {
    title: 'Personalidade da marca',
    desc: 'Toda marca forte tem uma personalidade consistente. Esta etapa define o caráter da sua.',
    questions: [
      {
        id: 'personalidade',
        label: 'Se a sua marca fosse uma pessoa, como ela seria?',
        type: 'chips',
        hint: 'Marque todas as características que a representam com honestidade.',
        opts: ['Extrovertida', 'Introvertida', 'Alegre', 'Séria', 'Conservadora', 'Liberal', 'Elegante', 'Despojada', 'Criativa', 'Técnica', 'Moderna', 'Clássica', 'Sofisticada', 'Popular', 'Exclusiva', 'Acessível', 'Ousada', 'Discreta', 'Dinâmica', 'Calma', 'Jovem', 'Madura', 'Feminina', 'Masculina', 'Neutra', 'Sustentável', 'Tecnológica', 'Artesanal', 'Urbana', 'Natural', 'Internacional', 'Local', 'Luxuosa', 'Irreverente', 'Confiável', 'Desafiadora', 'Empática', 'Direta', 'Provocadora'],
      },
      { id: 'top3', label: 'Das que você marcou, escolha as 3 que melhor definem a marca.', type: 'text', ph: 'Ex.: ousada, tecnológica, exclusiva' },
      { id: 'nao_e', label: 'Liste 3 coisas que sua marca definitivamente não é.', type: 'text', ph: 'Ex.: não é infantil, não é genérica, não é conservadora' },
      { id: 'extra_perso', label: 'Alguma característica que não apareceu acima?', type: 'text', ph: 'Opcional. Seja específico.' },
    ],
  },
  {
    title: 'Identidade visual',
    desc: 'Preferências visuais, restrições e o universo estético que faz sentido para a sua marca.',
    questions: [
      { id: 'cores_sim', label: 'Há alguma cor que você quer na sua identidade?', type: 'text', ph: 'Ex.: tons de verde, azul profundo, dourado, ou "sem preferência"' },
      { id: 'cores_nao', label: 'Há alguma cor que você não quer?', type: 'text', ph: 'Ex.: evito vermelho forte, nada de amarelo' },
      { id: 'elementos_nao', label: 'Algum elemento visual que você não quer na marca?', type: 'textarea', ph: 'Ex.: sem fontes manuscritas, sem ícones genéricos, sem efeitos dourados' },
      {
        id: 'atributos_vis',
        label: 'Marque os atributos visuais que combinam com o que você imagina',
        type: 'chips',
        hint: 'Escolha os que mais combinam com a identidade que você quer construir.',
        opts: ['Moderna', 'Elegante', 'Vibrante', 'Digital', 'Ousada', 'Minimalista', 'Colorida', 'Sóbria', 'Geométrica', 'Orgânica', 'Manuscrita', 'Serifada', 'Bold', 'Delicada', 'Industrial', 'Natural', 'Vintage', 'Futurista', 'Lúdica', 'Clean', 'Artística', 'Icônica', 'Abstrata', 'Figurativa', 'Premium', 'Acessível', 'Artesanal', 'Tecnológica', 'Editorial', 'Institucional'],
      },
      {
        id: 'estabelecimento',
        label: 'Você já tem estabelecimento físico com cores e mobiliário definidos?',
        hint: 'Ajuda a alinhar a identidade ao ambiente físico.',
        type: 'radio',
        opts: ['Sim', 'Não', 'Não tenho ponto físico'],
      },
      { id: 'materiais', label: 'Quais peças gráficas você vai precisar além do logotipo?', type: 'textarea', ph: 'Ex.: cartão de visita, embalagem, banner, uniforme, assinatura de e-mail, apresentação' },
    ],
  },
  {
    title: 'História e referências',
    desc: 'O que é único no seu negócio e o que te inspira visualmente.',
    questions: [
      { id: 'historia', label: 'Há uma história especial por trás da empresa ou de algum produto?', type: 'textarea', ph: 'Origem, motivação pessoal, momento de virada, algo que poucos sabem.' },
      { id: 'referencias', label: 'Indique pelo menos 3 marcas ou projetos que te agradam visualmente.', required: true, type: 'textarea', ph: 'Pode ser de qualquer segmento. O importante é a estética.' },
      { id: 'nao_referencias', label: 'Indique marcas que não te agradam visualmente, e por quê.', type: 'textarea', ph: 'Opcional, mas ajuda muito. Ex.: "parece datado", "parece genérico"' },
      { id: 'obs', label: 'Alguma observação, restrição ou informação extra?', type: 'textarea', ph: 'Espaço livre para o que não coube nas perguntas anteriores.' },
    ],
  },
];
