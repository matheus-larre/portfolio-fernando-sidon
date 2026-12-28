import {defineConfig} from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import sanity from '@sanity/astro'
import {projectId, dataset, apiVersion} from './sanity.projeto.mjs'

// Endereço público do site: domínio próprio (SITE_URL) ou o que a Vercel informar no build.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = process.env.SITE_URL || (vercel ? `https://${vercel}` : undefined)

export default defineConfig({
  site,
  output: 'static',
  integrations: [
    // O painel só entra no site depois que o Project ID for preenchido.
    ...(projectId
      ? [sanity({projectId, dataset, apiVersion, useCdn: false, studioBasePath: '/painel'}), react()]
      : []),
    ...(site ? [sitemap({filter: (url) => !url.includes('/painel')})] : []),
  ],
})
