# KREARE — website

Laravel 13 + Blade rebuild of the KREARE landing page (“CREATED BY HUMANS.”).

## Run locally

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed      # loads all launch copy
php artisan storage:link
npm run build                   # or `npm run dev` while editing CSS/JS
php artisan serve
```

## Where things live

| What | Where |
| --- | --- |
| Page layout, nav, footer | `resources/views/layouts/site.blade.php` |
| Each section (01–13) | `resources/views/sections/*.blade.php`, in order in `home.blade.php` |
| Styles | `resources/css/app.css` (type scale tokens at the top) |
| Motion and interactions | `resources/js/app.js` |
| Services, disciplines, clients, talent photos, FAQ, contact/founder text | database, seeded by `database/seeders/ContentSeeder.php` |
| Images and fonts | `public/img`, `public/fonts` |

## Status

- **Website:** done and checked in Chrome at 1440px and 390px.
- **Admin (`/admin`, Filament) and enquiry backend:** code is present but **on hold**
  and not yet verified. The contact card already posts enquiries to `POST /enquiries`.
