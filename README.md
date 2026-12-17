# Mako website: Astro rebuild

This is a static Astro and TypeScript rebuild of the Mako Framer site: the homepage, Why Mako at `/why-mako`, Science at `/science`, the shop-all grid at `/shop`, the product page at `/shop/mako-daily-5g`, the bag at `/cart` and the checkout at `/checkout`. Commerce is **demo only** behind the scenes: nothing calls a backend, no payment is taken and no account is created. The site no longer labels the bag and checkout as a demo (owner's decision, 2026-12-04).

The Framer site remains the live reference. A client preview of this build is on GitHub Pages at https://makodaily.com (custom domain; DNS at Hostinger points `@` to GitHub's four Pages addresses and `www` to `ebioweiii.github.io`). The old https://ebioweiii.github.io/mako/ address forwards there. Every page is marked `noindex`, and no domain was changed.

### Why Mako routine photographs

The three “A little moment. Every day.” cards use dedicated scoop, mixing and morning-pause photographs. Their green-and-cream palette fits the existing clover masks and flat card colours. Image sources are local and responsive through the 900px single-column breakpoint; the separate CTA keeps its 3D illustration style.

### Science hero and evidence timeline

Science uses a full-width local ingredient hero with the same image-led desktop and forest-panel mobile treatment as Why Mako. The evidence section reuses `RitualTimeline` with its existing copy, ingredient imagery, sticky heading and scroll-filled leaf rail. The shared component accepts content and images while retaining its original Why Mako defaults. Reduced motion and no-JavaScript views show a complete static rail and visible content.

### Compact Why Mako closing CTA

The Why Mako CTA uses a 480px desktop banner, smaller heading and tighter spacing. Four photos are paired left/right, with a faded white square-line grid along the sides and a clear centre for the two actions. Mobile uses compact top/bottom image rows. Science retains its existing banner treatment; floating motion and reduced-motion support are shared.

### Science research links

The standalone “Read the sources” section and its hero jump link are removed. Research references remain on the Matcha and Creatine ingredient cards. Science keeps its compact illustrated CTA and evidence timeline.

### Science tablet hero width

The stacked Science hero media has an explicit full width. Its 70svh height cap can no longer shrink the automatic width through the 5:4 aspect ratio on short tablet screens. The regression sweep checks portrait and landscape phone, tablet and desktop sizes, including 768×600 and 900×600.

The shop collection introduction breaks after “From your first sip to your everyday essentials.” so “Explore matcha…” starts on its own line while remaining free to wrap on smaller screens.

### Flat study carousel

The homepage research cards stay flat while preserving centred looping, 900ms arrow transitions, native swipe/keyboard controls, active-card CTA and 4.5-second autoplay. A viewport-based card height capped at 420px and tighter section spacing keep the carousel and arrows together on common desktop/tablet screens. Reduced motion still steps instantly without autoplay.

### Photo clarity

Large photographs use native-width responsive candidates at quality 90. Cropped cards advertise the full raster width behind the crop (including 6% hover zoom), so high-density screens can select sufficient detail. The purchase campaign uses the existing high-resolution track photograph instead of stretching the 1024px car photo. Original source detail remains the limit; the runner image intentionally contains motion blur.

Run `npm run test:images` with the preview server running to check encoded image resolution against rendered crops on 2× mobile and desktop screens. Browser checks accept `CHROME_PATH` when using an installed Chromium executable.


## Setup, run, build

Requires Node 20 or later (tested on Node 26).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # astro check (types) + static build into dist/
npm run preview    # serves dist/ on http://localhost:4330
```

Automated checks run against the preview server and use the locally installed Google Chrome through `playwright-core`:

```bash
npm run preview &        # in another terminal
npm run test:e2e         # 89 interaction checks; writes screenshots to docs/screenshots
npm run test:overflow    # horizontal-overflow sweep: 360 → 3440px on every route
```

`dist/` is plain static HTML, CSS, JS and images, so any static host will serve it. Each push to `main` redeploys the preview through `.github/workflows/deploy.yml`, which builds for `https://makodaily.com` with `BASE_PATH=/`. Internal links go through `url()` in `src/lib/url.ts`, so they work both at the root and under a sub-path. `public/_redirects` sends `/shop/*` to `/shop` on Netlify and Cloudflare Pages. A small set of known legacy slugs is also prerendered as redirects in `src/pages/shop/[product].astro`.

## Structure

```text
src/
  layouts/SiteLayout.astro      shared <head>, header, footer, offer modal
  pages/index.astro             homepage (section order follows the brief)
  pages/why-mako.astro          daily-ritual brand story
  pages/science.astro           ingredient guides, evidence timeline and FAQ
  pages/shop/index.astro        six distinct demo products with search and pagination (ShopCard.astro); the title stays on one line at every width
  pages/shop/mako-daily-5g.astro product page: bounded gallery + scrollable panel; ?supply=<slug> preselects a supply
  pages/shop/[product].astro    five additional product pages plus original legacy redirects
  pages/cart.astro, checkout.astro
  components/                   Header, Footer, Approach, OfferModal, Hero, PressStrip, Ritual,
                                BenefitCard, WinningSide, StudyCarousel, CarouselControls,
                                Ingredients, AthleteCampaign, CommunityMarquee, ProductCampaign,
                                ScienceStories, FAQ, ProductGallery, PurchaseOptions, Cart, Icon
  data/content.ts               ALL page copy, with placeholder flags
  data/products.ts              demo catalogue (supplies, prices, labels)
  data/images.ts                image registry
  lib/cart.ts                   bag storage: validation, clamping, storage fallback
  lib/commerce.ts               catalogue / cart / checkout adapters (future Shopify boundary)
  scripts/carousel.ts           eased step carousel
  scripts/marquee.ts            continuous marquee (press strip, community row)
  scripts/confetti.ts           brand confetti
  styles/tokens.css, global.css
  assets/mako, assets/icons     local images (see ASSETS.md)
public/fonts/                   self-hosted variable fonts
tests/                          e2e + overflow scripts
docs/screenshots/               representative captures
assets-src/originals/           untrimmed originals of processed images
```

Pages ship no framework runtime. All interactivity is small vanilla TypeScript modules: about 12 KB of bundled JS shared across pages, plus about 4 KB inline per page, all before gzip. I didn't use React, because none of the islands needed it.

## Behaviour notes

- **Buttons** scale to 1.04 over 220ms with ease-out. They use `transform` only, so layout never shifts. Full-width buttons sit at 94% width with a 3% inset, and the product panel has internal padding, so a scaled button never touches a clipping edge. A test checks this.
- **Image cards** (ritual, study, community, science) zoom only the image layer, to 1.06 over 650ms, inside a fixed clipped frame. Text overlays sit in the same hover target, so the zoom holds while the pointer is over the text.
- **Winning side:** the transparent cutout sits on a background that eases from white to lime (450ms) on hover. The model's head has headroom at every width.
- **Hero:** on desktop the hero follows the 4095×2267 source photo's proportions. Its height is capped by the viewport on wide, short screens, and the crop is anchored high so the head always stays in view. The copy is tied to the left gutter and to the sky area, so it never collides with the model. At 900px and below there is a deliberate portrait crop: the header joins the page flow, the photo is framed on the face and tub, and the copy sits on a sky-blue panel below.
- **Hero film:** a 16s muted, looping, inline video (`public/video/hero-athlete.mp4`, 1080p, 6.8 MB) plays over the still photo, which stays as poster and fallback. The film doesn't play with reduced motion, with Save-Data on, without JS, or if autoplay is refused, so the still is shown instead. The film pauses while off-screen. On the side-by-side layout the film is scaled 1.16× from its top-left corner, because it frames the athlete further left than the still did.
- **Hero entrance** (modelled on hellotushy.com): once the still has decoded and the film is playing (it waits up to 1.2s), the media fades in while settling from scale 1.1 to 1 (1.2s, `cubic-bezier(.33,0,0,1)`). The headline, body and buttons then rise 20px and fade in over 0.7s, starting at 250, 360 and 470ms. If the film starts later, it crossfades over the still. The hidden state applies only when an inline script in `<head>` adds `html.do-anim` before first paint, so without JS or with reduced motion the hero is visible straight away. A 2.5s fallback reveals it in any case.
- **Press strip** (modelled on moremud.co): logos and quotes drift left continuously at 110px/s, with soft-faded edges. It uses the same engine as the community marquee (`src/scripts/marquee.ts`), so the copies are `aria-hidden`/`inert`, it pauses on hover, focus or off-screen and never starts with reduced motion. Without JS the row scrolls sideways.
- **Product page (≥1024px):** a bounded row sized to the viewport. The gallery stays in place while the purchase panel scrolls inside its own region, which is focusable, has a visible thin scrollbar, edge fades and a "Scroll for more" hint. The thumbnail strip is never cropped. Below 1024px the columns stack and the page scrolls normally, with no nested scroller.
- **Gallery:** arrows, thumbnails and the arrow keys share one active index, and slides crossfade over about 950ms. All stills load eagerly. Inactive slides are `aria-hidden` and ignore the pointer. Dragging nudges the current still, which springs back.
- **Carousels:** the next and previous buttons move one card with a 650ms eased scroll. Scroll-snap is suspended during the animation, which always lands exactly on a snap point, so there is no final jump. Touch, trackpad and arrow keys all work. A user gesture cancels the animation.
- **Community marquee:** scrolls at 100px/s using `requestAnimationFrame`. Enough copies of the cards are added to cover the viewport plus one set, so there is never a visible jump. Copies are `aria-hidden` and `inert`. Hover, keyboard focus, being off-screen and a hidden tab each pause it automatically. Without JavaScript or with reduced motion the row is simply scrollable.
- **Offer modal:** first-time homepage visitors see the offer after eight seconds in a visible tab. Opening it records `mako-offer-seen-v1` in localStorage (sessionStorage fallback); returning visitors and customers with a completed demo order are not interrupted. Shop/cart/checkout never open it automatically. The announcement link always reopens it and falls back to `/shop` without JS. Products drop in once per opening, with no falling motion under reduced motion. The dialog makes the background inert, traps focus, closes with Escape, ✕, No thanks or the backdrop, and returns focus to the trigger. Clearing browser storage resets first-visit detection; this is browser-based, not an account system. The CTA opens the demo shop; it does not apply a real discount.
- **FAQs:** native `<details>`/`<summary>` (so they work without JS), with smooth height animation added on top.
- **Reduced motion:** the hero shows the still photo without its entrance, the press strip and community row are plain scrollers, and the smooth scroll, section entrances, the footer marquee, grass wind, leaves, study autoplay, product card changes, athlete scroll scene, icon motion, confetti and button and card scaling are off. Carousels jump instantly. All content and controls remain usable.
- Off-screen footer animations pause, and every loop and timer is cancelled on `pagehide`.

### Why Mako hero

The Why Mako hero follows the home hero: a full-bleed photo with the copy on the left, a forest scrim for legibility, the overlay header on top (with the Why Mako tab in lime), and the same entrance (the photo settles from a slight zoom and the copy rises in). On phones the photo sits under the header and the copy follows on a forest panel. The page uses the overlay header without the offer popup (`offer={false}` on `SiteLayout`).

The photo is `whyImages.heroWide` in `images.ts`. It is a stand-in (the footer tea field, only 1534px wide) until the generated hero image arrives. To swap it, add the new file to `src/assets/mako/why/`, change that one import and rewrite `heroWideAlt` in `content.ts`. The image should be landscape, at least 2880px wide (about 16:9), with the subject on the right and calm space on the left for the copy.

### Why Mako everyday moments

The "For the everyday in every athlete." section (`WhyMoments.astro`) is centred, like the Capacities "Organize" section: a kicker, the heading and an intro, over three tinted cards. Each card has its title, a supporting line and its photo as a tilted window, with the moment's icon on a lime chip. The kicker, intro and card lines are marked PLACEHOLDER in `content.ts`.

Behind the cards, `scripts/ascii-matcha.ts` draws a pond of matcha shapes made of letters, an idea taken from the "Koi Made of Letters" ASCII animation:
- tinted tiles carry characters from ` .:+xX%Z#` by how solid the shape is;
- the shapes are chawan bowls with a frothy top, chasen whisks, leaves and the three-leaf sprig from the logo;
- they drift on gentle curves behind the cards, show through the gaps and edges, and move aside for the pointer;
- the pond fades out at its edges, and the animation runs only while the section is on screen.

With reduced motion it draws one still frame. Without JS nothing is drawn.

### Why Mako milk background

The ritual timeline and everyday moments share a plain light milk background (`--cream`). The grid lines and their entrance animation are removed; the scroll-driven timeline remains.

### Why Mako daily ritual steps

"A little moment. Every day." (`WhySteps.astro`) shows its three steps as upright cards in a row (after the "Meet our team" cards). Each card is a flat brand colour (lime, forest, olive) with the step's title top-left, its number (01–03) top-right, the step's line in small capitals, "Mako daily ritual" running up the left edge, and its photo (`stepImages` in `images.ts`) in a four-petal clover shape at the foot. The photo sits in the flow, so the card grows rather than covering the text. Two hand-drawn loops sit at the corners of the row. Hovering a card lifts it slightly (transform only), and its photo zooms on its own layer. With reduced motion there are no transitions. On phones and tablets the cards stack.

### Heading line heights

Display headings share two tokens in `tokens.css`: `--lh-title` (0.95) for page titles and campaign headlines, and `--lh-heading` (1) for section headings. Change them there rather than per component.

### Why Mako ritual timeline

The "Small habits. Your kind of progress." section (`RitualTimeline.astro`, `scripts/ritual-timeline.ts`) follows the daytwo.app pattern, in matcha colours:
- the heading stays pinned on the left while the three steps scroll on the right;
- a rail runs down the steps and fills as you scroll, with its tip two thirds of the way down the screen;
- a cream, lime and green streak rides the tip;
- each step's marker is the leaf emblem from the Mako logo (`logo-leaf.svg`), which pops and sends out two ripples as the tip passes it and resets when you scroll back up;
- each step has a photo framed as a window over a lime field: the matcha scoop, the kitchen moment and the track.

Without JS, or with reduced motion, the rail shows full and still.

### Section entrances (every page)

`scripts/reveal.ts`, loaded by `SiteLayout`, gives every section an Episode-style entrance: headings, copy, cards and controls fade in while rising 48px over 1.1s (`cubic-bezier(0.16, 1, 0.3, 1)`, expo out), 80ms apart when several arrive together (capped at 6 steps, so a fast scroll never queues a long wait). Content on screen at load plays it straight away; the home hero keeps its own entrance. The list of what rises is `REVEAL` at the top of the script; add a selector there for new sections. Classes are removed once an element has arrived, so hover scaling remains untouched. Keyboard focus shows an element at once. Without JS or with reduced motion nothing is hidden.

### Smooth scroll (home page)

`scripts/smooth.ts` uses Lenis (`lerp` 0.09) with GSAP ScrollTrigger, set up like the Episode site. Bands open to full width and panels grow in. It is off with reduced motion. Touch screens keep native scrolling.

### Ambient motion (Figma round 2)

- `scripts/motion.ts` sets `data-playing` on every `[data-motion]` section. It is "true" only when motion is allowed, on screen and the tab is visible. The homepage film has a pause/play button; other moving sections keep their hover/focus pause behavior.
- **Study cards** (`scripts/skew-carousel.ts`) sit in a centred, endless loop. The centred card is the active one and is the only card showing **Get started**. All cards face forward and remain flat as they slide. The row steps on its own every 4.5s; hover, keyboard focus and recent interaction hold it. Arrows, swipe, trackpad and arrow keys still work. With reduced motion there is no autoplay, and arrow steps are instant. Without JS it is a plain scroller and the featured card keeps its button.
- **Ingredients leaves** flap. **Footer grass** is moved by a WebGL wind (`scripts/grass.ts`); the photo is the fallback.
- **Athlete section** opens from a small frame to full screen while scrolling, using the original stable photograph. There is no video or idle pan/zoom.
- **Product card** changes product and colour every 3.6s. Only the first card has a price and stars (both placeholders).
- **Mako Approach** cells fill with liquid on hover; on touch, the cell in the middle of the screen fills.

## Demo commerce

| Supply | Card shows | Added to bag | Slug |
| --- | --- | --- | --- |
| 90-day (default) | $89/mo · $267 billed every 90 days · $2.97/serving | $267 | `daily-5g-90` |
| 30-day | $99/mo · $99 billed every 30 days · $3.30/serving | $99 | `daily-5g-30` |
| One-time | $116 + $8 shipping | $124 | `daily-5g-once` |

- Storage stays compatible with the Framer build: `mako-demo-cart-v1` holds an array of `{ name, slug, price (USD dollars), quantity }`, and `mako-first-demo-order-complete` is set to `'1'`. Prices remain in dollars, so no conversion to cents was needed.
- Stored data is validated: bad entries are dropped, quantities are clamped to whole numbers from 1 to 99, and known products always use the catalogue price. Malformed JSON shows as an empty bag. If storage is blocked (private mode, disabled site data) the bag falls back to memory. All of this is covered by tests.
- Supply labels come from product data, which fixes the old hardcoded "30 servings" on the 90-day line.
- The bag and checkout show a "Loading…" state until storage has been read, so the empty state never flashes.
- The first completed demo order in a browser gets a congratulations message, brand confetti (about 4.8s) and a dismissible toast that closes itself after about 6.5s. Later orders get a plain thank-you. This is tracked per browser, not per customer.
- For a future Shopify store, `src/lib/commerce.ts` defines `CatalogAdapter`, `CartAdapter` and `CheckoutAdapter`, and only the demo versions are implemented. Real subscriptions must use Shopify selling plans. No Shopify credentials were requested or used.

## Verification run (2026‑11‑30)

- `astro check`: 0 errors, 0 warnings. The static build completes: 12 pages, about 7 MB in total, including all responsive image variants.
- No horizontal overflow on `/`, `/shop`, `/shop/mako-daily-5g`, `/cart` or `/checkout` at 360, 390, 768, 1024, 1280, 1440, 1920, 2560 and 3440px.
- The e2e suite passes 89 of 89 checks, covering:
  - the full demo flow: 90-day add → bag image, quantity and subtotal → checkout → congratulations, confetti and toast → empty bag
  - the second order showing no celebration
  - quantity clamping, invalid stored data, blocked storage
  - the modal's focus trap, Escape and focus return
  - FAQ open and close
  - carousel easing and snap landing
  - marquee speed and hover pause
  - card zoom confined to the image, button scale, the winning-side lime background
  - the product panel scrolling while the gallery stays fixed, thumbnail visibility, button clearance
  - gallery crossfade and accessibility state
  - phone layout without a nested scroller
  - the hero entrance: hidden until the photo decodes, timing, settled state, failure fallback
  - the hero film: playback, reduced motion
  - the press marquee: speed, inert copies, hover pause
  - reduced motion
  - the legacy redirect
- I checked hero crops visually at 360, 390, 768, 1024, 1180, 1280×720, 1920×1080, 2560×1080 and 3440×1440. Screenshots are in `docs/screenshots/`.

## Substitutions

- **Fonts:** Google Sans Flex and Mona Sans are self-hosted from the same Google Fonts files the live site uses. **Neurial Grotesk** (old cart UI) is commercial and only available as a Framer-hosted asset, so I did not copy it. The bag and checkout use Google Sans Flex instead. Supply a licensed web font if it should return.
- **Hero image:** the live site serves a 1024px hero; I used the 4095px original from Figma.
- **Offer artwork:** the discount badge is the exact vector exported from Figma node `1:1365`; existing local tubs and shaker are layered separately for the falling entrance.
- **Offer shaker:** I used the transparent shaker cutout, rotated, instead of the Figma export, which had a backdrop baked in.

## Copy flagged for approval

These items were carried over verbatim to keep the layout, and each is marked `PLACEHOLDER` in `src/data/content.ts`. **None of them should ship as written.**

1. **Hero body copy** describes a "daily gummy" for bloating, mood and "phases of your cycle", which belongs to a different product.
2. **Press quotes** under the goop, Vogue and The New Yorker logos are about dental floss ("Cocofloss"). They must not run as Mako endorsements, and the use of each outlet's logo needs clearance.
3. **Ingredient detail cards and the athlete campaign** repeat the same sentence twice and reference "AG1 Next Gen", a competitor.
4. **Campaign card:** "Daily Cycle Support, starting from $58.65" conflicts with the product page ($89–$116) and the product name.
5. **"Performance for All Phases"** in the approach grid mentions hormonal fluctuations, which is cycle-product copy.
6. **Announcement:** "Join the 3 million Macha lovers" is an unverified claim with a misspelling ("Macha"). The same misspelling appears in the footer marquee.
7. **Ingredients panel:** "Servings per container: 30" may conflict with the 90-day supply.
8. **Review and trust claims:** "15,000 verified 5-star reviews", "Trusted by 16,000+ athletes", the 5-star rating and the "The 1 Club" rewards are unverified.
9. **Study figures** (10–20%, +11.35 kg, 2–4 lb) need citations to the meta-analyses they come from.
10. **All prices, discounts and offers** (Save 25% / 10%, the $119 comparison price, the $22 gift value, 25% off the first order, $100 in vouchers) are demo content pending merchant review.

## Missing assets and remaining blockers

- **True 360° product view is not implemented.** Only three flat stills exist: the tubs, the shaker and a lifestyle photo. Rotating the tub to its real back label needs either a 3D model (GLB/USDZ) or a full turntable photo sequence (for example 24–36 frames). I have not faked a back label or mirrored the front. The drag interaction is described only as "drag the product to explore".
- **Lifestyle campaign photo** (`campaign-lifestyle-car.png`) is only 1024×612, so it softens on large screens. A higher-resolution original is needed.
- **No blog or science articles exist.** "View all" and "Read Blog Post" link to `#science` for now.
- **No store locator exists.** "Find near you" and "Store Locator" point to the footer (`/#find`). These need a real page or service.
- **Legal pages** (Accessibility, Terms, Privacy) and the Reviews, About and Contact destinations are placeholders.
- **The Figma file has no exports** for some states (hover, focus, empty bag, the confirmation screen), so those follow the live site and the brief.
- **Deployment:** only the GitHub Pages preview exists. No production domain, hosting or payment changes were made, and the Framer project is untouched.

### Homepage visual polish

The navigation hides while scrolling down and appears at rest or when scrolling up, with a transparent background; controls switch to dark text after the hero. The bag icon plays a short sway on hover or keyboard focus (disabled with reduced motion). Hero typography uses tighter leading and a 15% forest tint over the photo/film. The winning-side section uses a lime background with the brand contour from Figma, and the athlete on a wide cream card. Science story cards have frosted glass footers; other card rows retain their image-only zoom on hover and focus.

Browser checks default to Google Chrome. To use another installed Chromium executable, set `CHROME_PATH`, for example `CHROME_PATH=/usr/bin/chromium npm run test:e2e` (also supported by `test:overflow`).

Ritual cards now match the Framer product reveal: hover or keyboard focus replaces the athlete photo with a lime panel, local product image, product copy and Shop now link. Touch screens have a View product button. The image and other card rows keep their existing hover behavior; reduced motion disables the reveal transition.

### Stable athlete photograph

The Athlete obsessed section uses the original local high-resolution photograph again. The pan/zoom MP4 and video control have been removed. The frame still opens to full screen on scroll; the photo does not shake, pan or animate while idle. Reduced motion and no-JS visitors see the plain photo card.

### Shared footer and rotating contour

The winning-side contour rotates on its own layer once every 180 seconds while on screen. It pauses off screen/in a hidden tab and stays still with reduced motion. Footer grass and marquee now initialize their own shared motion state on every route, including shop, bag and checkout. The shared Mako Approach section owns its scroll entrance, so inner pages get the same footer experience without enabling homepage smooth scrolling elsewhere.

The product gallery now uses bounded image boxes and `object-fit: contain` for the shaker and lifestyle photograph so neither asset is cropped by the main stage. Thumbnails retain their compact crops.

### Six-product shop

The catalogue now contains Mako Daily 5G, Iced Matcha Latte, Vanilla Matcha, Strawberry Matcha, Steel Shaker and Daily Ritual Kit. The owner approved these demo names on 2026-12-05. Sample catalogue pricing and concepts are retained in product data and noted on new details; the collection heading omits the sample-text line per owner feedback. The existing bag and checkout wording is preserved. The original Daily 5G still has its three supply options, represented by one catalogue card. Other products use separate one-time supply identifiers and retain distinct thumbnails through bag, checkout and completion.

Search matches product names, categories and short descriptions across the entire collection, ignoring case and accents. Three products appear per page by default; Show 6 reveals all products and hides unnecessary pagination. Search and page-size changes reset the page. Query, page and page size are stored in the URL (`q`, `page`, `perPage`) for refreshes and shared links; invalid pages are clamped. Empty results have a clear-search action. Without JavaScript all six cards remain visible, details remain navigable and product forms retain the bag fallback.

The shop product count sits below the grid beside pagination, and remains visible when showing all six products or zero matches. The top toolbar contains search and a padded page-size selector. The collection heading no longer shows the sample-products line, per owner feedback on 2026-12-05; product data and demo checkout behavior are unchanged.

### Why Mako and Science (2026-12-07)

`/why-mako` tells the daily-ritual story through the existing athlete photography, brand principles and a three-step routine. `/science` introduces matcha and creatine, identifies the existing label amounts, explains the limits of ingredient evidence, links to NCCIH and the 2017 ISSN creatine position stand, and reuses the native FAQ. No new trial outcomes, endorsements or performance percentages were added. New editorial copy is centralised in `content.ts` and should receive the normal merchant copy review before public launch.

Header and Company footer links now open these pages. Homepage science cards link to the relevant ingredient/ritual guide rather than their own carousel; their labels say “Read guide” to match those destinations. The original homepage sections and anchors remain. Both pages reuse the shared footer, buttons, image zoom, cream/forest/lime tokens and local imagery. The closing banner (`BrandPageCTA.astro`, used on Why Mako and Science) is a full-width lime field marked with a dotted grid of small forest squares (after the "Perfect customer experiences" reference), with a big centred heading, its line and two buttons (the page's next step, plus a second outline link). Four photos (`ctaPhotos` in `images.ts`) and three cut-outs sit scattered around the edges, clear of the text: the 3D leaves, whisk and iced drink on Why Mako, and the latte, shaker and tub on Science. On phones and tablets they sit above and below the text. They bob gently only while the banner is on screen (`motion.ts`), and stay still without JavaScript or with reduced motion. Content, ingredient anchors and FAQ remain usable without JavaScript.

Why Mako now has five exclusive editorial concept images (2026-12-11), using the same green, cream and daylight palette. The hero keeps its full-head contain crop; activity cards and story use responsive local images. Homepage and shared footer photography are unchanged. See ASSETS.md for provenance.

The Why Mako principles heading has an explicit two-line break. Its three timeline cards use a local matcha-garden painting around centred, fully contained photos, with equal padding on every side. The existing scroll timeline remains intact.

Why Mako uses its own garden-ritual hero with quiet space behind desktop text and a right-focused mobile crop. Timeline photos now fill the entire inner panel with cover crops, keeping the botanical border and existing scroll interaction.

Why Mako’s closing CTA now uses soft 3D matcha drink, whisk and tea-leaf illustrations around the centred copy. Science retains its current photo objects. The existing on-screen floating motion, hidden-tab pause and reduced-motion fallback are preserved.

### Checkout delivery address

Checkout requires a name, street, city and country before completing a local order; apartment, region, postal code and phone are optional. Native field validation and trimmed-value validation preserve the bag on incomplete submissions. The confirmation shows the address as plain text. Address details stay in memory for that page only, are not written to browser storage and are not sent to a fulfilment service. Commerce remains a local demo. Product detail Add to Bag buttons align with the price; the collection notice is removed.

### Hero position and navigation while scrolling

The homepage hero copy sits at the bottom with 40–72px of breathing room (40px on the stacked mobile layout). With JavaScript, the navigation row hides during downward scrolling and appears after one second of inactivity or when scrolling upward. Pointer interaction or keyboard focus keeps it available; keyboard focus reveals it even at rest. The announcement and header layout space remain stable. Without JavaScript navigation stays visible, and reduced motion removes the fade/slide transition.
### Journal reading pages

Homepage story cards and the Science “A little more behind the scoop” cards open dedicated `/blog/` articles. The entire card is clickable, with a single keyboard link per card. Four articles share a responsive reading layout, original local photography, related reading and the site footer. Content lives in `content.ts`; articles work without JavaScript.

### Journal and hero playback

`/blog` lists all four articles and is linked from the homepage View all and footer Journal link. Homepage and Science reading cards open the matching article; each article links back to the listing. The homepage film has an accessible pause/play icon that remembers a manual pause when leaving and returning to the hero. Reduced-motion and data-saving modes keep the still image and hide the video control.

### Homepage composition and ingredient guides

Desktop hero height follows the viewport with 140px reserved for the beginning of the press strip (520px minimum, 820px maximum). The film is shifted up 24px and the still crop is raised; stacked mobile framing remains unchanged. Secondary interface greens share `--secondary-green` (`#b8d94e`), including former olive campaign/ritual surfaces with forest text for contrast. Homepage ingredient cards use ingredient-specific copy and link directly to the Science page sections. The journal listing and four full articles are included in this update.

The scroll-only navigation row has no backdrop blur; it remains transparent while visible.

### Filling My cart illustration

The header uses an inline Mako shaker illustration in forest, milk and secondary lime. It is labelled “My cart”, retains the exact item-count badge and fills by one sixth per item, capped at six items for the visual only. Quantity changes and removals update the illustration; an empty cart resets it. The accessible label always announces the exact count. Reduced motion removes the fill transition. No artwork or service is loaded remotely.

### Cart row and study spacing

My cart lays out its shaker and label horizontally at the same 40px height as Find near you. The decorative plus is removed; fill and count behavior remain. The study carousel uses shared `--section-space` top padding (32–56px) and taller viewport-based cards up to 500px, with a shorter-screen adjustment so controls stay reachable.

Standard homepage content sections and shared editorial sections now use the same responsive section spacing token; full-bleed campaigns retain their internal composition.

### Updated navigation direction and CTA colour

Navigation is visible at rest, hides during downward scrolling, and reappears after one second idle or immediately on upward scrolling. Pointer/keyboard interaction keeps it available. Default filled CTAs now use the secondary light green, including Winning Side, whose thin forest border distinguishes it from its green background.

### Taller research photography

Study cards now have 100px more height at 1467×756 (576px), with desktop height capped at 640px and smaller-screen height capped at 600px. On short screens the arrows can sit below the first viewport and remain available by scrolling. Flat looping, active-card CTA, autoplay, swipe and reduced-motion navigation are preserved.

Blog story cards reserve consistent title space so their glass-panel dividers align. Mouse clicks no longer leave a card outline; keyboard focus retains a visible ring. My cart uses the shared pill shape.

### Claimed offer and article imagery

Claim your offer opens `/shop?offer=welcome25` and activates a session-only first-order 25% discount. Shop cards show the existing discount sticker overlapping their top edge, original prices and discounted prices. Bag and checkout use the same rounded unit prices; completing an order redeems the offer. Completed first-order visitors cannot claim it again. Blocked storage falls back to page memory. Commerce remains local/demo. Articles reuse ScienceStories for related reading, and their lead images use contain framing. The 5G article uses the existing 2748×4096 scoop-and-tub photograph instead of stretching the 677px source.

### Add-to-bag feedback

Add-to-bag feedback now uses the slide-out bag described below, replacing the earlier toast and thumbnail flight. Inline product feedback is retained only for nonvisual compatibility.

The shop collection uses only the shared bottom-right BagToast for add confirmations. The older centred shop status pill and its timer are removed.

Shared shop product details no longer draw horizontal borders above or below “A closer look”, preventing a divider from touching the Add to bag button.

### Slide-out bag and checkout journey

Adding any product opens a native modal side bag. It supports quantity changes, removal, and switching Mako Daily between the existing subscription supplies and a one-time purchase. The header cart opens the same panel; Escape and backdrop dismiss it and return focus. Reduced motion skips the panel and item entrances. This replaces the add-to-bag toast and thumbnail flight described above.

The optional email in the panel passes to checkout through sessionStorage and is removed immediately on arrival. Checkout requires contact email and delivery details, then shows a separate shipping/address review with an Edit action before confirmation. Delivery details remain in memory and are never saved to browser storage. The first completed order shows a welcome and first-cup tips; later orders show a returning-customer thank-you. A matcha glass fills when the visitor explicitly previews delivery stages. This is labelled as a preview, with no invented ETA, live tracking, payment, shipment or recurring charge. Real fulfilment and billing remain future commerce-adapter work.

### Shop offer pills

Product cards omit category pills. A claimed welcome offer shows a simple forest-green ‘25% off’ pill inside the top-left corner, replacing the decorative discount sticker. Without an active offer, the image has no pill. Existing discounted pricing and first-order eligibility are unchanged.

Checkout uses a required country dropdown with ISO 3166-1 countries/territories and an empty initial choice. Its selected name carries into shipping review and confirmation; the list does not promise shipping availability.

The shop collection, bag and checkout omit The Mako Approach section so the buying flow leads straight to the shared footer. Marketing pages continue to show it.

Shipping review omits the preview-order notice and uses neutral destination-based shipping copy. This copy change does not activate payments or fulfilment.

The confirmation journey uses dotted connectors between its four stages and has no manual stage-switching control or preview wording. The current local adapter stays at Confirmed; it never invents Preparing, On the way or Delivered events. Live fulfilment data must drive those later states when the Shopify order integration is enabled.

Journal lead images use their natural aspect ratio at full article width, avoiding empty side bands while keeping the product uncropped. Related-reading cards center when they fit, with native scrolling retained on smaller screens.
