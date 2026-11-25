# KREARE — website and admin

The KREARE website (“CREATED BY HUMANS.”) and its admin panel, in one Laravel 13 app.

- **Website**: Blade pages (`/` and `/careers`), every word, picture and SEO setting editable.
- **Admin** (`/admin`): built on [Aurora-Logic/admin-template](https://github.com/Aurora-Logic/admin-template):
  Inertia + React 19 + shadcn/ui, white base, roles (super admin, admin, editor), audit log,
  security headers, error pages.
- **Hosting**: the public website is exported as static files and published to **Vercel**; this
  Laravel app (admin, database, uploads, form inbox) runs on a PHP host.

## Run locally

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
# set ADMIN_EMAIL and ADMIN_PASSWORD in .env for the first (super admin) account
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link
npm run build                     # or `composer dev` / `npm run dev` while editing
php artisan serve                 # website at /, admin at /admin/login
php artisan test                  # 188 tests, including the template's auth and OWASP suites
```

## What the admin edits

| In the admin | Stored in | Shown on |
| --- | --- | --- |
| **Page**: each section’s copy, lists, cards, founder photo, show or hide | `page_sections` | home and careers pages |
| **Services, Disciplines, Clients, Talent photos, FAQ, Careers**: one page per row, **drag to reorder** | own tables | their sections |
| **Search & sharing**: title, description, share card, icon, indexing | `settings` | every page’s head, `robots.txt`, `sitemap.xml` |
| **Settings**: phone, email, Instagram, address, enquiry inbox, logos | `settings` | contact, footer, structured data |
| **Enquiries**: signed cards and job applications | `enquiries` | — |
| **Users**: accounts and roles (admins only) | `users` | — |

`app/Content/Sections.php` describes every section once: its fields, limits and launch copy.
The server validates against it, the admin draws its forms from it, and the page falls back to
it. Lists (`app/Admin/Collections.php`) are reordered by dragging; the whole order is saved at
once, and an order built from a stale page is refused.

## Publishing the website to Vercel

```
SITE_URL=https://kreare-website.vercel.app     # where the static site is served
BACKEND_URL=https://admin.example.com          # this app, reachable from the internet
VERCEL_TOKEN=…                                 # vercel.com/account/tokens
VERCEL_PROJECT=kreare-website
```

- `php artisan site:export [dir]` renders the pages to static files (links point at `SITE_URL`,
  the forms post to `BACKEND_URL/api/public/…`, assets and uploads copied, `vercel.json` added).
- `php artisan site:publish` exports and deploys through Vercel’s API (no Node needed on the
  server). **Publish now** on the dashboard does the same.
- Every content save marks the site as changed; the scheduler re-publishes a couple of minutes
  after the last save (`SITE_AUTO_PUBLISH_MINUTES`). It needs the cron:
  `* * * * * php artisan schedule:run`.
- Without `BACKEND_URL`, the exported forms say they open soon and show the studio’s email.

## Images

Uploads go to `storage/app/public/uploads`. JPG, PNG, WebP, GIF, ICO up to 6 MB; SVG is refused
(it can carry script). `php artisan media:prune` (daily) removes uploads nothing uses.
