# Release notes

## Versioning

ZiraPHP follows [Semantic Versioning](https://semver.org). Each package has
its own version, and its `CHANGELOG.md` lists every change.

While ZiraPHP is in **0.x**, a minor release (0.1 → 0.2) may change the API;
patch releases (0.1.0 → 0.1.1) only fix bugs. Require packages with `^0.1`
to get fixes without breaking changes.

## 0.1

December 2026. The first release of the ZiraPHP ecosystem:

- **`ziraphp/framework` 0.1:** PSR-11 container with autowiring and
  attributes, router with groups and named routes, PSR-15 middleware
  pipeline, PSR-14 events, and the application.
- **`ziraphp/service-provider` 0.1:** configuration files with environments
  and a cache, `Env::get()`, and provider discovery with a manifest.
- **`ziraphp/router` 0.1:** route attributes, directory loading and the route
  cache.
- **`ziraphp/console` 0.1:** the `zira` command, `route:*`, `config:*` and
  `make:*` commands.
- **`ziraphp/orm` 0.1:** connections with read replicas, the query builder,
  models with relations, the schema builder and migrations for MySQL,
  PostgreSQL and SQLite.
- **`ziraphp/templating` 0.1:** Twig views, `path()`, `url()` and `asset()`
  with Vite and webpack manifests, `view:*` commands.
- **`ziraphp/security-basic` 0.1:** CSRF protection, password hashing,
  the sanitizer, the escaper and security headers.
- **`ziraphp/logging` 0.1:** Monolog channels and request logging.
- **`ziraphp/error-handler` 0.1:** debug pages, production error pages and
  JSON problem details.
- **`ziraphp/debugbar` 0.1:** the development toolbar and `Server-Timing`.
- **`ziraphp/impulse` 0.1:** Vue pages rendered from controllers, with a
  bundled client.
- **`ziraphp/skeleton` 0.1:** a new application with all of the above.

### Fixes since 0.1.0

- **`ziraphp/orm` 0.1.1:** relative SQLite database paths are resolved from
  the project root, so the web server and the console use the same file.
