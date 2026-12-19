# Asset inventory

Every image is stored locally in `src/assets/` and served through Astro's image pipeline. The build creates responsive AVIF/WebP variants, with JPEG as the hero fallback. Nothing at runtime depends on Figma or Framer URLs.

## Ritual step photographs (2026-12-12)

`src/assets/mako/steps/{scoop,mix,ritual}.webp` are generated editorial concept photographs for the three Why Mako routine cards. The scenes show measuring matcha powder, whisking a bowl, and enjoying an iced matcha during a morning pause. They are illustrations of the routine, not customer testimonials. Original generated PNGs remain in `/workspace/generated_images/`; local WebP copies retain the complete photographs. Existing clover masks and card colours are preserved.

## Science ingredient hero (2026-12-12)

`src/assets/mako/science/ingredient-hero.webp` is a generated editorial ingredient still life: matcha and white powder in cream bowls, tea leaves and a green drink. It illustrates the ingredient guide and is not a laboratory or supplier photograph. The original PNG is preserved at `/workspace/generated_images/exec-004bca6c-b018-476d-b885-ccef8b7ade60.png`.


Origins:

- **Live site** means the original-resolution file was downloaded from `framerusercontent.com/images/…` (no resize query) on the live Framer site on 2026‑11‑30.
- **Figma** means it was exported through the Figma MCP from file `iiHZXdT3DhT7gMtcMOUQaq`.
- **Derived** means I processed a file locally: either trimmed its transparent margins or rotated it. The untouched originals are kept in `assets-src/originals/`.

## Photography and product (`src/assets/mako/`)

| File | Size | Origin | Used for |
| --- | --- | --- | --- |
| hero-athlete-blue-sky.png | 4095×2267 | Figma (Hero fill, image hash `d269836a…`); the live site only had a 1024×567 copy | Homepage hero, art-directed for desktop and phone |
| press-goop.png | 300×120 | Live site | Press strip |
| press-vogue.png | 220×60 | Live site | Press strip |
| press-new-yorker.png | 220×60 | Live site | Press strip |
| ritual-sustained-energy.png | 684×1024 | Live site | Ritual benefit card 1 |
| ritual-sharper-focus.png | 769×1024 | Live site | Ritual benefit card 2 |
| ritual-better-performance.png | 820×1024 | Live site | Ritual benefit card 3 |
| winning-side-model-cutout.png | 765×1024 | Live site, transparent PNG | Winning-side model (white background turns lime on hover) |
| study-sprint-start.png | 735×904 | Live site | Study card `10–20%` |
| study-medicine-ball.png | 922×1152 | Live site | Study card `+11.35 kg` |
| study-cable-row.png | 801×1200 | Live site | Study card `2–4 lb` |
| campaign-athlete-shaker-grass.png | 3071×4096 | Live site | "Athlete obsessed" campaign |
| community-ashley-tub.png | 774×1024 | Live site | Community marquee |
| community-leah-track.png | 3058×4096 | Live site | Community marquee |
| community-scoop-tub.png | 2748×4096 | Live site | Community marquee |
| community-maddie-path.png | 736×981 | Live site | Community marquee |
| community-gym-bag.png | 1792×2400 | Live site | Community marquee |
| campaign-lifestyle-car.png | 1024×612 | Live site | Lifestyle campaign behind the green purchase card. ⚠ low resolution, see README |
| product-tub-cutout.png | 776×1024 | Live site, transparent | Campaign purchase card; bag and checkout line thumbnails |
| science-routine-reset.png | 1080×1350 | Live site | Science story 1 |
| science-matcha-meets-muscle.png | 1408×768 | Live site | Science story 2 |
| science-5g-explained.png | 677×1024 | Live site | Science story 3 |
| science-rituals.png | 765×1024 | Live site | Science story 4 |
| faq-kitchen-lifestyle.png | 825×1024 | Live site | FAQ image |
| footer-torii-gate.png | 1669×1274 | Derived: live 2048×1536, transparent margins trimmed | Footer torii gate |
| footer-tea-fields.png | 1534×643 | Derived: live 1534×1025, transparent margins trimmed | Footer tea field (breeze motion); also the stand-in Why Mako hero background until the generated photo arrives (`whyImages.heroWide`) |
| product-tubs-pair.png | 1252×989 | Derived: live 1856×1500, trimmed | Product gallery still 1 (lime background) |
| product-shaker.png | 384×879 | Live site, transparent | Product gallery still 2; free-gift thumbnail |
| product-lifestyle-drinking.png | 807×1024 | Live site | Product gallery still 3 |
| offer-tubs.png | 946×924 | Figma node `1:1363` (Artboard 5 2) at 2× | Offer modal artwork |
| offer-shaker.png | 879×384 | Derived: `product-shaker.png` rotated 90°. The Figma export of node `1:1364` had a baked-in backdrop and is kept in `assets-src/originals/` | Offer modal artwork |
| offer/discount-badge.svg | 184×184 viewBox | Figma node `1:1365`, SVG export | Offer modal badge |

## Patterns (`src/assets/patterns/`, exported from Figma)

| File | Origin | Used for |
|---|---|---|
| brand-contour.svg | Figma node 15:52 | Winning side background |
| leaf.svg | Figma node 1:960 | Ingredients, both sides |

The grain on the product section is an inline SVG filter, not a file.

## Video (`public/video/`)

| File | Size | Origin | Used for |
| --- | --- | --- | --- |
| hero-athlete.mp4 | 1920×1080, 16s, H.264, no audio, 6.8 MB | Supplied by the client (`OdjfuH15iaY9niVbMzZ36m1Hmfk.mp4`), unmodified | Homepage hero background film; `hero-athlete-blue-sky.png` stays as the still and fallback |
| athlete-shaker.mp4 | 1280×720, 5s, H.264, no audio | AI-generated by the owner in Google Flow from a crop of `campaign-athlete-shaker-grass.png` (2026-12-19). Edited: sound removed, first 2.6s played forward then backward so it loops, one blended frame added to smooth a hop | "Athlete obsessed" film on landscape screens; the photo stays as the still and fallback |

## Icons and logos (`src/assets/icons/`, all SVGs from the live site)

| File | Used for |
| --- | --- |
| logo-light.svg / logo-dark.svg | Mako wordmark on the hero overlay and on light pages (dark copy is also `public/favicon.svg`) |
| logo-leaf.svg | The leaf emblem (the "o") cropped from `logo-dark.svg` by viewBox only, same path, `currentColor`. Step marker on the Why Mako ritual timeline |
| bolt.svg, focus.svg, flex.svg | Ritual benefit icons (animated) |
| scoop.svg, whisk.svg, clock.svg | Why Mako daily ritual step icons. Drawn for this site (not from the live site), stroke in `currentColor` |
| arrow-right.svg | Arrow buttons and carousel controls (`currentColor`) |
| chevron.svg | Spare; the FAQ chevrons are drawn in CSS |
| instagram-white.svg / instagram-forest.svg | Community card social marks |
| stars-lime.svg | Reviews badge |
| gift.svg | Special-offer flags, member gift |
| check-lime.svg | Purchase benefit bullets |
| truck.svg, money-back.svg, pause.svg, community.svg | Membership list |

When I imported the SVGs I normalised them: added a `viewBox`, `aria-hidden` and `focusable="false"`, and removed Framer's inline sizing. The offer discount badge now uses `src/assets/mako/offer/discount-badge.svg`, an exact read-only SVG export of Figma node `1:1365`, including its original lettering and stars. The Figma asset URLs returned HTTP 403 from this execution environment, so the SVG was exported through the Figma Plugin API. Existing local tubs and transparent shaker exports are reused for the falling animation.

## Fonts (`public/fonts/`)

| File | Family | Licence / source |
| --- | --- | --- |
| google-sans-flex-latin.woff2 | Google Sans Flex, variable 300–800 | Google Fonts (the same files the live site loads), Latin subset |
| mona-sans-latin.woff2 | Mona Sans, variable 300–800 | Google Fonts / GitHub (OFL), Latin subset |

I did not include **Neurial Grotesk**, which the old cart UI used. It is a commercial font served as a Framer-hosted asset. The bag and checkout use Google Sans Flex and Mona Sans instead; see README.

## Resolution pass (2026-12-02)

The purchase campaign now reuses the existing 3058×4096 `community-leah-track.png` brand photograph with a lower crop showing the shoes, tub and shaker. This replaces the 1024×612 car photograph in that banner; the old file remains archived in the registry. No new photography or generated product labels were introduced. Responsive photo variants now include native source widths, never larger than the originals, at WebP quality 90. Tall cards account for object-fit cropping and hover zoom when selecting a source. Some original photography (including the motion-blurred runner) retains its original softness; these changes do not invent missing detail.

## Athlete photograph restored (2026-12-04)

The Athlete obsessed section uses `campaign-athlete-shaker-grass.png` again. The nine-second pan/zoom MP4 and extracted poster were removed from the site at the owner's request; the original photo stays still while idle. Its scroll-to-fullscreen frame opening is retained.

Superseded on 2026-12-19: the owner supplied a new film, `athlete-shaker.mp4`, which plays over the same photo.

## Demo shop imagery (2026-12-05)

`src/assets/mako/shop/{latte,vanilla,strawberry,kit}.webp` are locally stored AI-generated concept photographs created for the approved demo catalogue. Originals remain in `/workspace/generated_images/`; WebP copies are quality-92 conversions without visual edits. The three drink images use the established warm cream background, green palette and studio lighting. The kit image was generated using the existing original tub and steel-shaker references. Existing `product-tub-cutout.png` and `product-shaker.png` are used for the remaining two products. These are concept visuals, not verified merchant photography. Every card and detail page uses its own registered asset, and cart/checkout clone optimised product-specific thumbnails.

## Why Mako exclusive photography (2026-12-11)

`src/assets/mako/why/` contains five generated editorial concept images: `hero.webp` (transparent athlete with the original tub as product reference), `move.webp` (coastal runner), `element.webp` (basketball court), `pace.webp` (tying a running shoe), and `story.webp` (two athletes on a park bench). These are illustrative brand scenes, not customer photographs or endorsements. WebP conversion preserves the original composition and hero transparency; untouched generated PNG sources remain in `/workspace/generated_images/`. These images are exclusive to Why Mako; homepage and shared footer assets are unchanged.

### Matcha garden painting (2026-12-11)
`src/assets/mako/why/matcha-garden.webp` is a generated impressionist tea-garden illustration in sage, matcha, forest and cream, used as the decorative background around the three principles photos. It is not a photograph of a supplier or farm. The original generated PNG remains in `/workspace/generated_images/exec-1ae42300-37a3-45e1-bc0c-3afc21759c15.png`.

### Why Mako garden hero (2026-12-12)
`src/assets/mako/why/hero-garden-ritual.webp` is a generated editorial concept photograph of a post-training matcha ritual on a garden bench, using the original product-tub-cutout.png as packaging reference. It is not a customer photo or endorsement. The untouched PNG remains at `/workspace/generated_images/exec-6b5364a7-6b97-4bf5-84e7-205c976ab32f.png`. This replaces the temporary tea-fields hero; footer imagery is unchanged.

Reused on Why Mako: the step cards use `community-ashley-tub.png`, `product-lifestyle-drinking.png` and `community-maddie-path.png`. The closing banner on both pages scatters `community-scoop-tub.png`, `campaign-athlete-shaker-grass.png`, `community-gym-bag.png` and `community-leah-track.png` (`ctaPhotos`); Science adds the tub cut-out, shaker and latte photo, and Why Mako the 3D illustrations.

### Matcha CTA illustrations (2026-12-12)
`src/assets/mako/cta/{drink,whisk,leaves}.webp` are generated transparent 3D illustrations: an iced matcha latte, cream bamboo whisk and sculpted green tea leaves. They replace the photographic floats on Why Mako only. No labels or product claims are added. Original PNGs are preserved in `/workspace/generated_images/`; WebP conversion preserves alpha.

The 5G journal lead uses existing `community-scoop-tub.png` (2748×4096), framed without cropping. The existing discount-badge SVG is reused over claimed-offer shop cards.
