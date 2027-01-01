# UniBooks (PHP + MySQL)

## Run (XAMPP)
1. Put the `unibooks` folder in `htdocs`, start Apache and MySQL.
2. Old `unibooks` database? Drop it in phpMyAdmin first.
3. Open `http://localhost/unibooks/database/setup.php` then `database/seed.php`.
4. Open `http://localhost/unibooks/index.php`.

Admin: admin@unibooks.jo / Admin@12345

## Folders
- `*.php`, `about.html`: the site pages
- `admin/`: manage books, orders and auctions
- `api/`: PHP endpoints used by the JavaScript
- `database/`: connection, tables (setup.php), data (seed.php)
- `components/`, `css/`, `JS/`: shared nav and footer, styles, scripts
- `assets/image/covers/`: book covers
- `_unused/`: pictures no page uses (safe to delete)
