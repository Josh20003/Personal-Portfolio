import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { safeLink } from './src/utils/links.js'
import { profile, description } from './src/data/profile.js'

function escapeMeta(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'portfolio-metadata',
      transformIndexHtml(html) {
        return html
          .replaceAll('__NAME__', escapeMeta(profile.name))
          .replaceAll('__TITLE__', escapeMeta(`${profile.name} | ${profile.headline}`))
          .replaceAll('__DESCRIPTION__', escapeMeta(description))
          .replaceAll(
            '__PREVIEW__',
            escapeMeta(
              safeLink(profile.site) ? new URL('village.jpg', profile.site).href : '/village.jpg',
            ),
          )
      },
    },
  ],
})
