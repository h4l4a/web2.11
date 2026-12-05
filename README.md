# UniBooks - front end (v2.11)

Plain HTML / CSS / JavaScript, **no backend and no database needed**.
Serve the folder with any web server (e.g. VS Code Live Server) and open `html/index.html`.

All the data comes through `JS/api.js`. In this version the answers come from sample data in `JS/mock/`
(saved in the browser), so every screen can be reviewed. A small "MOCK DATA" tag with a **Reset** button
shows in the corner of every page.

```
html/  css/  JS/  assets/         the site
JS/config.js                      phones, social links, delivery rules, governorates, categories
JS/api.js                         the ONLY file the pages use to get data (mock version)
JS/mock/                          sample data + the pretend server (delete when going live)
```

Test account: **lina@email.com / 12345678** (or create your own).
Handy while testing (add to the page address): `?promo=p15 | p30 | ship | diamond | none`, `?auction=none | live`.

## Going live later (the backend phase)

Everything for it is in `../later-database/` (outside this folder on purpose):

1. copy `later-database/JS/api.live.js` over `JS/api.js`
2. delete `JS/mock/`
3. set `apiBase` in `JS/config.js`

No page changes: both files have the same functions. The endpoints, field names and business rules are in
`later-database/API.md`, and the tables are in `later-database/database/schema.sql`.
