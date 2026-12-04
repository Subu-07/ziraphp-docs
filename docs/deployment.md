# Deployment

## Server requirements

- PHP 8.2+ with the PDO driver for your database
- A web server that sends every request that isn't a file to
  `public/index.php` (see [Installation](./installation#web-servers))
- OPcache, enabled. ZiraPHP's caches are PHP files that OPcache keeps in
  memory.

## The checklist

```shell
composer install --no-dev --optimize-autoloader
vendor/bin/zira config:cache
vendor/bin/zira route:cache
vendor/bin/zira view:cache
vendor/bin/zira migrate
```

| Step | Why |
| --- | --- |
| `--no-dev` | Leaves out development packages, including the debug bar |
| `--optimize-autoloader` | A class map instead of searching folders |
| `config:cache` | Every configuration file compiled into one |
| `route:cache` | No reflection or directory scans per request |
| `view:cache` | Templates compiled before the first visitor |
| `migrate` | Brings the database up to date |

## Environment

Set real environment variables (in your server, container or hosting panel)
rather than shipping a `.env` file:

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://example.com
DB_CONNECTION=pgsql
DB_HOST=...
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...
```

::: danger
Check that `APP_DEBUG` is off. The debug error page shows source code and
file paths.
:::

## Permissions

The web server needs to write to `var/`: caches in `var/cache/`, logs in
`var/log/` and, with SQLite, the database.

```shell
chown -R www-data:www-data var
```

## Updating

Caches are not refreshed on their own. After deploying new code:

- **configuration or environment changed:** `vendor/bin/zira config:cache`
- **routes changed:** `vendor/bin/zira route:cache`
- **templates changed:** `vendor/bin/zira view:cache`

Running the whole checklist on every deploy is simplest. The provider
manifest (`var/cache/providers.php`) rebuilds itself when `composer.json` or
the installed packages change.

## Logs

The skeleton writes daily files to `var/log/`. In containers, log to standard
error instead:

```php
// config/logging.php
'channels' => [
    'app' => ['driver' => 'stderr', 'level' => 'info'],
],
```

See [Logging](./logging).
