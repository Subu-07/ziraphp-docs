# Query builder

The query builder writes SQL for you, for every supported database. Values
are always bound and identifiers are always validated and quoted, so the
builder is safe from SQL injection.

Start a query with `table()` on a [connection](./database):

```php
$posts = $db->table('posts')
    ->select('id', 'title')
    ->where('published', true)
    ->where('views', '>', 100)
    ->orderByDesc('created_at')
    ->limit(20)
    ->get();
```

`get()` returns a list of associative arrays. [Models](./models) use the same
builder and return model objects instead.

## Retrieving results

| Call | Returns |
| --- | --- |
| `get()` | Every matching row |
| `first()` | The first row, or `null` |
| `find($id)` | The row with that `id`, or `null` |
| `value('email')` | One column of the first row |
| `pluck('title')`, `pluck('title', 'id')` | A list of one column, optionally keyed by another |
| `exists()`, `doesntExist()` | Whether any row matches |
| `count()`, `sum('x')`, `avg('x')`, `min('x')`, `max('x')` | Aggregates |

### Large tables

`chunk()` processes rows a batch at a time, instead of loading them all:

```php
$db->table('users')->orderBy('id')->chunk(500, function (array $users): void {
    foreach ($users as $user) {
        // ...
    }
});
```

### Pagination

```php
$page = $db->table('posts')->orderBy('id')->paginate(perPage: 15, page: $currentPage);
```

`paginate()` returns a `Page` with `items`, `total`, `perPage` and
`currentPage`, plus `lastPage()` and `hasMorePages()`. It encodes to JSON for
APIs. `forPage($page, $perPage)` sets just the limit and offset.

Return `false` from a `chunk()` callback to stop early.

## Where clauses

```php
->where('status', 'active')                 // status = 'active'
->where('votes', '>=', 100)
->where('name', 'like', 'A%')
->orWhere('role', 'admin')
->whereIn('id', [1, 2, 3])
->whereNotIn('status', ['banned', 'deleted'])
->whereNull('deleted_at')
->whereNotNull('email_verified_at')
->whereBetween('age', [18, 65])
->whereColumn('updated_at', '>', 'created_at')
```

Operators come from a fixed list: `=`, `<`, `>`, `<=`, `>=`, `<>`, `!=`,
`like`, `not like`, `ilike`, `not ilike`.

### Grouping

Pass a closure to put conditions in parentheses:

```php
$db->table('posts')
    ->where('published', true)
    ->where(fn ($q) => $q->where('pinned', true)->orWhereNull('archived_at'))
    ->get();
// ... where published = ? and (pinned = ? or archived_at is null)
```

### Subqueries

```php
$db->table('users')
    ->whereIn('id', fn ($q) => $q->from('bans')->select('user_id'))
    ->get();

$db->table('users')
    ->whereExists(fn ($q) => $q->from('orders')->whereColumn('orders.user_id', 'users.id'))
    ->get();
```

## Ordering, grouping, limits

```php
->orderBy('name')                       // asc
->orderBy('name', 'desc')
->orderByDesc('created_at')
->latest()                              // order by created_at desc
->oldest()
->groupBy('status')
->having('total', '>', 10)
->limit(10)
->offset(20)
```

## Joins

```php
$db->table('posts')
    ->join('users', 'users.id', '=', 'posts.user_id')
    ->leftJoin('categories', 'categories.id', '=', 'posts.category_id')
    ->select('posts.*', 'users.name as author', 'categories.name as category')
    ->get();
```

`rightJoin()` and `crossJoin()` work too. For more conditions, pass a
closure with `on()` and `where()`.

## Inserts, updates and deletes

```php
$db->table('users')->insert(['name' => 'Ada', 'email' => 'ada@example.com']);
$db->table('users')->insert([['name' => 'Ada'], ['name' => 'Grace']]);   // several rows
$id = $db->table('users')->insertGetId(['name' => 'Ada']);

$db->table('users')->where('id', $id)->update(['name' => 'Ada Lovelace']);
$db->table('users')->updateOrInsert(['email' => 'ada@example.com'], ['name' => 'Ada']);
$db->table('posts')->where('id', 1)->increment('views');
$db->table('accounts')->where('id', 1)->decrement('balance', 100);

$db->table('sessions')->where('expires_at', '<', time())->delete();
$db->table('cache')->truncate();
```

## Raw expressions

Identifiers may only contain letters, digits and underscores
(`table.column`, `column as alias` and `table.*` work too). For anything
else, use an `Expression`:

```php
use ZiraPHP\Orm\Expression;

$db->table('posts')->selectRaw('count(*) as total, user_id')->groupBy('user_id')->get();
$db->table('posts')->where('score', '>', new Expression('likes * ?', [2]))->get();
$db->table('orders')->whereRaw('total > discount * ?', [3])->get();
```

::: danger
Expression SQL is inserted exactly as written. Never build it from user
input; pass user values as bindings (`?`).
:::

## Locking

```php
$db->transaction(function (Connection $db): void {
    $account = $db->table('accounts')->where('id', 1)->lockForUpdate()->first();
    // ...
});
```

`sharedLock()` takes a shared lock instead.

## Debugging

```php
$query = $db->table('users')->where('active', true);

$query->toSql();        // select * from "users" where "active" = ?
$query->getBindings();  // [true]
```

The [debug bar](./debugbar) shows every query a request ran.
