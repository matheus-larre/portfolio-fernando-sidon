// Leva o conteúdo da pasta /conteudo para o painel (Sanity).
// Só cria o que ainda não existe: rodar de novo nunca apaga o que já foi editado no painel.
import {readFile} from 'node:fs/promises'
import {createClient} from '@sanity/client'
import {LexoRank} from 'lexorank'
import {projectId as projetoDoArquivo, dataset, apiVersion} from '../sanity.projeto.mjs'

const projectId = projetoDoArquivo || process.env.SANITY_PROJECT_ID
const token = process.env.SANITY_TOKEN
if (!projectId) throw new Error('Falta o projectId em sanity.projeto.mjs')
if (!token) throw new Error('Falta o SANITY_TOKEN (Settings > Secrets and variables > Actions)')

const teste = process.env.SANITY_API_HOST // usado só nos testes locais
const client = createClient({
  projectId, dataset, apiVersion, token, useCdn: false,
  ...(teste ? {apiHost: teste, useProjectHostname: false} : {}),
})

const {site, categorias, projetos} = JSON.parse(await readFile(new URL('../conteudo/inicial.json', import.meta.url), 'utf8'))
const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const chave = (i) => `item${i}`
const ordem = () => {
  let r = LexoRank.min()
  return () => (r = r.genNext().genNext()).toString()
}

const jaExistem = new Set(await client.fetch('*[_type in ["site","categoria","projeto"]]._id'))

const enviadas = new Map()
async function imagem(arquivo, foco) {
  if (!enviadas.has(arquivo)) {
    const dados = await readFile(new URL(`../conteudo/imagens/${arquivo}`, import.meta.url))
    const a = await client.assets.upload('image', dados, {filename: arquivo, contentType: 'image/jpeg'})
    enviadas.set(arquivo, a._id)
    console.log(`imagem enviada: ${arquivo}`)
  }
  return {
    _type: 'image',
    asset: {_type: 'reference', _ref: enviadas.get(arquivo)},
    ...(foco && {
      hotspot: {_type: 'sanity.imageHotspot', x: foco[0], y: foco[1], width: 0.4, height: 0.4},
      crop: {_type: 'sanity.imageCrop', top: 0, bottom: 0, left: 0, right: 0},
    }),
  }
}

const novos = []
const criar = async (_id, montar) => {
  if (jaExistem.has(_id)) return console.log(`já existe, mantido: ${_id}`)
  novos.push({_id, ...(await montar())})
}

let proxima = ordem()
for (const c of categorias) {
  const orderRank = proxima()
  await criar(`categoria-${c.id}`, () => ({_type: 'categoria', nome: c.nome, orderRank}))
}
proxima = ordem()
for (const {categoria, capa, imagens, foco, links = [], ...p} of projetos) {
  const orderRank = proxima()
  await criar(`projeto-${slug(p.titulo)}`, async () => {
    const outras = []
    for (const [i, nome] of imagens.entries()) outras.push({_key: chave(i), ...(await imagem(nome))})
    return {
      _type: 'projeto', orderRank, vertical: false, capaInteira: false, ...p,
      categoria: {_type: 'reference', _ref: `categoria-${categoria}`},
      capa: await imagem(capa, foco),
      imagens: outras,
      links: links.map((l, i) => ({_type: 'botao', _key: chave(i), ...l})),
    }
  })
}
await criar('site', async () => ({_type: 'site', ...site, fundo: await imagem(site.fundo)}))

if (novos.length) {
  const t = client.transaction()
  novos.forEach((d) => t.createIfNotExists(d))
  await t.commit()
}
console.log(`\nPronto: ${novos.length} itens criados, ${enviadas.size} imagens enviadas.`)
