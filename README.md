# Almap Acessórios

Loja da Almap (eletrônicos, acessórios para celular e assistência técnica). HTML, CSS e JS puro, sem build.

- `public/` é o site: `index.html` (loja), `admin.html` (painel do lojista), `dados.js` (dados publicados pelo painel), `app/`.
- `app/vendas.js` é a agenda de vendas, o caixa e a calculadora de preço do painel. Vendas, clientes e custos ficam só no aparelho (localStorage `almap.vendas`) e não podem ir para `dados.js` nem para este repositório, que são públicos.
- Publicação: Cloudflare Worker `almap` (`wrangler.jsonc`). Cada envio para `main` vai ao ar sozinho.
- Para atualizar produtos, banners e contatos: abra `/admin.html`, edite, toque em "Publicar", baixe o `dados.js` e troque o arquivo `public/dados.js` aqui no GitHub.
- Deploy automático ligado no Cloudflare (Workers Builds, branch `main`, comando `npx wrangler deploy`).
