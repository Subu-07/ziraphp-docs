# Models

A model is a class for one database table. Each object is one row, so you
work with your data as objects, and the model writes the SQL. ZiraPHP's
models follow the Active Record pattern, like Laravel's Eloquent.

## Defining a model

```php
namespace App\Model;

use ZiraPHP\Orm\Model\Model;

/**
 * @property int $id
 * @property string $title
 * @property string|null $body
 * @property bool $published
 * @property array<string, mixed>|null $meta
 * @property \DateTimeImmutable|null $published_at
 */
final class Post extends Model
{
    protected array $fillable = ['title', 'body', 'published', 'meta'];

    protected array $casts = [
        'published' => 'bool',
        'meta' => 'array',
        'published_at' => 'datetime',
    ];

    protected array $hidden = ['internal_notes'];
}
```

The `@property` lines describe the columns for your editor and PHPStan.

### Conventions

| | Default | Change it with |
| --- | --- | --- |
| Table | The class name in plural snake case: `BlogPost` → `blog_posts` | `protected ?string $table = 'posts';` |
| Primary key | `id`, auto-incrementing | `protected string $primaryKey`, `protected bool $incrementing = false` |
| Timestamps | `created_at` and `updated_at` set on save | `protected bool $timestamps = false;` |
| Connection | The default connection | `protected ?string $connection = 'reporting';` |

## Retrieving models

```php
$posts = Post::all();
$post = Post::find(1);               // or null
$post = Post::findOrFail(1);         // or a ModelNotFoundException

$posts = Post::where('published', true)
    ->orderByDesc('published_at')
    ->limit(10)
    ->get();                         // a list of Post objects

$latest = Post::query()->latest()->first();
$count = Post::where('published', true)->count();
$page = Post::query()->orderBy('id')->paginate(15, $currentPage);
```

`Post::query()` starts a query; `where()` and `with()` are shortcuts for it.
Every [query builder](./queries) method works, and `get()`, `first()` and
`find()` return models.

## Creating and updating

```php
$post = Post::create(['title' => 'Hello', 'published' => true]);

$post = new Post();
$post->title = 'Hello';
$post->save();

$post->title = 'Hello, world';
$post->save();                        // only changed columns are written

$post->update(['title' => 'Hello again']);

$post->delete();
```

`isDirty()`, `getDirty()` and `getOriginal()` tell you what changed before
saving. `refresh()` reloads the row from the database.

### Mass assignment

`create()`, `fill()` and `update()` only set columns listed in `$fillable`.
Anything else throws a `MassAssignmentException`:

```php
Post::create($request->getParsedBody());   // throws if the form sent "is_admin"
```

This stops a form from setting columns you didn't intend. Instead of
`$fillable`, you can list the blocked columns in `$guarded` (which blocks
everything by default). `forceFill()` skips the check, for trusted data only.

## Casts

Casts convert values when you read and write attributes:

| Cast | PHP type |
| --- | --- |
| `int`, `float`, `bool`, `string` | That scalar type |
| `array`, `json` | An array, stored as JSON |
| `datetime` | A `DateTimeImmutable` |

## Relations

Relation methods must declare their return type.

```php
use ZiraPHP\Orm\Model\Relation\BelongsTo;
use ZiraPHP\Orm\Model\Relation\HasMany;
use ZiraPHP\Orm\Model\Relation\HasOne;

final class User extends Model
{
    /** @return HasMany<Post> */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);           // posts.user_id
    }

    /** @return HasOne<Profile> */
    public function profile(): HasOne
    {
        return $this->hasOne(Profile::class);         // profiles.user_id
    }
}

final class Post extends Model
{
    /** @return BelongsTo<User> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
```

The foreign key defaults to the parent's name in snake case plus `_id`
(`user_id` for `User`); pass it as the second argument otherwise.

### Using relations

Read a relation like a property, and it's loaded once:

```php
$user->posts;                 // list of Post
$post->author->name;
```

Call the method to query it or create through it:

```php
$user->posts()->where('published', true)->get();
$user->posts()->create(['title' => 'Hello']);     // sets user_id for you

$post->author()->associate($user);
$post->save();
```

### Eager loading

Loading a relation inside a loop runs one query per row, the "N+1 problem":

```php
foreach (Post::all() as $post) {
    echo $post->author->name;        // a query for every post
}
```

Load it up front with `with()`, which runs one query per relation:

```php
$posts = Post::with('author', 'comments.author')->latest()->get();
```

Dotted names load nested relations. `$post->load('comments')` eager-loads on
models you already have. The [debug bar](./debugbar) flags N+1 queries.

## JSON and arrays

`toArray()` and `json_encode()` include loaded relations and leave out
`$hidden` attributes, so a model can be returned straight from a route:

```php
#[Get('/api/posts/{id:\d+}')]
public function show(int $id): Post
{
    return Post::with('author')->findOrFail($id);
}
```

## Without the service provider

The ORM's provider connects models to the database automatically. Outside a
ZiraPHP application:

```php
use ZiraPHP\Orm\ConnectionManager;
use ZiraPHP\Orm\Model\Model;

Model::setConnectionResolver(new ConnectionManager([
    'connections' => ['main' => ['driver' => 'sqlite', 'database' => 'var/app.sqlite']],
]));
```
