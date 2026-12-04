# Console

`vendor/bin/zira` is ZiraPHP's command-line tool, from
[`ziraphp/console`](https://github.com/Subu-07/ziraphp-console). It's built on
[Symfony Console](https://symfony.com/doc/current/components/console.html).

```shell
vendor/bin/zira list
vendor/bin/zira help route:list
```

## Available commands

Each package adds its commands when it's installed.

| Command | Does |
| --- | --- |
| `route:list [--path=] [--name=] [--json]` | Every route, in matching order |
| `route:cache` / `route:clear` | Writes / deletes the [route cache](./routing#route-caching) |
| `config:cache` / `config:clear` | Writes / deletes the [configuration cache](./configuration#caching-configuration) |
| `providers:discover` | Rebuilds the [provider manifest](./providers#the-manifest) |
| `view:lint` / `view:cache` / `view:clear` | Checks / compiles / clears [templates](./views#commands) |
| `migrate`, `migrate:status`, `migrate:rollback`, `migrate:reset`, `migrate:fresh` | [Migrations](./migrations) |
| `make:migration <name>` | A new migration |
| `make:controller <Name> [--plain]` | `src/Controller/<Name>Controller.php` |
| `make:command <Name> [--command=app:name]` | `src/Console/<Name>Command.php` |
| `make:provider <Name>` | `src/Provider/<Name>ServiceProvider.php` |
| `make:middleware <Name>` | `src/Middleware/<Name>Middleware.php` |

## Generators

The `make:*` commands put classes in your `composer.json`'s first PSR-4
namespace (`App\` in `src/`). Names may include folders:
`make:controller Admin/Report` creates `App\Controller\Admin\ReportController`.
The suffix is added when it's missing, and existing files are kept unless you
pass `--force`.

To change what's generated, copy a template from
`vendor/ziraphp/console/stubs/` to `stubs/ziraphp/<name>.stub` in your
project and edit it.

## Writing commands

```shell
vendor/bin/zira make:command SendDigest --command=app:send-digest
```

```php
namespace App\Console;

use App\Mail\DigestMailer;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;

#[AsCommand(name: 'app:send-digest', description: 'Email the daily digest')]
final class SendDigestCommand extends Command
{
    public function __construct(private readonly DigestMailer $mailer)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addOption('dry-run', null, InputOption::VALUE_NONE, 'Only show who would get it');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $count = $this->mailer->send(dryRun: (bool) $input->getOption('dry-run'));
        $output->writeln("<info>Sent {$count} digests.</info>");

        return Command::SUCCESS;
    }
}
```

Register it in a service provider's `boot()`:

```php
use ZiraPHP\Console\CommandCollection;

public function boot(ApplicationInterface $application): void
{
    $application->getContainer()->get(CommandCollection::class)->add(
        SendDigestCommand::class,
    );
}
```

Commands with `#[AsCommand]` are listed from the attribute alone, and only
built, with their dependencies, when they run. So a slow constructor doesn't
slow down `zira list`.

```shell
vendor/bin/zira app:send-digest --dry-run
```

## How `zira` finds your application

`zira` loads `bootstrap/app.php` from the current directory, the same file
the web entry point uses. Set `ZIRA_BOOTSTRAP` to use another file. The file
returns the `Application` (or a configured `ConsoleApplication`).

::: tip Caches and the console
The skeleton's bootstrap never reads the configuration or route caches on the
command line, so `config:cache` and `route:cache` always write what's
currently in your files.
:::

## Scheduling

ZiraPHP has no scheduler of its own. Run commands from cron:

```text
0 7 * * * cd /var/www/my-app && vendor/bin/zira app:send-digest >> var/log/cron.log 2>&1
```
