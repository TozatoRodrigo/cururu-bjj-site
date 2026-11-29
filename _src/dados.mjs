// Dados do demo. Tudo que é do cliente vem do site atual (clientes/cururu-bjj/identidade.md).
// Texto novo (explicação dos golpes, guia de presente) está marcado com a fonte ao lado.

export const SITE = 'https://cururu-bjj-nova.vercel.app';
export const WHATSAPP = '5513981531000';
export const INSTAGRAM = 'https://instagram.com/cururubjj';
export const FRETE = 20;
export const PRECO_PECA = 59.9;
export const PRECO_COLECAO = 199.9;
export const ECONOMIA = 39.7;
export const AVISO_IMAGEM = 'Imagem ilustrativa, feita em computador a partir do modelo. O cenário não acompanha a peça. A cor e o acabamento da peça real podem variar.';

// Cores na ordem do site. `faixa` = cor de faixa de jiu-jitsu (texto do site: "branca, azul, roxa, marrom e preta
// no adulto; cinza, amarela, laranja e verde no infantil"). `hex` = amostra do próprio site (lida no print) ou da render.
export const CORES = [
  { id: 'marmore', nome: 'Mármore', grupo: 'classica', hex: '#e4e0d6', textoEscuro: true },
  { id: 'oliva', nome: 'Verde oliva', grupo: 'classica', hex: '#6f7036' },
  { id: 'branco', nome: 'Branco', grupo: 'adulto', faixa: 'Branca', hex: '#f2f0ea', textoEscuro: true },
  { id: 'azul', nome: 'Azul', grupo: 'adulto', faixa: 'Azul', hex: '#2450a6' },
  { id: 'roxo', nome: 'Roxo', grupo: 'adulto', faixa: 'Roxa', hex: '#5b2f96' },
  { id: 'marrom', nome: 'Marrom', grupo: 'adulto', faixa: 'Marrom', hex: '#6a3a22' },
  { id: 'preto', nome: 'Preto', grupo: 'adulto', faixa: 'Preta', hex: '#161616' },
  { id: 'cinza', nome: 'Cinza', grupo: 'infantil', faixa: 'Cinza', hex: '#8b8d8f' },
  { id: 'amarelo', nome: 'Amarelo', grupo: 'infantil', faixa: 'Amarela', hex: '#e2b21c', textoEscuro: true },
  { id: 'laranja', nome: 'Laranja', grupo: 'infantil', faixa: 'Laranja', hex: '#dd6b1f' },
  { id: 'verde', nome: 'Verde', grupo: 'infantil', faixa: 'Verde', hex: '#1f8a3f' },
  { id: 'vermelho', nome: 'Vermelho', grupo: 'outra', hex: '#c2241f' },
];
export const GRUPOS = [
  { id: 'classica', nome: 'Principais' },
  { id: 'adulto', nome: 'Faixas do adulto' },
  { id: 'infantil', nome: 'Faixas do infantil' },
  { id: 'outra', nome: 'Outra cor' },
];

// Peças: números, descrições e nomes alternativos são do site atual.
// `golpe` = explicação nova (AEO), com fontes em `fontes`.
export const PECAS = [
  {
    slug: 'mata-leao', n: 1, nome: 'Mata-leão', apelido: 'pelas costas', kanji: '裸絞', leitura: 'hadaka-jime',
    altura: 77, largura: 105, peso: 50,
    desc: 'O sapo de trás encaixa os dois ganchos e fecha o braço no pescoço. É um dos estrangulamentos mais conhecidos do jiu-jitsu.',
    curta: 'Os dois ganchos encaixados e o braço fechado no pescoço.',
    alt: 'O sapo de trás encaixa os dois ganchos e fecha o braço no pescoço do outro',
    jardim: 'mata-leao-jardim', jardimAlt: 'Estatueta em mármore do mata-leão sobre uma pedra com musgo, num jardim japonês',
    cenas: [
      { img: 'mesa-1', alt: 'O mata-leão em mármore sobre uma mesa de trabalho, com notebook, caneca e canetas ao fundo', legenda: 'Em mármore, ao lado do notebook.' },
      { img: 'cores', alt: 'O mata-leão duas vezes, lado a lado: uma estatueta em mármore, outra em verde oliva', legenda: 'Em mármore e em verde oliva, lado a lado.' },
    ],
    titulo: 'Mata-leão: estatueta de sapo de jiu-jitsu em 3D',
    descricaoMeta: 'Estatueta de dois sapos no mata-leão, impressa em 3D: 7,7 cm de altura, 12 cores (inclusive as de faixa), R$ 59,90. Frete fixo de R$ 20 para todo o Brasil.',
    golpe: {
      pergunta: 'O que é o mata-leão?',
      resposta: 'É um estrangulamento aplicado pelas costas: quem ataca passa um braço em volta do pescoço do adversário e trava a pegada com o outro braço. No judô ele se chama hadaka-jime (裸絞), “estrangulamento nu”, porque não usa a gola do kimono; em inglês, rear-naked choke.',
      extra: 'Na peça, o sapo de trás está com os dois ganchos encaixados, os pés por dentro das pernas do outro, e o braço já fechado no pescoço: o mata-leão aplicado.',
    },
    nomes: ['hadaka-jime (judô)', 'rear-naked choke (inglês)'],
  },
  {
    slug: 'chave-de-braco', n: 2, nome: 'Chave de braço', apelido: 'armlock', kanji: '腕十字', leitura: 'ude-jūji',
    altura: 104, largura: 93, peso: 53,
    desc: 'Um sapo, de cabeça para baixo, estica o braço do outro, que continua em pé.',
    curta: 'De cabeça para baixo, um estica o braço do outro.',
    alt: 'Um sapo, de cabeça para baixo, estica o braço do outro, que continua em pé',
    jardim: 'chave-de-braco-jardim', jardimAlt: 'Estatueta em mármore de dois sapos em chave de braço, sobre uma pedra com musgo: um de cabeça para baixo, o outro em pé',
    cenas: [
      { img: 'mesa-2', alt: 'A chave de braço em verde oliva sobre uma mesa de trabalho', legenda: 'Em verde oliva, sobre a mesa de trabalho.' },
    ],
    titulo: 'Chave de braço: estatueta de sapo de jiu-jitsu em 3D',
    descricaoMeta: 'Estatueta de dois sapos na chave de braço (armlock), impressa em 3D: 10,4 cm de altura, 12 cores, R$ 59,90. Frete fixo de R$ 20 para todo o Brasil.',
    golpe: {
      pergunta: 'O que é a chave de braço?',
      resposta: 'É a finalização que estica o braço do adversário até travar o cotovelo, usando o corpo de quem ataca como alavanca. No judô, a versão com as pernas por cima do peito do adversário se chama ude-hishigi-jūji-gatame (腕挫十字固); em inglês, armlock ou armbar.',
      extra: 'Na peça, o golpe acontece com um sapo pendurado de cabeça para baixo enquanto o outro continua em pé.',
    },
    nomes: ['armlock / armbar (inglês)', 'ude-hishigi-jūji-gatame (judô)'],
  },
  {
    slug: 'katagatame', n: 3, nome: 'Katagatame', apelido: 'triângulo de braço', kanji: '肩固め', leitura: 'kata-gatame',
    altura: 51, largura: 126, peso: 58,
    desc: 'O sapo de cima deita o peso e aperta pescoço e braço juntos, no triângulo de braço.',
    curta: 'O de cima deita o peso e aperta pescoço e braço juntos.',
    alt: 'O sapo de cima deita o peso e aperta pescoço e braço do outro juntos, no triângulo de braço',
    jardim: 'katagatame-jardim', jardimAlt: 'Estatueta em mármore do katagatame sobre uma pedra com musgo, num jardim japonês',
    cenas: [],
    titulo: 'Katagatame: estatueta de sapo de jiu-jitsu em 3D',
    descricaoMeta: 'Estatueta de dois sapos no katagatame, o triângulo de braço, impressa em 3D: 12,6 cm de largura, 12 cores, R$ 59,90. Frete fixo de R$ 20 para todo o Brasil.',
    golpe: {
      pergunta: 'O que é o katagatame?',
      resposta: 'No jiu-jitsu, katagatame é o estrangulamento em que o braço do próprio adversário fica preso contra o pescoço dele, apertado pelo braço e pela cabeça de quem ataca. Também é chamado de triângulo de braço ou triângulo de mão; em inglês, arm triangle. O nome vem do judô, onde kata-gatame (肩固め) quer dizer algo como “imobilização pelo ombro” e a técnica é contada entre as imobilizações.',
      extra: 'Na peça, o sapo de cima deita o peso do corpo para fechar o aperto.',
    },
    nomes: ['triângulo de braço', 'triângulo de mão', 'arm triangle (inglês)', 'kata-gatame (judô)'],
  },
  {
    slug: 'chave-de-calcanhar', n: 4, nome: 'Chave de calcanhar', apelido: 'heel hook', kanji: 'ヒールホールド', leitura: 'heel hold',
    altura: 60, largura: 125, peso: 59,
    desc: 'Um sapo prende a perna do outro e torce o calcanhar. Repare no sorriso de quem ataca.',
    curta: 'Um prende a perna do outro e torce o calcanhar.',
    alt: 'Um sapo prende a perna do outro e torce o calcanhar, sorrindo',
    jardim: 'chave-de-calcanhar-jardim', jardimAlt: 'Estatueta em mármore da chave de calcanhar sobre uma pedra com musgo, num jardim japonês',
    cenas: [],
    titulo: 'Chave de calcanhar (heel hook): estatueta de sapo em 3D',
    descricaoMeta: 'Estatueta de dois sapos na chave de calcanhar (heel hook), impressa em 3D: 12,5 cm de largura, 12 cores, R$ 59,90. Frete fixo de R$ 20 para todo o Brasil.',
    golpe: {
      pergunta: 'O que é a chave de calcanhar?',
      resposta: 'É uma chave de perna: quem ataca prende a perna do adversário, segura o calcanhar e gira, o que torce o joelho. É uma das finalizações mais perigosas do jiu-jitsu, por isso tem regra própria em competição. Em inglês, heel hook; em japonês, ヒールホールド (“heel hold”).',
      extra: 'Pela regra da IBJJF, a chave de calcanhar é proibida com kimono em todas as faixas; sem kimono, é permitida só para as faixas marrom e preta da categoria Adulto, e continua proibida nos Masters. Confira sempre o livro de regras do campeonato.',
      fonte: { texto: 'IBJJF: livro de regras e quadro de golpes proibidos', url: 'https://ibjjf.com/books-videos' },
    },
    nomes: ['heel hook (inglês)', 'ヒールホールド, heel hold (japonês)'],
  },
];

// Dúvidas: as 10 do site atual, com as mesmas respostas.
export const DUVIDAS = [
  { p: 'Qual é o tamanho?', r: 'As peças têm de 5 a 10 cm de altura. A medida exata de cada uma está na ficha dela.' },
  { p: 'Do que é feito?', r: 'Plástico impresso em 3D. Cada peça sai em uma cor só, à sua escolha.' },
  { p: 'Aguenta queda?', r: 'É plástico rígido. Dedos e pés são finos e podem quebrar se a peça cair. O lugar dela é a mesa ou a estante.' },
  { p: 'Quando chega?', r: 'O prazo de entrega depende da distância e dos Correios. Assim que a peça é enviada, você recebe o código de rastreio para acompanhar.' },
  { p: 'Como eu pago?', r: 'Pix, cartão ou boleto, direto pelo site, na página do Mercado Pago.' },
  { p: 'Quanto é o frete?', r: 'O frete é fixo: R$ 20,00 por pedido, com uma peça ou com várias.' },
  { p: 'Posso retirar em mãos?', r: 'Sim, em Maringá (PR) e região. Escolha a retirada no carrinho: não há frete, e combinamos o dia e o local pelo WhatsApp.' },
  { p: 'Enviam para todo o Brasil?', r: 'Sim, enviamos para todo o Brasil, pelos Correios.' },
  { p: 'Posso trocar ou devolver?', r: 'Sim. Você tem 7 dias depois de receber para desistir da compra, e trocamos a peça que chegar com defeito.', link: { href: '/trocas/', texto: 'Ver a página de trocas' } },
  { p: 'Vocês vendem o arquivo para imprimir?', r: 'Não. Vendemos só as peças prontas.' },
];
