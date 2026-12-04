# Packages

Every part of ZiraPHP is its own Composer package, with its own repository
and version. The [skeleton](./installation) installs all of them; outside it,
require only the ones you need. With `ziraphp/service-provider` installed,
each package registers itself.

| Package | | Docs | Source |
| --- | --- | --- | --- |
| `ziraphp/framework` | Container, router, middleware pipeline, events, application | [Container](./container), [Routing](./routing) | [GitHub](https://github.com/Subu-07/ZiraPHP) · [Packagist](https://packagist.org/packages/ziraphp/framework) |
| `ziraphp/service-provider` | Configuration, `.env` values, provider discovery | [Configuration](./configuration), [Providers](./providers) | [GitHub](https://github.com/Subu-07/ziraphp-service-provider) · [Packagist](https://packagist.org/packages/ziraphp/service-provider) |
| `ziraphp/router` | Attribute routes and the route cache | [Controllers](./controllers) | [GitHub](https://github.com/Subu-07/ziraphp-router) · [Packagist](https://packagist.org/packages/ziraphp/router) |
| `ziraphp/console` | `vendor/bin/zira`, generators, caches | [Console](./console) | [GitHub](https://github.com/Subu-07/ziraphp-console) · [Packagist](https://packagist.org/packages/ziraphp/console) |
| `ziraphp/orm` | Connections, query builder, models, migrations | [Database](./database) | [GitHub](https://github.com/Subu-07/ziraphp-orm) · [Packagist](https://packagist.org/packages/ziraphp/orm) |
| `ziraphp/templating` | Twig views and asset URLs | [Views](./views) | [GitHub](https://github.com/Subu-07/ziraphp-templating) · [Packagist](https://packagist.org/packages/ziraphp/templating) |
| `ziraphp/security-basic` | CSRF, hashing, sanitizing, escaping, headers | [CSRF](./csrf), [Hashing](./hashing) | [GitHub](https://github.com/Subu-07/ziraphp-security-basic) · [Packagist](https://packagist.org/packages/ziraphp/security-basic) |
| `ziraphp/logging` | Monolog channels and request logging | [Logging](./logging) | [GitHub](https://github.com/Subu-07/ziraphp-logging) · [Packagist](https://packagist.org/packages/ziraphp/logging) |
| `ziraphp/error-handler` | Debug pages, error pages, problem details | [Error handling](./errors) | [GitHub](https://github.com/Subu-07/ziraphp-error-handler) · [Packagist](https://packagist.org/packages/ziraphp/error-handler) |
| `ziraphp/debugbar` | The development toolbar | [Debug bar](./debugbar) | [GitHub](https://github.com/Subu-07/ziraphp-debugbar) · [Packagist](https://packagist.org/packages/ziraphp/debugbar) |
| `ziraphp/impulse` | Vue pages rendered from controllers | [Impulse](./impulse) | [GitHub](https://github.com/Subu-07/ziraphp-impulse) · [Packagist](https://packagist.org/packages/ziraphp/impulse) |
| `ziraphp/skeleton` | A new application with everything connected | [Installation](./installation) | [GitHub](https://github.com/Subu-07/ziraphp-skeleton) · [Packagist](https://packagist.org/packages/ziraphp/skeleton) |

## Requirements

Every package needs PHP 8.2 or newer and is tested on 8.2, 8.3 and 8.4.

## Writing your own package

A package can plug into ZiraPHP the same way the official ones do:

1. Write a [service provider](./providers) that binds your services and, in
   `boot()`, adds routes, middleware or console commands.
2. Declare it in your `composer.json`:

   ```json
   "extra": {
       "ziraphp": {
           "providers": ["Acme\\Feature\\FeatureServiceProvider"]
       }
   }
   ```

3. Read your settings from `config/<your-key>.php` through `ConfigInterface`,
   and accept them in the provider's constructor too, for applications
   without `ziraphp/service-provider`.

Check optional integrations with `$container->bound(...)` rather than
`has()`, because `has()` is also true for any class the container could
autowire.
