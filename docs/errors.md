# Error handling

When something goes wrong, [`ziraphp/error-handler`](https://github.com/Subu-07/ziraphp-error-handler)
answers with the right page for the situation:

- **In development** (debug mode), a detailed page: the exception chain, each
  stack frame with its source code, and the request. Secrets in headers,
  cookies and query strings are masked, and the request body is never shown.
- **In production**, a clean page with just the status and title. Exception
  details are never shown. You can design these pages yourself.
- **For APIs**, JSON [problem details (RFC 9457)](https://www.rfc-editor.org/rfc/rfc9457)
  for requests that ask for JSON, AJAX requests, and paths you choose.

Errors with status 500 and above are also [logged](./logging).

## HTTP errors

Throw `HttpException` to answer with an error status:

```php
use ZiraPHP\Core\Http\Exception\HttpException;

throw new HttpException(404, 'No post with id 7.');
throw new HttpException(403, 'You can only edit your own posts.');
throw new HttpException(429, 'Slow down.', ['Retry-After' => '30']);
```

The message of an `HttpException` is shown to users, so write it for them.
Any other exception is a `500 Internal Server Error`, and its message is only
shown in debug mode.

Some errors happen without you throwing anything: an unknown URL is a 404,
a wrong method is a 405, and a missing CSRF token is a 403.

::: warning findOrFail() is a 500
In 0.1, a model's `findOrFail()` throws `ModelNotFoundException`, which isn't
an HTTP error, so it becomes a 500. In a controller, turn a missing row into
a 404 yourself:

```php
$post = Post::find($id) ?? throw new HttpException(404, 'No post with that id.');
```
:::

## Custom error pages

In production, the page for a status comes from
`templates/errors/<status>.html.twig`, then `templates/errors/error.html.twig`,
then a built-in page. The skeleton includes `404.html.twig` and
`error.html.twig`. Templates receive `status`, `title`, `message` and
`request`:

```twig
{# templates/errors/404.html.twig #}
{% extends 'base.html.twig' %}

{% block content %}
    <h1>{{ title }}</h1>
    <p>We couldn't find that page. <a href="{{ path('home') }}">Go home</a></p>
{% endblock %}
```

If an error template itself fails, the built-in page is used instead, so an
error page can never cause a second error.

To see your production pages while developing, set `APP_DEBUG=false` in
`.env`.

## JSON errors

Requests that accept `application/json`, AJAX requests (`X-Requested-With`)
and paths listed in `json_paths` get JSON:

```json
{
    "type": "about:blank",
    "title": "Not Found",
    "status": 404,
    "detail": "No post with id 7."
}
```

with the `application/problem+json` content type.

## PHP errors

Warnings and notices become exceptions, so they reach the error page instead
of being printed into your HTML. Fatal errors are logged and answered with a
500 page.

## Configuration

`config/errors.php`. Every key is optional:

```php
return [
    'debug' => null,            // defaults to the application's debug mode
    'middleware' => true,       // pipe ErrorHandlerMiddleware
    'php_errors' => true,       // turn warnings into exceptions and handle fatal errors
    'json_paths' => ['/api/'],  // always answer these paths with JSON
    'templates' => 'errors',    // template directory for production pages; false for built-in pages
    'dont_report' => [],        // exception classes that are never logged
];
```

::: danger
Never turn on debug mode in production. The debug page shows source code and
file paths.
:::
