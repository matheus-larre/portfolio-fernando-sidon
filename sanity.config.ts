import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {ptBRLocale} from '@sanity/locale-pt-br'
import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import {projectId, dataset} from './sanity.projeto.mjs'
import {projeto, categoria, site} from './painel/esquemas'

export default defineConfig({
  name: 'portfolio',
  title: 'Portfólio Fernando Sidon',
  projectId,
  dataset,
  plugins: [
    structureTool({
      title: 'Conteúdo',
      structure: (S, context) =>
        S.list()
          .title('Conteúdo do site')
          .items([
            orderableDocumentListDeskItem({type: 'projeto', title: 'Projetos (arraste para ordenar)', S, context}),
            orderableDocumentListDeskItem({type: 'categoria', title: 'Categorias (arraste para ordenar)', S, context}),
            S.divider(),
            S.listItem().title('Textos e contato').id('site').child(S.document().schemaType('site').documentId('site').title('Textos e contato')),
          ]),
    }),
    ptBRLocale(),
  ],
  // funções de equipe grande, desligadas para o painel ficar simples
  releases: {enabled: false},
  scheduledDrafts: {enabled: false},
  tasks: {enabled: false},
  schema: {types: [projeto, categoria, site]},
  document: {
    // "Textos e contato" é um documento único: não dá para apagar, duplicar nem criar outro.
    actions: (acoes, {schemaType}) =>
      schemaType === 'site' ? acoes.filter(({action}) => !['delete', 'duplicate', 'unpublish'].includes(action ?? '')) : acoes,
    newDocumentOptions: (opcoes) => opcoes.filter(({templateId}) => templateId !== 'site'),
  },
})
