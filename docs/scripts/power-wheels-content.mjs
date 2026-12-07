// node docs/scripts/power-wheels-content.mjs docs/graphiql/10-power-wheels-content.graphql
// Generates docs/graphiql/10-power-wheels-content.graphql: vehicle-page metafields for the
// 13 Power Wheels vehicle collections (Jeep Wrangler is already done in files 7–9).
// Source: live collection pages + /collections/<handle>/products.json on mltoys.com.
import { writeFileSync } from 'node:fs';
const OUT = process.argv[2];

const C = (id) => `gid://shopify/Collection/${id}`;
const P = (id) => `gid://shopify/Product/${id}`;
const t = (value) => ({ type: 'text', value });
const link = (label, url) => ({ type: 'link', url, children: [t(label)] });
const para = (...parts) => ({ type: 'paragraph', children: parts.map((p) => (typeof p === 'string' ? t(p) : p)) });
const rich = (...paras) => JSON.stringify({ type: 'root', children: paras });
const lit = (v) => JSON.stringify(v);
const list = (...ids) => JSON.stringify(ids);
const mf = (ownerId, namespace, key, type, value) =>
  `    { ownerId: ${lit(ownerId)}, namespace: ${lit(namespace)}, key: ${lit(key)}, type: ${lit(type)}, value: ${lit(value)} }`;

// Shared products
const pr = {
  combo12: P('9089515553089'), combo18: P('10348296995137'), lithium: P('9828495589697'),
  combo24: P('10348294177089'), combo24Dune: P('8845232505153'), brm: P('8845223297345'),
  battery18: P('8845174276417'), warningLights: P('8845216678209'),
  conv18: P('8845174341953'), conv24: P('8845174997313'), speedControl: P('8845233389889'),
  f150Stage1: P('8845279691073'), f150Stage3: P('8845288767809'), f150Stage4: P('8845291225409'), f150Stage5: P('8845294240065'),
  escStage1: P('8845279592769'), escStage5: P('8845293617473'),
  tiresJ8472: P('15395908190529'), tiresK8285: P('8845249446209'), tiresJ4394: P('8845242106177'),
  tiresJ4390: P('10072765923649'), tiresB9272: P('9159264764225'), gt3Wheels: P('8845269926209'),
  carCover: P('8845223625025'), headersStacked: P('10293708226881'), headersRow: P('10293663334721'), wheelieBar: P('9956265230657'),
};
const LITHIUM = '/products/18-20-volt-lithium-battery-motor-gearbox-combo-pack';
const BATTERIES = '/collections/power-wheels-upgrade-batteries';
const SPEED_CONTROL = '/products/mltoys-ride-on-speed-brake-control-v2-0';
const TECHS = "Here are some of our techs' recommendations, based on the happy responses we've had from customers and the budget you've got to work with.";
const UPGRADES = 'Give it longer run time, tougher motors and gearboxes, lights, or more speed, and find the stock parts to repair anything that breaks.';

// Vehicle collections
const col = {
  arcticCat: '476260794689', atv: '484649173313', bajaExtreme: '476260565313', bajaTrailster: '478486921537',
  escalade: '476260663617', duneRacer: '478487085377', f150: '476260598081', mustang: '478487249217',
  hotWheels: '476261613889', hurricane: '476260827457', jeep: '476260729153', kfx: '476260696385',
  mcqueen: '478519001409', gt3: '478519132481',
};

const DUNE_INTRO = 'We call it the Dune Racer, but the Baja Extreme, Baja Trailster, Desert Racer, and Hot Wheels Racer are the same vehicle inside. The chassis is durable, good on and off-road, and takes modifications really well, and we have upgrades for every speed and budget. ';
const SPORTS_INTRO = "These cars are all about speed. The Lightning McQueen and Porsche GT3 can be the fastest single-seat ride-ons, and the Mustang the fastest two-seater. They're built for the street, so for yard or off-road use, consider starting with a different vehicle. All three use the same staged kits. ";

const V = [
  {
    key: 'ArcticCat', id: col.arcticCat, short: 'Arctic Cat', tuned: '476259549505',
    lead: "The Power Wheels Arctic Cat is a two-seat utility ride-on with a working truck bed, and it's good on and off-road.",
    intro: [para("The Arctic Cat can go just as fast as any other Power Wheels, it's good on and off-road, and it can carry a payload. " + TECHS)],
    card4: pr.tiresJ8472,
    overview: [
      para("The Power Wheels Arctic Cat by Fisher-Price is a two-seat utility ride-on styled after the real Arctic Cat, with metallic accents, an on-board shovel, and a truck bed with a working tailgate. It has two forward speeds and Power-Lock brakes."),
      para('It can go just as fast as any other Power Wheels and can carry a payload, and it accepts upgrades for longer run time, stronger motors and gearboxes, lighting, and more speed.'),
    ],
    specs: ['Seats: 2', 'Forward speeds: 2', 'Brakes: Power-Lock', 'Surfaces: On and off-road', 'Extras: Shovel and truck bed with tailgate'],
    related: [col.f150, col.hurricane, col.jeep, col.escalade],
  },
  {
    key: 'Atv', id: col.atv, short: 'ATV', tuned: '484908466497',
    lead: 'The Power Wheels ATV is built for backyard off-road fun, with a parent-controlled high-speed lockout and Power-Lock brakes.',
    intro: [para('These upgrades are for Power Wheels quads that started life as 12 volts, not including the Kawasaki KFX and Brute Force (see the ', link('Kawasaki KFX page', '/collections/power-wheels-quads'), '). If a product asks, ATVs have hollow axles. ' + TECHS)],
    card4: pr.carCover,
    overview: [
      para('The Power Wheels Racing ATV is a sporty quad built for off-road adventures. Stock, it reaches 6 mph forward and 3 mph in reverse, with a parent-controlled high-speed lockout and Power-Lock brakes.'),
      para("It's a different vehicle from the Kawasaki KFX and Brute Force quads, so check you're on the right page before you order."),
    ],
    specs: ['Voltage: 12V', 'Top speed: 6 mph forward, 3 mph reverse', 'High-speed lockout: Yes', 'Brakes: Power-Lock', 'Axles: Hollow'],
    related: [col.kfx, col.duneRacer, col.arcticCat, col.jeep],
  },
  {
    key: 'BajaExtreme', id: col.bajaExtreme, short: 'Baja Extreme', tuned: '478535221569', dune: true,
    lead: 'The Power Wheels Baja Extreme is built on the same durable chassis as the Dune Racer, and it takes upgrades really well.',
    intro: [para(DUNE_INTRO + TECHS)],
    card4: pr.tiresK8285,
    overview: [
      para('The Power Wheels Baja Extreme by Fisher-Price fits two riders and has a light bar, a sturdy steel frame, rugged tires, and metal side bars. It drives on hard surfaces and grass and has two speeds.'),
      para("Inside, it's the same vehicle as the Dune Racer, so it shares the same durable chassis and the same upgrades."),
    ],
    specs: ['Seats: 2', 'Speeds: 2', 'Frame: Steel', 'Surfaces: Hard surfaces and grass', 'Same inside as: Dune Racer'],
    related: [col.duneRacer, col.bajaTrailster, col.hotWheels, col.jeep],
  },
  {
    key: 'BajaTrailster', id: col.bajaTrailster, short: 'Baja Trailster', tuned: '478535287105', dune: true,
    lead: 'The Power Wheels Baja Trailster is built on the same durable chassis as the Dune Racer, and it takes upgrades really well.',
    intro: [para(DUNE_INTRO + TECHS)],
    card4: pr.tiresJ8472,
    overview: [
      para('The Power Wheels Baja Trailster by Fisher-Price fits two riders and has a mounted light bar, a sturdy steel frame, rugged tires, and metal side bars. It drives on hard surfaces and grass and has two speeds.'),
      para("Inside, it's the same vehicle as the Dune Racer, so it shares the same durable chassis and the same upgrades."),
    ],
    specs: ['Seats: 2', 'Speeds: 2', 'Frame: Steel', 'Surfaces: Hard surfaces and grass', 'Same inside as: Dune Racer'],
    related: [col.duneRacer, col.bajaExtreme, col.hotWheels, col.jeep],
  },
  {
    key: 'Escalade', id: col.escalade, short: 'Cadillac Escalade', tuned: null,
    lead: "The Power Wheels Cadillac Escalade is one of the toughest ride-ons around, and it's popular for demolition derbies.",
    intro: [para("The Escalade shares its electrical and gearing system with the old Power Wheels Grave Digger (not the 24v Bravo model). Both are popular for demolition derbies because they're so hard to break. " + TECHS)],
    card4: pr.headersStacked,
    step3Products: [pr.escStage1, pr.escStage5, pr.brm],
    overview: [
      para('The Power Wheels Cadillac Escalade is a two-seat ride-on with a detailed dash, a real FM radio, a digital clock, and a pretend CD player, finished with chrome-style wheels.'),
      para('It shares its electrical and gearing system with the old Power Wheels Grave Digger, and both are popular for demolition derbies because they hold up so well.'),
    ],
    specs: ['Seats: 2', 'Extras: FM radio, digital clock, pretend CD player', 'Shares drivetrain with: Power Wheels Grave Digger (not the 24v Bravo)'],
    related: [col.f150, col.hurricane, col.jeep, col.arcticCat],
  },
  {
    key: 'DuneRacer', id: col.duneRacer, short: 'Dune Racer', tuned: '476260368705', dune: true,
    lead: "The Power Wheels Dune Racer has a durable steel-frame chassis that's good on and off-road and takes upgrades really well.",
    intro: [para(DUNE_INTRO + TECHS)],
    card4: pr.tiresK8285,
    overview: [
      para('The Power Wheels Dune Racer by Fisher-Price fits two riders and has a sturdy steel frame, rugged tires, and metal side bars. It drives on hard surfaces and grass and has two speeds.'),
      para('The Baja Extreme, Baja Trailster, Desert Racer, and Hot Wheels Racer are the same vehicle inside, so they all share this chassis and the same upgrades.'),
    ],
    specs: ['Seats: 2', 'Speeds: 2', 'Frame: Steel', 'Surfaces: Hard surfaces and grass'],
    related: [col.bajaExtreme, col.bajaTrailster, col.hotWheels, col.jeep],
  },
  {
    key: 'F150', id: col.f150, short: 'Ford F-150', tuned: '476259647809', f150: true,
    lead: 'The Power Wheels Ford F-150, F-150 Extreme, and F-150 Raptor are durable off-road trucks that take upgrades really well.',
    intro: [para('These upgrades are for all Power Wheels F-150s that started life as 2-passenger, 12-volt trucks, including the F-150 Extreme and F-150 Raptor. Their aggressive tires are great off-road and bumpy on pavement. ' + TECHS)],
    card4: pr.tiresK8285,
    overview: [
      para('The Power Wheels Ford F-150, F-150 Extreme, and F-150 Raptor are two-seat, 12-volt trucks with aggressive tires that are great for off-roading, though bumpy on pavement.'),
      para("They take modifications really well, they're very durable, and they're popular for competition racing and demolition derbies."),
    ],
    specs: ['Seats: 2', 'Voltage: 12V', 'Models: F-150, F-150 Extreme, F-150 Raptor', 'Surfaces: Best off-road'],
    related: [col.hurricane, col.jeep, col.arcticCat, col.escalade],
  },
  {
    key: 'Mustang', id: col.mustang, short: 'Ford Mustang', tuned: '478535156033',
    lead: "The Power Wheels Ford Mustang can be the fastest two-seat Power Wheels, and it's built for the street.",
    intro: [para(SPORTS_INTRO + 'Make sure your Mustang is made by Power Wheels, since other brands make one too. ' + TECHS)],
    card4: pr.tiresJ4390,
    overview: [
      para('The Power Wheels Ford Mustang has realistic styling and chrome badging, dashboard LEDs that flash with the pretend radio, a cup holder, an adjustable seat, and a battery charge indicator.'),
      para("Mustangs are all about speed and can be the fastest two-seat Power Wheels. They're built for the street, so for yard or off-road use, consider a different vehicle before investing in upgrades."),
    ],
    specs: ['Seats: 2', 'Surfaces: Pavement', 'Extras: Pretend radio with LED dash, cup holder, charge indicator'],
    related: [col.gt3, col.mcqueen, col.jeep, col.f150],
  },
  {
    key: 'HotWheelsRacer', id: col.hotWheels, short: 'Hot Wheels Racer', tuned: '476261581121', dune: true,
    lead: "The Power Wheels Hot Wheels Racer is a Dune Racer underneath, so it gets the same durable chassis and the same upgrades.",
    intro: [para(DUNE_INTRO + TECHS)],
    card4: pr.wheelieBar,
    overview: [
      para('The Power Wheels Hot Wheels Racer by Fisher-Price combines a Power Wheels ride-on with Hot Wheels styling and a mounted track, so kids can launch and race their die-cast cars, then hop in and drive.'),
      para("Underneath, it's the same vehicle as the Dune Racer, so it shares the same durable chassis and the same upgrades."),
    ],
    specs: ['Surfaces: On and off-road', 'Extras: Mounted Hot Wheels track', 'Same inside as: Dune Racer'],
    related: [col.duneRacer, col.bajaExtreme, col.bajaTrailster, col.mcqueen],
  },
  {
    key: 'Hurricane', id: col.hurricane, short: 'Jeep Hurricane', tuned: '476259680577',
    lead: 'The Power Wheels Jeep Hurricane has big 16-inch tires and excellent off-road grip.',
    intro: [para("Jeep Hurricanes are one of the most in-demand ride-ons. They look great and grip well off-road, but they're bumpy on pavement, so they're happiest in the dirt. " + TECHS)],
    card4: pr.tiresJ4394,
    overview: [
      para('The Power Wheels Jeep Hurricane is a two-seat, 12-volt ride-on with Ultimate Terrain Traction, large 16-inch tires, a cup holder, a real FM radio, and an adjustable seat.'),
      para("It's one of the most in-demand ride-ons, with a great look and excellent off-road grip. It's bumpy on pavement, so it's happiest in the dirt."),
    ],
    specs: ['Seats: 2', 'Voltage: 12V', 'Tires: 16 in', 'Surfaces: Dirt and grass'],
    related: [col.f150, col.jeep, col.arcticCat, col.duneRacer],
  },
  {
    key: 'Kfx', id: col.kfx, short: 'Kawasaki KFX', tuned: '476260204865',
    lead: 'The Power Wheels Kawasaki KFX is a very capable off-road quad that can handle the tallest young riders.',
    intro: [para("These upgrades are for Power Wheels quads that started life as 12 volts, like the Kawasaki KFX and Brute Force. They're very capable off-road and can handle the tallest young riders. " + TECHS)],
    card4: pr.tiresB9272,
    overview: [
      para('The Power Wheels Kawasaki KFX is a sporty quad built for off-road adventures. Stock, it reaches 6 mph forward and 3 mph in reverse, with a parent-controlled high-speed lockout and Power-Lock brakes.'),
      para('KFX and Brute Force quads are very capable off-road and can handle the tallest young riders.'),
    ],
    specs: ['Voltage: 12V', 'Top speed: 6 mph forward, 3 mph reverse', 'High-speed lockout: Yes', 'Brakes: Power-Lock'],
    related: [col.atv, col.duneRacer, col.arcticCat, col.hurricane],
  },
  {
    key: 'LightningMcQueen', id: col.mcqueen, short: 'Lightning McQueen', tuned: '478535188801',
    lead: "The Power Wheels Lightning McQueen can be one of the fastest single-seat ride-ons, and it's built for the street.",
    intro: [para(SPORTS_INTRO + 'Make sure your McQueen is made by Power Wheels, since other brands make one too. ' + TECHS)],
    card4: pr.headersRow,
    overview: [
      para('The Power Wheels Lightning McQueen brings the Disney Pixar Cars race car to life, with race car sounds and real phrases from the film. It drives on pavement or grass.'),
      para("It can be one of the fastest single-seat ride-ons and is built for the street. Make sure yours is made by Power Wheels, since other brands make one too."),
    ],
    specs: ['Seats: 1', 'Surfaces: Pavement or grass', 'Extras: Race car sounds and phrases from the film'],
    related: [col.gt3, col.mustang, col.hotWheels, col.jeep],
  },
  {
    key: 'PorscheGt3', id: col.gt3, short: 'Porsche GT3', tuned: '478535123265',
    lead: "The Power Wheels Porsche GT3 can be one of the fastest single-seat ride-ons, and it's built for the street.",
    intro: [
      para(SPORTS_INTRO + TECHS),
      para('If your Porsche GT3 is a 6-volt model, add our ', link('Ride-On Speed/Brake Control', SPEED_CONTROL), ' to set up the wiring for two motors and gearboxes.'),
    ],
    card4: pr.gt3Wheels,
    overview: [
      para('The Power Wheels Porsche GT3 has paddle shifters with lights and sounds, turn-by-turn steering sounds, chrome-style wheels, and an adjustable seat. Stock, it runs at 2.5 mph, or up to 5 mph with the high-speed lockout off.'),
      para('It can be one of the fastest single-seat ride-ons and is built for the street. Some GT3s are 6-volt, and those need our Ride-On Speed/Brake Control to wire for two motors and gearboxes.'),
    ],
    specs: ['Seats: 1', 'Voltage: 12V (some 6V)', 'Speeds: 2.5 mph and 5 mph', 'High-speed lockout: Yes'],
    related: [col.mustang, col.mcqueen, col.hotWheels, col.jeep],
  },
];

function fields(v) {
  const full = `Power Wheels ${v.short}`;
  const combo24 = v.dune ? pr.combo24Dune : pr.combo24;
  const f = [
    ['short_name', 'single_line_text_field', v.short],
    ['hero_title', 'single_line_text_field', `${full} Upgraded Parts`],
    ['hero_subtitle', 'single_line_text_field', `How to Make a ${full} Better, Faster, and Last Longer`],
    ['hero_text', 'rich_text_field', rich(para(`${v.lead} ${v.f150 ? UPGRADES.replace('Give it', 'Give yours') : UPGRADES}`))],
    ['intro_text', 'rich_text_field', rich(...v.intro)],
  ];
  if (v.f150) {
    f.push(
      ['step_1_text', 'rich_text_field', rich(
        para('Speed comes from more voltage paired with motors and gearboxes built to handle it. For the F-150, our techs pair a Stage kit with a battery conversion: Stage III with the 18v Conversion is about 60% faster, and Stage IV or V with the 24v Conversion more than doubles the speed.'),
        para('Add the ', link('Ride-On Speed/Brake Control', SPEED_CONTROL), ' for a variable throttle and brake pedal like a real car, and no more wheel spin.'),
      )],
      ['step_1_cards', 'list.product_reference', list(pr.f150Stage4, pr.conv24)],
      ['step_1_products', 'list.product_reference', list(pr.f150Stage1, pr.f150Stage3, pr.conv18, pr.f150Stage4, pr.f150Stage5, pr.conv24, pr.speedControl)],
    );
  } else {
    f.push(
      ['step_1_cards', 'list.product_reference', list(pr.combo12, combo24)],
      ['step_1_products', 'list.product_reference', list(pr.combo12, pr.combo18, pr.lithium, combo24)],
    );
  }
  f.push(
    ['step_2_text', 'rich_text_field', rich(
      para('A better battery is the simplest way to get more time between charges. ',
        ...(v.f150
          ? ['The 18v and 24v Conversions add speed and run time, or you can browse ', link('battery upgrades', BATTERIES), ' on their own.']
          : ['The 12v and 18v SLA Combo Kits both include batteries with over 30% more run time than stock, or you can browse ', link('battery upgrades', BATTERIES), ' on their own.'])),
      para(`Thinking about power tool batteries? On a stock ${v.short} they usually cut run time to less than half and burn up the motors, gears, and switches. The `, link('18-20v Lithium Combo Kit', LITHIUM), ' is built to run them safely.'),
    )],
    ['step_2_cards', 'list.product_reference', list(pr.lithium, pr.battery18)],
    ['step_3_cards', 'list.product_reference', list(v.f150 ? pr.f150Stage1 : pr.combo18, pr.brm)],
  );
  if (v.tuned) f.push(['step_3_collections', 'list.collection_reference', list(C(v.tuned))]);
  f.push(
    ['step_3_products', 'list.product_reference', list(...(v.step3Products || [pr.brm]))],
    ['step_4_cards', 'list.product_reference', list(pr.warningLights, v.card4)],
    ['parts_title', 'single_line_text_field', `All ${full} Parts`],
    ['parts_text', 'rich_text_field', rich(para(`Every upgrade and replacement part for the ${full}. Filter by category, or use the parts diagrams to find a stock part.`))],
    ['videos_title', 'single_line_text_field', `${full} Videos`],
    ['overview_title', 'single_line_text_field', `Thinking About a ${full}?`],
    ['overview_text', 'rich_text_field', rich(...v.overview)],
    ['overview_specs', 'list.single_line_text_field', JSON.stringify(v.specs)],
    ['faq_title', 'single_line_text_field', `${full} FAQs`],
    ['related_vehicles', 'list.collection_reference', list(...v.related.map(C))],
  );
  if (f.length > 25) throw new Error(`${v.key}: ${f.length} fields (max 25 per metafieldsSet)`);
  return f;
}

const RETURN = `) {
    metafields { key namespace owner { ... on Product { handle } ... on Collection { handle } } }
    userErrors { field message code }
  }
}`;

let out = `# Vehicle page content for the Power Wheels vehicle collections (13 of them; the Jeep Wrangler is in files 7–9).
# Inferred from each collection's current page copy and its product list on mltoys.com. IDs are for the live store.
# Run each operation in turn (GraphiQL asks which one when you press Run). No variables needed.
# Safe to re-run: metafieldsSet overwrites. Only the vehicle template reads the vehicle.* fields.
# Run A and B once, then the 13 collection operations in any order.
# Not included (nothing to infer from): videos, FAQs, guides tag, images. Those sections hide until filled.

`;

// A. Product labels/descriptions for products new to vehicle pages (shared by every vehicle page)
const prodFields = [
  [pr.combo24Dune, 'More than double the stock speed, with 775 motors, Phoenix gearboxes, and 24 volts of batteries.', 'Kit'],
  [pr.f150Stage1, 'All-new motors and a 10–15% speed gain. A good fix when a stock motor dies.', 'Stage I'],
  [pr.f150Stage3, 'Pair with the 18v Conversion for about 60% more speed while keeping the durability.', 'Stage III'],
  [pr.f150Stage4, 'Pair with the 24v Conversion to more than double the speed. The most popular F-150 setup.', 'Stage IV'],
  [pr.f150Stage5, 'Our highest top-speed gearing at 24 volts. Single rider, on-road or gravel only.', 'Stage V'],
  [pr.escStage1, 'New motors and gearboxes with a little more speed than stock. A good fix when a stock motor wears out.', 'Stage I'],
  [pr.escStage5, 'Our highest top-speed gearing at 24 volts. Single rider, on-road or gravel only.', 'Stage V'],
  [pr.conv18, 'Takes a 12-volt Power Wheels to 18 volts. Charger included.', 'Battery'],
  [pr.conv24, 'Takes a 12-volt Power Wheels to 24 volts. Charger included.', 'Battery'],
  [pr.speedControl, 'A variable throttle and brake pedal like a real car, and no more wheel spin.', 'Electrical'],
  [pr.tiresJ8472, null, 'Tires'], [pr.tiresK8285, null, 'Tires'], [pr.tiresJ4394, null, 'Tires'],
  [pr.tiresJ4390, null, 'Tires'], [pr.tiresB9272, null, 'Tires'], [pr.gt3Wheels, null, 'Wheels'],
  [pr.carCover, null, 'Cover'], [pr.headersStacked, null, 'Exhaust'], [pr.headersRow, null, 'Exhaust'], [pr.wheelieBar, null, 'Wheelie Bar'],
];
const prodLines = [];
for (const [id, desc, label] of prodFields) {
  if (desc) prodLines.push(mf(id, 'custom', 'short_description', 'multi_line_text_field', desc));
  prodLines.push(mf(id, 'custom', 'card_label', 'single_line_text_field', label));
}
// metafieldsSet takes at most 25 per call
const chunks = [];
for (let i = 0; i < prodLines.length; i += 25) chunks.push(prodLines.slice(i, i + 25));
chunks.forEach((c, i) => {
  out += `# A${i + 1}. Products used on these pages: list descriptions and card tags (shared by every vehicle page)\nmutation PowerWheelsProductLabels${i + 1} {\n  metafieldsSet(metafields: [\n${c.join(',\n')}\n  ]${RETURN}\n\n`;
});

// B. Tuned-kit collections listed in Step 3: one-line descriptions
const tunedLines = V.filter((v) => v.tuned).map((v) =>
  mf(C(v.tuned), 'custom', 'short_description', 'multi_line_text_field', `Stage I through Stage V, from a direct replacement for a stock ${v.short} to our most durable setup for 24 volts.`));
out += `# B. Tuned-kit collections listed in Step 3: one-line descriptions\nmutation PowerWheelsTunedKitDescriptions {\n  metafieldsSet(metafields: [\n${tunedLines.join(',\n')}\n  ]${RETURN}\n\n`;

// C. One operation per vehicle collection
V.forEach((v, i) => {
  const lines = fields(v).map(([k, type, value]) => mf(C(v.id), 'vehicle', k, type, value));
  out += `# C${i + 1}. Power Wheels ${v.short} (Collection ${v.id})\nmutation ${v.key}Content {\n  metafieldsSet(metafields: [\n${lines.join(',\n')}\n  ]${RETURN}\n\n`;
});

// D. Optional: switch the collections to the vehicle template (run when the theme with the template is live)
out += `# D. OPTIONAL, run last and only when ready: sets each collection's theme template to "vehicle".
#    The live storefront uses it as soon as the published theme has templates/collection.vehicle.json.
mutation PowerWheelsUseVehicleTemplate {
${V.map((v) => `  ${v.key.charAt(0).toLowerCase() + v.key.slice(1)}: collectionUpdate(input: { id: ${lit(C(v.id))}, templateSuffix: "vehicle" }) { collection { handle templateSuffix } userErrors { field message } }`).join('\n')}
}
`;

writeFileSync(OUT, out.trimEnd() + '\n');
console.log('ops:', chunks.length + 1 + V.length, 'bytes:', out.length);
