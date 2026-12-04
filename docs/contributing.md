# Contributing

Thanks for helping build ZiraPHP. Bug reports, documentation fixes and pull
requests are all welcome.

## Where things live

Each package has its own repository; open issues and pull requests in the
one your change belongs to. The [packages page](./packages) links them all.
These docs live in [Subu-07/ziraphp-docs](https://github.com/Subu-07/ziraphp-docs):
every page has an "Edit this page on GitHub" link at the bottom.

## Reporting a bug

Include:

- the package and version (`composer show ziraphp/*`),
- your PHP version (`php -v`),
- the smallest code that shows the problem, what you expected, and what
  happened instead.

Report security problems privately to the maintainer, not in a public issue.

## Working on a package

```shell
git clone https://github.com/Subu-07/ziraphp-router.git
cd ziraphp-router
composer install
composer check
```

`composer check` runs everything CI runs:

| Command | Tool |
| --- | --- |
| `composer cs` | PHP-CS-Fixer and PHP_CodeSniffer, PSR-12 |
| `composer stan` | PHPStan level 9 |
| `composer psalm` | Psalm level 1 |
| `composer test` | PHPUnit |

`composer cs:fix` fixes most style problems for you.

## Rules

- Every file starts with `declare(strict_types=1);`.
- New behaviour comes with tests.
- Don't silence PHPStan or Psalm with ignores or baselines. Fix the type, or
  explain in the pull request why the tool is wrong.
- Classes are `final` unless they're designed for extension.
- Public API changes need a note in the package's `CHANGELOG.md`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org):
  `feat(router): add route caching`, `fix: ...`, `docs: ...`.

## Working on the docs

```shell
git clone https://github.com/Subu-07/ziraphp-docs.git
cd ziraphp-docs
npm install
npm run dev
```

Pages are Markdown files in `docs/`, and the sidebar is in
`.vitepress/config.mts`. Code examples should run as written: if you change
one, try it in a project created from the skeleton.
