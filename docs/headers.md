# Security headers

Browsers have defences you switch on with response headers: stop other
sites from framing your pages, stop MIME sniffing, force HTTPS. ZiraPHP's
`SecurityHeadersMiddleware` adds them to every response, error pages
included. The skeleton turns it on.

## Defaults

The middleware adds each header unless your response already sets it:

| Header | Default | Protects against |
| --- | --- | --- |
| `X-Content-Type-Options` | `nosniff` | Files being run as a different type |
| `X-Frame-Options` | `SAMEORIGIN` | Clickjacking from other sites' frames |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Leaking full URLs to other sites |
| `Cross-Origin-Opener-Policy` | `same-origin` | Other windows reaching into yours |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Pages using hardware they don't need |
| `Strict-Transport-Security` | `max-age=31536000`, over HTTPS only | Downgrades to plain HTTP |

## Content Security Policy

A Content Security Policy (CSP) tells the browser where scripts, styles and
images may come from. It's the strongest defence against cross-site
scripting, but a useful policy depends on your pages, so there's no default
in the middleware. The skeleton starts with a strict one:

```php
// config/security.php
'headers' => [
    'Content-Security-Policy' => "default-src 'self'; style-src 'self' 'unsafe-inline'",
],
```

This allows only your own scripts, styles, images and fonts, plus inline
styles (the [debug bar](./debugbar) uses them). Loading a script from a CDN
means adding its origin:

```php
'Content-Security-Policy' => "default-src 'self'; script-src 'self' https://cdn.example.com; style-src 'self' 'unsafe-inline'",
```

Check your browser's console while developing: blocked resources are
reported there.

## Configuration

```php
// config/security.php
return [
    'middleware' => ['headers', 'csrf'],
    'headers' => [
        'Content-Security-Policy' => "default-src 'self'",
        'X-Frame-Options' => 'DENY',          // change a default
        'Permissions-Policy' => false,        // remove a default
    ],
];
```

Remove `'headers'` from `middleware` to turn the middleware off, for
example when a proxy in front of your application sets these headers.
