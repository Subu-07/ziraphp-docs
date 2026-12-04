# Requests & responses

ZiraPHP uses [PSR-7](https://www.php-fig.org/psr/psr-7/) for HTTP messages,
implemented by [`nyholm/psr7`](https://github.com/Nyholm/psr7). Requests and
responses are immutable: methods that "change" them return a new copy.

## The request

Ask for it in a handler with the `ServerRequestInterface` type:

```php
use Psr\Http\Message\ServerRequestInterface;

#[Get('/search')]
public function search(ServerRequestInterface $request): array
{
    $query = $request->getQueryParams()['q'] ?? '';

    return ['results' => $this->search->find($query)];
}
```

| You want | Call |
| --- | --- |
| Query string (`?page=2`) | `$request->getQueryParams()` |
| Form fields | `$request->getParsedBody()` |
| The raw body | `(string) $request->getBody()` |
| A header | `$request->getHeaderLine('Accept')` |
| Cookies | `$request->getCookieParams()` |
| Uploaded files | `$request->getUploadedFiles()` |
| Method and URL | `$request->getMethod()`, `$request->getUri()->getPath()` |
| A route parameter or middleware attribute | `$request->getAttribute('id')` |
| Server values | `$request->getServerParams()` |

Form posts (`application/x-www-form-urlencoded` and `multipart/form-data`)
are parsed into `getParsedBody()`. For JSON bodies, decode the body yourself:

```php
$data = json_decode((string) $request->getBody(), true, flags: JSON_THROW_ON_ERROR);
```

Always clean input before using it; see [Input & output](./sanitizing).

## Returning values

A handler's return value becomes the response:

| Return | Response |
| --- | --- |
| A PSR-7 `ResponseInterface` | Used as-is |
| A string or `Stringable` | `200`, `text/html` |
| An array or `JsonSerializable` | `200`, `application/json` |
| `null` | `204 No Content` |

```php
#[Get('/api/status')]
public function status(): array
{
    return ['status' => 'ok', 'time' => time()];
}
```

## Building responses

For a status code, headers or a redirect, inject the `Responder`:

```php
use ZiraPHP\Core\Http\Responder;

final class PostController
{
    public function __construct(private readonly Responder $responder)
    {
    }

    #[Post('/posts')]
    public function store(ServerRequestInterface $request): ResponseInterface
    {
        $post = Post::create(/* ... */);

        return $this->responder->json($post, 201, ['Location' => "/posts/{$post->id}"]);
    }
}
```

| Method | Response |
| --- | --- |
| `html($html, $status = 200, $headers = [])` | `text/html; charset=utf-8` |
| `text($text, $status = 200, $headers = [])` | `text/plain; charset=utf-8` |
| `json($data, $status = 200, $headers = [])` | `application/json` |
| `redirect($uri, $status = 302)` | A redirect with a `Location` header |
| `empty($status = 204)` | No body |

Headers you pass override the defaults. To render a template, use
[`View`](./views) instead, which returns a response too.

### Redirects after a form

After a successful POST, redirect with `303 See Other`, so refreshing the page
doesn't submit the form again:

```php
return $this->responder->redirect('/tasks', 303);
```

Use the router to build the URL from a route name:

```php
return $this->responder->redirect($router->generate('posts.show', ['id' => $post->id]), 303);
```

### Changing a response

Responses are immutable, so keep the return value:

```php
$response = $this->view->render('report.html.twig', $data);

return $response
    ->withHeader('Cache-Control', 'private, max-age=60')
    ->withStatus(200);
```

## Errors

Throw an `HttpException` to answer with an error status from anywhere,
including middleware and services:

```php
use ZiraPHP\Core\Http\Exception\HttpException;

throw new HttpException(404, 'No post with that id.');
throw new HttpException(429, 'Slow down.', ['Retry-After' => '30']);
```

The [error handler](./errors) turns it into an HTML page, or JSON for API
requests. For a row that doesn't exist, `findOrFail()` already answers with a
404; throw an `HttpException` yourself when you want your own message:

```php
$post = Post::findOrFail($id);
$post = Post::find($id) ?? throw new HttpException(404, 'No post with that id.');
```
