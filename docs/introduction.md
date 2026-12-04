# Introduction

ZiraPHP is a small PHP framework built from independent packages. At its
center is `ziraphp/framework`: a service container, a router, a middleware
pipeline, events and the application that ties them together. Everything else
(templates, the database, the console, error pages) is a package you add with
Composer, and each one works on its own too.

::: warning Status: 0.x
ZiraPHP is young. Until 1.0, a minor version (0.1 → 0.2) may change the API.
Every change is listed in the [release notes](./releases).
:::

## Why ZiraPHP?

**It's built on PHP standards.** Requests and responses are
[PSR-7](https://www.php-fig.org/psr/psr-7/) messages, middleware is
[PSR-15](https://www.php-fig.org/psr/psr-15/), the container is
[PSR-11](https://www.php-fig.org/psr/psr-11/), events are
[PSR-14](https://www.php-fig.org/psr/psr-14/) and logging is
[PSR-3](https://www.php-fig.org/psr/psr-3/). Any library that speaks these
standards works with ZiraPHP, and what you learn here carries over.

**It's small enough to read.** The core is a few thousand lines. When you want
to know what happens to a request, you can follow it.

**You choose the pieces.** Start with the [skeleton](./installation), which
connects every package, or require only `ziraphp/framework` and add what you
need. Packages find each other automatically through
[service providers](./providers).

**It's strict.** Every package passes PHPStan level 9 and Psalm level 1, uses
`declare(strict_types=1)`, and is tested on PHP 8.2, 8.3 and 8.4.

## A first taste

```php
use ZiraPHP\Core\Application;

require __DIR__ . '/../vendor/autoload.php';

$app = new Application(dirname(__DIR__));

$app->getRouter()->get('/', fn (): string => '<h1>Hello from ZiraPHP</h1>');
$app->getRouter()->get('/hello/{name}', fn (string $name): array => ['message' => "Hello, {$name}!"]);

$app->run();
```

Strings become HTML responses, arrays become JSON, and `null` becomes
`204 No Content`. Handlers can also return any PSR-7 response.

## The packages

| Package | What it gives you |
| --- | --- |
| [`ziraphp/framework`](./container) | Container, router, middleware pipeline, events, application |
| [`ziraphp/service-provider`](./providers) | Configuration files, `.env` values and automatic provider discovery |
| [`ziraphp/router`](./controllers) | `#[Get]`, `#[Post]`... attributes and a route cache |
| [`ziraphp/templating`](./views) | Twig templates and asset URLs |
| [`ziraphp/orm`](./database) | Connections, query builder, models and migrations |
| [`ziraphp/console`](./console) | The `zira` command, generators and caches |
| [`ziraphp/security-basic`](./csrf) | CSRF, password hashing, sanitising, escaping, security headers |
| [`ziraphp/logging`](./logging) | Monolog channels and request logging |
| [`ziraphp/error-handler`](./errors) | Debug pages, production error pages and JSON problem details |
| [`ziraphp/debugbar`](./debugbar) | A debug toolbar for development |
| [`ziraphp/impulse`](./impulse) | Vue pages rendered from controllers |
| [`ziraphp/skeleton`](./installation) | A new application with all of the above connected |

See [all packages](./packages) for links to each repository.

## Where to next?

- New to ZiraPHP? [Install it](./installation), then
  [build your first app](./first-app). It takes about 20 minutes.
- Want to know how it fits together? Read about the
  [request lifecycle](./lifecycle).
