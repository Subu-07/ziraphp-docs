# Directory structure

A new project from the skeleton looks like this:

```text
my-app/
├── bootstrap/
│   └── app.php           builds the application for web, console and tests
├── config/               settings, one file per package
│   └── testing/          overrides used by the tests
├── database/
│   └── migrations/       migrations for "zira migrate"
├── public/               the web server's document root
│   ├── index.php         every request starts here
│   ├── .htaccess         sends requests to index.php on Apache
│   └── css/app.css
├── src/
│   ├── Controller/       controllers; their route attributes load automatically
│   └── Provider/         AppServiceProvider: your bindings and routes
├── templates/            Twig templates
│   └── errors/           production error pages
├── tests/                PHPUnit tests
├── var/                  caches, logs and the SQLite database (not committed)
├── .env                  settings for this machine (not committed)
├── .env.example          the template for .env
└── composer.json
```

## The root directory

### `bootstrap/`

`bootstrap/app.php` creates the `Application`, loads `.env` and the
configuration, and registers service providers. It returns the application,
and the web entry point, the console and the tests all use it. So the three
always see the same application.

### `config/`

Every setting, one file per topic. See [Configuration](./configuration).
`config/testing/` holds the overrides used when `APP_ENV=testing`.

### `database/`

`database/migrations/` holds your [migrations](./migrations). SQLite
databases are kept in `var/`.

### `public/`

The only directory the web server should serve. `index.php` loads the
application and handles the request. Put static files (CSS, images, built
JavaScript) here too.

### `src/`

Your application's code, in the `App\` namespace (`App\Controller\HomeController`
lives in `src/Controller/HomeController.php`). The skeleton starts with:

- `Controller/`: classes with [route attributes](./controllers). Every class
  here is loaded automatically.
- `Provider/AppServiceProvider.php`: your [service provider](./providers),
  for container bindings and anything that should run at boot.

Add folders as you need them: `Model/`, `Middleware/`, `Console/`... The
`make:*` generators put classes in the conventional place.

### `templates/`

[Twig templates](./views). `base.html.twig` is the layout the other pages
extend. `errors/` holds the pages shown for errors in production (see
[Error handling](./errors)).

### `tests/`

PHPUnit tests. `TestCase.php` builds the application and sends requests
through it, with no web server. See [Testing](./testing).

### `var/`

Everything the application writes: caches (`var/cache/`), logs (`var/log/`)
and the SQLite database. It must be writable by the web server, and is not
committed.

### `vendor/`

Composer's packages. Never edit files here.
