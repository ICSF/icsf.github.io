import fs from 'node:fs';
import path from 'node:path';
import {glob} from 'glob';
import {defineConfig} from 'vite';

const SITE_URL = 'https://icsf.github.io/';

export default defineConfig(
    ({command}) => ({
      base: command === 'build' ? '/' : '/',
      root: './src',
      publicDir: '../public',
      plugins: [
        {
          name: 'generate-sitemap',
          apply: 'build',
          closeBundle() {
            const outDir = path.resolve(process.cwd(), 'dist');
            const pages = glob.sync('**/*.html', {cwd: outDir});

            // Exclude the album template page, which is not built as a standalone page.
            const urls = pages
                .filter((page) => page !== 'gallery/album/index.html')
                .sort()
                .map((page) => {
                  const relative = page === 'index.html' ? '' : page.replace(/index\.html$/, '');
                  const encoded = relative.split('/').map(encodeURIComponent).join('/');
                  return `${SITE_URL}${encoded}`;
                });

            const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>\n    <loc>${url}</loc>\n  </url>`).join('\n')}
</urlset>
`;
            fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml);
          },
        },
      ],
      build: {
        outDir: '../dist',
        emptyOutDir: true,
        rollupOptions: {
          // this finds all the html files, but filters any file ending in '-template.html'
          input:
              glob.sync('**/*.html', {cwd: './src'})
                  .filter((f) => !f.endsWith('-template.html') && f !== 'gallery/album/index.html'),
        },
      },
    }));