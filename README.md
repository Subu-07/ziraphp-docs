# ZiraPHP documentation

The source of the ZiraPHP website and documentation, built with
[VitePress](https://vitepress.dev) and published to GitHub Pages.

```shell
npm install
npm run dev       # http://localhost:5173/ziraphp-docs/
npm run build     # static site in .vitepress/dist
```

- `index.md` is the home page.
- `docs/` holds the documentation pages; the sidebar is in `.vitepress/config.mts`.
- Pushing to `main` deploys the site with `.github/workflows/deploy.yml`.

For a custom domain, set `DOCS_BASE=/` in the deploy workflow and add the
domain in the repository's Pages settings.

Code examples should run as written: if you change one, try it in a project
created with `composer create-project ziraphp/skeleton`.

## License

MIT. See [LICENSE](LICENSE).
