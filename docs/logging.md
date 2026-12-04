# Logging

[`ziraphp/logging`](https://github.com/Subu-07/ziraphp-logging) gives your
application [Monolog](https://github.com/Seldaek/monolog) logging, configured
from `config/logging.php`. The skeleton writes daily log files to `var/log/`.

## Writing to the log

Inject the [PSR-3](https://www.php-fig.org/psr/psr-3/) `LoggerInterface`:

```php
use Psr\Log\LoggerInterface;

final class SignInController
{
    public function __construct(private readonly LoggerInterface $logger)
    {
    }

    public function signIn(User $user): void
    {
        $this->logger->info('User {id} signed in', ['id' => $user->id]);
    }
}
```

`{placeholders}` are filled from the context. The levels, from least to most
severe: `debug`, `info`, `notice`, `warning`, `error`, `critical`, `alert`,
`emergency`.

Because the logger is bound in the container, any library that accepts a
PSR-3 logger gets yours.

## Channels

A channel is a named log destination. The default channel is what
`LoggerInterface` writes to. For another one, inject `LogManager`:

```php
use ZiraPHP\Logging\LogManager;

$logs->channel('audit')->notice('Role changed', ['user' => $user->id, 'role' => 'admin']);
```

```php
// config/logging.php
return [
    'default' => 'app',
    'channels' => [
        'app' => ['driver' => 'stack', 'channels' => ['file', 'errors']],
        'file' => ['driver' => 'daily', 'path' => 'var/log/app.log', 'days' => 14, 'level' => 'info'],
        'errors' => ['driver' => 'stderr', 'level' => 'error'],
        'audit' => ['driver' => 'stream', 'path' => 'var/log/audit.log', 'formatter' => 'json'],
        'slack' => ['driver' => 'custom', 'handler' => App\Logging\SlackHandler::class],
    ],
    'processors' => ['uid'],   // added to every channel
    'requests' => 'info',      // log one line per request; false turns it off
];
```

| Driver | Writes to | Options |
| --- | --- | --- |
| `stream` | A file or stream | `path`, `permission`, `locking` |
| `daily` | One file per day, e.g. `app-2026-12-05.log` | `path`, `days` to keep (default 14, 0 keeps all) |
| `stderr` | Standard error, for containers | |
| `syslog` | The system logger | `ident` |
| `errorlog` | PHP's `error_log()` | |
| `null` | Nowhere | |
| `stack` | Several channels at once | `channels` |
| `custom` | Any Monolog handler | `handler`: a `HandlerInterface` class or instance |

Every channel also accepts:

- `level`: the lowest level written, default `debug`;
- `formatter`: `line` (default) or `json`;
- `bubble`: whether records continue to the next handler in a stack.

Processors add data to every record: `uid`, `memory`, `introspection`,
`hostname`, `process_id`, or your own `ProcessorInterface` class.

Without configuration, everything is logged to `var/log/app.log`. Relative
paths are relative to the project root.

## Request logging

Set `requests` to a level (or `true` for `info`) to log one line per request:

```text
[2026-12-05T10:15:02] app.INFO: GET /tasks 200 (12.4 ms) {"ip":"127.0.0.1"}
```

Responses from 400 to 499 are logged as warnings and 500 and above as
errors. Exceptions are logged with the status they'll get.

## Errors are logged for you

The [error handler](./errors) logs every error with status 500 or above,
with the exception, to the default channel. In development the
[debug bar](./debugbar) shows each request's log messages too.

## Long-running workers

`LogManager::reset()` clears buffers and unique ids between jobs.
