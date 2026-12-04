# Request lifecycle

Knowing what happens between the browser's request and your controller makes
the rest of ZiraPHP easy to place. Here's the whole journey.

## Request and response

<FrameworkDiagram kind='lifecycle' />

## 1. The entry point

Every request starts at `public/index.php`:

```php
$app = require dirname(__DIR__) . '/bootstrap/app.php';

$app->run();
```

`bootstrap/app.php` builds the application. The console and the tests use
the same file, so all three get the same application:

1. **Environment.** `.env` is loaded (when it exists) into `$_ENV`.
2. **Application.** `new Application($basePath, null, $debug)` creates the
   container and registers the defaults: PSR-17 factories, the router, the
   event dispatcher and the `Responder`.
3. **Configuration.** `config/*.php` is loaded, with `config/<APP_ENV>/` on
   top, or the compiled cache in production.
4. **Service providers.** The providers of installed `ziraphp/*` packages are
   found and registered, then the ones in `config/app.php`. Each provider's
   `register()` runs straight away and binds services in the container.

## 2. Booting

On the first request, every provider's `boot()` runs, in registration
order. Providers use boot to do things that need other services: load routes,
pipe global middleware, add console commands. Then the `ApplicationBooted`
event is dispatched.

## 3. The middleware pipeline

`run()` builds a PSR-7 request from PHP's globals and passes it to
`handle()`. The request goes through the global middleware in the order they
were piped. In the skeleton, these include the error handler, the debug bar (in
debug mode), the security headers and CSRF protection.

Middleware can change the request, stop it (CSRF does this for a forged
form), or change the response on its way back out.

## 4. Routing

The router matches the method and path:

- no route matches the path → `404 Not Found`,
- the path matches, but only for other methods → `405 Method Not Allowed`.

The route's parameters (`{id}`) are added to the request as attributes. Then
the route's own middleware runs: group middleware first, then the route's.

## 5. Your handler

The handler is called through the container, which fills its parameters:

- route parameters by name (`int $id` gets `"7"` as `7`),
- the request for a `ServerRequestInterface` parameter,
- anything else from the container.

Its return value becomes a response: a PSR-7 response is used as-is, a string
becomes HTML, an array or `JsonSerializable` becomes JSON, and `null` becomes
`204 No Content`.

## 6. Back out

The response travels back through the middleware, so the security headers
and the debug bar get to add to it. An exception thrown anywhere becomes an
error response: the [error handler](./errors) renders a page or JSON for it.
Then the `RequestHandled` event is dispatched and the response is sent.

```text
public/index.php
  bootstrap/app.php        .env, Application, config, providers register()
  Application::run()
    boot()                 providers boot(), ApplicationBooted (first request only)
    global middleware      error handler, debug bar, security headers, CSRF
      router               404 / 405, route parameters
        route middleware   group, then route
          handler          your controller, its return value → response
    RequestHandled event
  response sent
```
