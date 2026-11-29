// Gera o site estático do demo em ../ (uma pasta por página, index.html em cada).
// Uso: node _src/build.mjs   (rodar de dentro de site/)
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SITE, WHATSAPP, INSTAGRAM, FRETE, PRECO_PECA, PRECO_COLECAO, ECONOMIA, AVISO_IMAGEM,
  CORES, GRUPOS, PECAS, DUVIDAS,
} from './dados.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const RECORTES = JSON.parse(readFileSync(join(RAIZ, 'img/recortes.json'), 'utf8'));
const VERSAO = Date.now().toString(36);

// ---------- utilidades ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',');
const brlCurto = (n) => 'R$ ' + n.toFixed(2).replace('.', ',');
const cor = (id) => CORES.find((c) => c.id === id);
const mm = (n) => (n / 10).toFixed(1).replace('.', ',') + ' cm';
const wa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const linkWa = (msg, texto, cls = 'btn-link', extra = '') =>
  `<a class="${cls}" href="${wa(msg)}" data-wa data-wa-msg="${esc(msg)}" rel="noopener" ${extra}>${texto}</a>`;
const kanjiLeve = (t) => esc(t).replace(/[\u3040-\u30ff\u4e00-\u9fff]+/g, (k) => `<span lang="ja" class="kanji-leve">${k}</span>`);
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

function escrever(rel, conteudo) {
  const arq = join(RAIZ, rel);
  mkdirSync(dirname(arq), { recursive: true });
  writeFileSync(arq, conteudo);
}

// imagem recortada de uma peça numa cor (fundo transparente)
function recorte(slug, corId, { sizes = '(min-width: 64rem) 30vw, 80vw', loading = 'lazy', alt = '', cls = '', attrs = '' } = {}) {
  const r = RECORTES[`${slug}-${corId}`];
  const base = `/img/pecas/${slug}-${corId}`;
  return `<img class="${cls}" src="${base}-720.webp" srcset="${base}-360.webp 360w, ${base}-720.webp 720w" sizes="${sizes}" width="${r.w}" height="${r.h}" alt="${esc(alt)}" loading="${loading}" decoding="async" ${attrs}>`;
}

const CENAS = {
  'chave-de-braco-jardim': [1122, 1402], 'mata-leao-jardim': [1122, 1402], 'katagatame-jardim': [1122, 1402],
  'chave-de-calcanhar-jardim': [1122, 1402], cores: [1600, 1067], 'mesa-1': [1600, 1067], 'mesa-2': [1600, 1067],
  prateleira: [1600, 800],
};
function cena(nome, alt, { sizes = '100vw', loading = 'lazy', cls = '', prioridade = false } = {}) {
  const [w, h] = CENAS[nome];
  return `<picture class="${cls}"><source type="image/avif" srcset="/img/cenas/${nome}.avif"><img src="/img/cenas/${nome}.webp" srcset="/img/cenas/${nome}-640.webp 640w, /img/cenas/${nome}.webp ${Math.min(1200, w)}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="${loading}" decoding="async"${prioridade ? ' fetchpriority="high"' : ''}></picture>`;
}

const selo = (cls = '') => `<svg class="selo ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="/img/selo.svg#selo"/></svg>`;

// faixa de jiu-jitsu desenhada (para o seletor e a faixa grande)
function desenhoFaixa(c, cls = 'faixa-desenho') {
  const ponteira = c.id === 'preto' ? 'var(--shu)' : '#151515';
  return `<span class="${cls}" style="--cor:${c.hex};--ponteira:${ponteira}" aria-hidden="true"><span class="faixa-ponteira"></span></span>`;
}

// ---------- seletor de cor (peça e cartão) ----------
function seletorCores(slug, nomeGrupo, { compacto = false, legenda = 'Cor' } = {}) {
  if (compacto) {
    return `<fieldset class="cores-mini" data-cores-de="${slug}">
      <legend class="sr-only">${legenda} da peça</legend>
      ${CORES.filter((c) => c.grupo === 'classica').map((c, i) => `<label class="amostra"><input type="radio" name="${nomeGrupo}" value="${c.id}" data-nome="${esc(c.nome)}"${i === 0 ? ' checked' : ''}><span class="amostra-bola" data-amostra="${c.id}" style="--cor:${c.hex}"></span><span class="amostra-nome">${esc(c.nome)}</span></label>`).join('')}
      <a class="amostra-mais" href="/pecas/${slug}/">+10 cores, inclusive as de faixa</a>
    </fieldset>`;
  }
  return `<fieldset class="cores" data-cores-de="${slug}">
    <legend>${legenda}: <strong data-cor-nome>${esc(CORES[0].nome)}</strong></legend>
    ${GRUPOS.map((g) => `<div class="cores-grupo"><p class="cores-grupo-nome">${esc(g.nome)}</p><div class="cores-lista">${CORES.filter((c) => c.grupo === g.id).map((c) => `<label class="cor-opcao"><input type="radio" name="${nomeGrupo}" value="${c.id}" data-nome="${esc(c.nome)}"${c.id === 'marmore' ? ' checked' : ''}><span class="cor-chip" data-amostra="${c.id}" style="--cor:${c.hex}"></span><span class="cor-rotulo">${esc(c.nome)}</span></label>`).join('')}</div></div>`).join('')}
  </fieldset>`;
}

// ---------- JSON-LD comuns ----------
const POLITICA_TROCA = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'BR',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 7,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/FreeReturn',
  refundType: 'https://schema.org/FullRefund',
  merchantReturnLink: `${SITE}/trocas/`,
};
const ENVIO = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: FRETE.toFixed(2), currency: 'BRL' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BR' },
};
const LOJA = {
  '@type': 'OnlineStore',
  '@id': `${SITE}/#loja`,
  name: 'Cururu BJJ',
  alternateName: 'Cururu BJJ - Arte com Jiu-Jitsu',
  slogan: 'A arte suave, em sapo.',
  description: 'Estatuetas de sapo em finalizações de jiu-jitsu, impressas em 3D e enviadas de Maringá (PR) para todo o Brasil.',
  url: `${SITE}/`,
  logo: `${SITE}/img/logo-512.png`,
  image: `${SITE}/og/inicio.jpg`,
  sameAs: [INSTAGRAM],
  legalName: 'Strivium Tech',
  taxID: '60.175.621/0001-38',
  address: { '@type': 'PostalAddress', addressLocality: 'Maringá', addressRegion: 'PR', addressCountry: 'BR' },
  areaServed: { '@type': 'Country', name: 'Brasil' },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: '+55-13-98153-1000', availableLanguage: 'pt-BR', url: `https://wa.me/${WHATSAPP}` },
  hasMerchantReturnPolicy: POLITICA_TROCA,
  knowsAbout: ['jiu-jitsu brasileiro', 'impressão 3D', 'mata-leão', 'chave de braço', 'katagatame', 'chave de calcanhar'],
};
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Cururu BJJ', inLanguage: 'pt-BR', publisher: { '@id': `${SITE}/#loja` } };
const migalhas = (itens) => ({
  '@type': 'BreadcrumbList',
  itemListElement: itens.map(([nome, url], i) => ({ '@type': 'ListItem', position: i + 1, name: nome, item: SITE + url })),
});
const faqLd = (lista) => ({
  '@type': 'FAQPage',
  mainEntity: lista.map((d) => ({ '@type': 'Question', name: d.p, acceptedAnswer: { '@type': 'Answer', text: d.r } })),
});
function produtoLd(p) {
  const url = `${SITE}/pecas/${p.slug}/`;
  return {
    '@type': 'ProductGroup',
    '@id': `${url}#produto`,
    name: `${p.nome}: estatueta de sapo de jiu-jitsu`,
    description: `${p.desc} Estatueta impressa em 3D em plástico rígido, numa cor só: ${p.altura} mm de altura, ${p.largura} mm de largura, ${p.peso} g.`,
    url,
    productGroupID: p.slug,
    variesBy: ['https://schema.org/color'],
    brand: { '@type': 'Brand', name: 'Cururu BJJ' },
    category: 'Estatuetas e decoração',
    material: 'Plástico impresso em 3D',
    height: { '@type': 'QuantitativeValue', value: p.altura, unitCode: 'MMT' },
    width: { '@type': 'QuantitativeValue', value: p.largura, unitCode: 'MMT' },
    weight: { '@type': 'QuantitativeValue', value: p.peso, unitCode: 'GRM' },
    image: [`${SITE}/img/cenas/${p.jardim}.webp`, `${SITE}/img/pecas/${p.slug}-marmore-720.webp`],
    hasVariant: CORES.map((c) => ({
      '@type': 'Product',
      sku: `${p.slug}-${c.id}`,
      name: `${p.nome}: estatueta de sapo de jiu-jitsu, ${c.nome.toLowerCase()}`,
      color: c.nome,
      image: `${SITE}/img/pecas/${p.slug}-${c.id}-720.webp`,
      offers: {
        '@type': 'Offer',
        url: `${url}?cor=${c.id}`,
        price: PRECO_PECA.toFixed(2),
        priceCurrency: 'BRL',
        itemCondition: 'https://schema.org/NewCondition',
        shippingDetails: ENVIO,
        hasMerchantReturnPolicy: POLITICA_TROCA,
        seller: { '@id': `${SITE}/#loja` },
      },
    })),
  };
}

// ---------- casca da página ----------
const NAV = [
  ['/#pecas', 'Peças'],
  ['/#faixas', 'Na cor da faixa'],
  ['/presente-jiu-jitsu/', 'Presentes'],
  ['/academias/', 'Academias'],
  ['/#duvidas', 'Dúvidas'],
];

function cabecalho(atual) {
  return `<header class="topo">
  <div class="pagina topo-linha">
    <a class="marca" href="/" aria-label="Cururu BJJ, início">${selo()}<span class="marca-nome">Cururu BJJ</span></a>
    <nav class="nav-principal" aria-label="Seções">
      <ul>${NAV.map(([h, t]) => `<li><a href="${h}"${atual === h ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
    </nav>
    <div class="topo-acoes">
      <button class="btn btn-carrinho" type="button" data-abrir-carrinho aria-haspopup="dialog">Carrinho <span data-carrinho-qtd>(0)</span></button>
      <details class="menu-movel">
        <summary aria-label="Abrir o menu"><span class="hamburguer" aria-hidden="true"></span></summary>
        <nav class="menu-movel-painel" aria-label="Menu">
          <ul>${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="/pecas/colecao-completa/">Coleção completa</a></li></ul>
        </nav>
      </details>
    </div>
  </div>
  <div class="aviso-parceiro" id="parceiro" hidden><p class="pagina"><span data-parceiro-nome></span><span data-parceiro-cupom></span></p></div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  <div class="pagina rodape-grade">
    <div class="rodape-marca">
      <p class="marca marca-clara">${selo()}<span class="marca-nome">Cururu BJJ</span></p>
      <p class="rodape-slogan">A arte suave, em sapo.</p>
      <p class="rodape-kanji" lang="ja" aria-hidden="true">蝦蟇柔術</p>
    </div>
    <nav aria-label="Peças"><p class="rodape-titulo">Peças</p><ul>
      ${PECAS.map((p) => `<li><a href="/pecas/${p.slug}/">${p.nome}</a></li>`).join('')}
      <li><a href="/pecas/colecao-completa/">Coleção completa</a></li>
    </ul></nav>
    <nav aria-label="Loja"><p class="rodape-titulo">Loja</p><ul>
      <li><a href="/presente-jiu-jitsu/">Presente para quem treina</a></li>
      <li><a href="/academias/">Para academias</a></li>
      <li><a href="/trocas/">Trocas e devoluções</a></li>
      <li><a href="/privacidade/">Privacidade</a></li>
    </ul></nav>
    <nav aria-label="Contato"><p class="rodape-titulo">Contato</p><ul>
      <li><a href="${INSTAGRAM}" rel="noopener">Instagram @cururubjj</a></li>
      <li>${linkWa('Oi! Tenho uma dúvida. Vim pelo site.', 'WhatsApp', '')}</li>
    </ul></nav>
  </div>
  <div class="pagina rodape-base">
    <dl class="rodape-legal"><div><dt>Razão social</dt><dd>Strivium Tech</dd></div><div><dt>CNPJ</dt><dd>60.175.621/0001-38</dd></div></dl>
    <p class="rodape-demo">Demonstração criada por <a href="https://www.striviumtech.com.br" rel="noopener">Strivium Tech</a> · <a href="/o-que-mudou/">O que mudou nesta versão</a></p>
  </div>
</footer>`;
}

function dialogoCarrinho() {
  const opcoes = GRUPOS.map((g) => `<optgroup label="${esc(g.nome)}">${CORES.filter((c) => c.grupo === g.id).map((c) => `<option value="${c.id}">${esc(c.nome)}</option>`).join('')}</optgroup>`).join('');
  return `<dialog class="carrinho" id="carrinho" aria-labelledby="carrinho-titulo">
  <form class="carrinho-form" id="carrinho-form" novalidate>
    <header class="carrinho-topo">
      <h2 id="carrinho-titulo">Seu carrinho</h2>
      <button class="btn-fechar" type="button" data-fechar-carrinho aria-label="Fechar o carrinho">Fechar</button>
    </header>
    <div class="carrinho-corpo">
      <div data-vazio>
        <p>Seu carrinho está vazio. Escolha uma peça para começar.</p>
        <a class="btn btn-primario" href="/#pecas" data-fechar-carrinho>Ver as peças</a>
      </div>
      <div data-cheio hidden>
        <ul class="carrinho-linhas" data-linhas></ul>
        <fieldset class="carrinho-entrega">
          <legend>Como você recebe</legend>
          <label class="opcao"><input type="radio" name="entrega" value="envio" checked><span>Envio para o seu endereço</span><span>${brl(FRETE)}</span></label>
          <label class="opcao"><input type="radio" name="entrega" value="retirada"><span>Retirada em mãos, em Maringá (PR) e região</span><span>Sem frete</span></label>
          <p class="nota" data-nota-retirada hidden>Combinamos o dia e o local da retirada pelo WhatsApp que você informar.</p>
        </fieldset>
        <dl class="carrinho-total">
          <div><dt>Peças</dt><dd data-subtotal></dd></div>
          <div><dt>Frete</dt><dd data-frete></dd></div>
          <div class="total"><dt>Total</dt><dd data-total></dd></div>
        </dl>
        <fieldset class="carrinho-dados">
          <legend>Para quem vai</legend>
          <label>Nome completo<input name="nome" autocomplete="name" required></label>
          <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
          <label>WhatsApp com DDD<input name="whatsapp" type="tel" autocomplete="tel" inputmode="tel" required></label>
        </fieldset>
        <fieldset class="carrinho-endereco" data-endereco>
          <legend>Onde entregar</legend>
          <label class="c2">CEP<input name="cep" autocomplete="postal-code" inputmode="numeric" required></label>
          <label class="c1">UF<select name="uf" required><option value=""></option>${'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').map((u) => `<option>${u}</option>`).join('')}</select></label>
          <label class="c3">Cidade<input name="cidade" autocomplete="address-level2" required></label>
          <label class="c4">Rua<input name="rua" autocomplete="address-line1" required></label>
          <label class="c2">Número<input name="numero" required></label>
          <label class="c3">Bairro<input name="bairro" required></label>
          <label class="c3">Complemento (opcional)<input name="complemento" autocomplete="address-line2"></label>
        </fieldset>
        <p class="nota">O prazo de entrega depende da distância e dos Correios. Você recebe o código de rastreio assim que a peça for enviada.</p>
        <p class="nota">O pagamento acontece na página do Mercado Pago: Pix, cartão ou boleto. Usamos seus dados só para enviar o pedido. <a href="/privacidade/">Privacidade</a></p>
        <p class="carrinho-erro" data-erro role="alert" hidden></p>
        <div class="carrinho-botoes">
          <button class="btn btn-primario" type="submit" data-pagar>Ir para o pagamento</button>
          <button class="btn-link" type="button" data-fechar-carrinho>Continuar escolhendo</button>
        </div>
        <p class="carrinho-demo" data-aviso-demo hidden>Isto é uma demonstração. No site no ar, este botão abre o pagamento do Mercado Pago, como já acontece hoje no cururu-bjj.vercel.app.</p>
      </div>
    </div>
  </form>
  <template id="tpl-cor"><label class="linha-cor"><span data-rotulo></span><select data-cor>${opcoes}</select></label></template>
</dialog>`;
}

function pagina({ caminho, titulo, descricao, og = 'inicio', corpo, jsonld = [], atual = '', classe = '' }) {
  const url = SITE + caminho;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="robots" content="noindex, nofollow">
${caminho === '/404.html' ? '' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#1a1d1b">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/img/logo-180.png">
<link rel="preload" href="/fonts/dela-gothic-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/estilo.css?v=${VERSAO}">
<meta property="og:type" content="${caminho.startsWith('/pecas/') ? 'product' : 'website'}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Cururu BJJ">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(titulo)}">
<meta name="twitter:card" content="summary_large_image">
${ld({ '@context': 'https://schema.org', '@graph': [LOJA, WEBSITE, ...jsonld] })}
</head>
<body class="${classe}" data-whatsapp="${WHATSAPP}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${cabecalho(atual)}
<main id="conteudo">
${corpo}
</main>
${rodape()}
${dialogoCarrinho()}
<script type="application/json" id="dados-loja">${JSON.stringify({
    frete: FRETE,
    corPadrao: 'marmore',
    proporcoes: Object.fromEntries(Object.entries(RECORTES).map(([k, v]) => [k, [v.w, v.h]])),
    cores: CORES.map((c) => ({ id: c.id, nome: c.nome })),
    pecas: PECAS.map((p) => p.nome),
    itens: {
      ...Object.fromEntries(PECAS.map((p) => [p.slug, { nome: p.nome, preco: PRECO_PECA, cores: 1 }])),
      'colecao-completa': { nome: 'A coleção completa', preco: PRECO_COLECAO, cores: 4 },
    },
  })}</script>
<script type="application/json" id="dados-parceiros">{}</script>
<script src="/app.js?v=${VERSAO}" defer></script>
</body>
</html>
`;
}

// ---------- blocos reutilizáveis ----------
function cartaoPeca(p, { nivel = 'h3', carregar = 'lazy', compacto = false } = {}) {
  const H = nivel;
  return `<article class="cartao-peca${compacto ? ' cartao-compacto' : ''}" data-peca="${p.slug}" data-cor="marmore" data-item-nome="${esc(p.nome)}" data-preco="${PRECO_PECA}">
  <div class="tatame-palco">
    <span class="cartao-numero">Peça ${p.n} de 4</span>
    <span class="kanji-vertical" lang="ja" title="${esc(p.leitura)}">${p.kanji}</span>
    <a class="palco-link" href="/pecas/${p.slug}/" tabindex="-1" aria-hidden="true">${recorte(p.slug, 'marmore', { alt: p.alt, loading: carregar, cls: 'recorte', sizes: '(min-width: 64rem) 34vw, (min-width: 40rem) 46vw, 86vw', attrs: 'data-foto-peca' })}</a>
  </div>
  <div class="cartao-corpo">
    <${H} class="cartao-titulo"><a href="/pecas/${p.slug}/">${p.nome}</a></${H}>
    <p class="cartao-apelido">${esc(p.apelido)}</p>
    <p class="cartao-desc">${esc(p.curta)}</p>
    <p class="cartao-medidas">${p.altura} mm de altura · ${p.largura} mm de largura · ${p.peso} g</p>
    ${compacto ? '' : `${seletorCores(p.slug, `cor-cartao-${p.slug}`, { compacto: true })}`}
    <div class="cartao-rodape">
      <p class="preco">${brl(PRECO_PECA)}</p>
      <div class="cartao-botoes">
        <button class="btn btn-primario" type="button" data-comprar="${p.slug}">Adicionar</button>
        <a class="btn-link" href="/pecas/${p.slug}/">Detalhes</a>
      </div>
    </div>
  </div>
</article>`;
}

function regua(pecasLista, { titulo = true } = {}) {
  // cada figura: altura real em mm vira altura na tela (var --mm)
  const marcas = Array.from({ length: 12 }, (_, i) => `<span class="regua-marca" style="--i:${i}"><span>${i}</span></span>`).join('');
  return `<div class="regua" role="img" aria-label="${esc('Altura das peças numa régua: ' + pecasLista.map((p) => `${p.nome}, ${p.altura} milímetros`).join('; '))}">
    <div class="regua-escala" aria-hidden="true">${marcas}<span class="regua-unidade">cm</span></div>
    <div class="regua-pecas" aria-hidden="true">
      ${pecasLista.map((p) => `<figure class="regua-peca" style="--alt:${p.altura}"><div class="regua-figura">${recorte(p.slug, 'marmore', { sizes: '(min-width: 64rem) 16vw, 40vw', cls: 'recorte', alt: '' })}</div><figcaption><strong>${p.altura} mm</strong>${titulo ? `<span>${p.nome}</span>` : ''}</figcaption></figure>`).join('')}
    </div>
  </div>
  <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM} Escala aproximada, pela altura de cada peça.</p>`;
}

function listaDuvidas(lista, nomeGrupo = 'duvidas') {
  return `<div class="acordeao">${lista.map((d) => `<details name="${nomeGrupo}"><summary><span>${esc(d.p)}</span><span class="sinal" aria-hidden="true"></span></summary><div class="acordeao-corpo"><p>${esc(d.r)}</p>${d.link ? `<p><a href="${d.link.href}">${esc(d.link.texto)}</a></p>` : ''}</div></details>`).join('')}</div>`;
}

const comoFunciona = `<ol class="passos">
  <li><span class="passo-n">1</span><div><h3>Escolha</h3><p>Ponha no carrinho quantas peças quiser, cada uma na cor que preferir.</p></div></li>
  <li><span class="passo-n">2</span><div><h3>Pagamento</h3><p>Informe o endereço e pague pelo site, na página do Mercado Pago. O frete é fixo: ${brl(FRETE)} por pedido. Em Maringá (PR) e região dá para retirar em mãos, sem frete.</p></div></li>
  <li><span class="passo-n">3</span><div><h3>Envio</h3><p>Assim que a peça é enviada, você recebe o código de rastreio. O prazo de entrega depende da distância e dos Correios.</p></div></li>
</ol>
<p class="passos-nota">O pedido é feito inteiro pelo site. O WhatsApp fica para dúvidas.</p>`;

// ---------- páginas ----------
function paginaInicio() {
  const corpo = `
<section class="abertura" aria-labelledby="abertura-titulo">
  <div class="pagina abertura-grade">
    <h1 id="abertura-titulo" class="abertura-titulo"><span class="h1-grande">A arte suave, em&nbsp;sapo.</span> <span class="h1-linha">Estatuetas de sapo em finalizações de jiu-jitsu, impressas em 3D</span></h1>
    <div class="abertura-texto">
      <p class="abertura-preco"><strong>${brl(PRECO_PECA)}</strong> cada <span aria-hidden="true">·</span> as quatro por <strong>${brl(PRECO_COLECAO)}</strong></p>
      <div class="acoes">
        <a class="btn btn-claro" href="#pecas">Escolher a minha peça</a>
        ${linkWa('Oi! Tenho uma dúvida sobre as peças. Vim pelo site.', 'Tirar dúvida no WhatsApp', 'btn-link btn-link-claro')}
      </div>
      <p class="abertura-lead">Mata-leão, chave de braço, katagatame e chave de calcanhar. Quatro peças de 5 a 10 cm, em 12 cores, inclusive as de faixa.</p>
      <ul class="abertura-fatos">
        <li>Enviado de Maringá (PR), com código de rastreio</li>
        <li>Frete fixo de ${brl(FRETE)} para todo o Brasil</li>
        <li>Pix, cartão ou boleto, pelo Mercado Pago</li>
      </ul>
    </div>
    <figure class="kakejiku">
      <svg class="kakejiku-cordao" viewBox="0 0 120 22" aria-hidden="true" focusable="false"><path d="M8 22 L60 3 L112 22" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="60" cy="3.2" r="2.8" fill="currentColor"/></svg>
      <div class="kakejiku-rolo" aria-hidden="true"></div>
      <div class="kakejiku-tecido">
        <div class="kakejiku-obra">
          ${cena('chave-de-braco-jardim', 'Estatueta em mármore de dois sapos em chave de braço, sobre uma pedra com musgo: um de cabeça para baixo, o outro em pé', { sizes: '(min-width: 64rem) 34vw, (min-width: 40rem) 44vw, 88vw', loading: 'eager', prioridade: true })}
          <span class="kanji-coluna" lang="ja" aria-hidden="true">蝦蟇柔術</span>
        </div>
      </div>
      <div class="kakejiku-rolo kakejiku-rolo-base" aria-hidden="true"></div>
      <span class="hanko" lang="ja" aria-hidden="true">蟇</span>
      <figcaption class="aviso-img">${AVISO_IMAGEM}</figcaption>
    </figure>
  </div>
  <p class="pagina leitura-kanji"><span lang="ja" class="kanji-leve">蝦蟇柔術</span> <span>gama jūjutsu, jiu-jitsu de sapo. Jū-jutsu quer dizer “arte suave”.</span></p>
</section>

<section class="secao secao-pecas" id="pecas" aria-labelledby="pecas-titulo">
  <div class="pagina">
    <div class="cabeca-secao">
      <h2 id="pecas-titulo">As quatro finalizações</h2>
      <p>Cada estatueta mostra dois sapos no momento exato de uma finalização de jiu-jitsu. Quem treina reconhece o golpe de longe. Escolha a técnica e a cor.</p>
    </div>
    <div class="grade-pecas">
      ${PECAS.map((p, i) => cartaoPeca(p, { carregar: i < 2 ? 'eager' : 'lazy' })).join('\n')}
    </div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
  </div>
</section>

<section class="secao secao-faixas" id="faixas" aria-labelledby="faixas-titulo">
  <div class="faixa-grande" data-faixa-grande data-sem-ponteira style="--cor:${cor('marmore').hex}" aria-hidden="true"><span class="faixa-ponteira"></span></div>
  <div class="pagina">
    <div class="cabeca-secao cabeca-clara">
      <h2 id="faixas-titulo">Na cor da faixa</h2>
      <p>Faixa nova pede presente. As quatro peças saem também nas cores das faixas: branca, azul, roxa, marrom e preta no adulto; cinza, amarela, laranja e verde no infantil.</p>
    </div>
    <div class="faixas-seletor" role="radiogroup" aria-label="Cor das quatro peças">
      ${[['adulto', 'Adulto'], ['infantil', 'Infantil'], ['classica', 'E mais']].map(([g, nome]) => `<div class="faixas-grupo"><p class="faixas-grupo-nome">${nome}</p><div class="faixas-botoes">${CORES.filter((c) => (g === 'classica' ? c.grupo === 'classica' || c.grupo === 'outra' : c.grupo === g)).map((c) => `<button type="button" class="faixa-botao${c.faixa ? '' : ' faixa-botao-cor'}" role="radio" aria-checked="${c.id === 'marmore'}" data-faixa="${c.id}" data-faixa-nome="${esc(c.faixa ? 'Faixa ' + c.faixa.toLowerCase() : c.nome)}" data-cor-nome="${esc(c.nome)}">${c.faixa ? desenhoFaixa(c) : `<span class="faixa-amostra" style="--cor:${c.hex}" aria-hidden="true"></span>`}<span>${esc(c.faixa || c.nome)}</span></button>`).join('')}</div></div>`).join('')}
    </div>
    <div class="faixas-tatame">
      ${PECAS.map((p) => `<figure class="faixas-peca" data-faixas-peca="${p.slug}">${recorte(p.slug, 'marmore', { cls: 'recorte', alt: `${p.nome} na cor escolhida`, sizes: '(min-width: 64rem) 22vw, 44vw' })}<figcaption>${p.nome}</figcaption></figure>`).join('')}
    </div>
    <p class="aviso-img">${AVISO_IMAGEM}</p>
    <div class="faixas-acao">
      <p class="faixas-legenda" aria-live="polite"><strong data-faixas-titulo>Mármore</strong>: as quatro peças em <span data-faixas-cor>mármore</span>. Uma cor por peça; no carrinho, cada uma pode ter a sua.</p>
      <button class="btn btn-claro" type="button" data-comprar-colecao-cor><span>Levar as quatro em <span data-faixas-cor>mármore</span> · ${brl(PRECO_COLECAO)}</span></button>
    </div>
  </div>
</section>

<section class="secao secao-colecao" id="colecao" aria-labelledby="colecao-titulo">
  <div class="pagina colecao-grade">
    <figure class="colecao-foto">
      ${cena('prateleira', 'As quatro peças em mármore, lado a lado numa prateleira de madeira', { sizes: '(min-width: 64rem) 60vw, 100vw' })}
      <figcaption class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</figcaption>
    </figure>
    <div class="colecao-texto">
      <h2 id="colecao-titulo">A coleção completa</h2>
      <p class="colecao-oferta">As quatro por <strong>${brl(PRECO_COLECAO)}</strong>. Você economiza ${brl(ECONOMIA)}.</p>
      <p>Uma peça de cada finalização, e você escolhe a cor de cada uma.</p>
      <ol class="colecao-lista">${PECAS.map((p) => `<li><span>${p.n}</span>${p.nome}</li>`).join('')}</ol>
      <div class="acoes">
        <button class="btn btn-primario" type="button" data-comprar="colecao-completa">Pôr a coleção no carrinho</button>
        <a class="btn-link" href="/pecas/colecao-completa/">Escolher a cor de cada uma</a>
      </div>
    </div>
  </div>
</section>

<section class="secao secao-regua" id="tamanho" aria-labelledby="tamanho-titulo">
  <div class="pagina">
    <div class="cabeca-secao">
      <h2 id="tamanho-titulo">Na régua</h2>
      <p>De 5 a 10 cm de altura: cabe ao lado do teclado, na estante ou na recepção da academia. Aqui, cada peça na escala da própria altura.</p>
    </div>
    ${regua(PECAS)}
    <p class="regua-dica">Arraste para o lado para ver as quatro.</p>
    <div class="regua-cenas">
      <figure>${cena('mesa-1', 'O mata-leão em mármore sobre uma mesa de trabalho, com notebook, caneca e canetas ao fundo', { sizes: '(min-width: 64rem) 45vw, 100vw' })}<figcaption>Mata-leão, em mármore, ao lado do notebook.</figcaption></figure>
      <figure>${cena('mesa-2', 'A chave de braço em verde oliva sobre uma mesa de trabalho', { sizes: '(min-width: 64rem) 45vw, 100vw' })}<figcaption>Chave de braço, em verde oliva.</figcaption></figure>
    </div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
  </div>
</section>

<section class="secao secao-emaki" aria-labelledby="emaki-titulo">
  <div class="pagina emaki-grade">
    <div class="emaki-texto">
      <h2 id="emaki-titulo">Sapo luta há mais de 800 anos</h2>
      <p>No primeiro rolo do <span lang="ja-Latn">Chōjū-jinbutsu-giga</span> (<span lang="ja" class="kanji-leve">鳥獣人物戯画</span>), pintado no século XII e que pertence ao templo <span lang="ja-Latn">Kōzan-ji</span>, em Kyoto, sapos e coelhos se agarram, se derrubam e comemoram como num torneio.</p>
      <p>Oito séculos depois, os sapos voltaram a lutar, agora com nome de golpe.</p>
    </div>
    <figure class="emaki">
      <div class="emaki-rolo"><img src="/img/cenas/chouju-giga.webp" width="1154" height="732" loading="lazy" decoding="async" alt="Trecho do Chōjū-giga desenhado a nanquim: um sapo derruba um coelho de cabeça para baixo enquanto outros sapos lutam e comemoram"></div>
      <figcaption>Chōjū-jinbutsu-giga, primeiro rolo (detalhe), século XII. Domínio público, via <a href="https://commons.wikimedia.org/wiki/File:Chouju_sumou.jpg" rel="noopener">Wikimedia Commons</a>.</figcaption>
    </figure>
  </div>
</section>

<section class="secao secao-presente" aria-labelledby="presente-titulo">
  <div class="pagina">
    <div class="cabeca-secao">
      <h2 id="presente-titulo">Para dar de presente</h2>
      <p>Quem treina reconhece o golpe de longe. Quem não treina ganha uma peça curiosa para a mesa ou a estante.</p>
    </div>
    <ul class="ocasioes">
      <li><a href="/presente-jiu-jitsu/#graduacao"><span class="ocasiao-img">${recorte('mata-leao', 'azul', { sizes: '(min-width: 64rem) 20vw, 40vw', cls: 'recorte' })}</span><span class="ocasiao-titulo">Troca de faixa</span><span>A peça na cor da faixa nova.</span></a></li>
      <li><a href="/presente-jiu-jitsu/#professor"><span class="ocasiao-img">${recorte('chave-de-braco', 'preto', { sizes: '(min-width: 64rem) 20vw, 40vw', cls: 'recorte' })}</span><span class="ocasiao-titulo">Professor ou mestre</span><span>As quatro finalizações, uma ao lado da outra.</span></a></li>
      <li><a href="/presente-jiu-jitsu/#parceiro-de-treino"><span class="ocasiao-img">${recorte('chave-de-calcanhar', 'roxo', { sizes: '(min-width: 64rem) 20vw, 40vw', cls: 'recorte' })}</span><span class="ocasiao-titulo">Parceiro de treino</span><span>O golpe que ele mais aplica em você.</span></a></li>
      <li><a href="/presente-jiu-jitsu/#quem-nao-treina"><span class="ocasiao-img">${recorte('katagatame', 'oliva', { sizes: '(min-width: 64rem) 20vw, 40vw', cls: 'recorte' })}</span><span class="ocasiao-titulo">Quem não treina</span><span>Dois sapos no meio de uma luta, para a mesa.</span></a></li>
    </ul>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
    <p><a class="btn-link" href="/presente-jiu-jitsu/">Guia de presente para quem treina jiu-jitsu</a></p>
  </div>
</section>

<section class="secao secao-academias" aria-labelledby="academias-titulo">
  <div class="pagina academias-grade">
    <div>
      <h2 id="academias-titulo">Para academias</h2>
      <p class="academias-lead">Para a recepção, o campeonato interno e a graduação. Pedidos em quantidade têm preço de academia.</p>
      <ul class="academias-usos"><li>Recepção</li><li>Troféu de campeonato interno</li><li>Brinde de graduação</li></ul>
      <div class="acoes">
        ${linkWa('Oi! Quero falar sobre um pedido para academia. Vim pelo site.', 'Falar sobre pedido para academia', 'btn btn-claro')}
        <a class="btn-link btn-link-claro" href="/academias/">Como funciona para academias</a>
      </div>
    </div>
    <div class="academias-painel">
      <div class="academias-faixas" aria-hidden="true">
        ${['branco', 'azul', 'roxo', 'marrom', 'preto'].map((c) => `<figure>${recorte('mata-leao', c, { sizes: '(min-width: 64rem) 9vw, 17vw', cls: 'recorte' })}${desenhoFaixa(cor(c), 'faixa-desenho faixa-desenho-mini')}<figcaption>${cor(c).faixa}</figcaption></figure>`).join('')}
      </div>
      <p class="aviso-img aviso-img-escuro">O mata-leão nas cinco faixas do adulto. ${AVISO_IMAGEM}</p>
    </div>
  </div>
</section>

<section class="secao secao-como" aria-labelledby="como-titulo">
  <div class="pagina como-grade">
    <h2 id="como-titulo">Como funciona</h2>
    <div>${comoFunciona}</div>
  </div>
</section>

<section class="secao secao-duvidas" id="duvidas" aria-labelledby="duvidas-titulo">
  <div class="pagina duvidas-grade">
    <div>
      <h2 id="duvidas-titulo">Dúvidas</h2>
      <p>Não achou a sua? Pergunte no WhatsApp.</p>
      ${linkWa('Oi! Tenho uma dúvida. Vim pelo site.', 'Perguntar no WhatsApp', 'btn btn-contorno')}
    </div>
    ${listaDuvidas(DUVIDAS)}
  </div>
</section>

<section class="secao secao-fim" aria-labelledby="fim-titulo">
  <div class="pagina fim-grade">
    <h2 id="fim-titulo"><span>São quatro peças.</span> <span>Escolha a sua.</span></h2>
    <div class="fim-pecas" aria-hidden="true">${PECAS.map((p) => recorte(p.slug, 'marmore', { sizes: '22vw', cls: 'recorte', attrs: `style="--alt:${p.altura}"` })).join('')}</div>
    <p class="aviso-img">${AVISO_IMAGEM}</p>
    <div class="acoes"><a class="btn btn-claro" href="#pecas">Ver as quatro peças</a>${linkWa('Oi! Tenho uma dúvida sobre as peças. Vim pelo site.', 'Tirar dúvida no WhatsApp', 'btn-link btn-link-claro')}</div>
    <span class="hanko hanko-fim" lang="ja" aria-hidden="true">蟇</span>
  </div>
</section>`;

  return pagina({
    caminho: '/',
    titulo: 'Cururu BJJ: estatuetas de sapo em finalizações de jiu-jitsu',
    descricao: 'Estatuetas de sapo no mata-leão, na chave de braço, no katagatame e na chave de calcanhar, impressas em 3D. R$ 59,90 cada, 12 cores, frete fixo para todo o Brasil.',
    og: 'inicio',
    corpo,
    classe: 'pg-inicio',
    jsonld: [
      { '@type': 'WebPage', '@id': `${SITE}/#pagina`, url: `${SITE}/`, name: 'Cururu BJJ: estatuetas de sapo em finalizações de jiu-jitsu', isPartOf: { '@id': `${SITE}/#site` }, about: { '@id': `${SITE}/#loja` }, inLanguage: 'pt-BR' },
      {
        '@type': 'ItemList', name: 'As quatro finalizações',
        itemListElement: [...PECAS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/pecas/${p.slug}/`, name: p.nome })), { '@type': 'ListItem', position: 5, url: `${SITE}/pecas/colecao-completa/`, name: 'A coleção completa' }],
      },
      faqLd(DUVIDAS),
    ],
  });
}

function paginaPeca(p) {
  const outras = PECAS.filter((x) => x.slug !== p.slug);
  const duvidasPeca = [
    { p: `Qual é o tamanho do ${p.nome.toLowerCase()}?`.replace('do chave', 'da chave'), r: `${p.altura} mm de altura, ${p.largura} mm de largura e ${p.peso} g.` },
    DUVIDAS[1], DUVIDAS[2], DUVIDAS[5], DUVIDAS[3],
  ];
  const corpo = `
<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li><a href="/pecas/">Peças</a></li><li aria-current="page">${p.nome}</li></ol></nav>
<section class="produto pagina" data-peca="${p.slug}" data-cor="marmore" data-item-nome="${esc(p.nome)}" data-preco="${PRECO_PECA}" aria-labelledby="produto-titulo">
  <div class="produto-galeria">
    <div class="tatame-palco tatame-palco-grande">
      <span class="kanji-vertical" lang="ja" title="${esc(p.leitura)}">${p.kanji}</span>
      ${recorte(p.slug, 'marmore', { alt: p.alt, loading: 'eager', cls: 'recorte', sizes: '(min-width: 64rem) 46vw, 92vw', attrs: 'data-foto-peca fetchpriority="high"' })}
    </div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
  </div>
  <div class="produto-info">
    <p class="produto-numero">Peça ${p.n} de 4 <span aria-hidden="true">·</span> <span>${esc(p.leitura)}</span></p>
    <h1 id="produto-titulo"><span class="h1-grande">${p.nome}</span> <span class="h1-linha">Estatueta de sapo de jiu-jitsu, impressa em 3D</span></h1>
    <p class="produto-desc">${esc(p.desc)}</p>
    <p class="preco preco-grande">${brl(PRECO_PECA)}</p>
    ${seletorCores(p.slug, 'cor-peca')}
    <div class="acoes">
      <button class="btn btn-primario" type="button" data-comprar="${p.slug}">Adicionar ao carrinho</button>
      ${linkWa(`Oi! Tenho uma dúvida sobre: Peça ${p.n}, ${p.nome}. Vim pelo site.`, 'Tirar dúvida no WhatsApp', 'btn-link', `data-item-id="${p.slug}"`)}
    </div>
    <dl class="ficha">
      <div><dt>Altura</dt><dd>${p.altura} mm</dd></div>
      <div><dt>Largura</dt><dd>${p.largura} mm</dd></div>
      <div><dt>Peso</dt><dd>${p.peso} g</dd></div>
      <div><dt>Material</dt><dd>Plástico rígido impresso em 3D, numa cor só</dd></div>
    </dl>
    <ul class="entrega">
      <li><strong>Frete fixo de ${brl(FRETE)}</strong> por pedido, para todo o Brasil, com código de rastreio.</li>
      <li><strong>Retirada sem frete</strong> em Maringá (PR) e região.</li>
      <li><strong>7 dias para desistir</strong>, com o frete da volta por nossa conta. <a href="/trocas/">Trocas</a></li>
    </ul>
  </div>
</section>

<div class="barra-compra" data-barra-compra hidden>
  <div class="pagina barra-compra-linha">
    <p class="barra-compra-nome"><strong>${p.nome}</strong> <span data-barra-cor>Mármore</span></p>
    <p class="preco">${brl(PRECO_PECA)}</p>
    <button class="btn btn-primario" type="button" data-comprar-barra="${p.slug}">Adicionar</button>
  </div>
</div>

<section class="secao secao-golpe" aria-labelledby="golpe-titulo">
  <div class="pagina golpe-grade">
    <div class="golpe-kanji" lang="ja" aria-hidden="true">${p.kanji}</div>
    <div>
      <h2 id="golpe-titulo">${esc(p.golpe.pergunta)}</h2>
      <p class="golpe-resposta">${kanjiLeve(p.golpe.resposta)}</p>
      <p>${esc(p.golpe.extra)}</p>
      ${p.golpe.fonte ? `<p class="fonte">Fonte: <a href="${p.golpe.fonte.url}" rel="noopener">${esc(p.golpe.fonte.texto)}</a> (consultado em novembro de 2026).</p>` : ''}
      <dl class="golpe-nomes"><dt>Também chamado de</dt>${p.nomes.map((n) => `<dd>${kanjiLeve(n)}</dd>`).join('')}</dl>
    </div>
  </div>
</section>

<section class="secao secao-cenas" aria-labelledby="cenas-titulo">
  <div class="pagina">
    <h2 id="cenas-titulo">Em cena</h2>
    <div class="cenas-grade cenas-${1 + p.cenas.length}">
      <figure>${cena(p.jardim, p.jardimAlt, { sizes: '(min-width: 64rem) 40vw, 100vw' })}<figcaption>Em mármore, num jardim.</figcaption></figure>
      ${p.cenas.map((c) => `<figure>${cena(c.img, c.alt, { sizes: '(min-width: 64rem) 40vw, 100vw' })}<figcaption>${esc(c.legenda)}</figcaption></figure>`).join('')}
      <figure class="cena-larga">${cena('prateleira', 'As quatro peças em mármore, lado a lado numa prateleira de madeira', { sizes: '(min-width: 64rem) 80vw, 100vw' })}<figcaption>As quatro, lado a lado na prateleira.</figcaption></figure>
    </div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
  </div>
</section>

<section class="secao secao-regua secao-regua-peca" aria-labelledby="regua-titulo">
  <div class="pagina">
    <div class="cabeca-secao"><h2 id="regua-titulo">Na régua</h2><p>${p.nome}: ${p.altura} mm de altura e ${p.largura} mm de largura, ao lado das outras três.</p></div>
    ${regua([p, ...outras])}
  </div>
</section>

<section class="secao secao-duvidas" aria-labelledby="duvidas-peca-titulo">
  <div class="pagina duvidas-grade">
    <div><h2 id="duvidas-peca-titulo">Dúvidas sobre a peça</h2><p>Não achou a sua? Pergunte no WhatsApp.</p>${linkWa(`Oi! Tenho uma dúvida sobre: Peça ${p.n}, ${p.nome}. Vim pelo site.`, 'Perguntar no WhatsApp', 'btn btn-contorno')}</div>
    ${listaDuvidas(duvidasPeca, 'duvidas-peca')}
  </div>
</section>

<section class="secao secao-pecas secao-outras" aria-labelledby="outras-titulo">
  <div class="pagina">
    <div class="cabeca-secao"><h2 id="outras-titulo">As outras finalizações</h2><p>Ou leve as quatro por ${brl(PRECO_COLECAO)} e economize ${brl(ECONOMIA)}. <a href="/pecas/colecao-completa/">Coleção completa</a></p></div>
    <div class="grade-pecas grade-pecas-3">${outras.map((o) => cartaoPeca(o, { compacto: true })).join('\n')}</div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
  </div>
</section>`;

  return pagina({
    caminho: `/pecas/${p.slug}/`,
    titulo: `${p.titulo} | Cururu BJJ`,
    descricao: p.descricaoMeta,
    og: p.slug,
    corpo,
    atual: '/#pecas',
    classe: 'pg-peca',
    jsonld: [
      produtoLd(p),
      migalhas([['Início', '/'], ['Peças', '/pecas/'], [p.nome, `/pecas/${p.slug}/`]]),
      faqLd([{ p: p.golpe.pergunta, r: p.golpe.resposta }, duvidasPeca[0]]),
    ],
  });
}

function paginaColecao() {
  const url = `${SITE}/pecas/colecao-completa/`;
  const corpo = `
<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li><a href="/pecas/">Peças</a></li><li aria-current="page">Coleção completa</li></ol></nav>
<section class="colecao-pagina pagina" aria-labelledby="colecao-pg-titulo">
  <div class="colecao-pg-topo">
    <div>
      <p class="produto-numero">As quatro peças</p>
      <h1 id="colecao-pg-titulo"><span class="h1-grande">A coleção completa</span> <span class="h1-linha">Quatro estatuetas de sapo, uma de cada finalização</span></h1>
      <p class="produto-desc">Mata-leão, chave de braço, katagatame e chave de calcanhar, cada uma na cor que você escolher.</p>
      <p class="preco preco-grande">${brl(PRECO_COLECAO)} <span class="preco-de">em vez de <s>${brl(PRECO_PECA * 4)}</s></span></p>
      <p class="colecao-oferta-mini">Você economiza ${brl(ECONOMIA)}.</p>
    </div>
    <figure class="colecao-foto">${cena('prateleira', 'As quatro peças em mármore, lado a lado numa prateleira de madeira', { sizes: '(min-width: 64rem) 55vw, 100vw', loading: 'eager', prioridade: true })}<figcaption class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</figcaption></figure>
  </div>
  <form class="colecao-escolha" data-colecao-form>
    <h2>Escolha a cor de cada uma</h2>
    <div class="colecao-escolha-grade">
      ${PECAS.map((p) => `<fieldset class="colecao-item" data-peca="${p.slug}" data-cor="marmore">
        <legend>${p.n}. ${p.nome}</legend>
        <div class="tatame-palco tatame-palco-mini">${recorte(p.slug, 'marmore', { alt: p.alt, cls: 'recorte', sizes: '(min-width: 64rem) 20vw, 44vw', attrs: 'data-foto-peca' })}</div>
        <label class="colecao-select">Cor<select name="cor-${p.slug}" data-cor-colecao>${GRUPOS.map((g) => `<optgroup label="${esc(g.nome)}">${CORES.filter((c) => c.grupo === g.id).map((c) => `<option value="${c.id}">${esc(c.nome)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      </fieldset>`).join('')}
    </div>
    <div class="acoes">
      <button class="btn btn-primario" type="submit">Pôr a coleção no carrinho · ${brl(PRECO_COLECAO)}</button>
      ${linkWa('Oi! Tenho uma dúvida sobre: a coleção completa (as quatro peças). Vim pelo site.', 'Tirar dúvida no WhatsApp')}
    </div>
  </form>
  <ul class="entrega entrega-linha">
    <li><strong>Frete fixo de ${brl(FRETE)}</strong> por pedido, para todo o Brasil.</li>
    <li><strong>Retirada sem frete</strong> em Maringá (PR) e região.</li>
    <li><strong>7 dias para desistir</strong>. <a href="/trocas/">Trocas</a></li>
  </ul>
</section>
<section class="secao secao-regua" aria-labelledby="regua-col-titulo">
  <div class="pagina"><div class="cabeca-secao"><h2 id="regua-col-titulo">As quatro na régua</h2><p>De 51 a 104 mm de altura.</p></div>${regua(PECAS)}</div>
</section>`;
  return pagina({
    caminho: '/pecas/colecao-completa/',
    titulo: 'Coleção completa: 4 estatuetas de sapo de jiu-jitsu | Cururu BJJ',
    descricao: 'As quatro estatuetas de sapo (mata-leão, chave de braço, katagatame e chave de calcanhar) por R$ 199,90, cada uma na cor que você escolher. Impressas em 3D.',
    og: 'colecao-completa',
    corpo,
    atual: '/#pecas',
    classe: 'pg-colecao',
    jsonld: [
      {
        '@type': 'Product', '@id': `${url}#produto`, name: 'A coleção completa: quatro estatuetas de sapo de jiu-jitsu', url,
        description: 'Mata-leão, chave de braço, katagatame e chave de calcanhar, impressos em 3D, cada um numa cor à escolha.',
        brand: { '@type': 'Brand', name: 'Cururu BJJ' }, image: `${SITE}/img/cenas/prateleira.webp`, sku: 'colecao-completa',
        isRelatedTo: PECAS.map((p) => ({ '@id': `${SITE}/pecas/${p.slug}/#produto` })),
        offers: { '@type': 'Offer', url, price: PRECO_COLECAO.toFixed(2), priceCurrency: 'BRL', itemCondition: 'https://schema.org/NewCondition', shippingDetails: ENVIO, hasMerchantReturnPolicy: POLITICA_TROCA, seller: { '@id': `${SITE}/#loja` } },
      },
      migalhas([['Início', '/'], ['Peças', '/pecas/'], ['Coleção completa', '/pecas/colecao-completa/']]),
    ],
  });
}

function paginaPresentes() {
  const faq = [
    { p: 'O que dar de presente para quem treina jiu-jitsu?', r: `Uma estatueta de sapo numa finalização de jiu-jitsu, na cor da faixa de quem vai ganhar. São quatro golpes (mata-leão, chave de braço, katagatame e chave de calcanhar), de 5 a 10 cm de altura, por ${brl(PRECO_PECA)} cada ou ${brl(PRECO_COLECAO)} as quatro.` },
    { p: 'Qual cor escolher para presente de graduação?', r: 'A cor da faixa nova. As peças saem em branca, azul, roxa, marrom e preta, que são as faixas do adulto, e em cinza, amarela, laranja e verde, as do infantil.' },
    { p: 'Qual peça dar para o professor?', r: 'A coleção completa, com as quatro finalizações, cada uma na cor que você escolher.' },
    DUVIDAS[3], DUVIDAS[5], DUVIDAS[8],
  ];
  const tabela = CORES.filter((c) => c.faixa).map((c) => `<tr><th scope="row">${desenhoFaixa(c, 'faixa-desenho faixa-desenho-mini')} ${esc('Faixa ' + c.faixa.toLowerCase())}</th><td>${c.grupo === 'adulto' ? 'Adulto' : 'Infantil'}</td><td><a href="/pecas/mata-leao/?cor=${c.id}">${esc(c.nome)}</a></td></tr>`).join('');
  const corpo = `
<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li aria-current="page">Presente para quem treina jiu-jitsu</li></ol></nav>
<section class="guia-topo pagina" aria-labelledby="guia-titulo">
  <h1 id="guia-titulo"><span class="h1-grande">Presente para quem treina jiu-jitsu</span></h1>
  <p class="guia-resposta">${esc(faq[0].r)} O frete é fixo, ${brl(FRETE)}, e o pedido chega pelos Correios com código de rastreio em todo o Brasil.</p>
  <div class="guia-pecas" aria-hidden="true">${PECAS.map((p, i) => recorte(p.slug, ['azul', 'roxo', 'verde', 'laranja'][i], { sizes: '22vw', cls: 'recorte', loading: 'eager' })).join('')}</div>
  <p class="aviso-img aviso-img-escuro">As quatro peças nas cores das faixas azul, roxa, verde e laranja. ${AVISO_IMAGEM}</p>
</section>

<section class="secao secao-guia" aria-label="Ocasiões">
  <div class="pagina guia-grade">
    <article id="graduacao" class="guia-item">
      <h2>Para a troca de faixa</h2>
      <p>A peça na cor da faixa nova. Quem acabou de pegar a azul ganha um mata-leão azul; quem chegou na preta, a coleção inteira em preto.</p>
      <table class="tabela-faixas"><caption>Faixa e cor da peça</caption><thead><tr><th scope="col">Faixa</th><th scope="col">Categoria</th><th scope="col">Cor da peça</th></tr></thead><tbody>${tabela}</tbody></table>
    </article>
    <article id="professor" class="guia-item">
      <h2>Para o professor ou mestre</h2>
      <p>A coleção completa: as quatro finalizações, uma ao lado da outra, por ${brl(PRECO_COLECAO)}. Cada peça pode ter a sua cor.</p>
      <a class="btn btn-primario" href="/pecas/colecao-completa/">Montar a coleção</a>
    </article>
    <article id="parceiro-de-treino" class="guia-item">
      <h2>Para o parceiro de treino</h2>
      <p>O golpe que ele mais aplica em você. Ou o que ele mais sofre.</p>
      <ul class="guia-links">${PECAS.map((p) => `<li><a href="/pecas/${p.slug}/"><strong>${p.nome}</strong> <span>${esc(p.curta)}</span></a></li>`).join('')}</ul>
    </article>
    <article id="quem-nao-treina" class="guia-item">
      <h2>Para quem não treina</h2>
      <p>Uma peça curiosa para a mesa ou a estante: dois sapos no meio de uma luta, de 5 a 10 cm. Em mármore, lembra uma estátua de pedra; em verde oliva, lembra o próprio sapo.</p>
      <a class="btn-link" href="/#pecas">Ver as quatro peças</a>
    </article>
  </div>
</section>

<section class="secao secao-duvidas" aria-labelledby="guia-duvidas-titulo">
  <div class="pagina duvidas-grade">
    <div><h2 id="guia-duvidas-titulo">Dúvidas de quem vai presentear</h2><p>Não achou a sua? Pergunte no WhatsApp.</p>${linkWa('Oi! Quero dar uma peça de presente e tenho uma dúvida. Vim pelo site.', 'Perguntar no WhatsApp', 'btn btn-contorno')}</div>
    ${listaDuvidas(faq, 'duvidas-guia')}
  </div>
</section>`;
  return pagina({
    caminho: '/presente-jiu-jitsu/',
    titulo: 'Presente para quem treina jiu-jitsu: estatuetas de sapo | Cururu BJJ',
    descricao: 'O que dar de presente para quem treina jiu-jitsu: uma estatueta de sapo numa finalização, na cor da faixa. De R$ 59,90, com frete fixo para todo o Brasil.',
    og: 'presente-jiu-jitsu',
    corpo,
    atual: '/presente-jiu-jitsu/',
    classe: 'pg-guia',
    jsonld: [
      { '@type': 'WebPage', url: `${SITE}/presente-jiu-jitsu/`, name: 'Presente para quem treina jiu-jitsu', isPartOf: { '@id': `${SITE}/#site` }, inLanguage: 'pt-BR' },
      migalhas([['Início', '/'], ['Presente para quem treina jiu-jitsu', '/presente-jiu-jitsu/']]),
      faqLd(faq.slice(0, 3)),
    ],
  });
}

function paginaAcademias() {
  const corpo = `
<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li aria-current="page">Para academias</li></ol></nav>
<section class="academia-topo pagina" aria-labelledby="academia-titulo">
  <div>
    <h1 id="academia-titulo"><span class="h1-grande">Para academias</span> <span class="h1-linha">Estatuetas de jiu-jitsu para a recepção, o troféu do campeonato interno e a graduação</span></h1>
    <p class="guia-resposta">Pedidos em quantidade têm preço de academia. Conte pelo WhatsApp quantas peças, quais finalizações, quais cores e para quando.</p>
    <div class="acoes">${linkWa('Oi! Quero falar sobre um pedido para academia. Vim pelo site.', 'Falar sobre pedido para academia', 'btn btn-primario')}</div>
  </div>
  <figure class="colecao-foto">${cena('prateleira', 'As quatro peças em mármore, lado a lado numa prateleira de madeira', { sizes: '(min-width: 64rem) 50vw, 100vw', loading: 'eager', prioridade: true })}<figcaption class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</figcaption></figure>
</section>

<section class="secao secao-guia" aria-label="Usos">
  <div class="pagina guia-grade guia-grade-3">
    <article class="guia-item"><h2>Recepção</h2><p>As quatro finalizações na estante ou no balcão. De 5 a 10 cm de altura e de 50 a 59 g cada.</p></article>
    <article class="guia-item"><h2>Troféu de campeonato interno</h2><p>As finalizações viram troféu, na cor que a academia escolher entre as 12.</p></article>
    <article class="guia-item"><h2>Brinde de graduação</h2><p>Cada aluno leva a peça na cor da faixa nova: branca, azul, roxa, marrom e preta no adulto; cinza, amarela, laranja e verde no infantil.</p></article>
  </div>
</section>

<section class="secao secao-faixas-academia" aria-labelledby="academia-faixas-titulo">
  <div class="pagina">
    <div class="cabeca-secao"><h2 id="academia-faixas-titulo">Uma para cada faixa</h2><p>O mata-leão nas cinco faixas do adulto.</p></div>
    <div class="academias-faixas academias-faixas-grande">
      ${['branco', 'azul', 'roxo', 'marrom', 'preto'].map((c) => `<figure>${recorte('mata-leao', c, { sizes: '(min-width: 64rem) 16vw, 30vw', cls: 'recorte', alt: `Mata-leão em ${cor(c).nome.toLowerCase()}` })}${desenhoFaixa(cor(c), 'faixa-desenho faixa-desenho-mini')}<figcaption>${cor(c).faixa}</figcaption></figure>`).join('')}
    </div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
  </div>
</section>

<section class="secao secao-como" aria-labelledby="academia-como-titulo">
  <div class="pagina como-grade">
    <h2 id="academia-como-titulo">O que mandar na mensagem</h2>
    <ol class="passos">
      <li><span class="passo-n">1</span><div><h3>Quantas peças</h3><p>E quais finalizações: mata-leão, chave de braço, katagatame ou chave de calcanhar.</p></div></li>
      <li><span class="passo-n">2</span><div><h3>Quais cores</h3><p>Uma cor por peça, entre as 12.</p></div></li>
      <li><span class="passo-n">3</span><div><h3>Para quando</h3><p>A cidade de entrega e, se houver, a data do campeonato ou da graduação.</p></div></li>
    </ol>
  </div>
</section>`;
  return pagina({
    caminho: '/academias/',
    titulo: 'Troféu e brinde de jiu-jitsu para academias | Cururu BJJ',
    descricao: 'Estatuetas de sapo em finalizações de jiu-jitsu para a recepção, o troféu do campeonato interno e o brinde de graduação. Pedidos em quantidade têm preço de academia.',
    og: 'academias',
    corpo,
    atual: '/academias/',
    classe: 'pg-academias',
    jsonld: [
      { '@type': 'WebPage', url: `${SITE}/academias/`, name: 'Para academias', isPartOf: { '@id': `${SITE}/#site` }, inLanguage: 'pt-BR' },
      migalhas([['Início', '/'], ['Para academias', '/academias/']]),
    ],
  });
}

function paginaTexto({ caminho, titulo, h1, descricao, html }) {
  return pagina({
    caminho, titulo, descricao, og: 'inicio', classe: 'pg-texto',
    corpo: `<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li aria-current="page">${h1}</li></ol></nav>
<article class="pagina texto-longo"><h1><span class="h1-grande">${h1}</span></h1>${html}</article>`,
    jsonld: [migalhas([['Início', '/'], [h1, caminho]])],
  });
}

const trocasHtml = `
<p>Cada peça é enviada na cor que você escolheu. Seus direitos de consumidor valem por inteiro, como em qualquer compra pela internet.</p>
<h2>Desistiu da compra</h2>
<p>Você tem 7 dias corridos, contados do dia em que recebeu a peça, para desistir da compra sem precisar explicar o motivo (Código de Defesa do Consumidor, art. 49).</p>
<p>Avise dentro dos 7 dias, informando seu nome e o que comprou.</p>
<p>Combinamos com você como a peça volta. O frete da devolução é por nossa conta.</p>
<p>Quando a peça chegar, devolvemos o valor pago, incluindo o frete, pelo mesmo meio de pagamento.</p>
<h2>Chegou com defeito ou quebrada</h2>
<p>Mande uma foto assim que abrir a caixa. Se a peça chegou quebrada ou com defeito de impressão, enviamos outra sem custo ou devolvemos o valor, como você preferir.</p>
<p>Para defeitos que aparecerem depois, você tem 90 dias a partir do recebimento para reclamar (Código de Defesa do Consumidor, art. 26).</p>
<h2>O que não é defeito</h2>
<p>As linhas das camadas fazem parte da impressão 3D e aparecem de perto em toda peça. Pequenas marcas onde ficavam os suportes também.</p>
<h2>Como pedir</h2>
<p>Fale conosco pelo WhatsApp.</p>
<p>${linkWa('Oi! Quero falar sobre troca ou devolução. Vim pelo site.', 'Falar sobre troca ou devolução', 'btn btn-primario')}</p>`;

const privacidadeHtml = `
<p>O responsável pelos dados é Strivium Tech (CNPJ 60.175.621/0001-38).</p>
<h2>O que o site coleta</h2>
<p><strong>Medição de visitas, só se você aceitar.</strong> Com o seu aceite, o site carrega o Google Analytics e o Pixel da Meta para contar visitas, peças vistas, cores escolhidas, peças postas no carrinho e idas ao pagamento. Se você recusar, nada disso carrega e o site funciona igual.</p>
<p><strong>Dados do pedido.</strong> Quando você compra pelo site, informa nome, e-mail, WhatsApp e endereço de entrega. Esses dados vão para o Mercado Pago, que processa o pagamento, e são usados só para produzir e entregar o pedido. Quando o pagamento é aprovado, o pedido chega a nós em uma mensagem no Slack, a ferramenta de mensagens que usamos, com as peças, o nome, o e-mail, o WhatsApp e o endereço. O site não guarda cópia desses dados e não vê os dados do seu cartão.</p>
<p><strong>Conversa no WhatsApp.</strong> Se você pedir pelo WhatsApp, a conversa fica no aplicativo, como qualquer outra.</p>
<p><strong>Indicação de parceiro.</strong> Se você chegou pelo link de um parceiro, o site guarda o código da indicação enquanto a aba estiver aberta, para informar no pedido quem indicou.</p>
<h2>O que fica no seu navegador</h2>
<ul><li>A sua escolha sobre a medição (aceitar ou recusar).</li><li>O código de indicação, só durante a visita.</li><li>O seu carrinho (peças, cores e quantidades), até você concluir a compra ou esvaziá-lo. Ele não sai do seu navegador antes do pagamento.</li><li>Os cookies do Google Analytics e da Meta, só depois do aceite.</li></ul>
<p>Você pode mudar de ideia quando quiser em "Preferências de cookies", no rodapé.</p>
<h2>Com quem os dados são divididos</h2>
<p>Com o Mercado Pago (pagamento), com o Slack (aviso do pedido para nós), com a transportadora (entrega) e, se você aceitar a medição, com o Google e a Meta. Não vendemos nem cedemos seus dados para mais ninguém.</p>
<h2>Seus direitos</h2>
<p>A Lei Geral de Proteção de Dados garante a você acesso, correção e remoção dos seus dados. Para saber quais dados seus temos, corrigir ou pedir a remoção, chame no WhatsApp.</p>
<p class="nota">Texto da página de privacidade do site atual, sem mudança. Nesta demonstração não há medição: o site não carrega Google Analytics nem Pixel, e por isso não tem o aviso nem o link "Preferências de cookies". Os dois voltam junto com a medição no site no ar.</p>`;

function paginaOQueMudou() {
  const linha = (antes, agora) => `<tr><td>${antes}</td><td>${agora}</td></tr>`;
  const html = `
<p class="guia-resposta">Esta é uma proposta de nova versão do <a href="https://cururu-bjj.vercel.app" rel="noopener">cururu-bjj.vercel.app</a>, feita com as mesmas peças, preços, cores, textos e imagens do site atual. Abaixo, o que mudou, por quê, e o que ainda falta. Conferido em 29/11/2026.</p>

<h2>1. Hoje os buscadores e as IAs não conseguem ler o site</h2>
<p>O site atual pede, de duas formas, para não ser lido. Enquanto isso não mudar, Google, Bing e os assistentes de IA que buscam na web não leem o conteúdo da loja. Essa parte se resolve em minutos no site atual, com ou sem a versão nova; o resto da lista é o que a versão nova acrescenta.</p>
<div class="tabela-rolagem"><table class="tabela-mudou"><thead><tr><th scope="col">Hoje</th><th scope="col">Nesta versão</th></tr></thead><tbody>
${linha('<code>robots.txt</code> com <code>Disallow: /</code>: bloqueia todos os robôs de busca', '<code>robots.txt</code> liberado, apontando o mapa do site')}
${linha('<code>&lt;meta name="robots" content="noindex"&gt;</code> na página', 'Sem <code>noindex</code> no site no ar. <em>Nesta demonstração ele continua, de propósito, para o demo não competir com o seu site.</em>')}
${linha('<code>sitemap.xml</code> vazio', '<code>sitemap.xml</code> com as 11 páginas e as imagens das peças')}
${linha('Uma página só: as quatro peças dividem o mesmo endereço', 'Uma página por peça, mais catálogo, coleção completa, presentes e academias')}
${linha('Sem imagem de compartilhamento: o link no WhatsApp sai sem foto', 'Imagem de 1200×630 para a home, cada peça, a coleção, presentes e academias')}
${linha('Nenhum dado estruturado', 'Loja, produto com as 12 cores e preço, frete, política de troca, perguntas frequentes e trilha de navegação em JSON-LD')}
${linha('Sem endereço canônico', 'Canônico em todas as páginas')}
${linha('H1 "A arte suave, em sapo." sem as palavras que alguém digitaria', 'O H1 mantém a frase e soma "Estatuetas de sapo em finalizações de jiu-jitsu, impressas em 3D"')}
</tbody></table></div>

<h2>2. Páginas para o que as pessoas procuram</h2>
<p>Buscas que o próprio Google sugere quando alguém começa a digitar (autocompletar, 29/11/2026), e a página desta versão que responde a cada uma. O volume de buscas não foi medido nesta rodada.</p>
<div class="tabela-rolagem"><table class="tabela-mudou"><thead><tr><th scope="col">Quem digita</th><th scope="col">Encontra</th></tr></thead><tbody>
${linha('“presente para quem treina jiu jitsu”, “o que dar de presente para quem treina jiu jitsu”, “presente para graduação de jiu jitsu”, “presente professor jiu jitsu”, “presente faixa preta jiu jitsu”', '<a href="/presente-jiu-jitsu/">Presente para quem treina jiu-jitsu</a>')}
${linha('“troféu jiu jitsu 3d”, “troféu de campeonato de jiu jitsu”, “decoração academia jiu jitsu”, “decoração de graduação de jiu jitsu”', '<a href="/academias/">Para academias</a>')}
${linha('“sapo jiu jitsu”, “sapo lutando jiu jitsu”, “sapo jiujiteiro”, “boneco jiu jitsu impressão 3d”, “boneco jiu jitsu decoração”, “boneco jiu jitsu miniatura”', '<a href="/">Início</a> e <a href="/pecas/">catálogo</a>')}
${linha('“o que é mata leão no jiu jitsu”, “mata leão jiu jitsu nome”', '<a href="/pecas/mata-leao/">Mata-leão</a>, com a resposta no começo da seção do golpe')}
${linha('“o que é katagatame”, “katagatame é a mesma coisa que triângulo de mão”, “katagatame significado”', '<a href="/pecas/katagatame/">Katagatame</a>')}
${linha('“heel hook é proibido”, “heel hook qual faixa”, “heel hook o que é”', '<a href="/pecas/chave-de-calcanhar/">Chave de calcanhar</a>, com a regra da IBJJF e o link da fonte')}
</tbody></table></div>

<h2>3. Para aparecer nas respostas das IAs (GEO)</h2>
<ul>
<li><a href="/llms.txt"><code>llms.txt</code></a>: um resumo da loja, das peças, dos preços e das regras de frete e troca, num formato proposto para assistentes de IA. Ainda não é padrão adotado por todos, mas custa pouco e não atrapalha.</li>
<li>Resposta direta no começo de cada seção (“O que é o katagatame?”, “O que dar de presente para quem treina jiu-jitsu?”), fácil de citar.</li>
<li>Fatos em ficha: medidas, peso, material, preço, frete, retirada e troca escritos do mesmo jeito em todas as páginas e no JSON-LD.</li>
<li>Os mesmos nome, Instagram, WhatsApp e cidade em todo lugar, ligados no cadastro da loja (<code>OnlineStore</code>).</li>
</ul>

<h2>4. Visual</h2>
<ul>
<li>As peças saíram da mesa de madeira: as 48 variações foram recortadas e postas num tatame, nas cores da marca (washi, sumi, shu, ai e igusa). A cena do jardim continua na abertura e em cada peça.</li>
<li>Abertura em rolo de parede (<span lang="ja-Latn">kakejiku</span>), com o <span lang="ja" class="kanji-leve">蝦蟇柔術</span> e o selo <span lang="ja" class="kanji-leve">蟇</span> que já eram da marca.</li>
<li><a href="/#faixas">Na cor da faixa</a>: tocar numa faixa troca as quatro peças para aquela cor, e o botão ao lado põe a coleção nessa cor no carrinho.</li>
<li><a href="/#tamanho">Na régua</a>: as quatro peças na escala da própria altura, para quem pergunta “qual é o tamanho?”.</li>
<li>A seção Academias, que hoje tem uma caixa vazia no lugar da foto, ganhou a prateleira com as quatro peças e o mata-leão nas cinco faixas.</li>
<li>No celular, quem está na página de uma peça tem o botão “Adicionar” sempre à mão, numa barra fixa embaixo.</li>
<li>Os kanji de cada golpe ficaram maiores, em coluna.</li>
<li>Sapo luta há mais de 800 anos: um trecho do primeiro rolo do <span lang="ja-Latn">Chōjū-giga</span>, do século XII, em domínio público, para dar contexto à ideia.</li>
</ul>

<h2>5. O que continua igual e o que saiu</h2>
<ul>
<li>Iguais: preços, frete fixo de ${brl(FRETE)}, retirada em Maringá, as 12 cores, as descrições das peças (nas páginas de cada uma; os cartões da home usam uma versão curta), as dúvidas, as trocas, a privacidade e o aviso de imagem ilustrativa junto das imagens.</li>
<li>O carrinho com uma cor por peça, inclusive na coleção, e o pagamento pelo Mercado Pago. Aqui o botão final só avisa que é demonstração.</li>
<li>O link de indicação de parceiro (<code>?ref=</code>), que continua mostrando o nome e o cupom do parceiro.</li>
<li>Ficaram de fora do demo: o aviso de cookies, o link “Preferências de cookies” e a medição (Google Analytics e Pixel da Meta). Voltam juntos no site no ar.</li>
<li>A frase “Jū-jutsu quer dizer ‘arte suave’” saiu do bloco de apresentação e foi para a abertura, junto da leitura do <span lang="ja" class="kanji-leve">蝦蟇柔術</span>.</li>
</ul>

<h2>6. Para conferir antes de publicar</h2>
<ul>
<li>A chave de braço tem 104 mm na ficha, e o site diz “até 10 cm”. Esta versão escreve “de 5 a 10 cm” no texto e as medidas exatas na ficha.</li>
<li>Disponibilidade: o JSON-LD não diz se as peças estão em estoque. Se forem a pronta entrega, vale marcar; se forem impressas sob encomenda, vale dizer o prazo de produção.</li>
<li>Razão social e CNPJ: o rodapé atual, a página de privacidade e agora o JSON-LD dizem Strivium Tech, 60.175.621/0001-38. Confirmar se é esse mesmo o vendedor.</li>
<li>Domínio próprio: <strong>cururubjj.com.br</strong> estava livre em 29/11/2026. Registrado, ele entra no lugar de <code>cururu-bjj-nova.vercel.app</code> no canônico, no mapa do site, no JSON-LD e no <code>llms.txt</code>, e passa a ser o link da bio do Instagram.</li>
<li>Para o site no ar: religar a medição e o aviso de cookies, tirar o <code>noindex</code>, o rodapé “Demonstração criada por Strivium Tech” e o aviso do botão de pagamento, e ligar o checkout no <code>/api/checkout</code> que já existe.</li>
<li>Uma foto de verdade da peça impressa, na mão ou na estante, pesa muito para quem compra pela primeira vez.</li>
</ul>`;
  return pagina({
    caminho: '/o-que-mudou/',
    titulo: 'O que mudou nesta versão | Cururu BJJ',
    descricao: 'O que esta nova versão do site da Cururu BJJ muda em visual, SEO e GEO, e o que continua igual.',
    og: 'inicio',
    classe: 'pg-texto pg-mudou',
    corpo: `<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li aria-current="page">O que mudou</li></ol></nav>
<article class="pagina texto-longo"><h1><span class="h1-grande">O que mudou nesta versão</span></h1>${html}</article>`,
  });
}

function paginaCatalogo() {
  const corpo = `
<nav class="pagina migalhas" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li aria-current="page">Peças</li></ol></nav>
<section class="secao secao-pecas secao-catalogo" aria-labelledby="catalogo-titulo">
  <div class="pagina">
    <div class="cabeca-secao">
      <h1 id="catalogo-titulo"><span class="h1-grande">As quatro peças</span> <span class="h1-linha">Estatuetas de sapo de jiu-jitsu, impressas em 3D</span></h1>
      <p>Cada estatueta mostra dois sapos no momento exato de uma finalização. ${brl(PRECO_PECA)} cada, ou as quatro por ${brl(PRECO_COLECAO)}. Frete fixo de ${brl(FRETE)} para todo o Brasil.</p>
    </div>
    <div class="grade-pecas">
      ${PECAS.map((p, i) => cartaoPeca(p, { nivel: 'h2', carregar: i < 2 ? 'eager' : 'lazy' })).join('\n')}
    </div>
    <p class="aviso-img aviso-img-escuro">${AVISO_IMAGEM}</p>
    <p class="catalogo-colecao"><a class="btn btn-primario" href="/pecas/colecao-completa/">A coleção completa: as quatro por ${brl(PRECO_COLECAO)}</a></p>
  </div>
</section>`;
  return pagina({
    caminho: '/pecas/',
    titulo: 'Estatuetas de sapo de jiu-jitsu: as quatro peças | Cururu BJJ',
    descricao: 'Mata-leão, chave de braço, katagatame e chave de calcanhar: estatuetas de sapo impressas em 3D, R$ 59,90 cada em 12 cores, ou as quatro por R$ 199,90.',
    og: 'inicio',
    corpo,
    atual: '/#pecas',
    classe: 'pg-catalogo',
    jsonld: [
      { '@type': 'CollectionPage', url: `${SITE}/pecas/`, name: 'As quatro peças', isPartOf: { '@id': `${SITE}/#site` }, inLanguage: 'pt-BR' },
      { '@type': 'ItemList', itemListElement: [...PECAS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/pecas/${p.slug}/`, name: p.nome })), { '@type': 'ListItem', position: 5, url: `${SITE}/pecas/colecao-completa/`, name: 'A coleção completa' }] },
      migalhas([['Início', '/'], ['Peças', '/pecas/']]),
    ],
  });
}

function pagina404() {
  return pagina({
    caminho: '/404.html', titulo: 'Página não encontrada | Cururu BJJ', descricao: 'Esta página não existe.', classe: 'pg-texto',
    corpo: `<section class="pagina texto-longo erro-404"><h1><span class="h1-grande">Escapou da finalização.</span></h1><p>Esta página não existe. As quatro peças continuam aqui.</p><p><a class="btn btn-primario" href="/#pecas">Ver as peças</a></p></section>`,
  });
}

// ---------- arquivos de apoio ----------
const PAGINAS_INDEXAVEIS = ['/', '/pecas/', ...PECAS.map((p) => `/pecas/${p.slug}/`), '/pecas/colecao-completa/', '/presente-jiu-jitsu/', '/academias/', '/trocas/', '/privacidade/'];

function sitemap() {
  const hoje = '2026-11-29';
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${PAGINAS_INDEXAVEIS.map((u) => {
    const p = PECAS.find((x) => u === `/pecas/${x.slug}/`);
    const img = p ? `\n    <image:image><image:loc>${SITE}/img/cenas/${p.jardim}.webp</image:loc></image:image>` : '';
    return `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${hoje}</lastmod>${img}\n  </url>`;
  }).join('\n')}
</urlset>
`;
}

function llms() {
  return `# Cururu BJJ

> Loja on-line de estatuetas de sapo em finalizações de jiu-jitsu, impressas em 3D em plástico rígido. Envio de Maringá (PR) para todo o Brasil. Slogan: "A arte suave, em sapo."

## Peças

${PECAS.map((p) => `- [${p.nome}](${SITE}/pecas/${p.slug}/): ${p.desc} ${p.altura} mm de altura, ${p.largura} mm de largura, ${p.peso} g. ${brl(PRECO_PECA)}.`).join('\n')}
- [Coleção completa](${SITE}/pecas/colecao-completa/): as quatro peças por ${brl(PRECO_COLECAO)} (economia de ${brl(ECONOMIA)}), cada uma na cor que o cliente escolher.

## Cores

12 cores, uma por peça: ${CORES.map((c) => c.nome.toLowerCase()).join(', ')}. Inclui as cores de faixa do jiu-jitsu: branca, azul, roxa, marrom e preta (adulto); cinza, amarela, laranja e verde (infantil).

## Compra, frete e troca

- O pedido é feito pelo site; o pagamento (Pix, cartão ou boleto) acontece no Mercado Pago. O WhatsApp (+55 13 98153-1000) é para dúvidas.
- Frete fixo de ${brl(FRETE)} por pedido, pelos Correios, com código de rastreio. O prazo depende da distância e dos Correios.
- Retirada em mãos, sem frete, em Maringá (PR) e região.
- 7 dias corridos para desistir da compra, com o frete da devolução pago pela loja ([trocas](${SITE}/trocas/)).
- A loja não vende o arquivo para imprimir, só as peças prontas.
- As imagens do site são renderizações feitas em computador a partir do modelo.

## Páginas

- [Presente para quem treina jiu-jitsu](${SITE}/presente-jiu-jitsu/)
- [Para academias](${SITE}/academias/): recepção, troféu de campeonato interno e brinde de graduação; pedidos em quantidade têm preço de academia.
- [Instagram @cururubjj](${INSTAGRAM})
`;
}

// ---------- gerar ----------
escrever('index.html', paginaInicio());
escrever('pecas/index.html', paginaCatalogo());
for (const p of PECAS) escrever(`pecas/${p.slug}/index.html`, paginaPeca(p));
escrever('pecas/colecao-completa/index.html', paginaColecao());
escrever('presente-jiu-jitsu/index.html', paginaPresentes());
escrever('academias/index.html', paginaAcademias());
escrever('trocas/index.html', paginaTexto({ caminho: '/trocas/', titulo: 'Trocas e devoluções | Cururu BJJ', h1: 'Trocas e devoluções', descricao: '7 dias para desistir da compra, com o frete da devolução por nossa conta. Peça quebrada ou com defeito: outra sem custo ou o dinheiro de volta.', html: trocasHtml }));
escrever('privacidade/index.html', paginaTexto({ caminho: '/privacidade/', titulo: 'Privacidade | Cururu BJJ', h1: 'Privacidade', descricao: 'Que dados o site da Cururu BJJ coleta, para quê e com quem divide.', html: privacidadeHtml }));
escrever('o-que-mudou/index.html', paginaOQueMudou());
escrever('404.html', pagina404());
escrever('sitemap.xml', sitemap());
escrever('llms.txt', llms());
escrever('robots.txt', `# Site no ar: todos os buscadores e assistentes de IA podem ler.\n# Nesta demonstração cada página leva noindex (e o cabeçalho X-Robots-Tag), para não competir com o site atual.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('ok', PAGINAS_INDEXAVEIS.length + 2, 'páginas');
