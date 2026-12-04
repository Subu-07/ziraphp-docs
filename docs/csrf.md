# CSRF protection

A cross-site request forgery is when another website makes your user's
browser submit a form to your application: transferring money, deleting an
account. Because the browser sends your cookies along, the request looks
like it came from your user.

ZiraPHP stops this by requiring a secret token on every request that changes
something. It comes from
[`ziraphp/security-basic`](https://github.com/Subu-07/ziraphp-security-basic),
and the skeleton turns it on.

## Forms

Add `csrf_field()` inside every form that posts:

```twig
<form method="post" action="{{ path('posts.store') }}">
    {{ csrf_field() }}
    <input name="title">
    <button>Save</button>
</form>
```

It renders a hidden `_token` field. A POST, PUT, PATCH or DELETE request
without a valid token is rejected with `403 Forbidden`. GET, HEAD, OPTIONS and
TRACE requests are never checked, so never change data in a GET route.

## JavaScript

Put the token in a meta tag:

```twig
<meta name="csrf-token" content="{{ csrf_token() }}">
```

and send it in the `X-CSRF-Token` header:

```js
const token = document.querySelector('meta[name="csrf-token"]').content;

await fetch('/tasks', {
    method: 'POST',
    headers: { 'X-CSRF-Token': token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Buy milk' }),
});
```

## Excluding paths

Webhooks from other services can't send your token. Exclude their paths in
`config/security.php`:

```php
'csrf' => [
    'except' => ['/webhooks/*'],   // * matches anything
],
```

Check those requests another way, such as the service's signature header.

## Configuration

```php
// config/security.php
return [
    'middleware' => ['headers', 'csrf'],   // piped globally, in this order
    'csrf' => [
        'storage' => 'session',            // 'session', 'array' or a TokenStorageInterface class
        'session_key' => '_csrf',
        'field' => '_token',
        'header' => 'X-CSRF-Token',
        'except' => [],
        'token_id' => 'default',
    ],
];
```

Tokens are kept in the PHP session, which is started when a token is first
needed. Each page gets a differently masked copy of the token, which protects
it from BREACH-style compression attacks.

## In PHP code

Inject `CsrfTokenManager`:

```php
use ZiraPHP\Security\Csrf\CsrfTokenManager;

$token = $csrf->getToken();                  // for a form
$csrf->refreshToken();                       // after login: old tokens stop working
$token = $csrf->getToken('delete-account');  // a token for one form only
```

Call `refreshToken()` when a user signs in, so a token captured before login
can't be used afterwards.

## In tests

The skeleton's testing configuration keeps tokens in memory. Get one from
the application you're testing and send it with the form:

```php
$token = $app->getContainer()->get(CsrfTokenManager::class)->getToken();

$response = $app->handle(
    (new ServerRequest('POST', '/tasks'))->withParsedBody(['_token' => $token, 'title' => 'Test']),
);
```
