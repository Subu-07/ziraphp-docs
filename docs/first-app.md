# Your first app

In this guide you'll build a small task list: add tasks, tick them off and
delete them. On the way you'll use most of what a ZiraPHP application does
every day:

- a **migration** to create a database table,
- a **model** to read and write it,
- a **controller** with attribute routes,
- a **Twig template** with CSRF-protected forms,
- and a **test** that sends requests through the whole application.

It takes about 20 minutes. You need PHP 8.2+ with `pdo_sqlite`, and
Composer. See [Installation](./installation) if you don't have them.

## 1. Create the project

```shell
composer create-project ziraphp/skeleton tasks
cd tasks
composer serve
```

Open <http://localhost:8080> and leave the server running in its own
terminal. Use a second terminal for the commands below.

The project uses SQLite, so there is no database server to set up: the
database is the file `var/database.sqlite`, created on first use. The
[directory structure](./structure) page explains every folder.

## 2. Create the table

Generate a migration:

```shell
vendor/bin/zira make:migration create_tasks_table
```

This creates `database/migrations/<date>_create_tasks_table.php`. Open it and
add two columns, `title` and `done`:

```php{14-15}
<?php

declare(strict_types=1);

use ZiraPHP\Orm\Migration\Migration;
use ZiraPHP\Orm\Schema\Blueprint;
use ZiraPHP\Orm\Schema\Builder;

return new class extends Migration {
    public function up(Builder $schema): void
    {
        $schema->create('tasks', function (Blueprint $table): void {
            $table->id();
            $table->string('title', 200);
            $table->boolean('done')->default(false);
            $table->timestamps();
        });
    }

    public function down(Builder $schema): void
    {
        $schema->dropIfExists('tasks');
    }
};
```

`up()` runs when you migrate and `down()` when you roll back. `id()` adds an
auto-incrementing primary key and `timestamps()` adds `created_at` and
`updated_at`. Run it:

```shell
vendor/bin/zira migrate
```

```text
  Migrated: 2026_12_05_101500_create_tasks_table
Ran 1 migration(s).
```

## 3. Create the model

A model is a class for one table. Create `src/Model/Task.php`:

```php
<?php

declare(strict_types=1);

namespace App\Model;

use ZiraPHP\Orm\Model\Model;

/**
 * @property int $id
 * @property string $title
 * @property bool $done
 */
final class Task extends Model
{
    protected array $fillable = ['title', 'done'];

    protected array $casts = ['done' => 'bool'];
}
```

You didn't name the table: a model called `Task` uses the `tasks` table.

- `$fillable` lists the columns that `Task::create([...])` may set. Anything
  else in the array throws an exception, so a form can never set a column you
  didn't expect.
- `$casts` turns the database's `0`/`1` into a real `bool`.
- The `@property` lines are for your editor and for PHPStan.

[Models](./models) covers relations, queries and more.

## 4. Create the controller

Generate one:

```shell
vendor/bin/zira make:controller Task
```

Replace the contents of `src/Controller/TaskController.php` with:

```php
<?php

declare(strict_types=1);

namespace App\Controller;

use App\Model\Task;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use ZiraPHP\Core\Http\Exception\HttpException;
use ZiraPHP\Core\Http\Responder;
use ZiraPHP\Router\Attribute\Get;
use ZiraPHP\Router\Attribute\Post;
use ZiraPHP\Router\Attribute\Prefix;
use ZiraPHP\Security\Sanitizing\Sanitizer;
use ZiraPHP\Templating\View;

#[Prefix('/tasks', name: 'tasks.')]
final class TaskController
{
    public function __construct(
        private readonly View $view,
        private readonly Responder $responder,
        private readonly Sanitizer $sanitizer,
    ) {
    }

    #[Get('/', name: 'index')]
    public function index(): ResponseInterface
    {
        return $this->view->render('tasks/index.html.twig', [
            'tasks' => Task::query()->orderBy('done')->latest()->get(),
        ]);
    }

    #[Post('/', name: 'store')]
    public function store(ServerRequestInterface $request): ResponseInterface
    {
        $input = $this->sanitizer->sanitize((array) $request->getParsedBody(), [
            'title' => 'trim|strip_tags|null_if_empty',
        ]);

        if ($input['title'] === null) {
            return $this->view->render('tasks/index.html.twig', [
                'tasks' => Task::query()->orderBy('done')->latest()->get(),
                'error' => 'Give the task a title.',
            ], 422);
        }

        Task::create(['title' => $input['title']]);

        return $this->responder->redirect('/tasks', 303);
    }

    #[Post('/{id:\d+}/toggle', name: 'toggle')]
    public function toggle(int $id): ResponseInterface
    {
        $task = $this->find($id);
        $task->done = !$task->done;
        $task->save();

        return $this->responder->redirect('/tasks', 303);
    }

    #[Post('/{id:\d+}/delete', name: 'delete')]
    public function delete(int $id): ResponseInterface
    {
        $this->find($id)->delete();

        return $this->responder->redirect('/tasks', 303);
    }

    private function find(int $id): Task
    {
        return Task::find($id) ?? throw new HttpException(404, 'There is no task with that id.');
    }
}
```

There's a lot here, so let's walk through it.

**Routes are attributes.** `#[Prefix('/tasks', name: 'tasks.')]` applies to
the whole class, so `#[Get('/', name: 'index')]` answers `GET /tasks` and is
named `tasks.index`. The skeleton loads every class in `src/Controller`
automatically. Check that they're registered:

```shell
vendor/bin/zira route:list
```

```text
| GET    | /tasks                 | tasks.index  | App\Controller\TaskController::index  |
| POST   | /tasks                 | tasks.store  | App\Controller\TaskController::store  |
| POST   | /tasks/{id:\d+}/toggle | tasks.toggle | App\Controller\TaskController::toggle |
| POST   | /tasks/{id:\d+}/delete | tasks.delete | App\Controller\TaskController::delete |
```

**Dependencies come from the container.** The constructor asks for a `View`
(renders templates), a `Responder` (builds responses such as redirects) and a
`Sanitizer` (cleans input). You never create them yourself. This is
[autowiring](./container#autowiring).

**Route parameters become arguments.** In `/{id:\d+}/toggle`, `\d+` means the
`id` must be digits, and the method receives it as `int $id`.

**Input is sanitized.** `sanitize()` returns only the fields you list. Here,
`title` is trimmed and stripped of HTML, and an empty string becomes `null`.

**Writes redirect.** After a POST, answering `303 See Other` sends the
browser back to the list, so refreshing the page doesn't submit the form
again.

**Missing tasks are a 404.** `Task::find()` returns `null` when there's no
task with that id, and `find()` then throws an `HttpException` with status
404. The [error handler](./errors) turns it into a "Page not found" page.

## 5. Create the template

Create `templates/tasks/index.html.twig`:

```twig
{% extends 'base.html.twig' %}

{% block title %}Tasks · {{ app_name }}{% endblock %}

{% block content %}
    <h1>Tasks</h1>

    <form method="post" action="{{ path('tasks.store') }}" class="task-form">
        {{ csrf_field() }}
        <input name="title" placeholder="What needs doing?" maxlength="200" autofocus>
        <button>Add</button>
    </form>
    {% if error is defined %}
        <p class="error">{{ error }}</p>
    {% endif %}

    <ul class="tasks">
        {% for task in tasks %}
            <li class="{{ task.done ? 'done' }}">
                <form method="post" action="{{ path('tasks.toggle', {id: task.id}) }}">
                    {{ csrf_field() }}
                    <button class="check">{{ task.done ? '✓' : '○' }}</button>
                </form>
                <span>{{ task.title }}</span>
                <form method="post" action="{{ path('tasks.delete', {id: task.id}) }}">
                    {{ csrf_field() }}
                    <button class="delete">Delete</button>
                </form>
            </li>
        {% else %}
            <li class="empty">Nothing to do. Add your first task above.</li>
        {% endfor %}
    </ul>
{% endblock %}
```

- `{% extends 'base.html.twig' %}` puts the page inside the skeleton's layout.
- `path('tasks.toggle', {id: task.id})` builds the URL from the route name,
  so changing a route's path never breaks a link.
- <code v-pre>{{ task.title }}</code> is escaped automatically, so a title like
  `<script>` shows as text.
- <code v-pre>{{ csrf_field() }}</code> adds a hidden token to each form. Without it, the
  [CSRF middleware](./csrf) rejects the POST with `403 Forbidden`. That stops
  other sites from submitting forms as your users.

Add some styles to the end of `public/css/app.css`:

```css
.task-form { display: flex; gap: 8px; margin: 24px 0 8px; }
.task-form input { flex: 1; padding: 10px 12px; font: inherit; border: 1px solid #cbd2d9; border-radius: 6px; }
.task-form button, .tasks button { padding: 8px 14px; font: inherit; border: 0; border-radius: 6px; background: #c03030; color: #fff; cursor: pointer; }
.error { color: #c03030; }
.tasks { list-style: none; padding: 0; }
.tasks li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #e4e7eb; }
.tasks li span { flex: 1; }
.tasks li.done span { color: #9aa5b1; text-decoration: line-through; }
.tasks .check { background: transparent; color: #1f2933; font-size: 1.2rem; padding: 0 4px; }
.tasks .delete { background: #e4e7eb; color: #52606d; }
```

## 6. Try it

Open <http://localhost:8080/tasks>. Add a few tasks, tick one off and delete
another. Try adding a task with an empty title: you get the error message and
nothing is saved.

Open the **debug bar** at the bottom of the page:

- **Queries** shows each SQL statement with its bindings and timing.
- **Templates** shows which templates were rendered.
- **Request** shows the matched route and its parameters.

The debug bar only appears when `APP_DEBUG=true`, so it never reaches
production.

## 7. Write a test

The skeleton's tests send requests through the whole application without a
web server. The `testing` environment uses an in-memory SQLite database,
so tests never touch your real data. Create `tests/TaskTest.php`:

```php
<?php

declare(strict_types=1);

namespace App\Tests;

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
        $this->app->boot();
        $this->app->getContainer()->get(Migrator::class)->run();
    }

    public function testAddingATask(): void
    {
        $token = $this->app->getContainer()->get(CsrfTokenManager::class)->getToken();

        $response = $this->app->handle(
            (new ServerRequest('POST', '/tasks'))->withParsedBody(['_token' => $token, 'title' => ' Buy milk ']),
        );

        self::assertSame(303, $response->getStatusCode());
        self::assertSame('Buy milk', Task::query()->value('title'));

        $page = (string) $this->app->handle(new ServerRequest('GET', '/tasks'))->getBody();
        self::assertStringContainsString('Buy milk', $page);
    }

    public function testTogglingATask(): void
    {
        $task = Task::create(['title' => 'Write tests']);
        $token = $this->app->getContainer()->get(CsrfTokenManager::class)->getToken();

        $response = $this->app->handle(
            (new ServerRequest('POST', "/tasks/{$task->id}/toggle"))->withParsedBody(['_token' => $token]),
        );

        self::assertSame(303, $response->getStatusCode());
        $task->refresh();
        self::assertTrue($task->done);
    }

    public function testAMissingTaskIsNotFound(): void
    {
        $token = $this->app->getContainer()->get(CsrfTokenManager::class)->getToken();

        $response = $this->app->handle(
            (new ServerRequest('POST', '/tasks/999/toggle'))->withParsedBody(['_token' => $token]),
        );

        self::assertSame(404, $response->getStatusCode());
    }

    public function testATaskNeedsATitle(): void
    {
        $token = $this->app->getContainer()->get(CsrfTokenManager::class)->getToken();

        $response = $this->app->handle(
            (new ServerRequest('POST', '/tasks'))->withParsedBody(['_token' => $token, 'title' => '   ']),
        );

        self::assertSame(422, $response->getStatusCode());
        self::assertSame(0, Task::query()->count());
    }
}
```

`setUp()` builds a fresh application, boots it (which connects the models to
the database), and runs the migrations on its in-memory database, so every
test starts with an empty table. Run the tests,
then PHPStan:

```shell
composer test
composer stan
```

```text
OK (11 tests, 37 assertions)
 [OK] No errors
```

## What you built

In about a hundred lines of your own code you have:

| Piece | File | Read more |
| --- | --- | --- |
| A table | `database/migrations/…_create_tasks_table.php` | [Migrations](./migrations) |
| A model | `src/Model/Task.php` | [Models](./models) |
| Four routes | `src/Controller/TaskController.php` | [Routing](./routing), [Controllers](./controllers) |
| A page with forms | `templates/tasks/index.html.twig` | [Views](./views), [CSRF](./csrf) |
| Tests | `tests/TaskTest.php` | [Testing](./testing) |

## Where to go next

- **Add a due date.** Run `vendor/bin/zira make:migration add_due_on_to_tasks_table`,
  add `$table->date('due_on')->nullable();` in a `$schema->table('tasks', ...)`
  call, and cast it as `'due_on' => 'datetime'`.
- **Add users.** Store a password with the [password hasher](./hashing) and
  connect tasks to their owner with a [`belongsTo` relation](./models#relations).
- **Make it feel like an app.** With [Impulse](./impulse), the same controller
  can render a Vue page and switch pages without reloading.
- **Ship it.** Follow the [deployment checklist](./deployment).
