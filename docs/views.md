# Views

Views keep HTML out of your controllers. ZiraPHP uses
[Twig](https://twig.symfony.com/), through
[`ziraphp/templating`](https://github.com/Subu-07/ziraphp-templating).
Templates live in `templates/` and end in `.html.twig`.

## Rendering a view

Inject `View` and render a template with data:

```php
use Psr\Http\Message\ResponseInterface;
use ZiraPHP\Templating\View;

final class ProfileController
{
    public function __construct(private readonly View $view)
    {
    }

    #[Get('/users/{id:\d+}', name: 'users.show')]
    public function show(int $id): ResponseInterface
    {
        return $this->view->render('users/show.html.twig', [
            'user' => User::findOrFail($id),
        ]);
    }
}
```

| Method | Returns |
| --- | --- |
| `render($name, $context = [], $status = 200, $headers = [])` | An HTML response |
| `renderBlock($name, $block, $context = [], $status = 200, $headers = [])` | One block as an HTML response |
| `fetch($name, $context = [])` | The rendered string, e.g. for an email |
| `exists($name)` | Whether the template exists |

## Writing templates

```twig
{# templates/users/show.html.twig #}
{% extends 'base.html.twig' %}

{% block title %}{{ user.name }}{% endblock %}

{% block content %}
    <h1>{{ user.name }}</h1>

    {% if user.posts is not empty %}
        <ul>
            {% for post in user.posts %}
                <li><a href="{{ path('posts.show', {id: post.id}) }}">{{ post.title }}</a></li>
            {% endfor %}
        </ul>
    {% else %}
        <p>No posts yet.</p>
    {% endif %}
{% endblock %}
```

- <code v-pre>{{ ... }}</code> prints a value, **escaped** for HTML, so user input can't inject
  markup or scripts.
- `{% ... %}` is logic: `if`, `for`, `set`, `block`, `extends`, `include`.
- `{# ... #}` is a comment.
- `user.name` reads an array key, a public property or a getter.

The [Twig documentation](https://twig.symfony.com/doc/3.x/templates.html)
covers the language in full.

### Layouts

The skeleton's `templates/base.html.twig` is the page layout. Pages extend it
and fill its blocks:

```twig
{# templates/base.html.twig #}
<!DOCTYPE html>
<html lang="en">
<head>
    <title>{% block title %}{{ app_name }}{% endblock %}</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
    <main class="container">
        {% block content %}{% endblock %}
    </main>
</body>
</html>
```

### Partial updates

`renderBlock()` renders one block of a full page, which suits HTMX and AJAX
updates without a separate fragment template:

```php
return $this->view->renderBlock('tasks/index.html.twig', 'list', ['tasks' => $tasks]);
```

## Twig functions

| Function | Gives |
| --- | --- |
| `path('posts.show', {id: 7})` | `/posts/7`, from the route name |
| `url('posts.show', {id: 7})` | `https://example.com/posts/7`, using `base_url` |
| `asset('css/app.css')` | A public URL, versioned (see [Assets](./assets)) |
| `csrf_field()`, `csrf_token()` | [CSRF](./csrf) protection for forms |

## Configuration

`config/templating.php`. Every key is optional:

```php
return [
    'paths' => ['templates', 'admin' => 'templates/admin'], // "@admin/..." templates
    'cache' => 'var/cache/twig',        // false compiles on every request
    'debug' => null,                    // defaults to the application's debug mode
    'strict_variables' => null,         // defaults to debug
    'auto_reload' => null,              // defaults to debug
    'autoescape' => 'html',             // or 'name' (by file extension), or false
    'globals' => ['app_name' => 'Acme'],
    'base_url' => 'https://example.com', // used by url()
    'assets' => [
        'base_url' => '/build',
        'version' => null,
        'manifest' => 'public/build/manifest.json',
    ],
    'extensions' => [App\Twig\MarkdownExtension::class], // built from the container
];
```

Relative paths are relative to the project root. In debug mode, Twig's
`dump()` is available, undefined variables throw errors, and changed
templates recompile automatically.

### Your own functions and filters

Write a [Twig extension](https://twig.symfony.com/doc/3.x/advanced.html) and
list it in `extensions`. It's built from the container, so it can ask for
services:

```php
namespace App\Twig;

use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

final class MoneyExtension extends AbstractExtension
{
    public function getFilters(): array
    {
        return [new TwigFilter('money', fn (int $cents): string => number_format($cents / 100, 2))];
    }
}
```

```twig
{{ order.total|money }}
```

## Commands

| Command | Does |
| --- | --- |
| `vendor/bin/zira view:lint` | Checks every template for syntax errors |
| `vendor/bin/zira view:cache` | Compiles every template, e.g. while deploying |
| `vendor/bin/zira view:clear` | Deletes compiled templates |

## Errors

A missing template throws `TemplateNotFoundException`; other Twig errors throw
`TemplatingException`. In debug mode the error page shows the template name
and line.
