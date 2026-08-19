# Dynamic Run Club — promo & consent site

Static site for GitHub Pages. No build step, no dependencies.

```
web/
├── index.html          promo landing
├── gizlilik.html       Privacy Policy            (TR + EN)
├── kvkk.html           KVKK Aydınlatma Metni     (TR + EN)
├── acik-riza.html      Explicit consent + form   (TR + EN)
├── hesap-silme.html    Account deletion request  ← required by Google Play
└── assets/
    ├── styles.css
    └── site.js
```

## Publishing

1. Push this folder to a repo (or keep it in the app repo and publish from
   `/web` on the `main` branch).
2. Repository → Settings → Pages → Source: *Deploy from a branch*, folder `/web`.
3. Optional: add a `CNAME` file with your custom domain.

## Before going live

- [ ] Fill in every `[bracketed placeholder]` — they render in orange italic so
      you can spot them. Legal entity name, address, tax/MERSİS number, effective
      date, hosting region.
- [ ] Replace `INFO@EXAMPLE.COM` everywhere (5 files) with the real contact.
- [ ] Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` at the top of `assets/site.js`.
- [ ] Add the App Store / Google Play links in `index.html` (`#indir`).
- [ ] Add `og:image` and a favicon.
- [ ] Have the Turkish legal texts reviewed by a lawyer. They are a solid
      starting draft, not legal advice.

## How consent gets stored

`acik-riza.html` and `hesap-silme.html` POST directly to Supabase's REST API
using the **anon** key. That key is public by design — the security comes from
RLS, not from hiding it:

- `consents` — `insert` allowed for `anon`, `select` denied.
- `deletion_requests` — `insert` allowed for `anon`, `select` denied.
- Every other table is unreachable with the anon key.

**Never put the `service_role` key in this folder.**

Each checkbox carries `data-doc` (the `consent_type`) and `data-version`. When
you publish a new version of a document, bump `data-version` here *and* insert
the new row in `legal_documents` so the app knows to re-prompt.

## Language

`<html lang>` drives visibility: `html[lang="tr"] [data-lang="en"]` is hidden and
vice versa. Every piece of copy needs both variants — a missing one just vanishes
in that language. `assets/site.js` picks the initial language from
`localStorage`, falling back to the browser locale, defaulting to Turkish.
