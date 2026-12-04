# Controllers

Controllers group related request handling in one class, with the routes
declared right on the methods that handle them. Attribute routing comes from
[`ziraphp/router`](https://github.com/Subu-07/ziraphp-router).

## Creating a controller

```shell
vendor/bin/zira make:controller Post
```

```php
namespace App\Controller;

use App\Model\Post;
use Psr\Http\Message\ResponseInterface;
use ZiraPHP\Router\Attribute\Get;
use ZiraPHP\Router\Attribute\Prefix;
use ZiraPHP\Templating\View;

#[Prefix('/posts', name: 'posts.')]
final class PostController
{
    public function __construct(private readonly View $view)
    {
    }

    #[Get('/', name: 'index')]
    public function index(): ResponseInterface
    {
        return $this->view->render('posts/index.html.twig', [
            'posts' => Post::query()->latest()->get(),
        ]);
    }

    #[Get('/{id:\d+}', name: 'show')]
    public function show(int $id): ResponseInterface
    {
        return $this->view->render('posts/show.html.twig', [
            'post' => Post::findOrFail($id),
        ]);
    }
}
```

The skeleton loads every class in `src/Controller` (sub-folders included),
so there's nothing to register. Check with `vendor/bin/zira route:list`.

## Route attributes

```php
use ZiraPHP\Router\Attribute\Delete;
use ZiraPHP\Router\Attribute\Get;
use ZiraPHP\Router\Attribute\Middleware;
use ZiraPHP\Router\Attribute\Post;
use ZiraPHP\Router\Attribute\Prefix;
use ZiraPHP\Router\Attribute\Route;

#[Prefix('/posts', name: 'posts.')]
#[Middleware('auth')]
final class PostController
{
    #[Get('/', name: 'index')]
    public function index(): array { /* ... */ }

    #[Get('/new', name: 'create', priority: 10)]   // matched before /posts/{slug}
    public function create(): string { /* ... */ }

    #[Get('/{slug}', name: 'show')]
    public function show(string $slug): array { /* ... */ }

    #[Post('/', name: 'store')]
    public function store(): array { /* ... */ }

    #[Route('/{id:\d+}', methods: ['PUT', 'PATCH'], name: 'update')]
    public function update(int $id): array { /* ... */ }

    #[Delete('/{id:\d+}', name: 'destroy', middleware: 'audit')]
    public function destroy(int $id): null { /* ... */ }
}
```

| Attribute | Where | Does |
| --- | --- | --- |
| `#[Get]`, `#[Post]`, `#[Put]`, `#[Patch]`, `#[Delete]`, `#[Options]`, `#[Any]` | method or class | A route for that method. Arguments: `path`, `name`, `middleware`, `priority`. |
| `#[Route(path, methods: [...])]` | method or class | A route for any methods |
| `#[Prefix('/admin', name: 'admin.')]` | class | Prefixes every path, and the name of every named route |
| `#[Middleware('auth', 'csrf')]` | class or method | Middleware, by container id or class name |

Route attributes are repeatable, so one method can answer several paths.

### Route order

Attribute routes are registered by descending `priority` (default 0), then
class by class, then in the order they appear in the class. Give static paths
like `/posts/new` a higher priority than `/posts/{slug}`, or constrain the
parameter (`{id:\d+}`).

### Middleware

Middleware from the class's `#[Middleware]` runs first, then the method's
`#[Middleware]`, then the route attribute's `middleware:` argument. See
[Middleware](./middleware).

### Single-action controllers

Put the route attribute on the class to make an invokable class the handler:

```php
#[Get('/dashboard', name: 'dashboard')]
final class ShowDashboard
{
    public function __invoke(View $view): ResponseInterface
    {
        return $view->render('dashboard.html.twig');
    }
}
```

## Method parameters

Handler methods receive:

- **route parameters**, by name: `{id}` fills `int $id`, converted to the
  parameter's type;
- **the request**, for a parameter typed `ServerRequestInterface`;
- **anything else** from the [container](./container).

```php
#[Post('/{id:\d+}/comments')]
public function comment(int $id, ServerRequestInterface $request, CommentService $comments): ResponseInterface
{
    // ...
}
```

Constructor dependencies are shared by every method; method parameters are
for things only one action needs.

## Loading controllers yourself

The skeleton does this in `AppServiceProvider`. Without the skeleton:

```php
use ZiraPHP\Router\AttributeLoader;

$loader = new AttributeLoader();
$loader->load($app->getRouter(), PostController::class, CommentController::class);

// or every class in a PSR-4 directory:
$loader->loadDirectory($app->getRouter(), __DIR__ . '/../src/Controller', 'App\\Controller');
```

A route on a private method, a constructor or an abstract class throws
`InvalidRouteException` when the controller is loaded, not when the first
request arrives.
