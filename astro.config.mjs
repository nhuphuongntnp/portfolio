import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://nhuphuongntnp.github.io',
  base: '/portfolio',
  output: 'static',
  integrations: [tailwind()],
});
