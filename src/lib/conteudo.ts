// Fonte única de conteúdo do site.
// Com Project ID preenchido, lê do painel (Sanity). Sem ele, ou antes da importação, usa /conteudo.
import {createClient} from '@sanity/client'
import {createImageUrlBuilder} from '@sanity/image-url'
import {getImage} from 'astro:assets'
import type {ImageMetadata} from 'astro'
import {projectId, dataset, apiVersion} from '../../sanity.projeto.mjs'
import inicial from '../../conteudo/inicial.json'

export interface Foto {
  src: string
  srcset: string
  posicao: string
}
export interface Projeto {
  id: string
  titulo: string
  tipo?: string
  ano?: string
  funcao?: string
  cliente?: string
  direcao?: string
  produtora?: string
  festivais?: string
  descricao?: string
  sinopse?: string
  tamanho?: string
  vertical?: boolean
  capaInteira?: boolean
  links: {texto: string; url: string}[]
  capa?: Foto
  imagens: Foto[]
}
export interface Categoria {
  id: string
  nome: string
  projetos: Projeto[]
}
export interface Site {
  nome: string
  legenda?: string
  atuacao?: string[]
  rodapeNome?: string
  sobreLegenda?: string
  sobreTexto?: string
  sobreFoto?: Foto
  habilidades?: string[]
  contatoLegenda?: string
  email?: string
  whatsapp?: string
  instagram?: string
  linkedin?: string
  descricaoBusca?: string
  fundo?: Foto
}
export interface Conteudo {
  site: Site
  categorias: Categoria[]
}

const LARGURAS = [480, 800, 1200, 1600]

export const semAcento = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Agrupa por categoria, some com categorias vazias e garante um id único por projeto. */
function montar(site: Site, categorias: {id: string; nome: string}[], projetos: (Projeto & {categoria: string})[]): Conteudo {
  const usados = new Map<string, number>()
  for (const p of projetos) {
    const base = semAcento(p.titulo) || 'projeto'
    const vez = (usados.get(base) ?? 0) + 1
    usados.set(base, vez)
    p.id = vez > 1 ? `${base}-${vez}` : base
  }
  return {
    site,
    categorias: categorias
      .map((c) => ({...c, projetos: projetos.filter((p) => p.categoria === c.id)}))
      .filter((c) => c.projetos.length > 0),
  }
}

/* ---------- painel (Sanity) ---------- */
const CONSULTA = `{
  "site": *[_id == "site"][0]{..., "atuacao": atuacao[]},
  "categorias": *[_type == "categoria"] | order(orderRank){"id": _id, nome},
  "projetos": *[_type == "projeto" && defined(titulo) && oculto != true] | order(orderRank){
    titulo, "categoria": categoria._ref, tipo, ano, funcao, cliente, direcao, produtora, festivais,
    descricao, sinopse, tamanho, vertical, capaInteira, capa, imagens, links[]{texto, url}
  }
}`

async function doPainel(): Promise<Conteudo | null> {
  const teste = process.env.SANITY_API_HOST // usado só nos testes locais
  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    perspective: 'published',
    ...(teste ? {apiHost: teste, useProjectHostname: false} : {}),
  })
  const dados = await client.fetch(CONSULTA)
  if (!dados.site) return null // projeto criado, mas conteúdo ainda não importado

  const builder = createImageUrlBuilder({projectId, dataset})
  const foto = (img: any): Foto | undefined => {
    if (!img?.asset) return undefined
    const url = (w: number) => builder.image(img).width(w).fit('max').auto('format').quality(80).url()
    const h = img.hotspot
    return {
      src: url(1200),
      srcset: LARGURAS.map((w) => `${url(w)} ${w}w`).join(', '),
      posicao: h ? `${+(h.x * 100).toFixed(1)}% ${+(h.y * 100).toFixed(1)}%` : '50% 50%',
    }
  }
  const lista = <T,>(v: T[] | null | undefined) => (v ?? []).filter(Boolean)
  return montar(
    {...dados.site, fundo: foto(dados.site.fundo), sobreFoto: foto(dados.site.sobreFoto)},
    dados.categorias,
    dados.projetos.map((p: any) => ({
      ...p,
      capa: foto(p.capa),
      imagens: lista(p.imagens).map(foto).filter(Boolean),
      links: lista(p.links).filter((l: any) => l.url),
    })),
  )
}

/* ---------- conteúdo inicial (pasta /conteudo) ---------- */
const arquivos = import.meta.glob<{default: ImageMetadata}>('../../conteudo/imagens/*.jpg')

async function daPasta(): Promise<Conteudo> {
  const foto = async (nome?: string, foco?: number[]): Promise<Foto | undefined> => {
    if (!nome) return undefined
    const original = (await arquivos[`../../conteudo/imagens/${nome}`]()).default
    const larguras = LARGURAS.filter((w) => w < original.width).concat(original.width)
    const img = await getImage({src: original, widths: larguras, format: 'webp', quality: 80})
    return {
      src: img.src,
      srcset: img.srcSet.attribute,
      posicao: foco ? `${foco[0] * 100}% ${foco[1] * 100}%` : '50% 50%',
    }
  }
  const projetos = await Promise.all(
    (inicial.projetos as any[]).map(async ({foco, ...p}) => ({
      ...p,
      capa: await foto(p.capa, foco),
      imagens: await Promise.all(p.imagens.map((n: string) => foto(n))),
      links: p.links ?? [],
    })),
  )
  return montar({...inicial.site, fundo: await foto(inicial.site.fundo)}, inicial.categorias, projetos)
}

let memoria: Promise<Conteudo> | undefined
export function lerConteudo(): Promise<Conteudo> {
  const ler = async () => (projectId ? await doPainel() : null) ?? (await daPasta())
  return (memoria ??= ler())
}

/* ---------- utilidades de texto ---------- */
export const paragrafos = (t?: string) => (t ?? '').split(/\n+/).map((s) => s.trim()).filter(Boolean)

export function linkWhatsApp(numero: string) {
  const d = numero.replace(/\D/g, '')
  return `https://wa.me/${d.length <= 11 ? '55' + d : d}`
}
export const usuarioInstagram = (v: string) =>
  v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/[/?].*$/, '')
