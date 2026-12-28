# Colocar no ar

Tudo é feito pelo navegador.

1. **Vercel:** Add New > Project, importe este repositório e clique em Deploy.
2. **Sanity:** crie um projeto em sanity.io/manage, com dataset `production` **público**. Coloque o Project ID em `sanity.projeto.mjs`.
3. **Liberar o painel:** no projeto do Sanity, API > CORS origins, adicione o endereço do site com *Allow credentials* ligado.
4. **Importar o conteúdo:** em API > Tokens, crie um token de *Editor*. No GitHub, Settings > Secrets and variables > Actions, salve como `SANITY_TOKEN`. Depois, aba Actions > *Importar conteúdo para o painel* > Run workflow. Ao terminar, apague o token no Sanity.
5. **Publicação automática:** na Vercel, Settings > Git > Deploy Hooks, crie um hook da branch `main`. No Sanity, API > Webhooks, crie um webhook com esse endereço, dataset `production`, para *Create*, *Update* e *Delete*, com o filtro `_type in ["projeto", "categoria", "site"]`.

Para domínio próprio, crie na Vercel a variável `SITE_URL` (ex.: `https://exemplo.com`) e adicione o domínio também nos CORS origins.
