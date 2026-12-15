# new personal website
## Introduction
current personal website hosted on VPS at OVH available at www.lucas-cueff.com
I want to migrate it to github pages with the same domain and the same content and UX (same theme...)
The legacy PicoCMS backup remains in Azure DevOps and is intentionally excluded from this publication repository. The current site uses Eleventy to render Markdown as static HTML.

## Eleventy development

Node.js 18 or newer is required.

```bash
npm install
npm run dev
```

Open `http://localhost:8080/`. Edit the Markdown files in `src/content/` to update website content.

Generate the static site in `_site/` with:

```bash
npm run build
```

Run the production build and artifact validation with:

```bash
npm test
```

Build and validate the GitHub Pages preview in Git Bash with:

```bash
MSYS_NO_PATHCONV=1 SITE_ENV=preview SITE_PATH_PREFIX=/mygithubpages/ npm run build -- --pathprefix=/mygithubpages/
MSYS_NO_PATHCONV=1 SITE_ENV=preview SITE_PATH_PREFIX=/mygithubpages/ npm run validate
```

The preview is published from the `main` branch of [MS-LUF/mygithubpages](https://github.com/MS-LUF/mygithubpages). Preview pages use `noindex,nofollow`; canonical URLs continue to target `https://www.lucas-cueff.com`. The OVH production site and its DNS records remain unchanged during preview validation.
