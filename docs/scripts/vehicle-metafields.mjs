#!/usr/bin/env node
/*
 * Creates the metafield definitions used by templates/collection.vehicle.json.
 * Optionally seeds one collection with the Jeep Wrangler copy from the Figma design.
 *
 * Needs a custom app Admin API token with: write_products, write_content,
 * read_metaobject_definitions (and write_products for seeding).
 *
 *   SHOPIFY_STORE=ml-toys-dev.myshopify.com SHOPIFY_ADMIN_TOKEN=shpat_xxx node docs/scripts/vehicle-metafields.mjs
 *   ... node docs/scripts/vehicle-metafields.mjs --seed=power-wheels-jeep-wrangler
 *   ... node docs/scripts/vehicle-metafields.mjs --dry-run
 *   node docs/scripts/vehicle-metafields.mjs --graphql   (writes docs/graphiql/*.graphql for the GraphiQL app)
 *
 * Safe to re-run: definitions that already exist are skipped.
 */

const STORE = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;
const API_VERSION = '2025-01';
const DRY_RUN = process.argv.includes('--dry-run');
const SEED_HANDLE = (process.argv.find((a) => a.startsWith('--seed=')) || '').split('=')[1];
const GRAPHQL_OUT = process.argv.includes('--graphql');

if (!DRY_RUN && !GRAPHQL_OUT && (!STORE || !TOKEN)) {
  console.error('Set SHOPIFY_STORE and SHOPIFY_ADMIN_TOKEN (or pass --dry-run).');
  process.exit(1);
}

async function gql(query, variables = {}) {
  const res = await fetch(`https://${STORE}/admin/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

const IMAGE = [{ name: 'file_type_options', value: JSON.stringify(['Image']) }];
const SECTIONS = [
  'Hero',
  'Where to Start',
  'Step 1',
  'Step 2',
  'Step 3',
  'Step 4',
  'All Parts',
  'Videos',
  'Vehicle Overview',
  'Helpful Guides',
  'FAQs',
  'Other Vehicles',
];

// Shopify allows 50 pinned definitions per owner type. Eyebrows and step photos rarely change per vehicle,
// so they stay unpinned (still editable under "Show all" / Custom data).
const UNPINNED = /(_eyebrow|^step_\d_image)$/;

// [key, name, type, description, validations?]
function collectionDefinitions(ids) {
  const defs = [
    ['short_name', 'Vehicle · Short name', 'single_line_text_field', 'e.g. "Jeep Wrangler". Used in "Shop All … Parts" and [vehicle] text. Defaults to the collection title.'],
    ['hidden_sections', 'Vehicle · Hide sections', 'list.single_line_text_field', 'Tick sections to hide on this vehicle page. Steps renumber automatically.', [{ name: 'choices', value: JSON.stringify(SECTIONS) }]],
    ['hero_title', 'Hero · Title', 'single_line_text_field', 'Defaults to "[collection] Upgraded Parts".'],
    ['hero_subtitle', 'Hero · Subtitle', 'single_line_text_field', 'Red line under the title.'],
    ['hero_text', 'Hero · Text', 'rich_text_field', 'Defaults to the collection description.'],
    ['hero_image', 'Hero · Vehicle image', 'file_reference', 'Cut-out PNG works best. Defaults to the collection image.', IMAGE],
    ['intro_eyebrow', 'Where to Start · Eyebrow', 'single_line_text_field', ''],
    ['intro_title', 'Where to Start · Title', 'single_line_text_field', ''],
    ['intro_text', 'Where to Start · Text', 'rich_text_field', ''],
  ];
  for (let n = 1; n <= 4; n++) {
    defs.push(
      [`step_${n}_eyebrow`, `Step ${n} · Eyebrow`, 'single_line_text_field', ''],
      [`step_${n}_title`, `Step ${n} · Title`, 'single_line_text_field', ''],
      [`step_${n}_text`, `Step ${n} · Text`, 'rich_text_field', ''],
      [`step_${n}_cards`, `Step ${n} · Product cards`, 'list.product_reference', 'Up to 4 picture cards.'],
      [`step_${n}_products`, `Step ${n} · Product list`, 'list.product_reference', 'Linked list; name and short description come from each product.'],
      [`step_${n}_collections`, `Step ${n} · Collection list`, 'list.collection_reference', 'Linked list shown above the products.'],
      [`step_${n}_note`, `Step ${n} · Callout note`, 'rich_text_field', ''],
      [`step_${n}_image`, `Step ${n} · Background photo`, 'file_reference', 'Shown faded behind the step.', IMAGE],
    );
  }
  defs.push(
    ['parts_eyebrow', 'All Parts · Eyebrow', 'single_line_text_field', ''],
    ['parts_title', 'All Parts · Title', 'single_line_text_field', ''],
    ['parts_text', 'All Parts · Text', 'rich_text_field', ''],
    ['parts_image', 'All Parts · Divider vehicle image', 'file_reference', 'Cut-out PNG that sits over the tire tracks.', IMAGE],
    ['videos_title', 'Videos · Title', 'single_line_text_field', ''],
    ['overview_title', 'Overview · Title', 'single_line_text_field', ''],
    ['overview_text', 'Overview · Text', 'rich_text_field', 'The section only shows when this or the specs are filled.'],
    ['overview_themes', 'Overview · Themes', 'list.single_line_text_field', 'e.g. Hot Wheels, Barbie'],
    ['overview_image', 'Overview · Spec image', 'file_reference', '', IMAGE],
    ['overview_specs', 'Overview · Stock specs', 'list.single_line_text_field', 'One per line as "Label: Value", e.g. "Voltage: 12V".'],
    ['guides_tag', 'Guides · Blog tag', 'single_line_text_field', 'Shows the 3 newest articles with this tag.'],
    ['faq_title', 'FAQs · Title', 'single_line_text_field', 'Defaults to "[collection] FAQs".'],
    ['related_vehicles', 'Other vehicles', 'list.collection_reference', 'Vehicle collections to link at the bottom of the page.'],
  );
  if (ids.howTo) {
    defs.splice(defs.findIndex((d) => d[0] === 'videos_title') + 1, 0, [
      'videos', 'Videos · Videos', 'list.metaobject_reference', 'How-to entries (YouTube URL, title, thumbnail, description).',
      [{ name: 'metaobject_definition_id', value: ids.howTo }],
    ]);
  }
  if (ids.faq) {
    defs.splice(defs.findIndex((d) => d[0] === 'faq_title') + 1, 0, [
      'faqs', 'FAQs · Questions', 'list.metaobject_reference', 'Same FAQ entries used on product pages.',
      [{ name: 'metaobject_definition_id', value: ids.faq }],
    ]);
  }
  return defs.map(([key, name, type, description, validations = []]) => ({
    ownerType: 'COLLECTION', namespace: 'vehicle', key, name, type, description, validations, pin: !UNPINNED.test(key),
  }));
}

const OTHER_DEFINITIONS = [
  { ownerType: 'PRODUCT', namespace: 'custom', key: 'short_description', name: 'Short description', type: 'multi_line_text_field', description: 'One or two sentences for vehicle page link lists.', pin: true },
  { ownerType: 'PRODUCT', namespace: 'custom', key: 'card_label', name: 'Card label', type: 'single_line_text_field', description: 'Small tag on vehicle page cards, e.g. "Combo kit". Defaults to the product type.', pin: true },
  { ownerType: 'COLLECTION', namespace: 'custom', key: 'short_description', name: 'Short description', type: 'multi_line_text_field', description: 'One line for vehicle page link lists.', pin: true },
  { ownerType: 'ARTICLE', namespace: 'custom', key: 'card_label', name: 'Card label', type: 'single_line_text_field', description: 'Small tag on guide cards, e.g. "How-to".', pin: true },
];

async function metaobjectIds() {
  // The how_to and FAQ metaobjects are already referenced by product metafields custom.how_tos / custom.faqs.
  const data = await gql(`{
    metafieldDefinitions(first: 100, ownerType: PRODUCT, namespace: "custom") {
      nodes { key validations { name value } }
    }
  }`);
  const find = (key) => data.metafieldDefinitions.nodes
    .find((d) => d.key === key)?.validations.find((v) => v.name === 'metaobject_definition_id')?.value;
  return { howTo: find('how_tos'), faq: find('faqs') };
}

async function createDefinition(def) {
  const data = await gql(
    `mutation($definition: MetafieldDefinitionInput!) {
      metafieldDefinitionCreate(definition: $definition) {
        createdDefinition { id }
        userErrors { field message code }
      }
    }`,
    { definition: def },
  );
  const errors = data.metafieldDefinitionCreate.userErrors;
  if (errors.length === 0) return 'created';
  if (errors.some((e) => e.code === 'TAKEN')) return 'exists';
  throw new Error(`${def.ownerType} ${def.namespace}.${def.key}: ${JSON.stringify(errors)}`);
}

// ── Seed copy (Jeep Wrangler, from the Figma design) ──
const richText = (...paragraphs) => JSON.stringify({
  type: 'root',
  children: paragraphs.map((p) => ({ type: 'paragraph', children: [{ type: 'text', value: p }] })),
});
const SEED = [
  ['short_name', 'single_line_text_field', 'Jeep Wrangler'],
  ['hero_text', 'rich_text_field', richText('The Power Wheels Jeep Wrangler is one of the easiest ride-ons to fix and upgrade. Give it longer run time, tougher motors and gearboxes, lights, or more speed, and find the stock parts to repair anything that breaks.')],
  ['intro_text', 'rich_text_field', richText("These upgrades are for all Power Wheels Jeep Wranglers that started life as 12 volts and have #7 or 7R gearboxes. Just like the real Jeep, the Power Wheels Wrangler is a great combination on and off-road vehicle. They're really easy to work on and take modifications really well. Here's some of our techs' recommendations based on the happy responses we've had from customers and the budget you've got to work with.")],
  ['step_2_text', 'rich_text_field', richText(
    'A better battery is the simplest way to get more time between charges. The 12v and 18v SLA Combo Kits both include batteries with over 30% more run time than stock, or you can browse battery upgrades on their own.',
    'Thinking about power tool batteries? On a stock Jeep they usually cut run time to less than half and burn up the motors, gears, and switches. The 18-20v Lithium Combo Kit is built to run them safely.',
  )],
  ['parts_text', 'rich_text_field', richText('Every upgrade and replacement part for the Power Wheels Jeep Wrangler. Filter by category, or use the parts diagrams to find a stock part.')],
  ['overview_text', 'rich_text_field', richText(
    'The Power Wheels Jeep Wrangler by Fisher-Price is a two-seat, 12-volt ride-on modeled after the real Jeep, with the grille, roll bar, fenders, and chrome-style wheels. It handles both pavement and grass, and it has come in themes like Hot Wheels, Jurassic Park, and Barbie.',
    "It's also one of the easiest ride-ons to keep running. Replacement parts are widely available, and the Wrangler accepts upgrades for longer run time, stronger motors and gearboxes, lighting, and more speed. A Wrangler can be repaired and refreshed as your kid grows instead of being replaced.",
  )],
  ['overview_themes', 'list.single_line_text_field', JSON.stringify(['Hot Wheels', 'Jurassic Park', 'Barbie'])],
  ['overview_specs', 'list.single_line_text_field', JSON.stringify([
    'Seats: 2', 'Voltage: 12V', 'Forward speeds: 2.5 mph and 5 mph', 'Reverse: 2.5 mph', 'Gearbox: #7 or 7R', 'Surfaces: Pavement and grass',
  ])],
];

async function seed(handle) {
  const data = await gql(`query($q: String!) { collections(first: 1, query: $q) { nodes { id title } } }`, { q: `handle:${handle}` });
  const coll = data.collections.nodes[0];
  if (!coll) throw new Error(`No collection with handle ${handle}`);
  const metafields = SEED.map(([key, type, value]) => ({ ownerId: coll.id, namespace: 'vehicle', key, type, value }));
  const res = await gql(
    `mutation($metafields: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $metafields) { userErrors { field message } } }`,
    { metafields },
  );
  const errors = res.metafieldsSet.userErrors;
  if (errors.length) throw new Error(JSON.stringify(errors));
  console.log(`Seeded ${metafields.length} fields on "${coll.title}". Also set its theme template to "vehicle".`);
}

// ── GraphiQL output: same definitions as literal mutations, one aliased field per definition ──
function gqlLiteral(value) {
  if (Array.isArray(value)) return `[${value.map(gqlLiteral).join(', ')}]`;
  if (value && typeof value === 'object') {
    if (value.$enum) return value.$enum;
    if (value.$var) return value.$var;
    return `{ ${Object.entries(value).map(([k, v]) => `${k}: ${gqlLiteral(v)}`).join(', ')} }`;
  }
  return JSON.stringify(value);
}

async function writeGraphql() {
  const { mkdir, writeFile } = await import('node:fs/promises');
  const { dirname, join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'graphiql');
  await mkdir(outDir, { recursive: true });

  const selection = '{ createdDefinition { id namespace key } userErrors { field message code } }';
  const toInput = (def) => ({
    ...def,
    ownerType: { $enum: def.ownerType },
    validations: (def.validations || []).map((v) =>
      v.value === '$howTo' || v.value === '$faq' ? { name: v.name, value: { $var: v.value } } : v,
    ),
  });
  const mutation = (name, vars, defs) => [
    `mutation ${name}${vars} {`,
    ...defs.map((def) => `  ${def.ownerType.toLowerCase()}_${def.namespace}_${def.key}: metafieldDefinitionCreate(definition: ${gqlLiteral(toInput(def))}) ${selection}`),
    '}',
    '',
  ].join('\n');

  const collectionDefs = collectionDefinitions({ howTo: '$howTo', faq: '$faq' });
  const files = {
    '1-find-metaobject-types.graphql': [
      '# Run first. Copy the two metaobject_definition_id values (how_tos and faqs) into the',
      '# Variables panel for step 2 as {"howTo": "gid://…", "faq": "gid://…"}.',
      '{',
      '  metafieldDefinitions(first: 100, ownerType: PRODUCT, namespace: "custom") {',
      '    nodes { key name type { name } validations { name value } }',
      '  }',
      '}',
      '',
    ].join('\n'),
    '2-create-collection-definitions.graphql':
      '# Creates the vehicle.* collection metafields (pinned in page order). Needs the Variables from step 1.\n' +
      '# Already-existing definitions come back with a TAKEN userError and are left alone.\n' +
      mutation('CreateVehicleDefinitions', '($howTo: String!, $faq: String!)', collectionDefs),
    '3-create-shared-definitions.graphql':
      '# Product and collection "Short description" / "Card label" fields.\n' +
      mutation('CreateSharedDefinitions', '', OTHER_DEFINITIONS.filter((d) => d.ownerType !== 'ARTICLE')),
    '5-optional-article-card-label.graphql':
      '# Optional: "Card label" on blog posts (guide card tags). Needs the content / online store pages write scope.\n' +
      '# Or create it in admin: Settings > Custom data > Blog posts > Add definition, custom.card_label, single line text.\n' +
      mutation('CreateArticleDefinition', '', OTHER_DEFINITIONS.filter((d) => d.ownerType === 'ARTICLE')),
    '4-seed-jeep-wrangler.graphql': [
      '# Optional. Fills one collection with the Jeep Wrangler copy from the design.',
      '# Variables: {"collectionId": "gid://shopify/Collection/123"}  (find it with the query at the bottom)',
      'mutation SeedJeepWrangler($collectionId: ID!) {',
      `  metafieldsSet(metafields: ${gqlLiteral(SEED.map(([key, type, value]) => ({ ownerId: { $var: '$collectionId' }, namespace: 'vehicle', key, type, value })))}) {`,
      '    metafields { key }',
      '    userErrors { field message }',
      '  }',
      '}',
      '',
      '# query FindCollection { collections(first: 5, query: "title:*Wrangler*") { nodes { id title handle } } }',
      '',
    ].join('\n'),
  };
  for (const [name, body] of Object.entries(files)) {
    await writeFile(join(outDir, name), body);
    console.log(`wrote docs/graphiql/${name}`);
  }
}

async function main() {
  if (GRAPHQL_OUT) return writeGraphql();
  const ids = DRY_RUN ? { howTo: 'gid://shopify/MetaobjectDefinition/HOW_TO', faq: 'gid://shopify/MetaobjectDefinition/FAQ' } : await metaobjectIds();
  if (!ids.howTo) console.warn('! No product custom.how_tos definition found: skipping vehicle.videos.');
  if (!ids.faq) console.warn('! No product custom.faqs definition found: skipping vehicle.faqs.');

  const all = [...collectionDefinitions(ids), ...OTHER_DEFINITIONS];
  for (const def of all) {
    if (DRY_RUN) {
      console.log(`${def.ownerType.padEnd(10)} ${def.namespace}.${def.key.padEnd(20)} ${def.type}`);
      continue;
    }
    const result = await createDefinition(def);
    console.log(`${result.padEnd(7)} ${def.ownerType} ${def.namespace}.${def.key}`);
  }
  if (SEED_HANDLE && !DRY_RUN) await seed(SEED_HANDLE);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
