# Routing

Routes connect a method and a path to the code that handles them. You can
declare them with attributes on controllers (see [Controllers](./controllers)),
or register them on the router directly, as on this page. Both end up in the
same router.

## Basic routes

```php
$router = $app->getRouter();

$router->get('/', fn (): string => '<h1>Welcome</h1>');
$router->post('/posts', [PostController::class, 'store']);
$router->put('/posts/{id}', [PostController::class, 'update']);
$router->patch('/posts/{id}', [PostController::class, 'update']);
$router->delete('/posts/{id}', [PostController::class, 'destroy']);
$router->map(['PUT', 'PATCH'], '/profile', [ProfileController::class, 'update']);
$router->any('/webhook', WebhookHandler::class);
```

In the skeleton, register routes in `AppServiceProvider::boot()`, or use
attributes.

- GET routes also answer HEAD.
- Trailing slashes are ignored: `/posts/` matches `/posts`.
- A path with no route gives `404`; a path that only has routes for other
  methods gives `405` with an `Allow` header.

## Route parameters

```php
$router->get('/posts/{id}', fn (int $id): array => ['id' => $id]);
$router->get('/archive/{year:\d{4}}/{slug}', [ArchiveController::class, 'show']);
```

- `{name}` matches one path segment.
- `{name:regex}` adds a constraint: `{id:\d+}` only matches digits.
- Parameters are passed to the handler by name. A typed parameter is
  converted, so `int $id` receives `"7"` as `7`.
- They're also request attributes: `$request->getAttribute('id')`.

### Route order

Routes match in the order they were added. Register `/posts/new` before
`/posts/{slug}`, or constrain the parameter with a pattern like
`{id:\d+}` so the two can't collide.

## Named routes

Name a route to generate its URL anywhere:

```php
$router->get('/posts/{id:\d+}', [PostController::class, 'show'])->name('posts.show');

$router->generate('posts.show', ['id' => 7]);                    // "/posts/7"
$router->generate('posts.show', ['id' => 7, 'tab' => 'comments']); // "/posts/7?tab=comments"
```

Parameters that aren't in the path become the query string. In Twig, use
`path('posts.show', {id: 7})`.

## Groups

Share a prefix and middleware between routes:

```php
use ZiraPHP\Interfaces\Routing\RouterInterface;

$router->group('/admin', function (RouterInterface $router): void {
    $router->get('/', [AdminController::class, 'index']);

    $router->group('/users', function (RouterInterface $router): void {
        $router->get('/{id:\d+}', [AdminUserController::class, 'show']);
    });
}, [AuthMiddleware::class]);
```

## Handlers

A handler may be:

| Handler | Example |
| --- | --- |
| A closure | `fn (int $id) => ...` |
| A class and method | `[PostController::class, 'show']` or `'App\Controller\PostController::show'` |
| An invokable class | `ShowDashboard::class` |
| A PSR-15 request handler | A class implementing `RequestHandlerInterface` |

Handlers receive route parameters by name, the request for a
`ServerRequestInterface` parameter, and anything else from the
[container](./container). What they return becomes the response; see
[Requests & responses](./responses).

## Route caching

In production, cache every route in one file:

```shell
vendor/bin/zira route:cache
vendor/bin/zira route:clear
```

The skeleton's `AppServiceProvider` uses the cache when it exists. Cached
routes need handlers written as a class name, `"Class::method"` or
`[Class::class, 'method']`, and middleware as container ids. A route with a
closure can't be cached, and `route:cache` names it.

Run `route:cache` again whenever routes change. Leave the cache off in
development.

## Listing routes

```shell
vendor/bin/zira route:list
vendor/bin/zira route:list --path=/admin --name=users
vendor/bin/zira route:list --json
```
