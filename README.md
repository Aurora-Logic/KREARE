# KREARE — website and admin

The KREARE landing page (“CREATED BY HUMANS.”), rendered by Laravel 13 + Blade, with every
word, image and SEO setting editable from an admin panel at `/admin`.

## Run locally

```bash
composer install && npm install && npm --prefix admin install
cp .env.example .env && php artisan key:generate
# set ADMIN_EMAIL and ADMIN_PASSWORD in .env for the first admin account
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link
npm run build && npm --prefix admin run build
php artisan serve                     # site at /, admin at /admin
```

While working on the admin, `npm --prefix admin run dev` serves it at http://localhost:5400/admin/
with hot reload; it passes `/api`, `/storage` and `/img` through to Laravel (`LARAVEL_URL`,
default `http://127.0.0.1:8123`).

Another admin account: `php artisan tinker` →
`User::create(['name' => '…', 'email' => '…', 'password' => '…'])`. There is no public sign-up.

## What is editable, and where it lives

| In the admin | Stored in | Drawn by |
| --- | --- | --- |
| **Page**: every section’s copy, lists, cards, the founder photo, show/hide | `page_sections` (one JSON row per section) | `resources/views/sections/*.blade.php` |
| **Services, Disciplines, Clients, Talent photos, FAQ** | their own tables | the same partials |
| **Search and sharing**: title, description, share card, icon, indexing | `settings` | `layouts/site.blade.php`, `/robots.txt`, `/sitemap.xml` |
| **Settings**: phone, email, Instagram, address, where enquiries are emailed, the two logo marks | `settings` | layout, contact section, structured data |
| **Careers**: open roles; **Page › Careers page**: its words, or hiding the whole page | `openings`, `page_sections` | `resources/views/careers.blade.php` at `/careers` |
| **Enquiries**: everyone who signed the card, and every job application | `enquiries` (`kind` is `project` or `career`; signature PNGs in `storage/app/private`) | — |

`app/Content/Sections.php` is the single description of the page: each section’s fields, their
limits, and the launch copy. The API validates against it, the admin draws its forms from it,
and the page falls back to it for any field never saved. To add a field: add it there, use it in
the section’s partial. The admin needs no change.

Hidden sections drop out of the menu, and the 01, 02, 03 numbering closes up around them.

`/careers` lists the shown roles (each also published as schema.org `JobPosting` data for
Google's job listings) and takes applications: name, email, phone, a link to their work, and a
few lines. They arrive in Enquiries as applications and are emailed like enquiries. With no role
shown, the page says so and still takes general applications. The two seeded roles are
examples and start hidden.

## Images

Uploads go to `storage/app/public/uploads` (served at `/storage/uploads/…`). JPG, PNG, WebP,
GIF and ICO up to 6 MB; SVG is refused because it can carry script. A replaced image is not
deleted at once (another field may use it); `php artisan media:prune` removes uploads nothing
uses, after a day’s grace. It is scheduled daily, so production needs the scheduler:
`* * * * * php artisan schedule:run`.

## The admin panel

`admin/` is a React app on the house admin design (`admin/src/ui` is the shared design
system; `admin/src/pages` are KREARE’s screens). It is built into `public/admin-app` and served by
Laravel at `/admin`; it talks to `/api/admin` (`routes/api.php`) with the session cookie
(Sanctum SPA mode). API errors always come back as `{ error: { code, message, fields } }`.

## Deploying

1. `composer install --no-dev`, `php artisan migrate --force`, `php artisan storage:link`.
2. `npm ci && npm run build`, `npm --prefix admin ci && npm --prefix admin run build`
   (both build folders are git-ignored).
3. Set `APP_URL`, `SESSION_DOMAIN` (if on a subdomain), mail settings for the enquiry email,
   and add the scheduler cron above.
4. The admin’s security headers that a meta tag cannot set (HSTS, `frame-ancestors`) belong in
   the web server’s config.
