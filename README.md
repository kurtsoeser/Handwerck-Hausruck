# handwerckhausruck.at

Static replacement website for Handwerck Hausruck. The site is an information-only, German-language website and does not include commerce, checkout, inventory, analytics, tracking, or social-media links.

## Local preview

No build step or package installation is required.

From the repository root:

```powershell
python -m http.server 4173
```

Open `http://localhost:4173/`.

## GitHub Pages deployment

The repository includes `.github/workflows/pages.yml` and `.nojekyll`.

1. Push the branch to GitHub.
2. Open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. Merge or push the site to the repository default branch.

The workflow publishes the repository root. The site is designed for static hosting and requires no server-side dependencies.

For a custom domain, add the domain under **Settings → Pages** and configure DNS according to GitHub Pages instructions. Do not add a `CNAME` file until the custom domain is confirmed.

## Content and assets

Factual content is limited to the verified information in `PRODUCT.md`. Real public craft images are stored in `assets/images/` and optimized WebP variants are stored in `assets/images/optimized/`.

## CMS and content management

The site has its own German editor at `https://kurtsoeser.github.io/Handwerck-Hausruck/admin/`.

The editor is prepared for Supabase Auth, `news`, `events`, `gallery_items`, and Supabase Storage. It uses no technical repository workflow in the interface.

Until a Supabase project is configured, the public site continues to use the JSON fallback files in `content/`. The login screen clearly displays that the connection is not configured. No real project URL, anon key, password, invite, or service-role key is stored in this repository.

For the one-time setup, run `supabase-schema.sql`, enable Email/Password auth, invite the editor, add them to `editor_profiles`, create the public `gallery` storage bucket, and place only the public project URL and public anon key in `supabase-config.js`. Full instructions are in `CMS.md`.

## Project checks

There is no package build. Validate the plain static files in a browser at desktop and mobile sizes and ensure that:

- navigation and process tabs work with keyboard input
- the lightbox supports Escape and arrow keys
- reduced-motion preferences are respected
- external event links open safely
