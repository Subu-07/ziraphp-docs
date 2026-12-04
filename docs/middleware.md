# Middleware

Middleware wraps your handlers. Each one sees the request on its way in and
the response on its way out. It can change either, or answer the request
itself without calling the handler: authentication checks, CSRF protection,
security headers and request logging all work this way.

ZiraPHP middleware is standard [PSR-15](https://www.php-fig.org/psr/psr-15/),
so middleware written for other PSR-15 frameworks works too.

## Writing middleware

```shell
vendor/bin/zira make:middleware EnsureUserIsAdmin
```

This creates `src/Middleware/EnsureUserIsAdminMiddleware.php`:

```php
namespace App\Middleware;

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;
use ZiraPHP\Core\Http\Exception\HttpException;

final class EnsureUserIsAdminMiddleware implements MiddlewareInterface
{
    public function process(ServerRequestInterface $request, RequestHandlerInterface $handler): ResponseInterface
    {
        // Before the handler: inspect or change the request, or stop here.
        if ($request->getAttribute('user')?->isAdmin() !== true) {
            throw new HttpException(403, 'Admins only.');
        }

        $response = $handler->handle($request);

        // After the handler: inspect or change the response.
        return $response->withHeader('Cache-Control', 'no-store');
    }
}
```

Middleware is built by the [container](./container), so its constructor can
ask for services.

To pass data on to the handler, add a request attribute:
`$handler->handle($request->withAttribute('user', $user))`. Handlers read it
with `$request->getAttribute('user')`.

## Global middleware

Global middleware runs on every request. Pipe it in a provider's `boot()`:

```php
public function boot(ApplicationInterface $application): void
{
    $application->pipe(SessionMiddleware::class);
    $application->pipe(new RateLimitMiddleware(perMinute: 60));
}
```

Middleware runs in the order it's piped. A class name is built from the
container when the first request reaches it.

ZiraPHP's packages pipe their own middleware: the [error handler](./errors),
the [debug bar](./debugbar), [security headers and CSRF](./csrf) (as listed
in `config/security.php`), and [request logging](./logging#request-logging)
when it's turned on.

## Route middleware

Attach middleware to a single route, a group, or a controller:

```php
$router->get('/admin', [AdminController::class, 'index'])
    ->middleware(EnsureUserIsAdminMiddleware::class);

$router->group('/admin', function (RouterInterface $router): void {
    // ...
}, [EnsureUserIsAdminMiddleware::class]);
```

With [attribute routes](./controllers#middleware):

```php
#[Middleware(EnsureUserIsAdminMiddleware::class)]
final class AdminController
{
    // ...
}
```

## Order

For a request, middleware runs in this order:

1. global middleware, in `pipe()` order,
2. group middleware, outer group first,
3. route middleware (for attribute routes: the class's `#[Middleware]`, then
   the method's, then the route attribute's `middleware:`),
4. the handler.

The response passes back through them in reverse.
