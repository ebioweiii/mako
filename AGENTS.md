# Working on the Mako site

This file is for coding agents (Codex, Claude Code and similar). Humans should start with `README.md`.

This is a static Astro and TypeScript rebuild of the Mako website, with a **demo-only** shop.

- **Live site:** https://makodaily.com (GitHub Pages with a custom domain; DNS is managed at Hostinger). The old https://ebioweiii.github.io/mako/ address forwards there.
- **Deploys:** every merge to `main` deploys through `.github/workflows/deploy.yml`. Merging is publishing, so `main` must always be shippable.

## How to make a change

1. Branch from the latest `main` and keep each pull request to one change. Never push to `main` directly.
2. Run the checks below before opening the pull request.
3. Open a pull request against `main`. In the description, say what changed and why, and include screenshots for visual changes.
4. CI (`.github/workflows/ci.yml`) runs the type check, the build, the e2e suite and the overflow sweep on every pull request.

`main` is protected on GitHub:
- every change needs a pull request
- the `check` job must pass before merging
- direct pushes, force pushes and branch deletion are blocked for everyone, admins included

So a push to `main` will be rejected; open a pull request instead.

## Commands

Requires Node 20 or later.

```bash
npm ci
npm run dev            # http://localhost:4321
npm run build          # astro check (types) + static build into dist/
npm run preview        # serves dist/ on http://localhost:4330
npm run test:e2e       # interaction checks; needs `npm run preview` running and Google Chrome installed
npm run test:overflow  # horizontal-overflow sweep, 360–3440px; same requirements
```

If your environment has no Chrome, still run `npm run build` and leave the browser tests to CI. Say so in the pull request.

## Where things live

- **Copy:** `src/data/content.ts` holds all page copy. Edit copy there, not in components.
- **Products and prices:** `src/data/products.ts`.
- **Images:** `src/data/images.ts` is the image registry; the files are in `src/assets/`.
- **Video:** `public/video/`.
- **Components and pages:** `src/components/`, `src/pages/`, `src/layouts/SiteLayout.astro`.
- **Demo commerce:** `src/lib/cart.ts` and `src/lib/commerce.ts`. The adapters there are the future Shopify boundary.
- **Shared motion:** `src/scripts/` (`marquee.ts`, `carousel.ts`, `confetti.ts`).
- **Tokens:** `src/styles/tokens.css` holds colours, fonts, easing, and button and card motion values.
- **Docs:** when you change behaviour, update `README.md`; when you change assets, update `ASSETS.md`.

## Rules that must not be broken

**Links and paths**

- The site is served from the root of makodaily.com, but local tools and other hosts may still use a sub-path. Write every internal link or public-file URL with `url()` from `src/lib/url.ts`, for example `href={url('/shop')}`. In client scripts, prefix `import.meta.env.BASE_URL` instead. Never write a bare `"/shop"`.

**Commerce**

- Commerce stays a demo. Do not add real payments, a checkout provider, accounts or Shopify credentials. The owner asked for the visible "demo" labels to be removed (2026-12-04), so don't add them back.

**Content honesty**

- Do not invent reviews, press quotes, endorsements, study results or customer numbers.
- Copy marked `PLACEHOLDER` in `content.ts` needs client approval. Don't present it as final, and keep the marker when you edit nearby.
- Do not fake a 360° product view or a back label. See README › "Missing assets and remaining blockers".

**Assets**

- Keep every asset local. Do not hotlink Figma, Framer or other remote URLs at runtime.

**Motion and accessibility**

- Every animation needs a `prefers-reduced-motion` path.
- The homepage video has an owner-requested pause/play control (2026-12-15). Other moving sections have no pause buttons (owner's decision, 2026-12-03). Moving rows still wait on hover and keyboard focus, and everything stops with reduced motion.
- Content must stay usable without JS where it is today: FAQs, the product form fallback and scrollable rows.
- Buttons scale with `transform` only (1.04 over 220ms). Image cards zoom only their image layer (1.06 over 650ms). Never shift layout on hover.

**Protected settings**

- The site is open to search engines (owner's decision, 2026-12-21). Only `/cart` and `/checkout` are `noindex`, through the `noindex` prop on `SiteLayout`. Don't add `noindex` to other pages or remove it from those two.
- Do not change the domain, hosting, the Pages settings or the deploy workflow unless the task is explicitly about that.

## Tests

`tests/e2e.mjs` covers the demo purchase flow, storage edge cases, the modal, the FAQ, the carousels, both marquees, the hero film and entrance, the product gallery and reduced motion.

- If you change one of these behaviours, update or add a check in the same pull request.
- Do not delete a failing check to make CI pass.
