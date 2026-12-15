import {defineConfig} from 'astro/config'
export default defineConfig({
  site: 'https://bormaxi8080.github.io', base: '/ouamuamua', output: 'static',
  compressHTML: false,
  build: {assets:'web'}
})
