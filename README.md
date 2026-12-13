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

The site includes Decap CMS at `https://kurtsoeser.github.io/Handwerck-Hausruck/admin/`. Neuigkeiten, Events and gallery entries are stored as JSON in `content/` and public CMS uploads are stored under `assets/uploads/`.

The CMS uses Netlify Identity and Git Gateway. The repository intentionally contains no passwords, OAuth secrets, invite tokens, or personal access tokens.

Before the public CMS login can be used, configure the Identity/Git Gateway service and enter the public Identity API URL into `admin/index.html` as described in `CMS.md`. The first invited user must set their own password after the invitation.

## Project checks

There is no package build. Validate the plain static files in a browser at desktop and mobile sizes and ensure that:

- navigation and process tabs work with keyboard input
- the lightbox supports Escape and arrow keys
- reduced-motion preferences are respected
- external event links open safely
