// Cururu BJJ — demo Strivium. Sem dependências.
// Mantém o que o site atual faz (carrinho com uma cor por peça, indicação ?ref=, WhatsApp só para dúvidas)
// e soma a troca de cor das quatro peças pela faixa. O pagamento real (Mercado Pago) fica de fora: é demonstração.
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const json = (id, padrao) => { try { return JSON.parse(document.getElementById(id)?.textContent ?? ''); } catch { return padrao; } };
  const guardar = (tipo, chave, valor) => {
    try {
      const s = tipo === 'sessao' ? sessionStorage : localStorage;
      if (valor !== undefined) s.setItem(chave, valor);
      return s.getItem(chave);
    } catch { return null; }
  };
  const LOJA = json('dados-loja', { frete: 20, itens: {}, cores: [], pecas: [], proporcoes: {} });
  const nomeCor = (id) => LOJA.cores.find((c) => c.id === id)?.nome ?? id;
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const evento = (nome, dados) => { // medição só existe no site no ar, com aceite
    window.gtag?.('event', nome, dados);
  };

  // ---------- indicação de parceiro (?ref=) ----------
  const REF_OK = /^[a-z0-9-]{1,32}$/;
  const ref = (() => {
    const r = new URLSearchParams(location.search).get('ref')?.toLowerCase();
    if (r && REF_OK.test(r)) guardar('sessao', 'ref', r);
    const salvo = guardar('sessao', 'ref');
    return salvo && REF_OK.test(salvo) ? salvo : null;
  })();
  if (ref) {
    const parceiro = json('dados-parceiros', {})[ref];
    const aviso = $('#parceiro');
    if (parceiro && aviso) {
      $('[data-parceiro-nome]', aviso).textContent = `Você veio pelo ${parceiro.nome}.`;
      if (parceiro.cupom) $('[data-parceiro-cupom]', aviso).textContent = ` Cupom: ${parceiro.cupom}`;
      aviso.hidden = false;
    }
  }
  const numeroWa = document.body.dataset.whatsapp;
  function atualizarWhatsApp(raiz = document) {
    if (!numeroWa) return;
    for (const a of $$('a[data-wa]', raiz)) {
      const msg = (a.dataset.waMsg ?? '') + (ref ? ` Indicação: ${ref}` : '');
      a.href = `https://wa.me/${numeroWa}?text=${encodeURIComponent(msg)}`;
    }
  }
  atualizarWhatsApp();

  // ---------- troca de cor de uma peça ----------
  function trocarFoto(img, peca, cor) {
    if (!img) return;
    const base = `/img/pecas/${peca}-${cor}`;
    const prop = LOJA.proporcoes[`${peca}-${cor}`];
    const aplicar = () => {
      img.srcset = `${base}-360.webp 360w, ${base}-720.webp 720w`;
      img.src = `${base}-720.webp`;
      if (prop) { img.width = prop[0]; img.height = prop[1]; }
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { aplicar(); return; }
    img.classList.add('trocando');
    const pre = new Image();
    pre.sizes = img.sizes; pre.srcset = `${base}-360.webp 360w, ${base}-720.webp 720w`; pre.src = `${base}-720.webp`;
    const fim = () => { aplicar(); requestAnimationFrame(() => img.classList.remove('trocando')); };
    (pre.decode ? pre.decode() : Promise.resolve()).then(fim, fim);
  }

  for (const caixa of $$('[data-peca]')) {
    const peca = caixa.dataset.peca;
    const radios = $$('input[type="radio"]', caixa).filter((r) => r.name.startsWith('cor-'));
    if (!radios.length) continue;
    const aoMudar = (r, inicial = false) => {
      caixa.dataset.cor = r.value;
      for (const n of $$('[data-cor-nome]', caixa)) n.textContent = r.dataset.nome ?? nomeCor(r.value);
      trocarFoto($('[data-foto-peca]', caixa), peca, r.value);
      if (!inicial) evento('select_color', { item_id: peca, item_variant: r.value });
      if (caixa.classList.contains('produto') && !inicial) {
        const u = new URL(location.href); u.searchParams.set('cor', r.value); history.replaceState(null, '', u);
      }
    };
    for (const r of radios) r.addEventListener('change', () => aoMudar(r));
    if (caixa.classList.contains('produto')) {
      const pedida = new URLSearchParams(location.search).get('cor');
      const r = radios.find((x) => x.value === pedida);
      if (r) { r.checked = true; aoMudar(r, true); }
    }
  }

  // ---------- na cor da faixa ----------
  const secaoFaixas = $('#faixas');
  if (secaoFaixas) {
    const botoes = $$('[data-faixa]', secaoFaixas);
    const faixa = $('[data-faixa-grande]', secaoFaixas);
    let atual = 'marmore';
    const ehFaixa = (b) => !b.classList.contains('faixa-botao-cor');
    const escolher = (b, foco = false) => {
      atual = b.dataset.faixa;
      for (const x of botoes) { const sim = x === b; x.setAttribute('aria-checked', String(sim)); x.tabIndex = sim ? 0 : -1; }
      if (foco) b.focus();
      const hex = getComputedStyle(b.querySelector('[style]')).getPropertyValue('--cor').trim();
      faixa.style.setProperty('--cor', hex);
      faixa.style.setProperty('--ponteira', atual === 'preto' ? 'var(--shu)' : '#151515');
      faixa.toggleAttribute('data-sem-ponteira', !ehFaixa(b));
      for (const fig of $$('[data-faixas-peca]', secaoFaixas)) trocarFoto($('img', fig), fig.dataset.faixasPeca, atual);
      $('[data-faixas-titulo]', secaoFaixas).textContent = b.dataset.faixaNome;
      for (const s of $$('[data-faixas-cor]', secaoFaixas)) s.textContent = b.dataset.corNome.toLowerCase();
      evento('select_color', { item_id: 'colecao-completa', item_variant: atual });
    };
    botoes.forEach((b, i) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => escolher(b));
      b.addEventListener('keydown', (e) => {
        const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!passo) return;
        e.preventDefault();
        escolher(botoes[(i + passo + botoes.length) % botoes.length], true);
      });
    });
    $('[data-comprar-colecao-cor]', secaoFaixas)?.addEventListener('click', () => {
      adicionar('colecao-completa', Array(4).fill(atual));
      abrirCarrinho();
    });
  }

  // ---------- coleção (página) ----------
  const formColecao = $('[data-colecao-form]');
  if (formColecao) {
    for (const item of $$('.colecao-item', formColecao)) {
      const sel = $('select', item);
      sel.addEventListener('change', () => { item.dataset.cor = sel.value; trocarFoto($('[data-foto-peca]', item), item.dataset.peca, sel.value); });
    }
    formColecao.addEventListener('submit', (e) => {
      e.preventDefault();
      adicionar('colecao-completa', $$('.colecao-item select', formColecao).map((s) => s.value));
      abrirCarrinho();
    });
  }

  // ---------- carrinho ----------
  const CHAVE = 'carrinho-cururu-demo';
  const MAX_LINHAS = 20, MAX_QTD = 10;
  const dialogo = $('#carrinho');
  const form = $('#carrinho-form');
  const corValida = (c) => LOJA.cores.some((x) => x.id === c);
  const linhaValida = (l) => l && typeof l.slug === 'string' && LOJA.itens[l.slug] && Array.isArray(l.cores)
    && l.cores.length === LOJA.itens[l.slug].cores && l.cores.every(corValida) && Number.isInteger(l.qtd) && l.qtd >= 1 && l.qtd <= MAX_QTD;
  let linhas = (() => { try { const v = JSON.parse(guardar('local', CHAVE) ?? '[]'); return Array.isArray(v) ? v.filter(linhaValida).slice(0, MAX_LINHAS) : []; } catch { return []; } })();
  const salvar = () => guardar('local', CHAVE, JSON.stringify(linhas));
  const retirada = () => $('input[name="entrega"]:checked', form)?.value === 'retirada';

  function adicionar(slug, cores) {
    const item = LOJA.itens[slug];
    if (!item) return;
    const c = (cores ?? []).filter(corValida);
    const lista = c.length === item.cores ? c : Array(item.cores).fill(c[0] ?? LOJA.corPadrao);
    const igual = linhas.find((l) => l.slug === slug && l.cores.join() === lista.join());
    if (igual) igual.qtd = Math.min(igual.qtd + 1, MAX_QTD);
    else if (linhas.length < MAX_LINHAS) linhas.push({ slug, cores: lista, qtd: 1 });
    salvar();
    evento('add_to_cart', { currency: 'BRL', value: item.preco, items: [{ item_id: slug, item_variant: lista.join('/') }] });
    for (const b of $$('[data-abrir-carrinho]')) { b.classList.remove('pulsa'); void b.offsetWidth; b.classList.add('pulsa'); }
  }

  function totais() {
    const pecas = linhas.reduce((s, l) => s + LOJA.itens[l.slug].preco * l.qtd, 0);
    const frete = retirada() ? 0 : LOJA.frete;
    return { pecas, frete, total: pecas + frete };
  }

  function atualizarResumo() {
    const qtd = linhas.reduce((s, l) => s + l.qtd * (l.slug === 'colecao-completa' ? 1 : 1), 0);
    for (const n of $$('[data-carrinho-qtd]')) n.textContent = `(${qtd})`;
    if (!form) return;
    const cheio = linhas.length > 0;
    $('[data-vazio]', form).hidden = cheio;
    $('[data-cheio]', form).hidden = !cheio;
    const t = totais();
    $('[data-subtotal]', form).textContent = brl.format(t.pecas);
    $('[data-frete]', form).textContent = retirada() ? 'Sem frete' : brl.format(t.frete);
    $('[data-total]', form).textContent = brl.format(t.total);
  }

  function miniatura(l) {
    const img = document.createElement('img');
    img.className = 'miniatura';
    img.alt = '';
    img.width = 72; img.height = 72; img.loading = 'lazy';
    img.src = l.slug === 'colecao-completa' ? '/img/cenas/prateleira-640.webp' : `/img/pecas/${l.slug}-${l.cores[0]}-360.webp`;
    return img;
  }

  function desenharLinhas() {
    const ul = $('[data-linhas]', form);
    const tplCor = $('#tpl-cor');
    ul.replaceChildren();
    linhas.forEach((l, i) => {
      const item = LOJA.itens[l.slug];
      const li = document.createElement('li');
      li.className = 'carrinho-linha';
      const img = miniatura(l);
      const corpo = document.createElement('div');
      const topo = document.createElement('p');
      topo.className = 'linha-topo';
      const nome = document.createElement('span'); nome.textContent = item.nome;
      const valor = document.createElement('span'); valor.textContent = brl.format(item.preco * l.qtd);
      topo.append(nome, valor);
      const campos = document.createElement('div');
      campos.className = 'linha-campos';
      l.cores.forEach((c, k) => {
        const rotulo = tplCor.content.firstElementChild.cloneNode(true);
        $('[data-rotulo]', rotulo).textContent = item.cores > 1 ? LOJA.pecas[k] : 'Cor';
        const sel = $('select', rotulo);
        sel.value = c;
        sel.addEventListener('change', () => {
          l.cores[k] = sel.value; salvar();
          if (k === 0 && l.slug !== 'colecao-completa') img.src = `/img/pecas/${l.slug}-${sel.value}-360.webp`;
        });
        campos.append(rotulo);
      });
      const qtdLabel = document.createElement('label');
      qtdLabel.className = 'linha-qtd';
      qtdLabel.textContent = 'Quantidade';
      const qtd = document.createElement('select');
      for (let n = 1; n <= MAX_QTD; n++) qtd.add(new Option(String(n), String(n)));
      qtd.value = String(l.qtd);
      qtd.addEventListener('change', () => { l.qtd = Math.min(Math.max(Number(qtd.value) || 1, 1), MAX_QTD); salvar(); valor.textContent = brl.format(item.preco * l.qtd); atualizarResumo(); });
      qtdLabel.append(qtd);
      campos.append(qtdLabel);
      const remover = document.createElement('button');
      remover.type = 'button';
      remover.className = 'linha-remover';
      remover.textContent = 'Remover';
      remover.setAttribute('aria-label', `Remover: ${item.nome}`);
      remover.addEventListener('click', () => { linhas.splice(i, 1); salvar(); desenharLinhas(); });
      corpo.append(topo, campos, remover);
      li.append(img, corpo);
      ul.append(li);
    });
    atualizarResumo();
  }

  function abrirCarrinho() {
    if (!dialogo) return;
    desenharLinhas();
    $('[data-aviso-demo]', form).hidden = true;
    $('[data-erro]', form).hidden = true;
    if (!dialogo.open) dialogo.showModal();
  }

  if (dialogo && form) {
    for (const b of $$('[data-comprar]')) {
      b.addEventListener('click', () => {
        const slug = b.dataset.comprar;
        const caixa = b.closest('[data-peca]');
        adicionar(slug, caixa ? [caixa.dataset.cor] : [LOJA.corPadrao]);
        abrirCarrinho();
      });
    }
    for (const b of $$('[data-abrir-carrinho]')) b.addEventListener('click', abrirCarrinho);
    dialogo.addEventListener('click', (e) => {
      if (e.target === dialogo) dialogo.close();
      if (e.target.closest('[data-fechar-carrinho]')) dialogo.close();
    });
    const endereco = $('[data-endereco]', form);
    const notaRetirada = $('[data-nota-retirada]', form);
    const aoTrocarEntrega = () => {
      const r = retirada();
      endereco.hidden = r; endereco.disabled = r;
      notaRetirada.hidden = !r;
      atualizarResumo();
    };
    for (const r of $$('input[name="entrega"]', form)) r.addEventListener('change', aoTrocarEntrega);
    aoTrocarEntrega();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const erro = $('[data-erro]', form);
      erro.hidden = true;
      if (!linhas.length) return;
      if (!form.checkValidity()) {
        form.reportValidity();
        erro.textContent = 'Confira os campos marcados.';
        erro.hidden = false;
        return;
      }
      evento('begin_checkout', { currency: 'BRL', value: totais().total });
      const aviso = $('[data-aviso-demo]', form);
      aviso.hidden = false;
      aviso.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    atualizarResumo();
  }

  // ---------- barra de compra fixa (página da peça, celular) ----------
  const barra = $('[data-barra-compra]');
  const produto = $('.produto');
  if (barra && produto) {
    const botaoPrincipal = $('[data-comprar]', produto);
    const corBarra = $('[data-barra-cor]', barra);
    const sincronizar = () => { corBarra.textContent = nomeCor(produto.dataset.cor); };
    for (const r of $$('input[type="radio"]', produto)) r.addEventListener('change', sincronizar);
    sincronizar();
    barra.hidden = false;
    if ('IntersectionObserver' in window && botaoPrincipal) {
      new IntersectionObserver(([e]) => {
        barra.classList.toggle('visivel', !e.isIntersecting);
      }).observe(botaoPrincipal);
    }
    $('[data-comprar-barra]', barra).addEventListener('click', () => {
      adicionar(produto.dataset.peca, [produto.dataset.cor]);
      abrirCarrinho();
    });
  }

  // ---------- menu do celular ----------
  const menu = $('.menu-movel');
  if (menu) {
    for (const a of $$('a', menu)) a.addEventListener('click', () => { menu.open = false; });
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  }
})();
