# Installation

## Requirements

- PHP 8.2 or newer
- [Composer](https://getcomposer.org) 2
- The `pdo_sqlite` extension for the default database, or the PDO driver for
  MySQL or PostgreSQL

Check what you have:

```shell
php -v
composer -V
php -m | grep -i pdo
```

## Creating a project

The skeleton is a ready-to-run application with every ZiraPHP package
connected:

```shell
composer create-project ziraphp/skeleton my-app
cd my-app
composer serve
```

Open <http://localhost:8080>. You should see **ZiraPHP is running**, with a
debug toolbar at the bottom of the page.

`create-project` also copies `.env.example` to `.env`. That file holds the
settings for your machine, including `APP_DEBUG=true`, which turns on detailed
error pages and the debug toolbar. Never commit `.env`.

::: tip Composer scripts
The skeleton defines a few shortcuts:

```shell
composer serve   # development server on http://localhost:8080
composer test    # PHPUnit
composer stan    # PHPStan
```
:::

## Using only the core

You don't need the skeleton. For a micro-service or to learn how the pieces
work, start from the framework alone:

```shell
mkdir my-app && cd my-app
composer require ziraphp/framework
mkdir public
```

```php
<?php
// public/index.php

declare(strict_types=1);

use ZiraPHP\Core\Application;

require dirname(__DIR__) . '/vendor/autoload.php';

$app = new Application(dirname(__DIR__), debug: true);

$app->getRouter()->get('/', fn (): string => 'It works');

$app->run();
```

```shell
php -S localhost:8080 -t public
```

Add packages as you need them: `composer require ziraphp/templating`, and so
on. With `ziraphp/service-provider` installed, each package registers itself.

## Web servers

The skeleton's document root is `public/`. Every request that isn't for a
real file must reach `public/index.php`.

**Apache:** `public/.htaccess` already does this; enable `mod_rewrite`.

**nginx:**

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/my-app/public;
    index index.php;

    location / {
        try_files $uri /index.php$is_args$args;
    }

    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }
}
```

**Laravel Herd and Valet** serve the `public/` folder automatically.

Make `var/` writable by the web server; caches and logs go there.

## Next steps

[Build your first app](./first-app): a task list with a database, forms and
tests.
