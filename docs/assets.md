# Assets & Vite

Static files (CSS, JavaScript, images, fonts) live in `public/`, and the web
server serves them directly. The `asset()` Twig function builds their URLs,
and can add a version so browsers fetch a new copy when a file changes.

## Plain files

The skeleton keeps its stylesheet in `public/css/app.css`:

```twig
<link rel="stylesheet" href="{{ asset('css/app.css') }}">
```

To make browsers reload files after a deploy, set a version in
`config/templating.php`:

```php
'assets' => [
    'version' => '2026-12-05',   // asset('css/app.css') → /css/app.css?v=2026-12-05
],
```

## Vite

For JavaScript and CSS that need building (TypeScript, Vue, Sass, Tailwind),
use [Vite](https://vite.dev) with a manifest. Vite writes the built file
names, hashes included, to `manifest.json`, and `asset()` reads it:

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  base: '/build/',
  build: {
    outDir: 'public/build',
    manifest: 'manifest.json',
    rollupOptions: { input: 'resources/js/app.js' },
  },
});
```

```php
// config/templating.php
'assets' => [
    'base_url' => '/build',
    'manifest' => 'public/build/manifest.json',
],
```

```twig
<script type="module" src="{{ asset('resources/js/app.js') }}"></script>
{# → /build/assets/app-3f9c2a1b.js #}
```

Build with `npx vite build`. A path that isn't in the manifest falls back to
`base_url` plus the path (with `version`, when set). Absolute URLs pass
through unchanged. webpack manifests (`"app.js": "app.3f9c2a.js"`) work the
same way.

::: tip
If the manifest file doesn't exist, `asset()` throws an error that tells you
to build your assets. Run `npx vite build` once after cloning a project.
:::

## Vue with Impulse

For Vue pages rendered from controllers, see [Impulse](./impulse). It ships
its own page shell and suggests a Vite configuration with fixed file names.
