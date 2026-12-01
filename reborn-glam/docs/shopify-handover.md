# Reborn Glam — Shopify theme handover

Theme for https://rebornglam.sg (store `utpmgr-re.myshopify.com`). Dawn 16 base + custom `sections/rg-*`
sections styled by `assets/reborn.css` (+ `assets/reborn-shopify.css` glue). Delivered as a zip:
`node tools/pack-theme.mjs reborn-glam-theme-vNN.zip` → admin: Online Store → Themes → Add theme →
Upload zip → Publish. Validate first with `shopify theme check` (0 errors; ~19 Dawn warnings are normal).

## Version log
- v30 (20 Oct) corporate site complete: Showcase (6 studies, video pop-up), Features (9 articles),
  Team, Services, Contact, logo strips incl. Holistic Way.
- v31 (20 Nov) search results page and wishlist page in the design; heart icon linked.
- v32–v35 (25 Nov) shop rebuilt around the 11 Alexandre Christie × Star Wars watches: bundled banner
  hero (`hero-star-wars.jpg` + phone crop), `rg-product-grid` section, aligned product cards,
  Worn & Loved and newsletter removed from shop/product pages.
- v36 (30 Nov) no placeholder Colour/Size rows on products; wishlist heart off by default (header
  and product page settings); shop pages use the main-site footer (footer setting).
- v37 (1 Dec) responsive pass: the shop banner keeps its own proportions at every width (nothing
  cropped; dark header band under 1100px so the menu icon is off the artwork), Sort by / Filters
  bar fits 390px, tablet toolbar type.
- v38 (1 Dec) phones show the full banner too (client wants the logo and Vader visible); the bundled
  phone crop is no longer used unless a "Phone photo" is chosen in the Shop hero section.

## After every zip upload (do not skip)
1. Edit code → **templates** must list `product.json`, `page.shop.json`, `search.json`,
   `page.wishlist.json`; **sections** must list `rg-product.liquid`, `rg-related-products.liquid`,
   `rg-product-grid.liquid`, `rg-search.liquid`, `rg-wishlist.liquid`. Shopify's zip import has
   silently dropped files twice (v1, v27). If one is missing: right-click the folder → New File →
   exact name → paste the content from the zip.
2. Re-set in the editor (these live in the theme copy): hero video (Home), Showcase hero photo,
   Favicon (Theme settings → Logo).
3. Pages keep their templates (Shop → `shop`, Wishlist → `wishlist`); menus keep their items.

## Admin checklist for the shop
- Watches: 11 products (handles = model codes, tag `watches`, vendor Alexandre Christie), collection
  Watches. Titles shortened to "Death Star Edition", "Darth Vader Edition 47 mm", … (list in chat,
  30 Nov). Inventory: client wants quantity 1 each (Products → bulk edit → Inventory).
- Product photos: padded 1200×1300 versions with the spec wording were supplied (zip, 20 Nov);
  drag onto each product's Media and make them first.
- Shop drawer menu: Navigation → "Shop menu" (Shop, Watches, All products) → Customize → Header →
  Shop drawer menu. Footer menus only matter if the shop footer is switched on.
- Collections: Watches collection image 2880×958 (3:1 crop of the banner was supplied).
- Before taking orders: Settings → Payments, Shipping, Policies, Store details (store name, not
  "My Store"), Online Store → Preferences (title, description, social sharing image).
- Contact form submissions go to Settings → Notifications → Sender email.

## Image sizes
| Slot | Supply (px) |
|---|---|
| Shop banner | 2880 × 1632 (shown whole at every width; phone photo optional) |
| Product photo | 1200 × 1300 (near-square; square photos get padded) |
| Collection banner | 2880 × 958 |
| Showcase / blog photo | 2408 × 1108 |
| News thumbnail | 704 × 612 |
| Category tile (if tiles are used again) | 940 × 1076 |

## Showcase and Features
- Showcase: blog `showcase`; post metafield `custom.video_url` = YouTube / Vimeo / MP4 / photo links
  separated by spaces (slideshow with arrows). Without posts the theme shows the built-in six studies.
- Features: blog `news-updates`; `custom.source_url` opens the original article, `custom.source` = byline.
- Pending client assets: real wording for AIC / CNY / Luxury Coach, higher-res clips, Team banner,
  Live Engagement photo, portrait Showcase banner photo.
