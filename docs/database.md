# Database: getting started

[`ziraphp/orm`](https://github.com/Subu-07/ziraphp-orm) is ZiraPHP's database
layer. It works with **MySQL/MariaDB**, **PostgreSQL** and **SQLite**, and
gives you three ways to work with data:

- [raw SQL](#running-sql), with bound values;
- the [query builder](./queries), for building queries in PHP;
- [models](./models), for working with rows as objects.

[Migrations](./migrations) create and change your tables.

## Configuration

`config/database.php`:

```php
use ZiraPHP\ServiceProvider\Config\Env;

return [
    'default' => Env::get('DB_CONNECTION', 'sqlite'),
    'connections' => [
        'sqlite' => [
            'driver' => 'sqlite',
            'database' => Env::get('DB_DATABASE', 'var/database.sqlite'),
        ],
        'mysql' => [
            'driver' => 'mysql',
            'host' => Env::get('DB_HOST', '127.0.0.1'),
            'port' => (int) (Env::get('DB_PORT') ?: 3306),
            'database' => Env::get('DB_DATABASE', 'app'),
            'username' => Env::get('DB_USERNAME', ''),
            'password' => Env::get('DB_PASSWORD', ''),
        ],
        'pgsql' => [
            'driver' => 'pgsql',
            'host' => Env::get('DB_HOST', '127.0.0.1'),
            'port' => (int) (Env::get('DB_PORT') ?: 5432),
            'database' => Env::get('DB_DATABASE', 'app'),
            'username' => Env::get('DB_USERNAME', ''),
            'password' => Env::get('DB_PASSWORD', ''),
        ],
    ],
    'migrations' => [
        'table' => 'migrations',
        'paths' => ['database/migrations'],
    ],
];
```

To switch from SQLite to MySQL, change `.env`:

```ini
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_DATABASE=my_app
DB_USERNAME=my_app
DB_PASSWORD=secret
```

A relative SQLite path, like `var/database.sqlite`, is relative to the
project root. Use `:memory:` for a database that disappears at the end of
the request, which is handy in tests.

### Connection options

| Key | Drivers | Default |
| --- | --- | --- |
| `driver` | all | required: `mysql`, `pgsql` or `sqlite` |
| `database` | all | required for MySQL and PostgreSQL |
| `host`, `port` | mysql, pgsql | `127.0.0.1`, 3306 / 5432 |
| `username`, `password` | mysql, pgsql | |
| `unix_socket` | mysql | |
| `charset`, `collation` | mysql | `utf8mb4`, the server's default |
| `charset`, `schema`, `sslmode` | pgsql | `utf8`, the server's default |
| `foreign_keys` | sqlite | `true` |
| `dsn` | all | built from the keys above |
| `options` | all | PDO attributes |
| `read` | all | keys that differ for a [read replica](#read-replicas) |

Connections open on first use.

## Running SQL

Inject the default `Connection`:

```php
use ZiraPHP\Orm\Connection;

final class StatsController
{
    public function __construct(private readonly Connection $db)
    {
    }

    #[Get('/stats')]
    public function index(): array
    {
        return [
            'users' => $this->db->scalar('select count(*) from users'),
            'recent' => $this->db->select('select id, name from users where created_at > ?', ['2026-01-01']),
        ];
    }
}
```

| Method | Returns |
| --- | --- |
| `select($sql, $bindings)` | A list of associative arrays |
| `scalar($sql, $bindings)` | The first column of the first row |
| `insert($sql, $bindings)` | Whether it succeeded |
| `update($sql, $bindings)`, `delete($sql, $bindings)` | The number of affected rows |
| `statement($sql, $bindings)` | Whether it succeeded |

Always pass values as bindings (`?`), never inside the SQL string. Bindings
can't be used for SQL injection.

### Other connections

Inject `ConnectionManager` to use a connection other than the default:

```php
$rows = $manager->connection('reporting')->select('select ...');
```

## Transactions

```php
$db->transaction(function (Connection $db): void {
    $db->table('accounts')->where('id', 1)->decrement('balance', 100);
    $db->table('accounts')->where('id', 2)->increment('balance', 100);
});
```

If the closure throws, the transaction is rolled back and the exception
rethrown. Nested `transaction()` calls use savepoints.

## Read replicas

Add a `read` key with the settings that differ for the replica:

```php
'mysql' => [
    'driver' => 'mysql',
    'host' => 'primary.internal',
    // ...
    'read' => ['host' => 'replica.internal'],
],
```

Reads go to the replica and writes to the primary. After the first write,
reads also use the primary, so a request always sees its own changes. Reads
inside a transaction always use the primary, and if the replica is down,
reads fall back to it.

## Errors

A failed query throws `QueryException`, which carries the SQL and bindings. A
connection that can't be opened throws `ConnectionException`. In development
the [debug bar](./debugbar) lists every query of the request.

## Listening for queries

```php
use ZiraPHP\Orm\QueryExecuted;

$db->listen(function (QueryExecuted $query): void {
    error_log(sprintf('%.1f ms %s', $query->milliseconds, $query->sql));
});
```
