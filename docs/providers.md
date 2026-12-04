# Service providers

Service providers are where an application, or a package, sets itself up:
binding services in the container, loading routes, piping middleware, adding
console commands.

Every ZiraPHP package has one. With
[`ziraphp/service-provider`](https://github.com/Subu-07/ziraphp-service-provider)
installed, they're found and registered automatically after
`composer require`. Your application has its own,
`App\Provider\AppServiceProvider`.

## Writing a provider

A provider has two phases:

```php
namespace App\Provider;

use App\Billing\InvoiceRepository;
use App\Billing\DatabaseInvoiceRepository;
use ZiraPHP\Interfaces\ApplicationInterface;
use ZiraPHP\Interfaces\Container\ContainerInterface;
use ZiraPHP\ServiceProvider\ServiceProvider;

final class BillingServiceProvider extends ServiceProvider
{
    public function register(ContainerInterface $container): void
    {
        $container->singleton(InvoiceRepository::class, DatabaseInvoiceRepository::class);
    }

    public function boot(ApplicationInterface $application): void
    {
        $application->getRouter()->get('/invoices', [InvoiceController::class, 'index']);
        $application->pipe(BillingAuditMiddleware::class);
    }
}
```

- **`register()`** runs as soon as the provider is registered. Only bind
  services here: other providers may not be registered yet.
- **`boot()`** runs before the first request, after every provider has
  registered. Here you can use any service.

Generate one with `vendor/bin/zira make:provider Billing`. Extending
`ServiceProvider` is optional; implementing
`ZiraPHP\Interfaces\Container\ServiceProviderInterface` works too.

## Registering providers

List your own providers in `config/app.php`:

```php
'providers' => [
    App\Provider\AppServiceProvider::class,
    App\Provider\BillingServiceProvider::class,
],
```

Without `ziraphp/service-provider`, register them on the application:

```php
$app->register(BillingServiceProvider::class);
$app->register(new TemplatingServiceProvider(['paths' => ['templates']]));
```

## Package discovery

A package declares its providers in `composer.json`:

```json
{
    "name": "acme/blog",
    "extra": {
        "ziraphp": {
            "providers": ["Acme\\Blog\\BlogServiceProvider"]
        }
    }
}
```

Your application can add providers there too, and opt out of a package's:

```json
{
    "extra": {
        "ziraphp": {
            "providers": ["App\\Provider\\AppServiceProvider"],
            "dont-discover": ["acme/blog"]
        }
    }
}
```

`"dont-discover": ["*"]` ignores every package. Providers are registered in
this order, without duplicates:

1. providers from installed packages,
2. providers from your `composer.json`,
3. the `app.providers` configuration list.

### The manifest

Discovery results are stored in `var/cache/providers.php`. The file records a
hash of `composer.json` and the installed packages, and rebuilds itself when
either changes, so it never needs clearing by hand.
`vendor/bin/zira providers:discover` rebuilds it on demand.

## Configuration in packages

A package's provider usually reads its own configuration file, like
`config/templating.php`, and also accepts the configuration in its
constructor for applications without `ziraphp/service-provider`:

```php
new TemplatingServiceProvider(['paths' => ['templates'], 'cache' => false]);
```
