import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tfelbor.github.io',
  base: '/portfolio-website',
  trailingSlash: 'always',
  output: 'static',
  build: { inlineStylesheets: 'always' },
});
