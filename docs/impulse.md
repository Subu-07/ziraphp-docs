# Impulse (Vue pages)

[`ziraphp/impulse`](https://github.com/Subu-07/ziraphp-impulse) lets you build
a single-page app with [Vue](https://vuejs.org) while keeping routing,
controllers and data loading on the server.

Controllers name a Vue page component and pass it props. The first visit gets
a full HTML page. After that, clicking a `<ZiraLink>` fetches only the next
page's props as JSON and swaps the component, so pages change without a full
reload. You don't write an API or a client-side router.

```php
return $this->impulse->render($request, 'Users/Show', ['user' => $user]);
```

```vue
<template>
  <h1>{{ user.name }}</h1>
  <ZiraLink href="/users">All users</ZiraLink>
</template>

<script setup>
defineProps({ user: Object });
</script>
```

## Installation

```shell
composer require ziraphp/impulse
npm install vue vite @vitejs/plugin-vue
```

The package includes the PHP side and the Vue client
(`vendor/ziraphp/impulse/resources/js/index.js`).

### Configure the page shell

The first visit returns an HTML document that loads your built JavaScript.
Create `config/impulse.php`:

```php
return [
    'title' => 'My app',
    'scripts' => ['/build/assets/app.js'],
    'styles' => ['/build/assets/app.css'],
    'version_file' => 'public/build/assets/app.js', // cache-busts the URLs when you rebuild
];
```

### Set up Vite

```js
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  publicDir: false,
  base: '/build/',
  build: {
    outDir: 'public/build',
    rollupOptions: {
      input: 'resources/js/app.js',
      output: { entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' },
    },
  },
});
```

### Start the client

```js
// resources/js/app.js
import { createZiraApp } from '../../vendor/ziraphp/impulse/resources/js/index.js';

const pages = import.meta.glob('./Pages/**/*.vue');

createZiraApp({
    resolve: (name) => pages[`./Pages/${name}.vue`](),
});
```

Build it with `npx vite build`, or `npx vite build --watch` while you work.

## Rendering pages

Inject `Impulse` and return `render()`:

```php
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use ZiraPHP\Impulse\Impulse;

final class UserController
{
    public function __construct(private readonly Impulse $impulse)
    {
    }

    #[Get('/users', name: 'users.index')]
    public function index(ServerRequestInterface $request): ResponseInterface
    {
        return $this->impulse->render($request, 'Users/Index', [
            'users' => User::query()->orderBy('name')->get(),
        ]);
    }
}
```

`'Users/Index'` is the component `resources/js/Pages/Users/Index.vue`.
Props are encoded as JSON, so pass arrays, scalars and models (which encode
without their `$hidden` attributes). Each page component receives the props:

```vue
<!-- resources/js/Pages/Users/Index.vue -->
<template>
  <h1>Users</h1>
  <ul>
    <li v-for="user in users" :key="user.id">
      <ZiraLink :href="`/users/${user.id}`">{{ user.name }}</ZiraLink>
    </li>
  </ul>
</template>

<script setup>
defineProps({ users: Array });
</script>
```

`render()` also takes a status code and headers:
`render($request, 'Errors/NotFound', [], 404)`.

### Lazy props

A prop that is a closure is called only when the page is rendered, with the
request:

```php
return $this->impulse->render($request, 'Dashboard', [
    'stats' => fn () => $this->stats->expensiveSummary(),
]);
```

### Shared props

Props every page needs, such as the signed-in user, can be shared once,
usually in a provider's `boot()`:

```php
$impulse = $application->getContainer()->get(Impulse::class);

$impulse->share('appName', 'Acme');
$impulse->share('auth', fn (ServerRequestInterface $request) => $request->getAttribute('user'));
```

Or implement `SharedPropsInterface` and list the class in `config/impulse.php`:

```php
use ZiraPHP\Impulse\SharedPropsInterface;

final class AuthProps implements SharedPropsInterface
{
    public function props(ServerRequestInterface $request): array
    {
        return ['auth' => ['user' => $request->getAttribute('user')]];
    }
}
```

```php
'shared' => [App\Impulse\AuthProps::class],
```

Props passed to `render()` override shared props with the same name.

## Links and navigation

`<ZiraLink>` is registered globally. It renders an `<a>` and visits its
`href` without a reload:

```vue
<ZiraLink href="/users">Users</ZiraLink>
<ZiraLink href="/users?page=2" preserve-scroll>Next page</ZiraLink>
<ZiraLink href="/settings" replace>Settings</ZiraLink>
```

Clicks with Ctrl, Cmd, Shift or Alt, links with a `target` or `download`
attribute, and links to other sites behave like normal links.

To navigate from code, and to read the current page:

```js
import { useZiraPage, useZiraVisit } from '../../vendor/ziraphp/impulse/resources/js/index.js';

const page = useZiraPage();   // ref: { component, props, url }
const visit = useZiraVisit();

await visit('/users/7');
await visit('/search?q=ada', { replace: true, preserveScroll: true });
```

The browser's back and forward buttons restore pages from history without a
request. If a visit gets something other than a page (an error, a plain HTML
response), the client falls back to a full page load of that URL.

### Leaving the app

Some responses must leave the app, such as a redirect to a sign-in page
that isn't a Vue page. Use `location()`:

```php
return $this->impulse->location($request, '/login');
```

The client then does a full page load of `/login`. Ordinary browser requests
get a normal `302` redirect. Use it in middleware too, for example when the
user isn't signed in.

## The client API

```js
createZiraApp({
    resolve: (name) => pages[`./Pages/${name}.vue`](), // required
    id: 'zira-app',                    // the mount element's id
    setup: (app) => app.use(myPlugin), // before mounting
    onPage: (page, { initial }) => {}, // after each page is shown
});
```

| Export | |
| --- | --- |
| `createZiraApp(options)` | Mounts the app. Resolves to `{ app, visit, page }` |
| `ZiraLink` | The link component (also registered globally) |
| `useZiraPage()` | The current page object, as a ref |
| `useZiraVisit()` | `visit(url, { replace, preserveScroll })` |

## A Twig page shell

With [`ziraphp/templating`](./views) installed, you can render the first
visit from your own template instead:

```php
// config/impulse.php
return ['template' => 'app.html.twig', 'version_file' => 'public/build/assets/app.js'];
```

```twig
{# templates/app.html.twig #}
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My app</title>
    <link href="/build/assets/app.css?v={{ asset_version|e('url') }}" rel="stylesheet">
    <script type="module" src="/build/assets/app.js?v={{ asset_version|e('url') }}"></script>
</head>
<body>
    <div id="{{ root_id }}" data-page="{{ page_payload|e('html_attr') }}"></div>
</body>
</html>
```

The template receives `page` (the page object), `page_payload` (the page as
HTML-safe JSON), `asset_version` and `root_id`.

## Configuration

```php
// config/impulse.php
return [
    'template' => null,                   // a Twig template for the first visit
    'root_id' => 'zira-app',              // the element Vue mounts on
    'title' => 'My app',                  // these apply when there's no template
    'lang' => 'en',
    'scripts' => ['/build/assets/app.js'],
    'styles' => ['/build/assets/app.css'],
    'head' => '',                         // trusted HTML added to <head>
    'version' => null,                    // asset version, added as ?v=...
    'version_file' => null,               // or: this file's modification time is the version
    'shared' => [],                       // SharedPropsInterface classes
];
```

## How it works

<FrameworkDiagram kind='impulse' />

Every page is a page object:

```json
{ "component": "Users/Show", "props": { "user": { "id": 7, "name": "Ada" } }, "url": "/users/7" }
```

- On the **first visit**, the server returns HTML with the page object in the
  mount element's `data-page` attribute. The client reads it, loads the
  component and mounts Vue.
- **Visits** from the client send `X-Zira-Impulse: true`. The server answers
  with the page object as JSON, and the client swaps the component and
  updates the URL with `history.pushState()`.
- `location()` answers a visit with `409 Conflict` and an `X-Zira-Location`
  header, which tells the client to do a full page load.

Responses carry `Vary: X-Zira-Impulse`, so caches keep the HTML and JSON
versions of a URL apart.
