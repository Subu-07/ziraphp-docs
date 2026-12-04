# Testing

ZiraPHP applications are easy to test because the `Application` is a PSR-15
request handler: you can hand it a request and get a response back, with no
web server. The skeleton comes with [PHPUnit](https://phpunit.de) set up and
a few tests to start from.

```shell
composer test     # PHPUnit
composer stan     # PHPStan, level 8
```

## The test environment

`phpunit.xml.dist` sets `APP_ENV=testing` and `APP_DEBUG=false`, so tests
use the overrides in `config/testing/`:

| File | Change |
| --- | --- |
| `database.php` | An in-memory SQLite database |
| `security.php` | CSRF tokens kept in memory instead of the session |
| `templating.php` | No template cache |
| `logging.php` | Logs go nowhere |
| `errors.php` | PHPUnit handles PHP warnings itself |

## Sending requests

`tests/TestCase.php` builds the application from `bootstrap/app.php` and has
a `request()` helper:

```php
namespace App\Tests;

final class HomeTest extends TestCase
{
    public function testTheHomePageLoads(): void
    {
        $response = $this->request('GET', '/');

        self::assertSame(200, $response->getStatusCode());
        self::assertStringContainsString('ZiraPHP is running', (string) $response->getBody());
    }

    public function testTheHealthEndpointAnswersWithJson(): void
    {
        $response = $this->request('GET', '/api/health');

        self::assertSame(['status' => 'ok'], json_decode((string) $response->getBody(), true));
    }
}
```

`request($method, $uri, $headers, $body)` builds a fresh application for
each call. Pass form fields as `$body`, and headers such as
`['Accept' => 'application/json']`.

## Tests with a database

The in-memory database is empty, and it belongs to one application object.
Build the application once in `setUp()`, run the migrations, and send every
request of the test to it:

```php
use App\Model\Task;
use Nyholm\Psr7\ServerRequest;
use ZiraPHP\Core\Application;
use ZiraPHP\Orm\Migration\Migrator;
use ZiraPHP\Security\Csrf\CsrfTokenManager;

final class TaskTest extends TestCase
{
    private Application $app;

    protected function setUp(): void
    {
        $this->app = $this->app();
        $this->app->boot();                       // connects the models
        $this->app->getContainer()->get(Migrator::class)->run();
    }

    public function testAddingATask(): void
    {
        $token = $this->app->getContainer()->get(CsrfTokenManager::class)->getToken();

        $response = $this->app->handle(
            (new ServerRequest('POST', '/tasks'))->withParsedBody(['_token' => $token, 'title' => 'Buy milk']),
        );

        self::assertSame(303, $response->getStatusCode());
        self::assertSame(1, Task::query()->count());
    }
}
```

Every test gets a new application, so a new, empty database.

### Creating data

Use your models to set up what a test needs:

```php
$task = Task::create(['title' => 'Write tests']);

$response = $this->app->handle(/* POST /tasks/{$task->id}/toggle with a token */);

$task->refresh();
self::assertTrue($task->done);
```

## Testing services

Get any service from the application's container and test it directly:

```php
$hasher = $this->app()->getContainer()->get(PasswordHasherInterface::class);

self::assertTrue($hasher->verify('secret', $hasher->hash('secret')));
```

To replace a service with a test double, set it before the first request:

```php
$app = $this->app();
$app->getContainer()->set(Mailer::class, new FakeMailer());
```

## Static analysis

`composer stan` runs [PHPStan](https://phpstan.org) at level 8 on `bootstrap/`,
`config/`, `src/` and `tests/`.
Keep the `@property` lines on your models up to date so PHPStan knows their
columns.
