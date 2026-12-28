# Portfólio Fernando Sidon

Site de portfólio audiovisual, com painel de edição próprio.

- **Site:** [Astro](https://astro.build), páginas estáticas
- **Painel:** [Sanity](https://www.sanity.io), dentro do próprio site, em `/painel`
- **Hospedagem:** Vercel (plano Hobby)

## Como funciona

O conteúdo é editado no painel. Ao publicar, o Sanity avisa a Vercel, que refaz o site em poucos minutos.
Enquanto o `projectId` de `sanity.projeto.mjs` estiver vazio, ou o painel ainda não tiver conteúdo, o site usa a pasta `conteudo/`.
Se o painel estiver fora do ar na hora de publicar, a publicação falha e a versão anterior continua no ar.

| Pasta | O que tem |
| --- | --- |
| `src/pages` | Início, Projetos, Sobre, Contato e 404 |
| `src/lib/conteudo.ts` | Leitura do conteúdo (painel ou pasta) |
| `src/lib/mosaico.ts` | Encaixe dos quadros da página Projetos |
| `painel/esquemas.ts` | Campos do painel |
| `conteudo/` | Conteúdo inicial, usado na importação |
| `scripts/importar.mjs` | Leva `conteudo/` para o painel |

## Colocar no ar (tudo pelo navegador)

1. **Vercel:** Add New > Project, importe este repositório e clique em Deploy.
2. **Sanity:** crie um projeto em sanity.io/manage, com dataset `production` **público**. Coloque o Project ID em `sanity.projeto.mjs`.
3. **Liberar o painel:** no projeto do Sanity, API > CORS origins, adicione o endereço do site com *Allow credentials* ligado.
4. **Importar o conteúdo:** em API > Tokens, crie um token de *Editor*. No GitHub, Settings > Secrets and variables > Actions, salve como `SANITY_TOKEN`. Depois, aba Actions > *Importar conteúdo para o painel* > Run workflow. Ao terminar, apague o token no Sanity.
5. **Publicação automática:** na Vercel, Settings > Git > Deploy Hooks, crie um hook da branch `main`. No Sanity, API > Webhooks, crie um webhook com esse endereço, dataset `production`, para *Create*, *Update* e *Delete*, com o filtro `_type in ["projeto", "categoria", "site"]`.

Para domínio próprio, crie na Vercel a variável `SITE_URL` (ex.: `https://exemplo.com`) e adicione o domínio também nos CORS origins.

## Rodar no computador

Precisa de Node 22.21 ou mais novo.

```bash
npm install
npm run dev
```
