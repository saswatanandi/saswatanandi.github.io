// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
  rehypeCallouts,
  rehypeCodeBlocks,
  rehypeFigures,
  rehypeHeadingAnchors,
  rehypeTables,
} from './src/lib/markdown-plugins.mjs';
import { redirects } from './src/lib/redirects.mjs';

const allRedirects = { '/cv': '/cv.pdf', ...redirects };
const redirectPaths = new Set(Object.keys(allRedirects).map((p) => p.replace(/\/$/, '')));

export default defineConfig({
  site: 'https://saswatanandi.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '');
        return !path.startsWith('/404') && !redirectPaths.has(path);
      },
    }),
  ],
  redirects: allRedirects,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        [rehypeKatex, { strict: false, output: 'html' }],
        rehypeHeadingAnchors,
        rehypeFigures,
        rehypeCallouts,
        rehypeCodeBlocks,
        rehypeTables,
      ],
    }),
    shikiConfig: {
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      defaultColor: false,
      langAlias: { terminal: 'text', console: 'text', ipython: 'python', ipython3: 'python' },
    },
  },
  devToolbar: { enabled: false },
});
