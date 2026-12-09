import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const rootDir = import.meta.dirname;
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'standalone-github-pages-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;

          const distDir = path.resolve(rootDir, 'dist');
          const builtTemplatePath = path.resolve(distDir, 'src', 'template.html');
          if (!fs.existsSync(builtTemplatePath)) return;

          let html = fs.readFileSync(builtTemplatePath, 'utf-8');

          // Inline CSS assets cleanly
          html = html.replace(
            /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
            (_match, href: string) => {
              const cleanRel = href.replace(/^(\.\.\/|\.\/|\/)+/, '');
              const cssPath = path.resolve(distDir, cleanRel);
              if (fs.existsSync(cssPath)) {
                const css = fs.readFileSync(cssPath, 'utf-8');
                return `<style>${css}</style>`;
              }
              return _match;
            }
          );

          // Inline JS module bundle cleanly with safe </script escaping
          html = html.replace(
            /<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
            (_match, src: string) => {
              const cleanRel = src.replace(/^(\.\.\/|\.\/|\/)+/, '');
              const jsPath = path.resolve(distDir, cleanRel);
              if (fs.existsSync(jsPath)) {
                const js = fs
                  .readFileSync(jsPath, 'utf-8')
                  .replace(/<\/(script)/gi, '<\\/$1');
                return `<script type="module">${js}</script>`;
              }
              return _match;
            }
          );

          // Write standalone self-contained index.html to dist/, root /, and docs/
          const distIndex = path.resolve(distDir, 'index.html');
          fs.writeFileSync(distIndex, html, 'utf-8');
          fs.rmSync(path.resolve(distDir, 'src'), { recursive: true, force: true });

          const rootIndex = path.resolve(rootDir, 'index.html');
          fs.writeFileSync(rootIndex, html, 'utf-8');

          const docsDir = path.resolve(rootDir, 'docs');
          fs.mkdirSync(docsDir, { recursive: true });
          fs.writeFileSync(path.resolve(docsDir, 'index.html'), html, 'utf-8');
          fs.writeFileSync(path.resolve(docsDir, '.nojekyll'), '', 'utf-8');
          fs.writeFileSync(path.resolve(rootDir, '.nojekyll'), '', 'utf-8');
        },
      },
    ],
    build: {
      assetsInlineLimit: 10 * 1024 * 1024,
      rollupOptions: {
        input: path.resolve(rootDir, 'src', 'template.html'),
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
