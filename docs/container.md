# Service container

The service container builds your objects and their dependencies. Most of the
time you don't use it directly: you ask for what you need in a constructor,
and it arrives.

```php
final class InvoiceController
{
    public function __construct(
        private readonly InvoiceRepository $invoices,
        private readonly LoggerInterface $logger,
    ) {
    }
}
```

The container implements [PSR-11](https://www.php-fig.org/psr/psr-11/), so
libraries that accept a PSR-11 container work with it.

## Autowiring

Concrete classes never need registering. The container reads the
constructor, builds each class-typed parameter the same way, and passes them
in. Scalar parameters need a default value, an `#[Inject]` attribute, or an
explicit value.

```php
use ZiraPHP\Core\Container\Attribute\Inject;
use ZiraPHP\Core\Container\Attribute\Singleton;

#[Singleton]                    // built once, then shared
final class Clock
{
}

final class Greeter
{
    public function __construct(
        private Clock $clock,
        #[Inject('config.app_name')] private string $appName,
        private ?LoggerInterface $logger = null, // stays null unless LoggerInterface is bound
    ) {
    }
}
```

A nullable or optional class parameter is only filled when that class or
interface has been registered, so your defaults are respected.

## Binding

Register interfaces, shared services and values, usually in a
[service provider](./providers)'s `register()`:

```php
$container->bind(MailerInterface::class, SmtpMailer::class);   // a new instance each time
$container->singleton(Connection::class, fn ($c) => new Connection(
    $c->get('config.dsn'),
));                                                            // built once, from a factory
$container->singleton(Cache::class);                           // autowired, shared
$container->set('config.app_name', 'Blog');                    // a value
```

| Method | Gives |
| --- | --- |
| `bind($id, $concrete)` | A new object on every `get()` |
| `singleton($id, $concrete)` | One shared object |
| `set($id, $value)` | Exactly this value |

`$concrete` may be a class name, a factory closure receiving the container,
or left out to autowire `$id` itself.

## Resolving

```php
$mailer = $container->get(MailerInterface::class);
$report = $container->make(Report::class, ['year' => 2026]);   // always a new object
```

- `has($id)` is `true` for anything the container can build, including any
  class it could autowire.
- `bound($id)` is `true` only for ids that were registered. Use it to check
  whether an optional integration is installed.

## Calling functions

`call()` fills a function's parameters the same way the router does:

```php
$container->call([PostController::class, 'show'], ['id' => '7']);
$container->call('App\Jobs\Cleanup::run');
$container->call(InvokableAction::class);
$container->call(fn (Greeter $g, string $name) => $g->hello($name), ['name' => 'Ada']);
```

Values are passed the way PHP passes them to internal functions, so the
string `"7"` fills an `int $id` parameter.

## Errors

- `NotFoundException`: an unknown id or class.
- `ContainerException`: an abstract class or interface with no binding, a
  parameter that can't be filled (the message names it and its class), or a
  circular dependency (the message shows the chain).

Both implement the PSR-11 exception interfaces.
