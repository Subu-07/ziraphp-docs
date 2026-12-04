import { defineConfig } from 'vitepress';

const github = 'https://github.com/Subu-07';

// GitHub Pages serves the site from /ziraphp-docs/. Set DOCS_BASE=/ for a custom domain.
const base = process.env.DOCS_BASE ?? '/ziraphp-docs/';

export default defineConfig({
  base,
  lang: 'en-US',
  title: 'ZiraPHP',
  description: 'A small, PSR-first PHP framework: routing, Twig, an ORM, a console and Vue pages, as packages you can use together or alone.',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md'],
  // The guides link to the reader's own development server.
  ignoreDeadLinks: 'localhostLinks',
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#e0393e' }],
    ['meta', { property: 'og:title', content: 'ZiraPHP' }],
    ['meta', { property: 'og:description', content: 'A small, PSR-first PHP framework.' }],
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'ZiraPHP',

    nav: [
      { text: 'Documentation', link: '/docs/introduction', activeMatch: '/docs/' },
      { text: 'First app', link: '/docs/first-app' },
      { text: 'Packages', link: '/docs/packages' },
      {
        text: 'v0.1',
        items: [
          { text: 'Release notes', link: '/docs/releases' },
          { text: 'Contributing', link: '/docs/contributing' },
        ],
      },
    ],

    sidebar: {
      '/docs/': [
        {
          text: 'Prologue',
          items: [
            { text: 'Introduction', link: '/docs/introduction' },
            { text: 'Release notes', link: '/docs/releases' },
            { text: 'Contributing', link: '/docs/contributing' },
          ],
        },
        {
          text: 'Getting Started',
          items: [
            { text: 'Installation', link: '/docs/installation' },
            { text: 'Your first app', link: '/docs/first-app' },
            { text: 'Configuration', link: '/docs/configuration' },
            { text: 'Directory structure', link: '/docs/structure' },
            { text: 'Deployment', link: '/docs/deployment' },
          ],
        },
        {
          text: 'Architecture Concepts',
          items: [
            { text: 'Request lifecycle', link: '/docs/lifecycle' },
            { text: 'Service container', link: '/docs/container' },
            { text: 'Service providers', link: '/docs/providers' },
          ],
        },
        {
          text: 'The Basics',
          items: [
            { text: 'Routing', link: '/docs/routing' },
            { text: 'Middleware', link: '/docs/middleware' },
            { text: 'Controllers', link: '/docs/controllers' },
            { text: 'Requests & responses', link: '/docs/responses' },
            { text: 'Views', link: '/docs/views' },
            { text: 'CSRF protection', link: '/docs/csrf' },
            { text: 'Error handling', link: '/docs/errors' },
            { text: 'Logging', link: '/docs/logging' },
          ],
        },
        {
          text: 'Frontend',
          items: [
            { text: 'Impulse (Vue pages)', link: '/docs/impulse' },
            { text: 'Assets & Vite', link: '/docs/assets' },
          ],
        },
        {
          text: 'Digging Deeper',
          items: [
            { text: 'Console', link: '/docs/console' },
            { text: 'Events', link: '/docs/events' },
            { text: 'Debug bar', link: '/docs/debugbar' },
          ],
        },
        {
          text: 'Database',
          items: [
            { text: 'Getting started', link: '/docs/database' },
            { text: 'Query builder', link: '/docs/queries' },
            { text: 'Migrations', link: '/docs/migrations' },
            { text: 'Models', link: '/docs/models' },
          ],
        },
        {
          text: 'Security',
          items: [
            { text: 'Hashing', link: '/docs/hashing' },
            { text: 'Input & output', link: '/docs/sanitizing' },
            { text: 'Security headers', link: '/docs/headers' },
          ],
        },
        {
          text: 'Testing',
          items: [{ text: 'Getting started', link: '/docs/testing' }],
        },
        {
          text: 'Packages',
          items: [{ text: 'All packages', link: '/docs/packages' }],
        },
      ],
    },

    socialLinks: [{ icon: 'github', link: `${github}/ZiraPHP` }],

    search: { provider: 'local' },

    editLink: {
      pattern: `${github}/ziraphp-docs/edit/main/:path`,
      text: 'Edit this page on GitHub',
    },

    outline: { level: [2, 3], label: 'On this page' },

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2025–present Subhash, IdeaX Technology',
    },
  },
});
