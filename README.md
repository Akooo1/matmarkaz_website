# matematikamarkazi.uz

One-page site for **MATEMATIKA MARKAZI** (Samarkand): sign-ups for grades 2–4.
Static HTML/CSS/JS, no framework, no npm dependencies. Uzbek is pre-rendered; Russian switches in place.

## Where to edit

| What | File |
|---|---|
| Every visible string (UZ + RU) | `src/i18n.js` |
| Phones, Telegram, results, photos, form endpoint | `src/data.js` |
| Page structure | `src/index.html` |
| Styles | `src/styles.css` |
| Behaviour, form, 3D hero | `src/app.js` |
| Photos (WebP + JPEG, 640 px and full size) | `public/assets/photos/` |
| Logo mark (vector, traced from the original) | `public/assets/mark.svg` |
| Original files as received | `brand/` |

- **Results:** `RESULTS` in `src/data.js`. To publish 2026, replace `'2026': null` with the same shape as 2025.
- **Form:** all sending goes through `submitLead(payload)` in `src/app.js`. It posts JSON to `ENDPOINT_URL` (`/api/lead`). The server's `/api/lead` handler (`server/lead.cjs`) checks the request came from the site, validates it, and forwards it to the CRM (`POST https://crm.matematikamarkazi.uz/api/veb-sayt/lid/`, repo `Akooo1/math_cntr_crm`) with the token. In the CRM, a new phone becomes a lead in "Yangi" with source "Veb-sayt"; a repeat becomes a note on the open lead. If the CRM is unreachable, the form shows an error and asks the parent to call.
  Payload: `{ parent_name, phone: "+998901234567", grade: 2|3|4, branch: "dagbetskiy"|"pavarot"|"qorasuv", comment, language: "uz"|"ru", source: "website" }`.

## Build

```bash
node build.cjs           # dev build → dist/ (warns about placeholders)
```

```bash
node build.cjs --strict  # production build: fails while any [PLACEHOLDER] or ENDPOINT_URL is missing
```

```bash
WEBSITE_LEAD_TOKEN=... node server.cjs   # serves dist/ on :8080 and forwards /api/lead to the CRM
```

The Dockerfile runs the strict build, so a deploy cannot go out with placeholders left in.

## Deploy (Railway, next to the CRM)

`server.cjs` is a dependency-free Node server: it serves `dist/` (brotli/gzip, long cache for hashed files), redirects `www` to the bare domain, answers `/healthz`, and forwards `POST /api/lead` to the CRM with `WEBSITE_LEAD_TOKEN`. Railway builds it from `Dockerfile` (`railway.json`).

1. In the CRM's Railway project: **+ Create → GitHub Repo → `Akooo1/matmarkaz_website`**, then name the service `website`.
2. Variables on `website`:
   - `WEBSITE_LEAD_TOKEN=${{web.WEBSITE_LEAD_TOKEN}}`: a reference to the CRM's own variable, so there's one token in one place.
   - `CRM_LEAD_URL` is optional; the default is `https://crm.matematikamarkazi.uz/api/veb-sayt/lid/`.
3. Settings → Networking → Custom Domain: add `matematikamarkazi.uz` and `www.matematikamarkazi.uz`, then create the DNS records Railway shows (a CNAME, plus a TXT record if it asks for one).
4. Leave the `crm` records and the mail (MX) records unchanged.

## Notes

- 3D hero: Three.js r149, self-hosted in `public/vendor/` and loaded only after the page is usable. It is skipped with *reduced motion* or without WebGL; the static SVG scene stays. Rendering pauses off-screen and drops to 1× pixels if the device can't hold about 30 fps.
- Fonts: Montserrat (brand name, headings) and Golos Text (body), self-hosted Latin and Cyrillic subsets.
- `?lang=ru` opens the Russian version, which is useful for RU-language Instagram posts. The language choice is remembered per device.
