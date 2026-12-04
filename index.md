---
layout: home

hero:
  name: ZiraPHP
  text: The PHP framework that stays out of your way.
  tagline: A small, PSR-first core with routing, Twig, an ORM, a console and Vue pages. Use the whole stack, or take only the packages you need.
  image:
    src: /logo.svg
    alt: ZiraPHP
  actions:
    - theme: brand
      text: Build your first app
      link: /docs/first-app
    - theme: alt
      text: Read the docs
      link: /docs/introduction
    - theme: alt
      text: GitHub
      link: https://github.com/Subu-07/ZiraPHP

features:
  - icon: 🧭
    title: Routing with attributes
    details: "Put #[Get('/posts/{id}')] on a controller method and you're done. Middleware, groups, named routes and a route cache for production."
    link: /docs/routing
  - icon: 🗄️
    title: A real ORM
    details: A query builder, Active Record models with relations and eager loading, a schema builder and migrations for MySQL, PostgreSQL and SQLite.
    link: /docs/models
  - icon: 🎨
    title: Twig views
    details: HTML responses from templates, route and asset URLs, Vite manifests, and your own error pages.
    link: /docs/views
  - icon: ⚡
    title: Vue pages with Impulse
    details: Render Vue components straight from controllers and move between pages without full reloads. No API or client router to write.
    link: /docs/impulse
  - icon: 🛡️
    title: Secure by default
    details: CSRF protection, Argon2 and bcrypt hashing, input sanitising, output escaping and security headers.
    link: /docs/csrf
  - icon: 🧰
    title: Tools you'll use every day
    details: "The zira console: generators, migrations and caches. Plus a debug bar, detailed error pages and Monolog logging."
    link: /docs/console
  - icon: 📐
    title: Built on PHP standards
    details: PSR-7 messages, PSR-11 container, PSR-14 events and PSR-15 middleware, so any PSR library plugs straight in.
    link: /docs/introduction
  - icon: ✅
    title: Strictly typed
    details: Every package passes PHPStan level 9 and Psalm level 1, and is tested on PHP 8.2, 8.3 and 8.4.
    link: /docs/contributing
---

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

<a href="./docs/first-app">Build your first app</a>
<a class="alt" href="./docs/installation">Installation</a>

</div>
