# Events

Events let one part of your application react to something that happened in
another, without the two knowing about each other. When a user registers,
the registration code dispatches `UserRegistered`; the welcome email, the
audit log and the analytics each listen for it.

ZiraPHP uses [PSR-14](https://www.php-fig.org/psr/psr-14/). Any object can be
an event.

## Defining an event

```php
namespace App\Event;

final class UserRegistered
{
    public function __construct(public readonly int $userId)
    {
    }
}
```

## Listening

Register listeners on the `ListenerRegistryInterface`, usually in a
provider's `boot()`:

```php
use App\Event\UserRegistered;
use ZiraPHP\Interfaces\Events\ListenerRegistryInterface;

public function boot(ApplicationInterface $application): void
{
    $container = $application->getContainer();
    $listeners = $container->get(ListenerRegistryInterface::class);

    $listeners->listen(UserRegistered::class, function (UserRegistered $event) use ($container): void {
        $container->get(WelcomeMailer::class)->send($event->userId);
    });

    $listeners->listen(
        UserRegistered::class,
        fn (UserRegistered $event) => $container->get(AuditLog::class)->record('registered', $event->userId),
        priority: 10,
    );
}
```

- Higher priority runs first; listeners with equal priority run in the order
  they were added.
- Listening to a parent class or an interface catches every event that
  extends or implements it.

## Dispatching

Inject PSR-14's `EventDispatcherInterface`:

```php
use Psr\EventDispatcher\EventDispatcherInterface;

final class RegisterUser
{
    public function __construct(private readonly EventDispatcherInterface $events)
    {
    }

    public function handle(array $data): User
    {
        $user = User::create($data);
        $this->events->dispatch(new UserRegistered($user->id));

        return $user;
    }
}
```

`dispatch()` returns the event, so listeners can add information to it for
the code that dispatched it.

## Stopping propagation

Extend `StoppableEvent` and call `stopPropagation()` in a listener to skip the
listeners after it:

```php
use ZiraPHP\Core\Events\StoppableEvent;

final class OrderPlacing extends StoppableEvent
{
    public ?string $rejectedBecause = null;

    public function __construct(public readonly Order $order)
    {
    }
}

$listeners->listen(OrderPlacing::class, function (OrderPlacing $event): void {
    if ($event->order->total > 10_000_00) {
        $event->rejectedBecause = 'Needs manual approval.';
        $event->stopPropagation();
    }
}, priority: 100);
```

## Framework events

| Event | When |
| --- | --- |
| `ZiraPHP\Core\Events\Lifecycle\ApplicationBooted` | Once, after every provider has booted |
| `ZiraPHP\Core\Events\Lifecycle\RequestHandled` | After each request has a response, before it's sent |

```php
use ZiraPHP\Core\Events\Lifecycle\RequestHandled;

$listeners->listen(RequestHandled::class, function (RequestHandled $event): void {
    // $event->request, $event->response
});
```
