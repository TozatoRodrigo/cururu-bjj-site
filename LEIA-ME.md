# Cururu BJJ — nova versão do site

Proposta de nova versão do cururu-bjj.vercel.app, feita pela Strivium Tech em 29/11/2026. No ar como demonstração em
https://cururu-bjj-nova.vercel.app (o que mudou e por quê: https://cururu-bjj-nova.vercel.app/o-que-mudou/).

Usa as mesmas peças, preços, cores, textos, renders e fontes do site atual. É HTML, CSS e JavaScript sem framework e
sem dependência: as páginas saem de um script em Node.

## Estrutura

| Caminho | O que é |
|---|---|
| `_src/dados.mjs` | Tudo que é dado: domínio (`SITE`), WhatsApp, preços, frete, as 12 cores, as 4 peças (medidas, textos, explicação do golpe) e as dúvidas |
| `_src/build.mjs` | Gera as páginas (HTML, JSON-LD, `sitemap.xml`, `llms.txt`, `robots.txt`) a partir de `dados.mjs` |
| `_src/og.html` | Modelo das imagens de compartilhamento (1200×630) que estão em `og/` |
| `estilo.css` | Estilo de todas as páginas (cores e fontes da marca no topo, em `:root`) |
| `app.js` | Troca de cor, "Na cor da faixa", carrinho, indicação `?ref=`, links do WhatsApp, barra de compra no celular |
| `img/pecas/` | As 48 variações recortadas (peça × cor), em WebP com fundo transparente, 360 e 720 px |
| `img/cenas/` | As renders inteiras (jardim, mesa, prateleira, mármore × oliva) e o trecho do Chōjū-giga |
| `fonts/` | Dela Gothic One e IBM Plex Sans (licença SIL OFL 1.1), mais um recorte da Dela só com os kanji usados |
| `vercel.json` | URLs limpas, cache das imagens e o cabeçalho `noindex` da demonstração |

## Rodar no computador

```bash
node _src/build.mjs                 # gera as páginas (Node 18 ou mais novo)
python3 -m http.server 4351         # abre em http://localhost:4351
```

Toda mudança de texto, preço ou cor é em `_src/dados.mjs`, seguida de `node _src/build.mjs`. Os `index.html` são
gerados: não editar à mão.

## O que trocar para virar o site no ar

A demonstração tem quatro coisas que só fazem sentido como demo:

1. **Domínio.** Em `_src/dados.mjs`, `SITE` aponta para `https://cururu-bjj-nova.vercel.app`. Trocar pelo domínio
   final (o `cururubjj.com.br` estava livre em 29/11/2026). Canônico, `og:url`, `sitemap.xml`, JSON-LD e `llms.txt`
   saem dele.
2. **`noindex`.** Tirar a linha `<meta name="robots" content="noindex, nofollow">` em `_src/build.mjs` e o cabeçalho
   `X-Robots-Tag` em `vercel.json`. O `robots.txt` já está liberado.
3. **Rodapé e aviso de demonstração.** Em `_src/build.mjs`, tirar o parágrafo `rodape-demo` ("Demonstração criada
   por…") e o `carrinho-demo` do carrinho. A página `o-que-mudou/` pode sair do build.
4. **Pagamento.** No `app.js`, o `submit` do carrinho hoje só mostra o aviso de demonstração. Para usar o
   `/api/checkout` que já existe no site atual, trocar o trecho depois de `evento('begin_checkout', …)` por:

   ```js
   const dados = new FormData(form);
   const v = (n) => String(dados.get(n) ?? '').trim();
   const corpo = {
     itens: linhas.map((l) => ({ slug: l.slug, cores: l.cores, quantidade: l.qtd })),
     ref,
     comprador: { nome: v('nome'), email: v('email'), whatsapp: v('whatsapp') },
     retirada: retirada(),
     endereco: retirada() ? undefined : { cep: v('cep'), uf: v('uf'), cidade: v('cidade'), rua: v('rua'), numero: v('numero'), bairro: v('bairro'), complemento: v('complemento') },
   };
   const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
   const j = await r.json().catch(() => ({}));
   if (r.ok && j.url) location.href = j.url;
   ```

   (o `addEventListener('submit', …)` precisa virar `async`). Os slugs das peças e das cores são os mesmos do site
   atual, e o carrinho guarda as linhas no mesmo formato (`slug`, `cores`, `qtd`). Só a chave no navegador muda: no
   `app.js`, `CHAVE = 'carrinho-cururu-demo'`; trocar por `'carrinho'` para quem já tem carrinho no site atual não perder.

Também do site atual, e que não está na demonstração:

- **Medição e aviso de cookies** (Google Analytics e Pixel da Meta só com aceite). O `app.js` já chama
  `window.gtag?.(…)` nos eventos de cor, carrinho e pagamento; falta carregar os scripts depois do aceite e pôr de
  volta o aviso e o link "Preferências de cookies" no rodapé, como diz a página de privacidade.
- **Página de retorno do Mercado Pago** (aprovado, pendente, falhou), que limpa o carrinho.
- **Parceiros:** o `?ref=` funciona; a lista vai em `<script id="dados-parceiros">` no `build.mjs` (hoje `{}`).

## Depois de publicar

- Search Console e Bing Webmaster Tools: verificar o domínio e mandar o `sitemap.xml`.
- Google Merchant Center: as listagens gratuitas de produto usam o mesmo JSON-LD (preço, frete, troca).
- Disponibilidade: o JSON-LD não diz se as peças estão em estoque. Quando souber, pôr `availability` nas ofertas em
  `_src/build.mjs` (`InStock` se for pronta entrega).
- Imagens de compartilhamento: se mudar preço ou nome, refazer as de `og/` a partir de `_src/og.html` (abrir
  `/_src/og.html?p=inicio`, `?p=mata-leao` etc. em 1200×630 e salvar como JPG).

## Créditos

Renders das peças: Cururu BJJ. Trecho do Chōjū-jinbutsu-giga (século XII): domínio público, via
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chouju_sumou.jpg). Fontes: Dela Gothic One e IBM Plex Sans
(SIL Open Font License 1.1).
