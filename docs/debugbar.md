# Debug bar

In debug mode, every HTML page gets a toolbar at the bottom showing what
happened during the request. It comes from
[`ziraphp/debugbar`](https://github.com/Subu-07/ziraphp-debugbar), which the
skeleton installs as a development dependency.

| Tab | Shows |
| --- | --- |
| **Request** | Method, URL, status, the matched route and its parameters, query string and headers |
| **Time** | How long the request took, peak memory, and your own measurements |
| **Logs** | Everything logged during the request, with warnings and errors highlighted |
| **Queries** | Each SQL query with its bindings and timing. Repeated queries are flagged: usually an N+1 problem |
| **Templates** | Each Twig template rendered, nested, with its timing |

Secrets in headers, cookies and query strings are masked, and request bodies
are never shown. The toolbar is plain HTML and CSS with no JavaScript, so it
works with a strict Content Security Policy.

Every response, JSON and AJAX ones included, also gets a
[`Server-Timing`](https://developer.mozilla.org/docs/Web/HTTP/Headers/Server-Timing)
header, so the timings appear in your browser's network panel.

::: warning Development only
The toolbar shows routes, queries and log messages. It's off unless
`APP_DEBUG=true`, and `composer install --no-dev` leaves it out entirely.
:::

## Spotting N+1 queries

```php
$posts = Post::query()->latest()->get();

foreach ($posts as $post) {
    echo $post->author->name;   // one query per post
}
```

The Queries tab shows the same `select * from users where id = ?` repeated,
with a warning. The fix is to eager-load:

```php
$posts = Post::query()->with('author')->latest()->get();   // two queries in total
```

## Measuring your own code

Inject `DebugBar`:

```php
use ZiraPHP\DebugBar\DebugBar;

$report = $debugBar->measure('Build report', fn () => $reports->build());
```

Measurements appear in the Time tab and in `Server-Timing`. For code that
doesn't fit in a closure, use `startMeasure()` and `stopMeasure()` on
`TimeCollector`.

## Configuration

`config/debugbar.php`:

```php
return [
    'enabled' => null,          // defaults to the application's debug mode
    'except' => ['/admin/*'],   // paths that never get the toolbar
];
```

The toolbar is only added to `text/html` responses with a `</body>` tag.
AJAX and HTMX requests, downloads and paths in `except` get the
`Server-Timing` header only.

## Your own tabs

Implement `CollectorInterface` and add it with `$debugBar->addCollector()`.
`renderPanel()` returns HTML, so escape anything you didn't write. See the
[package README](https://github.com/Subu-07/ziraphp-debugbar#your-own-tabs)
for an example.
