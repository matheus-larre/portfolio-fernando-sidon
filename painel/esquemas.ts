import {defineArrayMember, defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'

const endereco = (rule: any) => rule.uri({scheme: ['http', 'https']}).error('Cole o link completo, começando com https://')

export const projeto = defineType({
  name: 'projeto',
  title: 'Projeto',
  type: 'document',
  orderings: [orderRankOrdering],
  groups: [
    {name: 'principal', title: 'Principal', default: true},
    {name: 'imagens', title: 'Imagens'},
    {name: 'ficha', title: 'Ficha técnica'},
  ],
  fields: [
    orderRankField({type: 'projeto', newItemPosition: 'before'}),
    defineField({name: 'titulo', title: 'Título', type: 'string', group: 'principal', validation: (r) => r.required().error('Dê um título ao projeto')}),
    defineField({
      name: 'categoria', title: 'Categoria', type: 'reference', to: [{type: 'categoria'}], group: 'principal',
      description: 'Em qual bloco da página Projetos ele aparece.',
      options: {disableNew: true},
      validation: (r) => r.required().error('Escolha uma categoria, senão o projeto não aparece no site'),
    }),
    defineField({name: 'tipo', title: 'Tipo', type: 'string', group: 'principal', description: 'Ex.: Filme publicitário, Longa-metragem, Netflix'}),
    defineField({name: 'ano', title: 'Ano', type: 'string', group: 'principal', description: 'Ex.: 2025 ou 2025/2026'}),
    defineField({name: 'funcao', title: 'Sua função', type: 'string', group: 'principal', description: 'Ex.: Edição de vídeo'}),
    defineField({name: 'descricao', title: 'Descrição', type: 'text', rows: 4, group: 'principal', description: 'Pule uma linha para começar outro parágrafo.'}),
    defineField({name: 'sinopse', title: 'Sinopse', type: 'text', rows: 5, group: 'principal', description: 'Opcional. Aparece com o título "Sinopse".'}),
    defineField({
      name: 'links', title: 'Botões de vídeo ou link', type: 'array', group: 'principal',
      description: 'O vídeo continua no YouTube, Drive ou Vimeo. Aqui você só cola o link.',
      of: [
        defineArrayMember({
          type: 'object', name: 'botao', title: 'Botão',
          fields: [
            defineField({name: 'texto', title: 'Texto do botão', type: 'string', initialValue: 'Assistir no YouTube', validation: (r) => r.required()}),
            defineField({name: 'url', title: 'Link', type: 'url', validation: (r) => [r.required().error('Cole o link'), endereco(r)]}),
          ],
          preview: {select: {title: 'texto', subtitle: 'url'}},
        }),
      ],
    }),
    defineField({name: 'oculto', title: 'Esconder do site', type: 'boolean', group: 'principal', initialValue: false, description: 'Ligue e publique para tirar o projeto do ar sem apagar.'}),

    defineField({
      name: 'capa', title: 'Capa', type: 'image', group: 'imagens', options: {hotspot: true},
      description: 'Clique no ícone de recorte da imagem e arraste o círculo para o ponto que não pode ser cortado (um rosto, por exemplo).',
      validation: (r) => r.required().error('Coloque uma imagem de capa'),
    }),
    defineField({
      name: 'imagens', title: 'Outras imagens', type: 'array', group: 'imagens',
      description: 'Aparecem no card do projeto, depois da capa. Arraste para mudar a ordem.',
      of: [defineArrayMember({type: 'image'})], options: {layout: 'grid'},
    }),
    defineField({
      name: 'tamanho', title: 'Tamanho do quadro na página', type: 'string', group: 'imagens', initialValue: 'quadrado',
      description: 'No computador. Se sobrar espaço numa linha, os quadros se alargam sozinhos.',
      options: {
        layout: 'radio',
        list: [
          {title: 'Normal (3 por linha)', value: 'quadrado'},
          {title: 'Largo (2 por linha)', value: 'largo'},
          {title: 'Grande (2 por linha, mais alto)', value: 'grande'},
          {title: 'Cartaz (2 por linha, bem alto)', value: 'cartaz'},
          {title: 'Faixa (linha inteira)', value: 'faixa'},
          {title: 'Destaque (linha inteira, mais alto)', value: 'destaque'},
        ],
      },
    }),
    defineField({name: 'capaInteira', title: 'Mostrar a capa inteira, sem cortar', type: 'boolean', group: 'imagens', initialValue: false, description: 'Bom para cartazes com texto. As laterais ficam desfocadas.'}),
    defineField({name: 'vertical', title: 'As imagens são verticais (9:16)', type: 'boolean', group: 'imagens', initialValue: false, description: 'Ligue para Reels, Shorts e TikTok.'}),

    defineField({name: 'cliente', title: 'Cliente', type: 'string', group: 'ficha'}),
    defineField({name: 'direcao', title: 'Direção', type: 'string', group: 'ficha'}),
    defineField({name: 'produtora', title: 'Produtora', type: 'string', group: 'ficha'}),
    defineField({name: 'festivais', title: 'Festivais', type: 'string', group: 'ficha'}),
  ],
  preview: {
    select: {title: 'titulo', categoria: 'categoria.nome', ano: 'ano', oculto: 'oculto', media: 'capa'},
    prepare: ({title, categoria, ano, oculto, media}) => ({title, subtitle: [oculto && 'ESCONDIDO', categoria, ano].filter(Boolean).join(' · '), media}),
  },
})

export const categoria = defineType({
  name: 'categoria',
  title: 'Categoria',
  type: 'document',
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({type: 'categoria'}),
    defineField({name: 'nome', title: 'Nome', type: 'string', description: 'Categoria sem nenhum projeto não aparece no site.', validation: (r) => r.required()}),
  ],
  preview: {select: {title: 'nome'}},
})

export const site = defineType({
  name: 'site',
  title: 'Textos e contato',
  type: 'document',
  groups: [
    {name: 'inicio', title: 'Início', default: true},
    {name: 'sobre', title: 'Sobre mim'},
    {name: 'contato', title: 'Contato'},
    {name: 'aparencia', title: 'Fundo e Google'},
  ],
  fields: [
    defineField({name: 'nome', title: 'Nome', type: 'string', group: 'inicio', validation: (r) => r.required()}),
    defineField({name: 'legenda', title: 'Frase entre colchetes', type: 'string', group: 'inicio'}),
    defineField({name: 'atuacao', title: 'O que você faz', type: 'array', of: [{type: 'string'}], group: 'inicio', description: 'Uma linha por item.'}),
    defineField({name: 'rodapeNome', title: 'Texto pequeno ao lado do nome, no topo', type: 'string', group: 'inicio'}),

    defineField({name: 'sobreLegenda', title: 'Frase entre colchetes', type: 'string', group: 'sobre'}),
    defineField({name: 'sobreFoto', title: 'Foto (opcional)', type: 'image', options: {hotspot: true}, group: 'sobre'}),
    defineField({name: 'sobreTexto', title: 'Texto', type: 'text', rows: 10, group: 'sobre', description: 'Pule uma linha para começar outro parágrafo.'}),
    defineField({name: 'habilidades', title: 'Habilidades', type: 'array', of: [{type: 'string'}], options: {layout: 'tags'}, group: 'sobre'}),

    defineField({name: 'contatoLegenda', title: 'Frase entre colchetes', type: 'string', group: 'contato'}),
    defineField({name: 'email', title: 'E-mail', type: 'string', group: 'contato', validation: (r) => r.email().error('Confira o e-mail')}),
    defineField({name: 'whatsapp', title: 'WhatsApp', type: 'string', group: 'contato', description: 'Com DDD. Ex.: (21) 99999-9999'}),
    defineField({name: 'instagram', title: 'Instagram', type: 'string', group: 'contato', description: 'Só o usuário, sem @.'}),
    defineField({name: 'linkedin', title: 'LinkedIn (opcional)', type: 'url', group: 'contato', validation: endereco}),

    defineField({name: 'fundo', title: 'Imagem de fundo do site', type: 'image', group: 'aparencia'}),
    defineField({name: 'descricaoBusca', title: 'Descrição para o Google', type: 'text', rows: 3, group: 'aparencia', description: 'Uma ou duas frases. Aparece na busca e ao compartilhar o link.', validation: (r) => r.max(170).warning('Textos acima de 170 letras costumam ser cortados')}),
  ],
  preview: {prepare: () => ({title: 'Textos e contato'})},
})
