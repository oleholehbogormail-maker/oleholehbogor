import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://oleholehbogor.com',
  trailingSlash: 'always',
  redirects: {
    '/brand/lapis-sangkuriang/': '/brand/sangkuriang/',
  },
});
