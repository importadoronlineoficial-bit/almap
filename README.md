# Almap Acessórios

Loja da Almap (eletrônicos, acessórios para celular e assistência técnica). HTML, CSS e JS puro, sem build.

- `public/` é o site: `index.html` (loja), `admin.html` (painel do lojista), `dados.js` (dados publicados pelo painel), `app/`.
- `banners/` tem as artes do carrossel: `Nw.jpg` (computador, 1920x840) e `Nm.jpg` (celular, 900x1320). Na arte larga, deixe os textos vazios.
- `app/vendas.js` é a agenda de vendas, o caixa e a calculadora de preço do painel. Vendas, clientes e custos ficam só no aparelho (localStorage `almap.vendas`) e não podem ir para `dados.js` nem para este repositório, que são públicos.
- `app/fechamento.js` monta o PDF do fechamento do mês (sem biblioteca), com os números calculados em `app/vendas.js`. Lucro do mês = lucro das vendas menos despesas; sobra do caixa = vendas menos compras de produtos e despesas.
- Publicação: Cloudflare Worker `almap` (`wrangler.jsonc`). Cada envio para `main` vai ao ar sozinho.
- Para atualizar produtos, banners e contatos: abra `/admin.html`, edite, toque em "Publicar", baixe o `dados.js` e troque o arquivo `public/dados.js` aqui no GitHub.
- Deploy automático ligado no Cloudflare (Workers Builds, branch `main`, comando `npx wrangler deploy`).

## Relatório mensal de visitas

- `public/app/contador.js` avisa o Worker quando há visita, produto aberto ou toque no WhatsApp; `worker/index.js` soma por mês (Durable Object, plano gratuito). Não guarda dados pessoais.
- `public/relatorio.html#k=CHAVE` mostra o relatório. O repositório é público: só o hash da chave fica em `wrangler.jsonc` (`CHAVE_HASH`). Para trocar a chave, troque o hash (SHA-256).
- A loja em almap.pages.dev também usa o contador do Worker `almap`. Domínio novo precisa entrar em `ORIGENS`.
- Links com `?de=instagram`, `?de=whatsapp`, `?de=google` ou `?de=facebook` identificam de onde a pessoa veio.
- Teste local: `npx wrangler dev --var ORIGENS:http://localhost:8787`.
