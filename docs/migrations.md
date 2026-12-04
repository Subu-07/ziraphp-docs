# Migrations

Migrations are version control for your database. Each one is a PHP file that
changes the schema, such as creating a table or adding a column, and knows
how to undo it. Commit them with your code and every copy of the application
can build the same database.

## Creating a migration

```shell
vendor/bin/zira make:migration create_flights_table
vendor/bin/zira make:migration add_gate_to_flights_table
```

Names like `create_<table>_table` and `add_<column>_to_<table>_table` get a
matching template. `--create=<table>` and `--table=<table>` choose one
explicitly. Files go in `database/migrations/`, named
`YYYY_MM_DD_HHMMSS_<name>.php` so they run in order.

```php
<?php

declare(strict_types=1);

use ZiraPHP\Orm\Migration\Migration;
use ZiraPHP\Orm\Schema\Blueprint;
use ZiraPHP\Orm\Schema\Builder;

return new class extends Migration {
    public function up(Builder $schema): void
    {
        $schema->create('flights', function (Blueprint $table): void {
            $table->id();
            $table->string('number', 10)->unique();
            $table->foreignId('airline_id')->constrained()->cascadeOnDelete();
            $table->dateTime('departs_at')->index();
            $table->timestamps();
        });
    }

    public function down(Builder $schema): void
    {
        $schema->dropIfExists('flights');
    }
};
```

## Running migrations

```shell
vendor/bin/zira migrate                    # run every new migration
vendor/bin/zira migrate:status             # which have run
vendor/bin/zira migrate:rollback           # undo the last batch
vendor/bin/zira migrate:rollback --step=2  # undo the last two batches
vendor/bin/zira migrate:reset              # undo everything
vendor/bin/zira migrate:fresh --force      # drop every table, then migrate
```

Each `migrate` run is one batch, and `rollback` undoes whole batches.

On PostgreSQL and SQLite, each migration runs in a transaction, so a failure
leaves no half-applied change. MySQL commits schema changes immediately. For
statements that can't run in a transaction, such as PostgreSQL's
`create index concurrently`, add `public bool $withinTransaction = false;`
to the migration.

## Tables

```php
$schema->create('posts', function (Blueprint $table): void { /* ... */ });
$schema->table('posts', function (Blueprint $table): void { /* change it */ });
$schema->rename('posts', 'articles');
$schema->drop('posts');
$schema->dropIfExists('posts');

$schema->hasTable('posts');
$schema->hasColumn('posts', 'views');
```

## Columns

| Method | Column |
| --- | --- |
| `id()` | Auto-incrementing big integer primary key `id` |
| `increments('x')`, `bigIncrements('x')` | Auto-incrementing primary keys |
| `string('x', 255)`, `char('x', 2)`, `text('x')` | Text |
| `integer`, `bigInteger`, `smallInteger`, `unsignedInteger`, `unsignedBigInteger` | Integers |
| `decimal('price', 8, 2)`, `float('x')` | Numbers with decimals |
| `boolean('x')` | True / false |
| `date`, `dateTime`, `timestamp`, `time` | Dates and times |
| `json('x')` | JSON |
| `uuid('x')`, `binary('x')` | UUIDs, binary data |
| `foreignId('user_id')` | An unsigned big integer for a foreign key |
| `timestamps()` | Nullable `created_at` and `updated_at` |

Modifiers chain after a column:

```php
$table->string('nickname')->nullable();
$table->boolean('active')->default(true);
$table->timestamp('verified_at')->nullable()->useCurrent();
$table->integer('stock')->unsigned();
$table->string('slug')->unique();
$table->string('status')->index();
```

## Indexes and foreign keys

```php
$table->index(['user_id', 'created_at']);
$table->unique(['team_id', 'email']);
$table->primary(['post_id', 'tag_id']);

$table->foreignId('user_id')->constrained();                     // references users.id
$table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
$table->foreign('team_id')->references('id')->on('teams');
```

## Changing tables

```php
$schema->table('posts', function (Blueprint $table): void {
    $table->integer('views')->default(0);          // add a column
    $table->renameColumn('body', 'content');
    $table->dropColumn('legacy_flag');
    $table->dropIndex(['published']);
    $table->dropUnique(['slug']);
    $table->dropForeign(['user_id']);
    $table->dropConstrainedForeignId('category_id');
});
```

::: warning SQLite
SQLite can't add or drop foreign keys, or add a primary key, after a table
is created. Those calls throw `SchemaException`.
:::

## Without the console

```php
use ZiraPHP\Orm\Migration\Migrator;

$migrator = $app->getContainer()->get(Migrator::class);
$migrator->run();
$migrator->rollback();
```

This is how the [tests](./testing) set up their in-memory database.
