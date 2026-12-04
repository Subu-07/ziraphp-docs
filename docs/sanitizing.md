# Input & output

Two rules keep most injection bugs out of an application:

1. **Clean input** when it arrives, keeping only what you expect.
2. **Escape output** for the place it's printed: HTML, an attribute,
   JavaScript or a URL.

Both helpers come from [`ziraphp/security-basic`](https://github.com/Subu-07/ziraphp-security-basic).

## Sanitizing input

Inject `Sanitizer` and list the fields you want with their filters:

```php
use ZiraPHP\Security\Sanitizing\Sanitizer;

$data = $sanitizer->sanitize((array) $request->getParsedBody(), [
    'name' => 'trim|strip_tags',
    'email' => 'trim|lower|email',
    'age' => 'int',
    'newsletter' => 'bool',
    'website' => 'url',
    'tags' => 'array:trim|lower',
    'bio' => ['trim', fn (?string $bio) => $bio === null ? null : mb_substr($bio, 0, 500)],
]);
```

Only the listed fields come back, so an extra field such as `is_admin` is
dropped. Missing fields are `null` (`false` for `bool`), and a filter that
can't make sense of a value returns `null`.

| Filter | Result |
| --- | --- |
| `string` | Valid UTF-8 without control characters (always applied first) |
| `trim`, `strip_tags`, `lower`, `upper` | As named; `trim` also removes non-breaking spaces |
| `int`, `float`, `bool` | The typed value, or `null` |
| `email` | The address if it's valid, otherwise `null` |
| `url` | An `http(s)` URL if it's valid, otherwise `null` |
| `digits`, `alnum` | Only digits / only letters and digits |
| `filename` | A file name without directories or unsafe characters |
| `null_if_empty` | `null` for `""` |
| `array:<filters>` | The filters applied to each item of a list |

Filters run left to right. A closure receives the value so far.

::: tip Sanitizing isn't validation
Sanitizing makes input safe to handle. You still check that required fields
are present and values are in range, and answer with an error when they
aren't:

```php
if ($data['email'] === null) {
    return $this->view->render('signup.html.twig', ['error' => 'Enter a valid email address.'], 422);
}
```
:::

## Escaping output

**In Twig, output is escaped for you.** <code v-pre>{{ comment }}</code> is safe in HTML, and
you only need the `e` filter to change the context:

```twig
<p>{{ comment }}</p>
<a href="/search?q={{ query|e('url') }}">Search</a>
<div id="app" data-user="{{ user|json_encode }}"></div>
```

To hand data to JavaScript, put JSON in a `data-` attribute as above and read
it with `JSON.parse(element.dataset.user)`. Avoid printing values inside
`<script>` tags with `|raw`.

In plain PHP templates, use `Escaper`:

```php
<p><?= $e->html($comment) ?></p>
<input name="name" value="<?= $e->attr($name) ?>">
<a href="<?= $e->attr($e->safeUrl($website)) ?>">Website</a>
<script>const user = <?= $e->js($user) ?>;</script>
<a href="/search?q=<?= $e->url($query) ?>">Search</a>
```

| Method | For |
| --- | --- |
| `html($value)` | Text between tags |
| `attr($value)` | Attribute values |
| `js($value)` | A JavaScript value (JSON, safe inside `<script>`) |
| `url($value)` | A query string or path segment |
| `safeUrl($url)` | Links from users: returns `#` for schemes other than `http`, `https`, `mailto` and `tel`, so `javascript:` links can't run |

## SQL

The [query builder](./queries) and [models](./models) bind every value, so
user input never becomes SQL. When you write raw SQL, pass values as `?`
bindings, never inside the string.
