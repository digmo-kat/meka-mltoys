# Vehicle landing page (collection template `vehicle`)

Built from Figma "Product Pages" › PDFv2 (node 45:2205). Template: `templates/collection.vehicle.json`.

## Setup

1. Push the theme, then create the metafield definitions (pinned, in page order):
   ```
   SHOPIFY_STORE=ml-toys-dev.myshopify.com SHOPIFY_ADMIN_TOKEN=shpat_… node docs/scripts/vehicle-metafields.mjs
   ```
   Add `--seed=<collection-handle>` to fill one collection with the Jeep Wrangler copy from the design,
   or `--dry-run` to list what it would create. Token scopes: `write_products`, `write_content`, `read_metaobject_definitions`.
   **Or with the Shopify GraphiQL app** (no token needed): run the files in `docs/graphiql/` in order.
   Regenerate them after changing definitions with `node docs/scripts/vehicle-metafields.mjs --graphql`.
   Files 7–9 fill the Power Wheels Jeep Wranglers collection with the design content (7: titles, step cards/lists,
   product labels and descriptions; 8: FAQs; 9: videos). Copy them for other vehicles and swap the ids.
2. In admin, set each vehicle collection's **Theme template** to `vehicle`.
3. Fill the collection's metafields. Anything left empty falls back to the theme editor content (the design copy).

## How content resolves

`collection metafield (vehicle.*)` → `theme editor setting` → section hides (if nothing to show).

Text settings accept two tokens: `[collection]` = collection title, `[vehicle]` = `vehicle.short_name`
(falls back to the collection title). "Shop All [vehicle] Parts" therefore reads "Shop All Jeep Wrangler Parts".

## Turning sections off per collection

`vehicle.hidden_sections` is one multi-select field: tick any of
Hero, Where to Start, Step 1–4, All Parts, Videos, Vehicle Overview, Helpful Guides, FAQs, Other Vehicles.
Step numbers are assigned to the steps that render, so hiding Step 2 makes Last Longer "02".

## Collection metafields (namespace `vehicle`)

| Area | Keys |
| --- | --- |
| General | `short_name`, `hidden_sections` |
| Hero | `hero_title`, `hero_subtitle`, `hero_text` (defaults to collection description), `hero_image` (defaults to collection image) |
| Where to Start | `intro_eyebrow`, `intro_title`, `intro_text` |
| Step N (1–4) | `step_N_eyebrow`, `step_N_title`, `step_N_text`, `step_N_cards` (products → picture cards), `step_N_products` (products → linked list), `step_N_collections` (collections → linked list), `step_N_note`, `step_N_image` |
| All Parts | `parts_eyebrow`, `parts_title`, `parts_text`, `parts_image` |
| Videos | `videos_title`, `videos` (existing How-to metaobjects; `/shorts/` links render tall) |
| Overview | `overview_title`, `overview_text`, `overview_themes`, `overview_image`, `overview_specs` ("Label: Value" per line) |
| Guides | `guides_tag` (blog tag to pull articles by) |
| FAQs | `faq_title`, `faqs` (existing FAQ metaobjects, same as product pages) |
| Other vehicles | `related_vehicles` |

Also used: product `custom.short_description` (list descriptions), product `custom.card_label` (card tag, defaults to product type),
collection `custom.short_description`, article `custom.card_label`.

## Editor-only design details (apply to every vehicle collection)

- Hero: red diagonal accent, tire tracks, ripped edge, background image
- Steps: intro link, step jump links (built from the steps that show; per-step "Jump link label"),
  per-step ripped paper (edges or a torn strip across the bottom), "tool sketches" decorations,
  background colour, card style, list style
- Parts grid: tire track band, motion swirl, ripped edge
- Videos: ripped edges, background stripes + title flourish
- Guides: misty background, arrow flourish
- FAQ (`sp-faq`): layout, colours, tire track, line sketch, rips

## Sections

`vehicle-hero`, `vehicle-upgrade-steps`, `vehicle-parts` (holds the Searchanise app block), `vehicle-videos`,
`vehicle-overview`, `vehicle-guides`, `sp-faq` (extended: metafield source + split layout), `vehicle-related`.
Shared styles: `assets/vehicle-page.css`. Rips reuse `sp-rip-top.svg` as a CSS mask so one shape can be any colour.
