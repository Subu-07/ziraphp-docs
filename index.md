---
layout: home
title: ZiraPHP
---

<HomeOverview />

<div class="home-code">

## Write code that reads like the app you're building

Routes live next to the code that handles them. Dependencies arrive through the constructor.

<div class="grid">
<div>

### A controller

Constructor arguments come from the container; route parameters come from the URL.

```php
#[Prefix('/posts', name: 'posts.')]
final class PostController
{
    public function __construct(private readonly View $view)
    {
    }

    #[Get('/{id:\d+}', name: 'show')]
    public function show(int $id): ResponseInterface
    {
        return $this->view->render('posts/show.html.twig', [
            'post' => Post::with('author')->findOrFail($id),
        ]);
    }
}
```

</div>
<div>

### A model

Casts, mass-assignment protection and relations, with no configuration.

```php
final class Post extends Model
{
    protected array $fillable = ['title', 'body', 'published'];

    protected array $casts = ['published' => 'bool'];

    /** @return BelongsTo<User> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

$posts = Post::where('published', true)
    ->with('author')
    ->latest()
    ->paginate(15);
```

</div>
</div>
</div>

<div class="home-cta">

## Start building in a minute

```shell
composer create-project ziraphp/skeleton my-app
```

[Build your first app](./docs/first-app)
[Installation](./docs/installation)

</div>
