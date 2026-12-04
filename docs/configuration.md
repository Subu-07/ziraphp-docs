# Configuration

Configuration lives in the `config/` directory, one PHP file per topic. Values
that differ between machines, such as database passwords, come from
environment variables, usually set in a `.env` file during development.

This is provided by [`ziraphp/service-provider`](https://github.com/Subu-07/ziraphp-service-provider).

## Configuration files

Each file returns an array, stored under the file's name:

```php
// config/database.php
use ZiraPHP\ServiceProvider\Config\Env;

return [
    'default' => Env::get('DB_CONNECTION', 'sqlite'),
    'connections' => [
        'sqlite' => [
            'driver' => 'sqlite',
            'database' => Env::get('DB_DATABASE', 'var/database.sqlite'),
        ],
    ],
];
```

The skeleton has one file per package:

| File | Used by |
| --- | --- |
| `config/app.php` | Your application: name, URL, your own providers |
| `config/database.php` | [Database](./database) |
| `config/templating.php` | [Views](./views) |
| `config/security.php` | [CSRF](./csrf), [hashing](./hashing), [headers](./headers) |
| `config/logging.php` | [Logging](./logging) |
| `config/errors.php` | [Error handling](./errors) |
| `config/debugbar.php` | [Debug bar](./debugbar) |

## Reading configuration

Inject `ConfigInterface` and read values with dot notation:

```php
use ZiraPHP\ServiceProvider\Config\ConfigInterface;

final class ReportService
{
    public function __construct(private readonly ConfigInterface $config)
    {
    }

    public function appName(): string
    {
        return $this->config->string('app.name');
    }
}
```

| Method | Returns |
| --- | --- |
| `get($key, $default = null)` | Any value, or the default when the key is missing |
| `has($key)` | `true` when the key exists, even if its value is `null` |
| `string()`, `int()`, `float()`, `bool()`, `array()` | The value with that type. Throws `ConfigException` when the type is wrong, or when the key is missing and there's no default. |
| `set($key, $value)` | Sets a value, creating nested arrays |
| `all()` | Everything |

The typed getters fail loudly, so a typo in a setting shows up straight away
instead of becoming a silent `null`.

## Environment variables

`Env::get()` reads `$_ENV`, then `$_SERVER`, then `getenv()`:

```php
Env::get('APP_DEBUG');               // true
Env::get('DB_HOST', '127.0.0.1');    // the default when it isn't set
```

The strings `true`, `false`, `null` and `empty` (in any case, optionally in
parentheses) become `true`, `false`, `null` and `''`. Surrounding quotes are
removed. Anything else stays a string, so cast numbers yourself:
`(int) Env::get('DB_PORT', 5432)`.

### The `.env` file

The skeleton loads `.env` with [Symfony Dotenv](https://symfony.com/doc/current/components/dotenv.html)
when the file exists:

```ini
APP_NAME="My app"
APP_ENV=local
APP_DEBUG=true
DB_CONNECTION=sqlite
```

- `.env` is created from `.env.example` by `create-project`. Commit
  `.env.example`, never `.env`.
- Put overrides for your machine in `.env.local`, which isn't committed
  either.
- In production, set real environment variables instead of using a file.

| Variable | Default | |
| --- | --- | --- |
| `APP_ENV` | `production` | Loads `config/<APP_ENV>/` on top of `config/` |
| `APP_DEBUG` | `false` | Detailed errors and the debug toolbar |
| `APP_NAME`, `APP_URL` | | Shown in templates; used for absolute URLs |
| `LOG_LEVEL` | `info` | Lowest level written to the log |
| `DB_CONNECTION` | `sqlite` | `sqlite`, `mysql` or `pgsql`, with `DB_DATABASE`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` |

## Environments

With `APP_ENV=testing`, files in `config/testing/` are merged on top of
`config/`. Associative arrays merge key by key; lists and plain values are
replaced whole.

```php
// config/testing/database.php: tests use an in-memory database
return [
    'default' => 'sqlite',
    'connections' => [
        'sqlite' => ['database' => ':memory:'],
    ],
];
```

Only `database` changes: `driver` still comes from `config/database.php`,
because the two `sqlite` arrays are merged.

The skeleton's `phpunit.xml.dist` sets `APP_ENV=testing`, so tests always get
this configuration.

## Debug mode

`APP_DEBUG=true` turns on:

- detailed [error pages](./errors) with source code and stack traces,
- the [debug bar](./debugbar),
- Twig's `dump()`, strict variables and template reloading.

::: danger
Never turn on debug mode in production. Error pages show source code and file
paths.
:::

## Caching configuration

Reading every file on every request costs time. In production, compile the
configuration into one file:

```shell
vendor/bin/zira config:cache
```

The skeleton's web entry point uses the cache when it exists. It's **not**
refreshed automatically: run `config:cache` again, or `config:clear`, after
changing configuration or environment variables. Cached values must be
scalars, `null` or arrays; closures and objects are rejected.
