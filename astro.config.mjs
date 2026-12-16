import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://joaokavalchuk.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // /briefing/ é só por link (vai para clientes) e /orcamentos/ é restrita: ficam fora do sitemap
  integrations: [sitemap({ filter: (p) => !p.includes('/briefing/') && !p.includes('/orcamentos/') })],
});
