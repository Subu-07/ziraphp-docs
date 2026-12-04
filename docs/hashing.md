# Hashing

Never store passwords. Store a **hash**: a one-way fingerprint you can check a
password against but can't turn back into the password.
[`ziraphp/security-basic`](https://github.com/Subu-07/ziraphp-security-basic)
wraps PHP's `password_hash()` with bcrypt and Argon2.

## Hashing and checking passwords

Inject `PasswordHasherInterface`:

```php
use ZiraPHP\Security\Hashing\PasswordHasherInterface;

final class RegisterController
{
    public function __construct(private readonly PasswordHasherInterface $hasher)
    {
    }

    public function register(string $email, string $password): User
    {
        return User::create([
            'email' => $email,
            'password_hash' => $this->hasher->hash($password),
        ]);
    }
}
```

At sign-in, `verify()` checks a password against the stored hash:

```php
$user = User::where('email', $email)->first();

if ($user === null || !$this->hasher->verify($password, $user->password_hash)) {
    throw new HttpException(422, 'These details don\'t match our records.');
}

if ($this->hasher->needsRehash($user->password_hash)) {
    $user->password_hash = $this->hasher->hash($password);   // upgrade old hashes
    $user->save();
}
```

`needsRehash()` is `true` when the hash was made with an older algorithm or
settings. Checking it at sign-in, when you have the plain password, upgrades
your users' hashes over time.

Use the same message for "no such user" and "wrong password", so the form
doesn't reveal which email addresses have accounts.

## Choosing an algorithm

```php
// config/security.php
'hashing' => [
    'algorithm' => 'argon2id',   // 'default' (bcrypt), 'bcrypt', 'argon2i' or 'argon2id'
    'options' => ['memory_cost' => 65536, 'time_cost' => 4, 'threads' => 1],
],
```

Argon2id is the modern choice when your PHP build supports it. bcrypt (the
default) is supported everywhere.

## Limits

`hash()` throws `InvalidPasswordException` for:

- empty passwords;
- passwords over 4096 bytes, which would make hashing slow enough to attack
  your server;
- with bcrypt, passwords over 72 bytes. bcrypt ignores everything after
  byte 72, so two long passwords with the same start would match. Use
  Argon2id if you allow long passphrases.

`verify()` never throws: it returns `false` for anything that doesn't match.
