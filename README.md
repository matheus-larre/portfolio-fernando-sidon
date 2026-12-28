# Portfólio Fernando Sidon

Site de portfólio para um editor de vídeo e conformer do Rio de Janeiro, com um painel em que ele mesmo atualiza os projetos, sem mexer em código.

**Site no ar:** [fernandosidon.vercel.app](https://fernandosidon.vercel.app)

![Página inicial e página de projetos](docs/site.jpg)

## O problema

O Fernando trabalha com edição, conform, laboratório digital e produção, e precisava reunir tudo num lugar só. Os requisitos eram ter uma leitura enxuta, funcionar bem no celular, não ter custo de hospedagem e poder ser editado por ele depois da entrega.

## O que o site faz

- Projetos organizados por categoria, com filtros
- Detalhes em um card, com link próprio para compartilhar cada projeto
- Botão voltar do celular fecha o card, sem sair da página
- Painel em português para criar, editar e ordenar projetos, trocar fotos, textos, contatos e o fundo
- Imagens em vários tamanhos, para cada tela baixar só o necessário

## Tecnologias

| Parte | Escolha | Por quê |
| --- | --- | --- |
| Site | Astro e TypeScript | Gera páginas estáticas, com pouco JavaScript |
| Painel | Sanity | Edição visual, com rascunho e publicação, no plano gratuito |
| Hospedagem | Vercel | Publica a cada mudança no código ou no conteúdo |
| Importação | Node e GitHub Actions | Leva o conteúdo inicial para o painel sem instalar nada |

## Decisões de projeto

- **Mosaico sem buracos.** Cada projeto tem um tamanho escolhido no painel. Quando uma linha não fecha, o código alarga os quadros dela, no computador e no celular ([`mosaico.ts`](src/lib/mosaico.ts)).
- **Uma única fonte de conteúdo.** As páginas não sabem de onde os dados vêm. Sem o painel configurado, o site usa a pasta `conteudo/` ([`conteudo.ts`](src/lib/conteudo.ts)).
- **Falha segura.** Se o painel estiver fora do ar durante a publicação, ela é cancelada e a versão anterior continua no ar.
- **Importação repetível.** O script só cria o que não existe e nunca sobrescreve o que já foi editado ([`importar.mjs`](scripts/importar.mjs)).

## Rodar no computador

Precisa de Node 22.21 ou mais novo.

```bash
npm install
npm run dev
```

## Documentação

- [Como colocar no ar](docs/publicacao.md)
- [Guia do painel, para quem edita o conteúdo](docs/guia-do-painel.md)

## Autoria

Desenvolvido por [Matheus Larré](https://github.com/matheus-larre). As imagens e os vídeos dos projetos pertencem aos seus respectivos autores e produtoras.
