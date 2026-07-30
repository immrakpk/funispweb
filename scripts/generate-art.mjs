#!/usr/bin/env node

/**
 * FunISP catalog art generator.
 *
 * Produces a five-image SVG suite for every entry in data/games.json, the
 * image-generation prompt manifest, and the shared brand/background artwork.
 * The site has no runtime dependency on Node; this is a design-time utility.
 */

import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(scriptDirectory, "..");
const catalogPath = join(projectRoot, "data", "games.json");
const imagesRoot = join(projectRoot, "images");

const formats = {
  card: { width: 800, height: 1000, file: "card.svg" },
  cover: { width: 800, height: 1200, file: "cover.svg" },
  hero: { width: 1600, height: 900, file: "hero.svg" },
  gallery01: { width: 1600, height: 900, file: "gallery-01.svg" },
  gallery02: { width: 1600, height: 900, file: "gallery-02.svg" }
};

const artSpecs = {
  "neon-drift-protocol": {
    scene: "racer",
    subject: "a razor-low electric racing machine carving through a self-reconfiguring elevated highway",
    setting: "a dense midnight megacity of folding road segments, cyan lane energy, and violet tower haze",
    mood: "velocity, precision, controlled danger",
    keywords: ["cyber racing", "reconfiguring city", "electric cyan", "violet atmosphere"],
    moments: ["the track splitting into three luminous paths around the vehicle", "a close chase through a tunnel assembled from airborne road panels"]
  },
  cairnfall: {
    scene: "mountain",
    subject: "a tiny mountaineer beside a warm stone cairn on a fragmented floating peak",
    setting: "a vast alpine shelf above blue cloud seas, windblown snow and distant suspended mountains",
    mood: "solitude, endurance, fragile warmth",
    keywords: ["alpine survival", "stone cairns", "floating mountain", "amber camp light"],
    moments: ["an expedition crossing a rope line between separated mountain shelves", "a whiteout shelter ringed by carefully stacked glowing cairns"]
  },
  rippleshot: {
    scene: "ripple",
    subject: "a luminous game disc banking across a liquid-light arena and leaving curved wakes",
    setting: "an abstract competitive pool suspended in a dark stadium with concentric wave architecture",
    mood: "clean, kinetic, playful competition",
    keywords: ["liquid physics", "trick shot", "mint glow", "kinetic sports arena"],
    moments: ["two players curving intersecting wake trails around geometric goals", "an overhead view of a precision bank shot multiplying through rippling gates"]
  },
  veilshot: {
    scene: "veil",
    subject: "a hooded archer threading a luminous arrow-line between towers made of shadow",
    setting: "a masked city beneath a living eclipse, narrow roofs and magenta light seams",
    mood: "secretive, elegant, tense",
    keywords: ["shadow archery", "eclipsed city", "light threads", "magenta stealth"],
    moments: ["a glowing thread bridge suspended over a forbidden courtyard", "the archer pinning a giant moving shadow to a bell tower"]
  },
  "signal-orchard": {
    scene: "orchard",
    subject: "an observatory gardener tending plants whose leaves are radio waveforms and tiny constellations",
    setting: "a gentle hilltop orchard around an old signal dish under an emerald-blue night",
    mood: "hopeful, curious, restorative",
    keywords: ["radio garden", "glowing plants", "cozy observatory", "generative music"],
    moments: ["a new signal seed opening into a constellation-shaped flower", "visitors sharing tea while the orchard broadcasts rings into the stars"]
  },
  "last-train-to-helix": {
    scene: "train",
    subject: "a brass-black night train racing along a spiral rail wrapped around a dying world",
    setting: "a curved planetary horizon with a red-gold final sun and impossible elevated track",
    mood: "melancholy momentum, cinematic farewell",
    keywords: ["cosmic night train", "spiral planet", "last sunset", "brass machinery"],
    moments: ["passenger silhouettes lit in twelve windows as the train crosses open space", "the locomotive entering a helix station while the final sunrise collapses"]
  },
  "moonvault-keepers": {
    scene: "moonvault",
    subject: "tiny librarians defending a spherical moon archive as shelves rotate through six gravity directions",
    setting: "a cutaway lunar vault packed with luminous books, ladders, and drifting paper creatures",
    mood: "whimsical urgency, cerebral teamwork",
    keywords: ["lunar library", "rotating gravity", "tower defense", "violet moonlight"],
    moments: ["keepers rotating a whole book chamber to redirect a wave of voidlings", "a defense line assembled from floating shelves on the moon vault ceiling"]
  },
  "static-bloom": {
    scene: "staticBloom",
    subject: "a crystalline flower-city growing outward from a tuned radio waveform",
    setting: "an abstract field of charcoal static, cyan frequency lines, and pink faceted architecture",
    mood: "meditative, precise, synesthetic",
    keywords: ["radio static", "crystal bloom", "waveform architecture", "ambient rhythm"],
    moments: ["a frequency dial isolating one bright rhythm from dense visual noise", "tower-like petals unfolding in synchronized rings around a solved phrase"]
  },
  "ember-circuit": {
    scene: "ember",
    subject: "a compact furnace warrior with a dangerously bright reactor heart and vented limbs",
    setting: "a colossal descending foundry of chains, crucibles, molten channels, and black iron",
    mood: "ferocious, hot, mechanical",
    keywords: ["furnace automaton", "molten foundry", "heat management", "orange action"],
    moments: ["the warrior redirecting reactor heat into a blazing dash through machinery", "a near-meltdown duel on gears above a molten crucible"]
  },
  "echo-harbor": {
    scene: "harbor",
    subject: "a lone lighthouse projecting overlapping memories of a half-submerged village",
    setting: "a blue-green harbor at fog tide with warm windows, tide pools, and ghost shorelines",
    mood: "wistful, quiet, mysterious",
    keywords: ["fog harbor", "memory lighthouse", "submerged village", "coastal mystery"],
    moments: ["a foghorn revealing a vanished street above the water for a few seconds", "the explorer mapping voices reflected in luminous tide pools"]
  },
  "null-garden": {
    scene: "nullGarden",
    subject: "lush impossible plants bending around a perfectly empty black sphere",
    setting: "a geometric research greenhouse where roots, water, and light curve around placed voids",
    mood: "serene, uncanny, intellectually playful",
    keywords: ["impossible botany", "void sphere", "spatial puzzle", "greenhouse geometry"],
    moments: ["roots bridging across three carefully aligned pockets of nothingness", "a pollinator tracing a warped orbit through a newly solved habitat"]
  },
  "glass-titan": {
    scene: "titan",
    subject: "a minute climber ascending the translucent shoulder of a sleeping crystal colossus",
    setting: "a mirror desert filled with prismatic fragments, enormous glass anatomy, and pink-blue refractions",
    mood: "awe, vulnerability, suspended danger",
    keywords: ["crystal giant", "colossal climbing", "mirror desert", "prismatic scale"],
    moments: ["a fracture racing ahead of the climber across the titan's forearm", "the giant's faceted eye opening beneath a web of climbing lines"]
  },
  "tiny-kingdoms-loud-wars": {
    scene: "tinyKingdoms",
    subject: "three miniature toy kingdoms charging across a kitchen table fortress made from cups and cutlery",
    setting: "an oversized domestic battlefield with cardboard castles, bright banners, and tumbling dice",
    mood: "boisterous, tactile, mischievous",
    keywords: ["miniature kingdoms", "tabletop battle", "household fortress", "party strategy"],
    moments: ["a spoon catapult launching a tiny army over a cereal-box castle", "four rulers negotiating around a map moments before the tabletop erupts"]
  },
  "orbit-chef": {
    scene: "orbitChef",
    subject: "a cheerful cook guiding a pan and colorful ingredients through zero-gravity heat rings",
    setting: "a cozy orbital restaurant windowed against a striped gas giant",
    mood: "warm, weightless, inventive",
    keywords: ["zero gravity cooking", "orbital restaurant", "alien cuisine", "cozy space"],
    moments: ["ingredients spiraling between two co-op cooks around a central stove", "alien dinner guests orbiting a tiny kitchen while a dish assembles midair"]
  },
  "threadbound-tactics": {
    scene: "threadbound",
    subject: "storybook champions on a woven tactical grid connected by luminous fate threads",
    setting: "a dark embroidery battlefield surrounded by upright cards and spools of enchanted thread",
    mood: "thoughtful, handcrafted, consequential",
    keywords: ["woven battlefield", "fate threads", "tactical cards", "storybook strategy"],
    moments: ["a single red thread carrying an attack effect through three linked units", "an overhead plan of patterned unit connections across a fabric grid"]
  },
  "ghost-frequency": {
    scene: "ghostFrequency",
    subject: "a midnight radio host mixing spectral waveforms as a translucent caller forms above the console",
    setting: "an abandoned analog studio of glowing dials, vinyl loops, rain-dark windows, and violet air",
    mood: "haunted, intimate, musical",
    keywords: ["pirate radio", "spectral waveform", "analog console", "narrative rhythm"],
    moments: ["a ghost voice resolving from layered record loops over the mixing desk", "the station tower broadcasting a final cyan-violet signal across a sleeping town"]
  },
  "chrome-caravan": {
    scene: "caravan",
    subject: "a linked convoy of modular chrome vehicles crossing magnetic orange dunes",
    setting: "a metallic desert storm where scrap rises into the outline of a pursuing machine predator",
    mood: "resourceful, exposed, relentlessly mobile",
    keywords: ["modular convoy", "magnetic desert", "adaptive machine", "chrome survival"],
    moments: ["engineers transferring a module between vehicles without stopping", "discarded parts levitating behind the convoy to form a many-legged hunter"]
  },
  "mosslight-station": {
    scene: "mosslight",
    subject: "a tiny forest railway station relit by bioluminescent moss and lantern plants",
    setting: "rain-soft tracks under giant ferns, an old signal box, and a warm wooden platform",
    mood: "gentle, nostalgic, welcoming",
    keywords: ["forest railway", "glowing moss", "cozy restoration", "night travelers"],
    moments: ["the first small train arriving beneath a canopy of luminous leaves", "creature passengers planting new moss around a restored signal lever"]
  },
  hexwake: {
    scene: "hexwake",
    subject: "a folded-paper fleet sailing a turquoise hexagonal sea shaped by spell cards",
    setting: "a graphic archipelago of inked waves, gold currents, weather sigils, and sea monsters",
    mood: "strategic, adventurous, tactile",
    keywords: ["hex ocean", "paper ships", "nautical deckbuilder", "magical currents"],
    moments: ["a storm card permanently carving a new current through the hex map", "three paper vessels surrounding a many-tentacled ink creature"]
  },
  "lanterns-of-the-deep": {
    scene: "deep",
    subject: "a tiny submersible following living gold lanterns through monumental drowned ruins",
    setting: "a near-black abyss with teal columns, drifting silt, and the silhouette of a vast gentle creature",
    mood: "sublime, hushed, cautiously hopeful",
    keywords: ["deep sea ruins", "living lanterns", "tiny submarine", "abyssal wonder"],
    moments: ["lanterns revealing a complete temple only within overlapping pools of light", "the submersible passing beneath an immense translucent sea creature"]
  },
  "pocket-planet-foundry": {
    scene: "planetFoundry",
    subject: "hands assembling a tiny clockwork planet from biome wedges, gears, and miniature moons",
    setting: "a bright cosmic workbench scattered with brass tools and orbiting ecosystem parts",
    mood: "inventive, toy-like, satisfying",
    keywords: ["miniature planet", "clockwork ecosystem", "world builder", "cosmic workbench"],
    moments: ["a newly wound planet unfolding forests and weather around its equator", "tiny inhabitants building a town beside visible climate gears"]
  },
  "skyrail-syndicate": {
    scene: "skyrail",
    subject: "masked rail thieves leaping between airborne trains while firing new track into open sky",
    setting: "a vertical neon city beneath suspended rails, clouds, cables, and falling carriages",
    mood: "reckless, agile, exhilarating",
    keywords: ["airborne trains", "rail heist", "kinetic platforming", "cyan red skyline"],
    moments: ["a thief curving a fresh rail path around a tower during a jump", "two co-op crews uncoupling a stolen carriage above the city void"]
  },
  "starless-courier": {
    scene: "starless",
    subject: "a tiny courier craft carrying the only white beacon through a constellation with no stars",
    setting: "near-total blue-black space visible only through one fading ribbon of traveled light",
    mood: "minimal, lonely, quietly determined",
    keywords: ["dark constellation", "light trail", "minimal space", "arcade courier"],
    moments: ["the courier looping its own fading path to locate a silent outpost", "multiple completed delivery trails briefly forming a new constellation"]
  },
  "circuit-familiar": {
    scene: "familiar",
    subject: "a palm-sized round robot arranging glowing command cards across a giant circuit ruin",
    setting: "an oversized electronic temple of copper paths, switches, and warm magical sparks",
    mood: "curious, clever, companionable",
    keywords: ["tiny robot", "visual programming", "circuit temple", "tactical puzzle"],
    moments: ["the familiar executing a chain of movement, mirror, and pulse commands", "a failed command sequence becoming a playful new learned behavior"]
  }
};

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&apos;"
  })[character]);

const hashString = (value) => {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const mulberry32 = (seed) => () => {
  let value = seed += 0x6D2B79F5;
  value = Math.imul(value ^ value >>> 15, value | 1);
  value ^= value + Math.imul(value ^ value >>> 7, value | 61);
  return ((value ^ value >>> 14) >>> 0) / 4294967296;
};

const number = (value) => Number(value.toFixed(1));
const points = (values) => values.map(([x, y]) => `${number(x)},${number(y)}`).join(" ");
const glow = (id, color, amount = 0.8) => `stroke="${color}" stroke-width="5" opacity="${amount}" filter="url(#${id}-glow)"`;
const ring = (cx, cy, rx, ry, stroke, opacity = 0.5, width = 3) =>
  `<ellipse cx="${number(cx)}" cy="${number(cy)}" rx="${number(rx)}" ry="${number(ry)}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;

function stars(width, height, random, color, count) {
  return Array.from({ length: count }, (_, index) => {
    const radius = index % 9 === 0 ? 2.4 : 0.7 + random() * 1.2;
    return `<circle cx="${number(random() * width)}" cy="${number(random() * height * 0.82)}" r="${number(radius)}" fill="${color}" opacity="${number(0.16 + random() * 0.55)}"/>`;
  }).join("");
}

function racer({ w, h, a, b, id, v, landscape }) {
  const fx = w * (landscape ? 0.7 : 0.52) + v * w * 0.018;
  const horizon = h * 0.44;
  const towers = Array.from({ length: 12 }, (_, index) => {
    const x = w * (0.05 + index * 0.081);
    const towerHeight = h * (0.12 + ((index * 7 + v * 3) % 9) * 0.025);
    return `<path d="M${number(x)} ${number(horizon)}V${number(horizon - towerHeight)}h${number(w * 0.042)}v${number(towerHeight)}" fill="#090C1B" stroke="${index % 3 ? b : a}" stroke-opacity=".34" stroke-width="2"/>
      <path d="M${number(x + w * .008)} ${number(horizon - towerHeight * .82)}h${number(w * .022)}" stroke="${a}" opacity=".35"/>`;
  }).join("");
  return `${towers}
    <path d="M${number(w * .08)} ${h} C${number(w * .3)} ${number(h * .64)},${number(fx - w * .18)} ${number(h * .67)},${number(fx)} ${number(horizon)}
      C${number(fx + w * .08)} ${number(h * .34)},${number(w * .92)} ${number(h * .32)},${number(w * .98)} ${number(h * .22)}" fill="none" stroke="#121933" stroke-width="${number(w * .17)}"/>
    <path d="M${number(w * .08)} ${h} C${number(w * .3)} ${number(h * .64)},${number(fx - w * .18)} ${number(h * .67)},${number(fx)} ${number(horizon)}
      C${number(fx + w * .08)} ${number(h * .34)},${number(w * .92)} ${number(h * .32)},${number(w * .98)} ${number(h * .22)}" fill="none" ${glow(id, a, .95)}/>
    <path d="M${number(fx - w * .11)} ${number(h * .62)} l${number(w * .2)} 0 ${number(w * .055)} ${number(h * .06)} -${number(w * .32)} 0z" fill="#070910" stroke="${b}" stroke-width="4" filter="url(#${id}-glow)"/>
    <path d="M${number(fx - w * .05)} ${number(h * .625)}h${number(w * .09)}l${number(w * .026)} ${number(h * .028)}h-${number(w * .14)}z" fill="${a}" opacity=".8"/>
    <path d="M${number(fx - w * .14)} ${number(h * .655)}h-${number(w * .18)}M${number(fx + w * .16)} ${number(h * .655)}h${number(w * .12)}" stroke="${b}" stroke-width="5" opacity=".7"/>`;
}

function mountain({ w, h, a, b, id, v }) {
  const cairnX = w * (0.61 + v * 0.012);
  return `<circle cx="${number(w * .78)}" cy="${number(h * .2)}" r="${number(Math.min(w, h) * .1)}" fill="${b}" opacity=".13"/>
    <polygon points="${points([[0,h*.79],[w*.22,h*.34],[w*.38,h*.58],[w*.56,h*.16],[w*.77,h*.62],[w,h*.3],[w,h],[0,h]])}" fill="#101829" stroke="${b}" stroke-opacity=".25" stroke-width="3"/>
    <polygon points="${points([[w*.34,h*.66],[w*.56,h*.16],[w*.63,h*.48],[w*.7,h*.56],[w*.52,h*.5]])}" fill="#CBE2E8" opacity=".55"/>
    <polygon points="${points([[w*.46,h*.37],[w*.56,h*.16],[w*.62,h*.43],[w*.55,h*.36]])}" fill="#F6FCFF" opacity=".8"/>
    <path d="M0 ${number(h*.8)} C${number(w*.28)} ${number(h*.68)},${number(w*.44)} ${number(h*.92)},${w} ${number(h*.73)}V${h}H0z" fill="#070A12"/>
    <g filter="url(#${id}-glow)">
      <ellipse cx="${number(cairnX)}" cy="${number(h*.74)}" rx="${number(w*.05)}" ry="${number(h*.022)}" fill="${a}" opacity=".2"/>
      ${[0,1,2,3].map((_, i) => `<ellipse cx="${number(cairnX + (i%2 ? w*.006 : 0))}" cy="${number(h*(.70-i*.035))}" rx="${number(w*(.036-i*.005))}" ry="${number(h*.018)}" fill="${i===3?a:"#514B49"}" stroke="${a}" stroke-opacity=".7"/>`).join("")}
    </g>
    <path d="M${number(cairnX-w*.16)} ${number(h*.73)}q${number(w*.04)} -${number(h*.09)} ${number(w*.08)} 0" fill="none" stroke="${b}" stroke-width="5"/>
    <circle cx="${number(cairnX-w*.12)}" cy="${number(h*.62)}" r="${number(w*.012)}" fill="${a}"/>
    <path d="M${number(cairnX-w*.12)} ${number(h*.635)}v${number(h*.075)}l-${number(w*.025)} ${number(h*.06)}m${number(w*.025)} -${number(h*.055)}l${number(w*.035)} ${number(h*.05)}" stroke="#EAF5F7" stroke-width="5" fill="none"/>`;
}

function ripple({ w, h, a, b, id, v }) {
  const cx = w * (0.62 + v * .018);
  const cy = h * .53;
  return `<path d="M${number(w*.06)} ${number(h*.78)}Q${number(w*.5)} ${number(h*.22)} ${number(w*.95)} ${number(h*.66)}" fill="none" stroke="${b}" stroke-width="${number(h*.18)}" opacity=".09"/>
    ${[.1,.19,.29,.41].map((scale, i) => ring(cx, cy, w*scale, h*scale*.48, i%2?a:b, .26+i*.1, 2+i)).join("")}
    <path d="M${number(w*.09)} ${number(h*.75)} C${number(w*.28)} ${number(h*.12)},${number(w*.48)} ${number(h*.94)},${number(w*.84)} ${number(h*.28)}" fill="none" stroke="${a}" stroke-width="7" stroke-dasharray="18 13" filter="url(#${id}-glow)"/>
    <circle cx="${number(w*.84)}" cy="${number(h*.28)}" r="${number(Math.min(w,h)*.035)}" fill="${a}" filter="url(#${id}-glow)"/>
    <polygon points="${points([[w*.15,h*.4],[w*.3,h*.31],[w*.38,h*.45],[w*.25,h*.54]])}" fill="#0E1730" stroke="${b}" stroke-width="4"/>
    <polygon points="${points([[w*.76,h*.68],[w*.87,h*.62],[w*.93,h*.71],[w*.82,h*.79]])}" fill="#0E1730" stroke="${a}" stroke-width="4"/>
    <path d="M${number(w*.16)} ${number(h*.89)}H${number(w*.91)}" stroke="${b}" opacity=".24" stroke-width="3"/>`;
}

function veil({ w, h, a, b, id, v }) {
  const eclipseX = w * (.68 + v*.012);
  return `<circle cx="${number(eclipseX)}" cy="${number(h*.25)}" r="${number(Math.min(w,h)*.18)}" fill="${b}" opacity=".28" filter="url(#${id}-glow)"/>
    <circle cx="${number(eclipseX-w*.025)}" cy="${number(h*.22)}" r="${number(Math.min(w,h)*.17)}" fill="#03040B"/>
    <path d="M0 ${number(h*.75)}L${number(w*.14)} ${number(h*.42)}l${number(w*.1)} ${number(h*.12)} ${number(w*.13)} -${number(h*.27)} ${number(w*.13)} ${number(h*.31)} ${number(w*.12)} -${number(h*.16)} ${number(w*.14)} ${number(h*.2)} ${number(w*.14)} -${number(h*.29)}L${w} ${number(h*.58)}V${h}H0z" fill="#080A15" stroke="${b}" stroke-opacity=".32" stroke-width="3"/>
    <path d="M${number(w*.27)} ${number(h*.66)}q${number(w*.04)} -${number(h*.13)} ${number(w*.09)} 0l${number(w*.04)} ${number(h*.18)}h-${number(w*.17)}z" fill="#03040B" stroke="${a}" stroke-width="3"/>
    <circle cx="${number(w*.34)}" cy="${number(h*.54)}" r="${number(w*.017)}" fill="#080A15"/>
    <path d="M${number(w*.37)} ${number(h*.61)}Q${number(w*.53)} ${number(h*.49)} ${number(w*.79)} ${number(h*.37)}" fill="none" ${glow(id,a,.95)}/>
    <path d="M${number(w*.39)} ${number(h*.61)}l-${number(w*.065)} -${number(h*.028)} ${number(w*.03)} ${number(h*.06)}" fill="none" stroke="${a}" stroke-width="4"/>
    <path d="M${number(w*.79)} ${number(h*.37)}l-${number(w*.035)} -${number(h*.035)}m${number(w*.035)} ${number(h*.035)}l-${number(w*.004)} ${number(h*.055)}" stroke="${a}" stroke-width="4"/>`;
}

function orchard({ w, h, a, b, id, v }) {
  const dishX = w * .72;
  const plantXs = [.22,.34,.48,.62,.78,.88];
  return `${stars(w,h,mulberry32(hashString(`orchard-${v}`)),b,24)}
    <path d="M0 ${number(h*.76)}Q${number(w*.48)} ${number(h*.57)} ${w} ${number(h*.75)}V${h}H0z" fill="#07150F"/>
    <path d="M${number(dishX)} ${number(h*.52)}q-${number(w*.13)} -${number(h*.12)} -${number(w*.18)} -${number(h*.02)}q${number(w*.1)} ${number(h*.13)} ${number(w*.18)} ${number(h*.02)}z" fill="#0F2D2B" stroke="${b}" stroke-width="4"/>
    <path d="M${number(dishX-w*.1)} ${number(h*.48)}l-${number(w*.03)} ${number(h*.25)}m${number(w*.03)} -${number(h*.25)}l${number(w*.1)} -${number(h*.13)}" stroke="${b}" stroke-width="5"/>
    ${plantXs.map((x, i) => {
      const top = h*(.49+(i%3)*.06);
      return `<path d="M${number(w*x)} ${number(h*.82)}Q${number(w*(x-.04))} ${number(h*.65)} ${number(w*x)} ${number(top)}" fill="none" stroke="${a}" stroke-width="${3+i%3}" filter="url(#${id}-glow)"/>
        <ellipse cx="${number(w*(x-.03))}" cy="${number(top+h*.08)}" rx="${number(w*.03)}" ry="${number(h*.017)}" transform="rotate(${i%2?-24:24} ${number(w*(x-.03))} ${number(top+h*.08)})" fill="${i%2?b:a}" opacity=".74"/>
        <g transform="translate(${number(w*x)} ${number(top)})">${[0,1,2,3,4].map((_,j)=>`<circle cx="${number(Math.cos(j*1.257)*w*.035)}" cy="${number(Math.sin(j*1.257)*w*.035)}" r="${number(w*.02)}" fill="${i%2?a:b}" opacity=".7"/>`).join("")}<circle r="${number(w*.014)}" fill="#F8FFD1"/></g>`;
    }).join("")}
    ${[1,2,3].map((n)=>ring(dishX+w*.1,h*.33,w*.07*n,h*.04*n,a,.22,3)).join("")}`;
}

function train({ w, h, a, b, id, v }) {
  const cx = w*.67, cy=h*.48;
  return `<circle cx="${number(cx)}" cy="${number(cy)}" r="${number(Math.min(w,h)*.31)}" fill="url(#${id}-sun)" opacity=".62"/>
    ${[.22,.31,.4].map((s,i)=>ring(cx,cy,w*s,h*s*.58,i%2?a:b,.45,5)).join("")}
    <path d="M${number(w*.04)} ${number(h*.77)}C${number(w*.32)} ${number(h*.7)},${number(w*.49)} ${number(h*.9)},${number(w*.89)} ${number(h*.48)}" fill="none" stroke="#2A2532" stroke-width="38"/>
    <path d="M${number(w*.04)} ${number(h*.77)}C${number(w*.32)} ${number(h*.7)},${number(w*.49)} ${number(h*.9)},${number(w*.89)} ${number(h*.48)}" fill="none" stroke="${a}" stroke-width="4" stroke-dasharray="20 14" filter="url(#${id}-glow)"/>
    <g transform="translate(${number(w*(.48+v*.012))} ${number(h*.66)}) rotate(-9)">
      <path d="M0 0h${number(w*.26)}l${number(w*.055)} ${number(h*.045)}v${number(h*.09)}h-${number(w*.34)}v-${number(h*.1)}z" fill="#090A12" stroke="${a}" stroke-width="4"/>
      <path d="M${number(w*.21)} 0v-${number(h*.08)}h${number(w*.045)}v${number(h*.08)}" fill="#11101A" stroke="${a}" stroke-width="3"/>
      ${[.03,.08,.13,.18].map(x=>`<rect x="${number(w*x)}" y="${number(h*.025)}" width="${number(w*.03)}" height="${number(h*.035)}" fill="${a}" opacity=".8"/>`).join("")}
      <circle cx="${number(w*.03)}" cy="${number(h*.105)}" r="${number(w*.022)}" fill="#05060B" stroke="${b}" stroke-width="4"/>
      <circle cx="${number(w*.26)}" cy="${number(h*.105)}" r="${number(w*.022)}" fill="#05060B" stroke="${b}" stroke-width="4"/>
    </g>`;
}

function moonvault({ w, h, a, b, id, v }) {
  const cx=w*.65, cy=h*.5, r=Math.min(w,h)*.34;
  const shelves=[-60,-20,20,60].map((angle,i)=>`<g transform="rotate(${angle+v*4} ${number(cx)} ${number(cy)})"><rect x="${number(cx-r*.76)}" y="${number(cy-r*.04)}" width="${number(r*1.52)}" height="${number(r*.08)}" rx="4" fill="#15142A" stroke="${i%2?a:b}" stroke-width="3"/><path d="M${number(cx-r*.62)} ${number(cy-r*.04)}v${number(r*.08)}m${number(r*.28)} -${number(r*.08)}v${number(r*.08)}m${number(r*.28)} -${number(r*.08)}v${number(r*.08)}m${number(r*.28)} -${number(r*.08)}v${number(r*.08)}" stroke="${a}" opacity=".7" stroke-width="4"/></g>`).join("");
  return `<circle cx="${number(cx)}" cy="${number(cy)}" r="${number(r)}" fill="#0C0D1B" stroke="${b}" stroke-width="8" filter="url(#${id}-glow)"/>
    <circle cx="${number(cx)}" cy="${number(cy)}" r="${number(r*.87)}" fill="none" stroke="${a}" stroke-dasharray="10 18" opacity=".48" stroke-width="3"/>
    ${shelves}
    <circle cx="${number(cx)}" cy="${number(cy)}" r="${number(r*.12)}" fill="${a}" opacity=".18" stroke="${a}" stroke-width="4"/>
    ${[0,1,2,3,4].map((_,i)=>`<path d="M${number(w*(.18+i*.08))} ${number(h*(.72-(i%2)*.12))}q${number(w*.025)} -${number(h*.045)} ${number(w*.05)} 0q-${number(w*.025)} ${number(h*.08)} -${number(w*.05)} 0z" fill="${b}" opacity="${.35+i*.08}"/>`).join("")}
    <path d="M${number(w*.18)} ${number(h*.2)}l${number(w*.09)} ${number(h*.03)} -${number(w*.03)} ${number(h*.08)} -${number(w*.09)} -${number(h*.03)}z" fill="#F5F0DF" stroke="${a}" stroke-width="3"/>`;
}

function staticBloom({ w, h, a, b, id, v }) {
  const cx=w*(.62+v*.01), cy=h*.51;
  const petals=Array.from({length:12},(_,i)=>`<path d="M${number(cx)} ${number(cy)}q${number(w*.1)} -${number(h*.12)} ${number(w*.025)} -${number(h*.27)}q-${number(w*.12)} ${number(h*.11)} -${number(w*.025)} ${number(h*.27)}z" transform="rotate(${i*30+v*5} ${number(cx)} ${number(cy)})" fill="${i%2?a:b}" opacity="${.18+(i%4)*.08}" stroke="${i%2?b:a}" stroke-width="2"/>`).join("");
  const wave=Array.from({length:30},(_,i)=>`${number(w*(.05+i*.031))},${number(h*(.78+Math.sin(i*.9+v)*.06*(1-i/36)))}`).join(" ");
  return `<path d="M0 ${number(h*.25)}H${w}M0 ${number(h*.5)}H${w}M0 ${number(h*.75)}H${w}" stroke="${b}" stroke-dasharray="2 15" opacity=".14"/>
    <polyline points="${wave}" fill="none" stroke="${a}" stroke-width="5" filter="url(#${id}-glow)"/>
    ${petals}
    <circle cx="${number(cx)}" cy="${number(cy)}" r="${number(Math.min(w,h)*.07)}" fill="#060714" stroke="${a}" stroke-width="5"/>
    ${[.16,.25,.34].map((s,i)=>ring(cx,cy,w*s,h*s*(i%2?.75:.55),i%2?b:a,.22,2)).join("")}
    ${Array.from({length:22},(_,i)=>`<rect x="${number(w*(.08+i*.042))}" y="${number(h*(.1+((i*13)%17)*.026))}" width="${number(w*.014)}" height="${number(h*(.008+((i*5)%8)*.005))}" fill="${i%2?a:b}" opacity=".17"/>`).join("")}`;
}

function ember({ w, h, a, b, id, v }) {
  const cx=w*(.62+v*.012), cy=h*.52;
  return `<path d="M0 ${h}V${number(h*.28)}l${number(w*.12)} ${number(h*.13)} ${number(w*.1)} -${number(h*.18)} ${number(w*.14)} ${number(h*.22)} ${number(w*.14)} -${number(h*.33)} ${number(w*.16)} ${number(h*.28)} ${number(w*.16)} -${number(h*.12)} ${number(w*.18)} ${number(h*.2)}V${h}z" fill="#120A09" stroke="${a}" stroke-opacity=".22" stroke-width="3"/>
    ${[.11,.19,.28].map((s,i)=>ring(cx,cy,w*s,h*s,a,.24+i*.14,4+i*2)).join("")}
    <path d="M${number(cx-w*.12)} ${number(cy-h*.14)}l${number(w*.07)} -${number(h*.1)}h${number(w*.1)}l${number(w*.07)} ${number(h*.1)} ${number(w*.08)} ${number(h*.09)} -${number(w*.04)} ${number(h*.32)}h-${number(w*.28)}l-${number(w*.04)} -${number(h*.32)}z" fill="#171213" stroke="${b}" stroke-width="5"/>
    <circle cx="${number(cx)}" cy="${number(cy+h*.03)}" r="${number(Math.min(w,h)*.075)}" fill="${a}" filter="url(#${id}-hot)"/>
    <path d="M${number(cx-w*.055)} ${number(cy+h*.03)}l${number(w*.055)} -${number(h*.09)} ${number(w*.055)} ${number(h*.09)} -${number(w*.055)} ${number(h*.1)}z" fill="#FFF4C9"/>
    <path d="M${number(cx-w*.11)} ${number(cy+h*.33)}l-${number(w*.05)} ${number(h*.16)}m${number(w*.27)} -${number(h*.16)}l${number(w*.05)} ${number(h*.16)}" stroke="${a}" stroke-width="18"/>
    ${[.18,.31,.44,.78,.9].map((x,i)=>`<path d="M${number(w*x)} ${h}q${number(w*.04)} -${number(h*(.17+(i%3)*.08))} ${number(w*.08)} 0z" fill="${i%2?a:b}" opacity=".38" filter="url(#${id}-hot)"/>`).join("")}`;
}

function harbor({ w, h, a, b, id, v }) {
  const lighthouseX=w*.7;
  const waves=[.67,.73,.8,.87].map((y,i)=>`<path d="M0 ${number(h*y)}Q${number(w*.12)} ${number(h*(y-.05))} ${number(w*.24)} ${number(h*y)}T${number(w*.48)} ${number(h*y)}T${number(w*.72)} ${number(h*y)}T${w} ${number(h*y)}" fill="none" stroke="${i%2?a:b}" stroke-width="${2+i}" opacity="${.17+i*.07}"/>`).join("");
  return `<circle cx="${number(w*.82)}" cy="${number(h*.2)}" r="${number(Math.min(w,h)*.11)}" fill="${b}" opacity=".14"/>
    <path d="M0 ${number(h*.66)}L${number(w*.14)} ${number(h*.5)}l${number(w*.1)} ${number(h*.06)} ${number(w*.12)} -${number(h*.19)} ${number(w*.12)} ${number(h*.2)} ${number(w*.16)} -${number(h*.1)} ${number(w*.18)} ${number(h*.13)} ${number(w*.18)} -${number(h*.08)} ${number(w*.16)} ${number(h*.08)}V${h}H0z" fill="#09151A"/>
    <path d="M${number(lighthouseX-w*.035)} ${number(h*.65)}l${number(w*.02)} -${number(h*.34)}h${number(w*.05)}l${number(w*.02)} ${number(h*.34)}z" fill="#D9E8E5" opacity=".75" stroke="${a}" stroke-width="3"/>
    <path d="M${number(lighthouseX-w*.055)} ${number(h*.31)}h${number(w*.11)}l-${number(w*.018)} -${number(h*.055)}h-${number(w*.074)}z" fill="${b}"/>
    <path d="M${number(lighthouseX)} ${number(h*.335)}L${number(w*.15)} ${number(h*(.24+v*.015))}L${number(w*.15)} ${number(h*(.48+v*.015))}z" fill="url(#${id}-beam)" opacity=".3"/>
    ${waves}
    ${[.18,.31,.45].map((x,i)=>`<rect x="${number(w*x)}" y="${number(h*(.55+(i%2)*.055))}" width="${number(w*.08)}" height="${number(h*.07)}" fill="#101A20" stroke="${b}" stroke-opacity=".6"/><rect x="${number(w*(x+.018))}" y="${number(h*(.57+(i%2)*.055))}" width="${number(w*.015)}" height="${number(h*.018)}" fill="${b}" opacity=".75"/>`).join("")}`;
}

function nullGarden({ w, h, a, b, id, v }) {
  const cx=w*(.63+v*.012), cy=h*.5, r=Math.min(w,h)*.18;
  const stems=[-.23,-.14,-.05,.09,.18,.27].map((offset,i)=>{
    const x=cx+w*offset;
    return `<path d="M${number(x)} ${number(h*.85)}C${number(x-w*.06)} ${number(h*.67)},${number(cx+(i%2?-r:r)*.8)} ${number(cy+r*.45)},${number(cx+(i%2?-r:r)*.86)} ${number(cy)}" fill="none" stroke="${i%2?a:b}" stroke-width="${3+i%3}" opacity=".8"/>
      <ellipse cx="${number(x-w*.025)}" cy="${number(h*(.69-(i%3)*.05))}" rx="${number(w*.035)}" ry="${number(h*.018)}" transform="rotate(${i%2?-30:30} ${number(x-w*.025)} ${number(h*(.69-(i%3)*.05))})" fill="${a}" opacity=".48"/>`;
  }).join("");
  return `<path d="M${number(w*.08)} ${number(h*.83)}H${number(w*.92)}V${number(h*.2)}H${number(w*.08)}z" fill="none" stroke="${b}" stroke-width="3" opacity=".26"/>
    ${stems}
    ${[1.35,1.7,2.05].map((s,i)=>ring(cx,cy,r*s,r*s*.65,i%2?a:b,.25,3)).join("")}
    <circle cx="${number(cx)}" cy="${number(cy)}" r="${number(r)}" fill="#000106" stroke="${b}" stroke-width="5" filter="url(#${id}-glow)"/>
    <path d="M${number(cx-r*1.5)} ${number(cy)}Q${number(cx)} ${number(cy-r*.72)} ${number(cx+r*1.5)} ${number(cy)}Q${number(cx)} ${number(cy+r*.72)} ${number(cx-r*1.5)} ${number(cy)}" fill="none" stroke="${a}" stroke-dasharray="8 12" opacity=".72"/>`;
}

function titan({ w, h, a, b, id, v }) {
  const shift=v*w*.012;
  return `<path d="M${number(w*.1)} ${number(h*.83)}L${number(w*.25+shift)} ${number(h*.34)} ${number(w*.47+shift)} ${number(h*.18)} ${number(w*.68+shift)} ${number(h*.29)} ${number(w*.88+shift)} ${number(h*.68)} ${number(w*.78)} ${number(h*.9)}z" fill="url(#${id}-glass)" stroke="${a}" stroke-width="5" opacity=".72"/>
    <path d="M${number(w*.25+shift)} ${number(h*.34)}L${number(w*.59+shift)} ${number(h*.55)} ${number(w*.47+shift)} ${number(h*.18)}M${number(w*.59+shift)} ${number(h*.55)}L${number(w*.88+shift)} ${number(h*.68)}M${number(w*.59+shift)} ${number(h*.55)}L${number(w*.38+shift)} ${number(h*.8)}" stroke="${b}" stroke-width="4" opacity=".72"/>
    <path d="M${number(w*.36)} ${number(h*.72)}Q${number(w*.48)} ${number(h*.56)} ${number(w*.55)} ${number(h*.38)}" fill="none" stroke="${a}" stroke-width="3" stroke-dasharray="8 9"/>
    <circle cx="${number(w*.45)}" cy="${number(h*.56)}" r="${number(w*.012)}" fill="${b}" filter="url(#${id}-glow)"/>
    <path d="M${number(w*.45)} ${number(h*.575)}v${number(h*.052)}m0 -${number(h*.035)}l-${number(w*.025)} ${number(h*.03)}m${number(w*.025)} -${number(h*.03)}l${number(w*.028)} ${number(h*.02)}" stroke="#F6FCFF" stroke-width="4"/>
    <path d="M${number(w*.52+shift)} ${number(h*.24)}l${number(w*.12)} ${number(h*.07)} -${number(w*.1)} ${number(h*.07)}z" fill="#050710" stroke="${b}" stroke-width="3"/>
    <circle cx="${number(w*.57+shift)}" cy="${number(h*.3)}" r="${number(w*.015)}" fill="${b}" filter="url(#${id}-glow)"/>`;
}

function tinyKingdoms({ w, h, a, b, id, v }) {
  return `<path d="M${number(w*.03)} ${number(h*.42)}L${number(w*.93)} ${number(h*.26)} ${w} ${number(h*.78)} ${number(w*.12)} ${h}z" fill="#251816" stroke="${a}" stroke-opacity=".35" stroke-width="5"/>
    <path d="M${number(w*.22)} ${number(h*.65)}v-${number(h*.25)}h${number(w*.06)}v${number(h*.06)}h${number(w*.07)}v-${number(h*.09)}h${number(w*.07)}v${number(h*.28)}z" fill="#FFD572" stroke="${a}" stroke-width="4"/>
    <path d="M${number(w*.62)} ${number(h*.58)}v-${number(h*.22)}h${number(w*.06)}v-${number(h*.06)}h${number(w*.06)}v${number(h*.06)}h${number(w*.06)}v${number(h*.22)}z" fill="#E24C66" stroke="${b}" stroke-width="4"/>
    <path d="M${number(w*.36)} ${number(h*.82)}q${number(w*.1)} -${number(h*.21)} ${number(w*.2)} 0l-${number(w*.04)} ${number(h*.05)}h-${number(w*.12)}z" fill="#CED6E8" stroke="${b}" stroke-width="4"/>
    <path d="M${number(w*.42)} ${number(h*.58)}L${number(w*.48)} ${number(h*.4)}l${number(w*.035)} ${number(h*.18)}z" fill="${a}" opacity=".7"/>
    ${[.17,.3,.51,.68,.81].map((x,i)=>`<circle cx="${number(w*x)}" cy="${number(h*(.73-(i%3)*.05))}" r="${number(w*.014)}" fill="${i%2?a:b}"/><path d="M${number(w*x)} ${number(h*(.745-(i%3)*.05))}v${number(h*.05)}" stroke="${i%2?a:b}" stroke-width="4"/>`).join("")}
    <g transform="translate(${number(w*(.72+v*.01))} ${number(h*.2)}) rotate(18)"><rect width="${number(w*.12)}" height="${number(w*.12)}" rx="12" fill="#F0E6D0" stroke="${a}" stroke-width="4"/><circle cx="${number(w*.035)}" cy="${number(w*.035)}" r="${number(w*.009)}" fill="#1A1820"/><circle cx="${number(w*.085)}" cy="${number(w*.085)}" r="${number(w*.009)}" fill="#1A1820"/></g>`;
}

function orbitChef({ w, h, a, b, id, v }) {
  const cx=w*.63, cy=h*.5;
  return `<circle cx="${number(w*.84)}" cy="${number(h*.43)}" r="${number(Math.min(w,h)*.29)}" fill="url(#${id}-planet)" opacity=".7"/>
    ${[.17,.28,.39].map((s,i)=>ring(cx,cy,w*s,h*s*.55,i%2?a:b,.4,3+i)).join("")}
    <path d="M${number(cx-w*.11)} ${number(cy+h*.07)}q${number(w*.11)} ${number(h*.1)} ${number(w*.22)} 0l-${number(w*.03)} ${number(h*.11)}h-${number(w*.16)}z" fill="#17242A" stroke="${a}" stroke-width="5"/>
    <path d="M${number(cx+w*.1)} ${number(cy+h*.1)}l${number(w*.14)} ${number(h*.05)}" stroke="${a}" stroke-width="10" stroke-linecap="round"/>
    ${[[ -.18,-.19,a],[-.04,-.29,b],[.13,-.2,a],[.24,-.05,b],[-.23,.02,b]].map(([x,y,c],i)=>`<g transform="translate(${number(cx+w*x)} ${number(cy+h*y)}) rotate(${v*8+i*23})"><circle r="${number(w*(.018+i%2*.006))}" fill="${c}" filter="url(#${id}-glow)"/>${i%2?`<path d="M-${number(w*.035)} 0h${number(w*.07)}M0 -${number(w*.035)}v${number(w*.07)}" stroke="#F6FFF5" stroke-width="3"/>`:""}</g>`).join("")}
    <path d="M${number(w*.22)} ${number(h*.67)}q${number(w*.04)} -${number(h*.13)} ${number(w*.09)} 0l${number(w*.02)} ${number(h*.13)}h-${number(w*.13)}z" fill="#F1E7D2" stroke="${b}" stroke-width="4"/>
    <circle cx="${number(w*.29)}" cy="${number(h*.52)}" r="${number(w*.035)}" fill="${a}"/>
    <path d="M${number(w*.25)} ${number(h*.61)}l-${number(w*.09)} -${number(h*.08)}m${number(w*.12)} ${number(h*.08)}l${number(w*.11)} -${number(h*.06)}" stroke="#F1E7D2" stroke-width="6"/>`;
}

function threadbound({ w, h, a, b, id, v }) {
  const nodes=[[.23,.36],[.46,.27],[.69,.36],[.32,.67],[.58,.62],[.81,.69]];
  const links=[[0,1,a],[1,2,b],[0,3,b],[1,4,a],[2,5,a],[3,4,a],[4,5,b],[2,4,b]].map(([i,j,c])=>`<path d="M${number(w*nodes[i][0])} ${number(h*nodes[i][1])}Q${number(w*((nodes[i][0]+nodes[j][0])/2+(v-2)*.015))} ${number(h*((nodes[i][1]+nodes[j][1])/2-.08))} ${number(w*nodes[j][0])} ${number(h*nodes[j][1])}" fill="none" stroke="${c}" stroke-width="5" filter="url(#${id}-glow)"/>`).join("");
  return `<path d="M${number(w*.1)} ${number(h*.18)}L${number(w*.88)} ${number(h*.12)} ${number(w*.93)} ${number(h*.82)} ${number(w*.15)} ${number(h*.9)}z" fill="#151126" stroke="${b}" stroke-width="4"/>
    ${Array.from({length:7},(_,i)=>`<path d="M${number(w*(.14+i*.115))} ${number(h*.16-i*.008)}L${number(w*(.18+i*.115))} ${number(h*.87-i*.008)}" stroke="${i%2?a:b}" opacity=".12" stroke-width="2"/>`).join("")}
    ${links}
    ${nodes.map(([x,y],i)=>`<g transform="translate(${number(w*x)} ${number(h*y)})"><circle r="${number(w*.045)}" fill="#090A14" stroke="${i%2?a:b}" stroke-width="5"/><path d="M-${number(w*.022)} ${number(h*.025)}L0 -${number(h*.03)} ${number(w*.022)} ${number(h*.025)}z" fill="${i%2?a:b}"/></g>`).join("")}
    <rect x="${number(w*.05)}" y="${number(h*.63)}" width="${number(w*.12)}" height="${number(h*.2)}" rx="10" fill="#17122A" stroke="${a}" stroke-width="3" transform="rotate(-8 ${number(w*.11)} ${number(h*.73)})"/>
    <rect x="${number(w*.84)}" y="${number(h*.22)}" width="${number(w*.12)}" height="${number(h*.2)}" rx="10" fill="#17122A" stroke="${b}" stroke-width="3" transform="rotate(7 ${number(w*.9)} ${number(h*.32)})"/>`;
}

function ghostFrequency({ w, h, a, b, id, v }) {
  const wave=Array.from({length:42},(_,i)=>`${number(w*(.07+i*.0215))},${number(h*(.38+Math.sin(i*.72+v)*(.025+(i%7)*.008)))}`).join(" ");
  return `<rect x="${number(w*.11)}" y="${number(h*.52)}" width="${number(w*.78)}" height="${number(h*.36)}" rx="${number(w*.03)}" fill="#11131B" stroke="${b}" stroke-width="5"/>
    ${[.18,.32,.46,.6,.74].map((x,i)=>`<circle cx="${number(w*x)}" cy="${number(h*.68)}" r="${number(w*.035)}" fill="#05070C" stroke="${i%2?a:b}" stroke-width="4"/><path d="M${number(w*x)} ${number(h*.68)}l${number(w*.025*Math.cos(i))} -${number(h*.025)}" stroke="#F0FBFF" stroke-width="3"/>`).join("")}
    <polyline points="${wave}" fill="none" stroke="${a}" stroke-width="5" filter="url(#${id}-glow)"/>
    <path d="M${number(w*.57)} ${number(h*.5)}C${number(w*.49)} ${number(h*.35)},${number(w*.55)} ${number(h*.12)},${number(w*.69)} ${number(h*.14)}C${number(w*.83)} ${number(h*.17)},${number(w*.82)} ${number(h*.4)},${number(w*.73)} ${number(h*.5)}z" fill="url(#${id}-ghost)" stroke="${b}" stroke-width="3" opacity=".76"/>
    <circle cx="${number(w*.65)}" cy="${number(h*.27)}" r="${number(w*.012)}" fill="${a}"/><circle cx="${number(w*.72)}" cy="${number(h*.27)}" r="${number(w*.012)}" fill="${a}"/>
    <circle cx="${number(w*.8)}" cy="${number(h*.72)}" r="${number(w*.06)}" fill="#05070C" stroke="${a}" stroke-width="4"/><circle cx="${number(w*.8)}" cy="${number(h*.72)}" r="${number(w*.022)}" fill="${b}"/>`;
}

function caravan({ w, h, a, b, id, v }) {
  const vehicles=[.22,.4,.57,.73].map((x,i)=>`<g transform="translate(${number(w*x)} ${number(h*(.66+(i%2)*.025))})"><path d="M0 0h${number(w*(.11+(i%2)*.025))}l${number(w*.04)} ${number(h*.065)}v${number(h*.07)}h-${number(w*(.16+(i%2)*.025))}z" fill="#25252A" stroke="${i%2?a:b}" stroke-width="4"/><circle cx="${number(w*.025)}" cy="${number(h*.13)}" r="${number(w*.022)}" fill="#08090D" stroke="${a}" stroke-width="3"/><circle cx="${number(w*.125)}" cy="${number(h*.13)}" r="${number(w*.022)}" fill="#08090D" stroke="${b}" stroke-width="3"/></g>`).join("");
  return `<circle cx="${number(w*.8)}" cy="${number(h*.22)}" r="${number(Math.min(w,h)*.11)}" fill="${a}" opacity=".22"/>
    <path d="M0 ${number(h*.72)}Q${number(w*.23)} ${number(h*.52)} ${number(w*.48)} ${number(h*.72)}T${w} ${number(h*.65)}V${h}H0z" fill="#2B1812" stroke="${a}" stroke-opacity=".4" stroke-width="4"/>
    <path d="M0 ${number(h*.84)}Q${number(w*.29)} ${number(h*.7)} ${number(w*.58)} ${number(h*.82)}T${w} ${number(h*.77)}" fill="none" stroke="${b}" stroke-width="5" opacity=".35"/>
    ${vehicles}
    <path d="M${number(w*.31)} ${number(h*.79)}H${number(w*.84)}" stroke="${a}" stroke-width="4" stroke-dasharray="10 8" opacity=".7"/>
    <g transform="translate(${number(w*(.86+v*.008))} ${number(h*.45)})">
      ${[0,1,2,3,4].map((_,i)=>`<path d="M0 0l${number(w*(.06+i*.015))} ${number(h*((i-2)*.055))}" stroke="${b}" stroke-width="${3+i%2}" opacity="${.38+i*.09}"/>`).join("")}
      <circle r="${number(w*.045)}" fill="#0B0C10" stroke="${b}" stroke-width="4"/><circle r="${number(w*.012)}" fill="${a}"/>
    </g>`;
}

function mosslight({ w, h, a, b, id, v }) {
  return `<path d="M0 ${number(h*.2)}Q${number(w*.2)} ${number(h*.06)} ${number(w*.4)} ${number(h*.24)}T${number(w*.8)} ${number(h*.18)}T${w} ${number(h*.28)}V0H0z" fill="#0C2418"/>
    <path d="M0 ${number(h*.79)}L${w} ${number(h*.62)}M0 ${number(h*.9)}L${w} ${number(h*.72)}" stroke="#4B5350" stroke-width="8"/>
    ${Array.from({length:10},(_,i)=>`<path d="M${number(w*(i*.11-.04))} ${number(h*(.86-i*.018))}l${number(w*.06)} ${number(h*.06)}" stroke="#6A5A45" stroke-width="7"/>`).join("")}
    <path d="M${number(w*.2)} ${number(h*.67)}V${number(h*.33)}H${number(w*.7)}V${number(h*.6)}" fill="none" stroke="#A89067" stroke-width="13"/>
    <path d="M${number(w*.15)} ${number(h*.34)}H${number(w*.77)}l-${number(w*.08)} -${number(h*.09)}H${number(w*.23)}z" fill="#15251C" stroke="${b}" stroke-width="4"/>
    ${[.27,.4,.53,.66].map((x,i)=>`<rect x="${number(w*x)}" y="${number(h*.39)}" width="${number(w*.075)}" height="${number(h*.14)}" fill="#0A1511" stroke="${i%2?a:b}" stroke-width="3"/><circle cx="${number(w*(x+.038))}" cy="${number(h*.46)}" r="${number(w*.014)}" fill="${i%2?a:b}" filter="url(#${id}-glow)"/>`).join("")}
    ${[.16,.25,.38,.51,.63,.72,.84].map((x,i)=>`<circle cx="${number(w*x)}" cy="${number(h*(.59+(i%3)*.035))}" r="${number(w*(.016+(i%2)*.01))}" fill="${i%2?a:b}" opacity=".75" filter="url(#${id}-glow)"/>`).join("")}
    <path d="M${number(w*(.8+v*.01))} ${number(h*.65)}v-${number(h*.32)}m0 ${number(h*.08)}l${number(w*.09)} -${number(h*.06)}" stroke="#8A7A62" stroke-width="8"/><circle cx="${number(w*(.89+v*.01))}" cy="${number(h*.27)}" r="${number(w*.025)}" fill="${a}" filter="url(#${id}-glow)"/>`;
}

function hexwake({ w, h, a, b, id, v }) {
  const hexes=[];
  const size=Math.min(w,h)*.085;
  for(let row=0;row<5;row+=1) for(let col=0;col<7;col+=1){
    const cx=w*(.2+col*.105+(row%2)*.052), cy=h*(.28+row*.14);
    const hp=Array.from({length:6},(_,i)=>[cx+Math.cos(Math.PI/3*i)*size,cy+Math.sin(Math.PI/3*i)*size]);
    hexes.push(`<polygon points="${points(hp)}" fill="${(row+col+v)%5===0?b:"#081B25"}" fill-opacity="${(row+col)%3===0?.2:.56}" stroke="${(row+col)%2?a:b}" stroke-opacity=".38" stroke-width="3"/>`);
  }
  const ship=(x,y,scale,flip=1)=>`<g transform="translate(${number(w*x)} ${number(h*y)}) scale(${scale*flip} ${scale})"><path d="M-${number(w*.07)} 0L${number(w*.08)} 0 0 ${number(h*.08)}z" fill="#F2E8D3" stroke="${b}" stroke-width="4"/><path d="M0 0v-${number(h*.11)}l${number(w*.07)} ${number(h*.07)}z" fill="${a}" stroke="${a}" stroke-width="2"/></g>`;
  return `${hexes.join("")}
    <path d="M${number(w*.1)} ${number(h*.71)}C${number(w*.33)} ${number(h*.42)},${number(w*.54)} ${number(h*.87)},${number(w*.9)} ${number(h*.43)}" fill="none" stroke="${b}" stroke-width="8" stroke-dasharray="18 11" filter="url(#${id}-glow)"/>
    ${ship(.38,.52,1)}${ship(.65,.38,.8,-1)}${ship(.69,.72,.7)}
    <path d="M${number(w*.78)} ${number(h*.57)}q${number(w*.1)} -${number(h*.18)} ${number(w*.17)} 0q-${number(w*.04)} ${number(h*.16)} -${number(w*.17)} 0z" fill="#081119" stroke="${a}" stroke-width="4"/>
    ${[0,1,2,3].map((_,i)=>`<path d="M${number(w*(.82+i*.025))} ${number(h*.62)}q${number(w*.01)} ${number(h*(.08+i*.015))} -${number(w*.03)} ${number(h*.13)}" fill="none" stroke="${a}" stroke-width="4"/>`).join("")}`;
}

function deep({ w, h, a, b, id, v }) {
  const lanterns=[[.32,.6],[.43,.53],[.54,.6],[.64,.47],[.76,.54]].map(([x,y],i)=>`<g transform="translate(${number(w*x)} ${number(h*y)})"><circle r="${number(w*(.015+i%2*.006))}" fill="${b}" filter="url(#${id}-hot)"/><path d="M0 ${number(w*.015)}q-${number(w*.025)} ${number(h*.045)} 0 ${number(h*.08)}q${number(w*.025)} -${number(h*.035)} 0 -${number(h*.08)}" fill="${b}" opacity=".25"/></g>`).join("");
  return `<path d="M${number(w*.07)} ${number(h*.81)}V${number(h*.4)}h${number(w*.08)}v${number(h*.41)}m${number(w*.11)} 0V${number(h*.3)}h${number(w*.1)}v${number(h*.51)}m${number(w*.44)} 0V${number(h*.35)}h${number(w*.12)}v${number(h*.46)}" stroke="${a}" stroke-width="16" opacity=".3"/>
    <path d="M0 ${number(h*.83)}Q${number(w*.23)} ${number(h*.72)} ${number(w*.44)} ${number(h*.86)}T${number(w*.82)} ${number(h*.8)}T${w} ${number(h*.88)}V${h}H0z" fill="#07131A"/>
    ${lanterns}
    <g transform="translate(${number(w*(.22+v*.01))} ${number(h*.56)})"><ellipse rx="${number(w*.09)}" ry="${number(h*.05)}" fill="#17272E" stroke="${a}" stroke-width="4"/><circle cx="${number(w*.025)}" r="${number(w*.023)}" fill="${b}"/><path d="M-${number(w*.09)} 0l-${number(w*.05)} ${number(h*.05)}v-${number(h*.1)}z" fill="#17272E" stroke="${a}" stroke-width="3"/></g>
    <path d="M${number(w*.52)} ${number(h*.22)}C${number(w*.69)} ${number(h*.05)},${number(w*.97)} ${number(h*.1)},${number(w*.97)} ${number(h*.31)}C${number(w*.8)} ${number(h*.24)},${number(w*.67)} ${number(h*.36)},${number(w*.52)} ${number(h*.22)}z" fill="${a}" opacity=".07" stroke="${a}" stroke-opacity=".22" stroke-width="4"/>
    <circle cx="${number(w*.86)}" cy="${number(h*.2)}" r="${number(w*.009)}" fill="${b}"/>`;
}

function planetFoundry({ w, h, a, b, id, v }) {
  const cx=w*.63,cy=h*.49,r=Math.min(w,h)*.24;
  const teeth=Array.from({length:16},(_,i)=>`<rect x="${number(cx-r*.06)}" y="${number(cy-r*1.18)}" width="${number(r*.12)}" height="${number(r*.24)}" fill="${i%2?a:b}" opacity=".55" transform="rotate(${i*22.5+v*3} ${number(cx)} ${number(cy)})"/>`).join("");
  return `${teeth}
    <circle cx="${number(cx)}" cy="${number(cy)}" r="${number(r)}" fill="url(#${id}-planet)" stroke="${a}" stroke-width="5"/>
    <path d="M${number(cx-r)} ${number(cy)}Q${number(cx-r*.35)} ${number(cy-r*.48)} ${number(cx)} ${number(cy)}T${number(cx+r)} ${number(cy)}" fill="${a}" opacity=".3"/>
    <path d="M${number(cx-r*.85)} ${number(cy+r*.18)}Q${number(cx-r*.15)} ${number(cy+r*.6)} ${number(cx+r*.8)} ${number(cy+r*.1)}" fill="${b}" opacity=".42"/>
    ${[0,1,2,3].map((_,i)=>`<path d="M${number(cx+r*(-.55+i*.35))} ${number(cy-r*(.05+(i%2)*.2))}v-${number(r*(.14+i*.02))}h${number(r*.12)}v${number(r*(.14+i*.02))}z" fill="#E7F4F0" opacity=".78"/>`).join("")}
    ${ring(cx,cy,r*1.58,r*.46,b,.62,5)}
    <circle cx="${number(cx+r*1.48)}" cy="${number(cy-r*.18)}" r="${number(r*.16)}" fill="${b}" filter="url(#${id}-glow)"/>
    <path d="M${number(w*.08)} ${number(h*.82)}L${number(w*.32)} ${number(h*.58)}l${number(w*.08)} ${number(h*.08)} -${number(w*.24)} ${number(h*.25)}z" fill="#B98562" stroke="${a}" stroke-width="4"/>
    <circle cx="${number(w*.24)}" cy="${number(h*.69)}" r="${number(w*.035)}" fill="#1B2029" stroke="${b}" stroke-width="4"/>`;
}

function skyrail({ w, h, a, b, id, v }) {
  return `<path d="M${number(w*.08)} ${h}V${number(h*.21)}h${number(w*.13)}V${h}m${number(w*.12)} 0V${number(h*.37)}h${number(w*.12)}V${h}m${number(w*.2)} 0V${number(h*.16)}h${number(w*.16)}V${h}m${number(w*.08)} 0V${number(h*.32)}h${number(w*.1)}V${h}" stroke="${b}" stroke-opacity=".2" stroke-width="6"/>
    <path d="M-${number(w*.05)} ${number(h*.75)}C${number(w*.25)} ${number(h*.24)},${number(w*.55)} ${number(h*.96)},${number(w*1.06)} ${number(h*.3)}" fill="none" stroke="#20263A" stroke-width="26"/>
    <path d="M-${number(w*.05)} ${number(h*.75)}C${number(w*.25)} ${number(h*.24)},${number(w*.55)} ${number(h*.96)},${number(w*1.06)} ${number(h*.3)}" fill="none" stroke="${a}" stroke-width="5" stroke-dasharray="20 11" filter="url(#${id}-glow)"/>
    <g transform="translate(${number(w*(.52+v*.012))} ${number(h*.61)}) rotate(-7)"><path d="M0 0h${number(w*.25)}l${number(w*.045)} ${number(h*.06)}v${number(h*.09)}h-${number(w*.31)}v-${number(h*.1)}z" fill="#111421" stroke="${b}" stroke-width="5"/>${[.04,.1,.16,.22].map(x=>`<rect x="${number(w*x)}" y="${number(h*.025)}" width="${number(w*.032)}" height="${number(h*.045)}" fill="${a}" opacity=".8"/>`).join("")}</g>
    <path d="M${number(w*.35)} ${number(h*.45)}q${number(w*.05)} -${number(h*.12)} ${number(w*.1)} 0l${number(w*.03)} ${number(h*.09)}" fill="none" stroke="#F5FAFF" stroke-width="6"/>
    <circle cx="${number(w*.4)}" cy="${number(h*.31)}" r="${number(w*.016)}" fill="${b}"/>
    <path d="M${number(w*.43)} ${number(h*.4)}Q${number(w*.58)} ${number(h*.27)} ${number(w*.75)} ${number(h*.33)}" fill="none" stroke="${b}" stroke-width="4" stroke-dasharray="8 9"/>`;
}

function starless({ w, h, a, b, id, v }) {
  const path=`M${number(w*.15)} ${number(h*.73)}C${number(w*.21)} ${number(h*.31)},${number(w*.47)} ${number(h*.85)},${number(w*.58)} ${number(h*.42)}S${number(w*.86)} ${number(h*.18)},${number(w*.91)} ${number(h*.54)}`;
  return `<path d="${path}" fill="none" stroke="${b}" stroke-width="18" opacity=".08"/>
    <path d="${path}" fill="none" stroke="url(#${id}-trail)" stroke-width="5" filter="url(#${id}-glow)"/>
    ${[[.15,.73],[.58,.42],[.91,.54]].map(([x,y],i)=>`<g transform="translate(${number(w*x)} ${number(h*y)})">${ring(0,0,w*(.025+i*.006),h*(.045+i*.008),i%2?a:b,.8,3)}<path d="M-${number(w*.02)} 0L0 -${number(h*.03)} ${number(w*.02)} 0 0 ${number(h*.03)}z" fill="${i%2?a:b}"/></g>`).join("")}
    <g transform="translate(${number(w*(.48+v*.012))} ${number(h*.62)}) rotate(-24)"><path d="M-${number(w*.035)} ${number(h*.025)}L${number(w*.055)} 0 -${number(w*.035)} -${number(h*.025)}z" fill="${a}" filter="url(#${id}-glow)"/><circle cx="${number(w*.055)}" r="${number(w*.018)}" fill="#FFF"/></g>
    ${stars(w,h,mulberry32(hashString(`starless-${v}`)),a,15)}`;
}

function familiar({ w, h, a, b, id, v }) {
  const cx=w*(.62+v*.01),cy=h*.54;
  const cards=[[-.32,-.3,"↗"],[-.14,-.39,"◊"],[.08,-.36,"+"],[.28,-.24,"○"]].map(([x,y,symbol],i)=>`<g transform="translate(${number(cx+w*x)} ${number(cy+h*y)}) rotate(${(i-2)*7+v*2})"><rect x="-${number(w*.045)}" y="-${number(h*.07)}" width="${number(w*.09)}" height="${number(h*.14)}" rx="8" fill="#111A22" stroke="${i%2?a:b}" stroke-width="4"/><path d="${symbol==="+"?`M-${number(w*.02)} 0h${number(w*.04)}M0 -${number(w*.02)}v${number(w*.04)}`:symbol==="○"?`M-${number(w*.02)} 0a${number(w*.02)} ${number(w*.02)} 0 1 0 ${number(w*.04)} 0a${number(w*.02)} ${number(w*.02)} 0 1 0 -${number(w*.04)} 0`:symbol==="◊"?`M0 -${number(h*.03)}l${number(w*.02)} ${number(h*.03)} -${number(w*.02)} ${number(h*.03)} -${number(w*.02)} -${number(h*.03)}z`:`M-${number(w*.018)} ${number(h*.02)}L${number(w*.02)} -${number(h*.02)}m-${number(w*.04)} 0h${number(w*.04)}v${number(h*.04)}`}" fill="none" stroke="#F3FFF8" stroke-width="3"/></g>`).join("");
  return `<path d="M${number(w*.08)} ${number(h*.82)}H${number(w*.9)}M${number(w*.14)} ${number(h*.72)}V${number(h*.22)}M${number(w*.35)} ${number(h*.82)}V${number(h*.32)}M${number(w*.82)} ${number(h*.82)}V${number(h*.18)}" stroke="${a}" stroke-opacity=".22" stroke-width="6"/>
    <path d="M${number(w*.14)} ${number(h*.4)}H${number(w*.35)}V${number(h*.58)}H${number(w*.82)}" fill="none" stroke="${b}" stroke-width="5" stroke-dasharray="12 9"/>
    ${cards}
    <g transform="translate(${number(cx)} ${number(cy)})"><circle r="${number(Math.min(w,h)*.13)}" fill="#152128" stroke="${a}" stroke-width="6"/><path d="M-${number(w*.08)} ${number(h*.1)}l-${number(w*.04)} ${number(h*.12)}m${number(w*.2)} -${number(h*.12)}l${number(w*.04)} ${number(h*.12)}" stroke="${b}" stroke-width="9"/><circle cx="-${number(w*.042)}" cy="-${number(h*.02)}" r="${number(w*.014)}" fill="${b}" filter="url(#${id}-glow)"/><circle cx="${number(w*.042)}" cy="-${number(h*.02)}" r="${number(w*.014)}" fill="${b}" filter="url(#${id}-glow)"/><path d="M-${number(w*.035)} ${number(h*.04)}Q0 ${number(h*.068)} ${number(w*.035)} ${number(h*.04)}" fill="none" stroke="${a}" stroke-width="4"/></g>
    ${[.12,.28,.46,.72,.88].map((x,i)=>`<circle cx="${number(w*x)}" cy="${number(h*(.84-(i%2)*.09))}" r="${number(w*.018)}" fill="${i%2?a:b}" opacity=".55"/>`).join("")}`;
}

const scenes = {
  racer, mountain, ripple, veil, orchard, train, moonvault, staticBloom, ember,
  harbor, nullGarden, titan, tinyKingdoms, orbitChef, threadbound,
  ghostFrequency, caravan, mosslight, hexwake, deep, planetFoundry, skyrail,
  starless, familiar
};

function artworkDescription(game, spec, formatName) {
  const descriptions = {
    card: game.thumbnailImageAlt,
    cover: game.coverImageAlt,
    hero: game.heroImageAlt,
    gallery01: game.gallery?.[0]?.alt,
    gallery02: game.gallery?.[1]?.alt
  };
  return descriptions[formatName] || `${game.title}: ${spec.subject}.`;
}

function makeGameSvg(game, spec, formatName, variant) {
  const { width: w, height: h } = formats[formatName];
  const a = game.accentColor;
  const b = game.secondaryColor;
  const id = `${game.slug.replace(/[^a-z0-9-]/g, "")}-${formatName}`;
  const random = mulberry32(hashString(`${game.slug}-${formatName}`));
  const landscape = w / h > 1;
  const scene = scenes[spec.scene]({ w, h, a, b, id, v: variant - 2, landscape, random });
  const lineStep = number(Math.max(48, Math.min(w, h) * .09));
  const subtleStars = stars(w, h, random, variant % 2 ? a : b, landscape ? 34 : 22);
  const overlay = landscape
    ? `<rect width="${number(w*.52)}" height="${h}" fill="url(#${id}-overlay)" opacity=".5"/>`
    : `<rect y="${number(h*.72)}" width="${w}" height="${number(h*.28)}" fill="url(#${id}-bottom)" opacity=".56"/>`;
  const description = artworkDescription(game, spec, formatName);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-title ${id}-desc">
  <title id="${id}-title">${escapeXml(game.title)} original concept artwork</title>
  <desc id="${id}-desc">${escapeXml(description)}</desc>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#03050B"/><stop offset=".5" stop-color="#090D1A"/><stop offset="1" stop-color="${b}" stop-opacity=".16"/></linearGradient>
    <radialGradient id="${id}-atmosphere"><stop stop-color="${a}" stop-opacity=".2"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-sun"><stop stop-color="#FFF2B0"/><stop offset=".34" stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity=".08"/></radialGradient>
    <linearGradient id="${id}-beam"><stop stop-color="${a}" stop-opacity="0"/><stop offset="1" stop-color="${a}"/></linearGradient>
    <linearGradient id="${id}-glass"><stop stop-color="${a}" stop-opacity=".1"/><stop offset=".5" stop-color="#F5FBFF" stop-opacity=".65"/><stop offset="1" stop-color="${b}" stop-opacity=".18"/></linearGradient>
    <linearGradient id="${id}-planet" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="#111633"/></linearGradient>
    <linearGradient id="${id}-ghost" y2="1"><stop stop-color="${a}" stop-opacity=".12"/><stop offset="1" stop-color="${b}" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${id}-trail"><stop stop-color="${b}" stop-opacity="0"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
    <linearGradient id="${id}-overlay"><stop stop-color="#03050B"/><stop offset="1" stop-color="#03050B" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}-bottom" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#03050B"/><stop offset="1" stop-color="#03050B" stop-opacity="0"/></linearGradient>
    <pattern id="${id}-grid" width="${lineStep}" height="${lineStep}" patternUnits="userSpaceOnUse"><path d="M${lineStep} 0H0V${lineStep}" fill="none" stroke="${variant % 2 ? a : b}" stroke-width="1" opacity=".1"/></pattern>
    <filter id="${id}-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${number(Math.min(w,h)*.008)}" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="${id}-hot" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${number(Math.min(w,h)*.018)}" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${id}-bg)"/>
  <rect width="${w}" height="${h}" fill="url(#${id}-grid)" transform="skewX(${variant * 1.4 - 3})"/>
  <ellipse cx="${number(w*(.68 + (variant-2)*.03))}" cy="${number(h*.43)}" rx="${number(w*.52)}" ry="${number(h*.56)}" fill="url(#${id}-atmosphere)"/>
  <g opacity=".75">${subtleStars}</g>
  <g>${scene}</g>
  ${overlay}
  <path d="M${number(w*.035)} ${number(h*.08)}V${number(h*.035)}H${number(w*.1)}M${number(w*.9)} ${number(h*.965)}H${number(w*.965)}V${number(h*.92)}" fill="none" stroke="${a}" stroke-width="${number(Math.max(2,w*.003))}" opacity=".46"/>
</svg>
`;
}

function promptRecord(game, spec) {
  const shared = `Original key art for the fictional indie game ${game.title}; ${spec.subject}; ${spec.setting}; ${spec.mood}; premium painterly graphic-novel finish with crisp silhouette design, controlled palette of ${game.accentColor} and ${game.secondaryColor}, deep black-blue negative space, sophisticated game-publishing art direction`;
  return {
    gameId: game.id,
    cardPrompt: `${shared}; vertical 4:5 card composition, one unmistakable focal subject in the upper two thirds, readable at thumbnail size, leave calm lower-edge space for an HTML metadata overlay, no typography in the artwork`,
    coverPrompt: `${shared}; vertical 2:3 retail-cover composition, strong depth and iconic central silhouette, detailed environmental storytelling around the perimeter, reserve a quiet upper band for an external HTML title treatment, no embedded words`,
    heroPrompt: `${shared}; cinematic 16:9 panoramic composition, focal action weighted to the right, generous low-detail shadow space on the left for accessible HTML headline and actions, layered atmospheric depth, no embedded words`,
    galleryPrompts: [
      `Original in-world cinematic for ${game.title}: ${spec.moments[0]}; ${spec.setting}; 16:9 environmental storytelling frame, gameplay-readable staging, ${spec.mood}, palette led by ${game.accentColor} and ${game.secondaryColor}, no HUD, no typography`,
      `Original in-world cinematic for ${game.title}: ${spec.moments[1]}; ${spec.setting}; 16:9 alternate-angle scene, distinctive interaction and scale, ${spec.mood}, palette led by ${game.accentColor} and ${game.secondaryColor}, no HUD, no typography`
    ],
    negativePrompt: "logos, watermarks, copyrighted characters, recognizable franchise imagery, brand marks, readable text, illegible pseudo-text, generic gradient background, stock-photo look, duplicated figures, cluttered UI, excessive bloom, low contrast focal point",
    visualKeywords: spec.keywords
  };
}

function markSvg(size = 128, includeBackground = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128" role="img" aria-labelledby="mark-title">
  <title id="mark-title">FunISP signal portal mark</title>
  <defs><linearGradient id="mark-gradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#34F5FF"/><stop offset=".52" stop-color="#8E5CFF"/><stop offset="1" stop-color="#FF3EA5"/></linearGradient><filter id="mark-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  ${includeBackground ? `<rect width="128" height="128" rx="26" fill="#05070D"/>` : ""}
  <path d="M26 27h50l16 16v15H52v13h30v15H52v24H26z" fill="none" stroke="url(#mark-gradient)" stroke-width="8" stroke-linejoin="round" filter="url(#mark-glow)"/>
  <path d="M89 22h13v13H89zM96 68h16v16H96zM79 95h11v11H79zM14 54h9v9H14z" fill="url(#mark-gradient)"/>
  <path d="M82 35l13 8M82 80l14-4M80 101l-12-8M23 58l15-7" stroke="#DDFEFF" stroke-width="2" opacity=".6"/>
</svg>
`;
}

function logoSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="128" viewBox="0 0 560 128" role="img" aria-labelledby="logo-title logo-desc">
  <title id="logo-title">FunISP</title><desc id="logo-desc">FunISP signal portal emblem and geometric wordmark.</desc>
  <defs><linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#34F5FF"/><stop offset=".52" stop-color="#8E5CFF"/><stop offset="1" stop-color="#FF3EA5"/></linearGradient><filter id="logo-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <g transform="translate(4)"><path d="M26 27h50l16 16v15H52v13h30v15H52v24H26z" fill="none" stroke="url(#logo-gradient)" stroke-width="8" stroke-linejoin="round" filter="url(#logo-glow)"/><path d="M89 22h13v13H89zM96 68h16v16H96zM79 95h11v11H79zM14 54h9v9H14z" fill="url(#logo-gradient)"/></g>
  <text x="132" y="88" fill="#F5F7FF" font-family="Arial, Helvetica, sans-serif" font-size="68" font-weight="800" letter-spacing="7">FUNISP</text>
  <path d="M136 103H520" stroke="url(#logo-gradient)" stroke-width="3"/><path d="M522 103h24" stroke="#34F5FF" stroke-width="7"/>
</svg>
`;
}

function heroGridSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" role="img" aria-label="Abstract neon portal grid">
  <defs><linearGradient id="hg-bg" x2="0" y2="1"><stop stop-color="#05070D"/><stop offset="1" stop-color="#090B18"/></linearGradient><linearGradient id="hg-line"><stop stop-color="#34F5FF" stop-opacity="0"/><stop offset=".5" stop-color="#34F5FF"/><stop offset="1" stop-color="#8E5CFF" stop-opacity="0"/></linearGradient><radialGradient id="hg-v"><stop stop-color="#8E5CFF" stop-opacity=".2"/><stop offset="1" stop-color="#05070D" stop-opacity="0"/></radialGradient><filter id="hg-glow"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="1600" height="900" fill="url(#hg-bg)"/><ellipse cx="1180" cy="390" rx="530" ry="500" fill="url(#hg-v)"/>
  <g stroke="#34F5FF" stroke-opacity=".1" fill="none">${Array.from({length:15},(_,i)=>`<path d="M${i*120-80} 900L800 380L${i*120+480} 900"/>`).join("")}${Array.from({length:9},(_,i)=>`<path d="M0 ${470+i*i*6}H1600"/>`).join("")}</g>
  <g transform="translate(1180 390)" fill="none" filter="url(#hg-glow)"><ellipse rx="330" ry="330" stroke="#34F5FF" stroke-width="3" stroke-dasharray="40 18"/><ellipse rx="250" ry="250" stroke="#8E5CFF" stroke-width="7" stroke-dasharray="8 23" transform="rotate(-23)"/><ellipse rx="170" ry="170" stroke="url(#hg-line)" stroke-width="12" transform="rotate(31)"/></g>
  <g fill="#F5F7FF">${Array.from({length:55},(_,i)=>`<circle cx="${(i*197)%1550+25}" cy="${(i*83)%500+18}" r="${i%11===0?2.2:1}" opacity="${.16+(i%5)*.09}"/>`).join("")}</g>
  <path d="M130 156h92m-92 0v92M1470 720h-92m92 0v-92" stroke="#FF3EA5" stroke-width="3" opacity=".42"/>
</svg>
`;
}

function contactTerminalSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" role="img" aria-label="Abstract signal terminal circuitry">
  <defs><radialGradient id="ct-bg"><stop stop-color="#10152B"/><stop offset="1" stop-color="#05070D"/></radialGradient><filter id="ct-glow"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="ct-grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#34F5FF" stroke-opacity=".055"/></pattern></defs>
  <rect width="1600" height="1000" fill="url(#ct-bg)"/><rect width="1600" height="1000" fill="url(#ct-grid)"/>
  <g fill="none" stroke-linecap="square"><path d="M0 210h250l90 90h220l80-80h180" stroke="#34F5FF" stroke-width="3" opacity=".25"/><path d="M1600 760h-250l-90-90h-220l-80 80H780" stroke="#8E5CFF" stroke-width="3" opacity=".3"/><path d="M160 1000V830l100-100V570l-65-65V370" stroke="#FF3EA5" stroke-width="3" opacity=".21"/></g>
  <g transform="translate(1270 260)" fill="none" filter="url(#ct-glow)"><circle r="190" stroke="#34F5FF" stroke-width="3" stroke-dasharray="18 24" opacity=".5"/><circle r="128" stroke="#8E5CFF" stroke-width="8" stroke-dasharray="4 18" opacity=".55"/><path d="M-70 0H70M0-70V70" stroke="#34F5FF" stroke-width="2" opacity=".4"/></g>
  <g fill="#34F5FF">${[[250,210],[340,300],[560,300],[640,220],[820,220],[1350,760],[1260,670],[1040,670],[960,750],[780,750],[160,830],[260,730],[195,505]].map(([x,y],i)=>`<rect x="${x-5}" y="${y-5}" width="${i%4===0?18:10}" height="${i%4===0?18:10}" transform="rotate(45 ${x} ${y})" opacity="${.28+(i%4)*.12}"/>`).join("")}</g>
</svg>
`;
}

function notFoundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900" role="img" aria-label="A fragmented world beyond the map">
  <defs><radialGradient id="nf-planet" cx=".32" cy=".28"><stop stop-color="#74F7FF"/><stop offset=".4" stop-color="#6656CA"/><stop offset="1" stop-color="#10152B"/></radialGradient><filter id="nf-glow"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="1200" height="900" fill="#05070D"/>
  <g transform="translate(620 445)"><circle r="250" fill="url(#nf-planet)" stroke="#34F5FF" stroke-width="4" stroke-dasharray="65 17" filter="url(#nf-glow)"/><path d="M-240-45Q-70-130 65-35T250-48M-205 105Q-30 20 180 118" fill="none" stroke="#DDFBFF" stroke-opacity=".36" stroke-width="16"/><path d="M-58-247L22-102-38 5 72 91 13 242" fill="#05070D" stroke="#FF3EA5" stroke-width="6"/></g>
  <g fill="#8E5CFF" stroke="#34F5FF" stroke-width="3">${[[-310,-190,48],[-365,25,35],[-290,175,58],[285,-160,42],[338,42,63],[280,220,30]].map(([x,y,s],i)=>`<path d="M${620+x} ${445+y}l${s} -${s*.3} ${s*.25} ${s*.8} -${s*.8} ${s*.45}z" opacity="${.45+i*.07}"/>`).join("")}</g>
  <path d="M70 130h170m-170 0v170M1130 770H960m170 0V600" stroke="#34F5FF" stroke-width="4" opacity=".36"/>
  <g fill="#F5F7FF">${Array.from({length:38},(_,i)=>`<circle cx="${(i*283)%1110+45}" cy="${(i*137)%810+35}" r="${i%7===0?2.4:1}" opacity="${.15+(i%4)*.11}"/>`).join("")}</g>
</svg>
`;
}

function openGraphSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="og-title">
  <title id="og-title">FunISP — Publishing Worlds Worth Entering</title>
  <defs><linearGradient id="og-bg" x2="1" y2="1"><stop stop-color="#05070D"/><stop offset=".65" stop-color="#0B1020"/><stop offset="1" stop-color="#25154C"/></linearGradient><linearGradient id="og-g"><stop stop-color="#34F5FF"/><stop offset=".5" stop-color="#8E5CFF"/><stop offset="1" stop-color="#FF3EA5"/></linearGradient><filter id="og-glow"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="1200" height="630" fill="url(#og-bg)"/><g transform="translate(820 315)" fill="none" filter="url(#og-glow)"><circle r="236" stroke="#34F5FF" stroke-width="3" stroke-dasharray="36 18"/><circle r="168" stroke="#8E5CFF" stroke-width="8" stroke-dasharray="7 22" transform="rotate(20)"/><path d="M-65-90h125l45 45v42H8v38h75v42H8v72h-73z" stroke="url(#og-g)" stroke-width="18" stroke-linejoin="round"/></g>
  <text x="84" y="238" fill="#F5F7FF" font-family="Arial, Helvetica, sans-serif" font-size="88" font-weight="800" letter-spacing="8">FUNISP</text>
  <text x="88" y="308" fill="#34F5FF" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="5">INDEPENDENT GAME PUBLISHING</text>
  <text x="88" y="394" fill="#F5F7FF" font-family="Arial, Helvetica, sans-serif" font-size="37" font-weight="600">Publishing Worlds</text><text x="88" y="444" fill="#F5F7FF" font-family="Arial, Helvetica, sans-serif" font-size="37" font-weight="600">Worth Entering.</text>
  <path d="M88 494h360" stroke="url(#og-g)" stroke-width="5"/>
</svg>
`;
}

async function writeAsset(relativePath, content) {
  const destination = join(projectRoot, relativePath);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, content, "utf8");
}

async function main() {
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  if (!Array.isArray(catalog.games) || catalog.games.length === 0) {
    throw new Error("data/games.json does not contain a non-empty games array.");
  }

  const promptManifest = [];
  let generatedGameAssets = 0;

  for (const game of catalog.games) {
    const spec = artSpecs[game.slug];
    if (!spec) throw new Error(`Missing art specification for ${game.slug}.`);
    if (!scenes[spec.scene]) throw new Error(`Unknown scene "${spec.scene}" for ${game.slug}.`);
    for (const field of ["thumbnailImageAlt", "coverImageAlt", "heroImageAlt"]) {
      if (typeof game[field] !== "string" || !game[field].trim()) {
        throw new Error(`Missing ${field} for ${game.slug}.`);
      }
    }
    if (
      game.gallery !== undefined &&
      (!Array.isArray(game.gallery) ||
        game.gallery.some((item) => !item?.src || !item?.alt || !item?.caption))
    ) {
      throw new Error(`Every gallery record requires src, alt, and caption for ${game.slug}.`);
    }

    const gameDirectory = join(imagesRoot, "games", game.slug);
    await mkdir(gameDirectory, { recursive: true });

    let variant = 0;
    for (const [formatName, format] of Object.entries(formats)) {
      const output = makeGameSvg(game, spec, formatName, variant);
      await writeFile(join(gameDirectory, format.file), output, "utf8");
      generatedGameAssets += 1;
      variant += 1;
    }
    promptManifest.push(promptRecord(game, spec));
  }

  const unconfigured = Object.keys(artSpecs).filter((slug) => !catalog.games.some((game) => game.slug === slug));
  if (unconfigured.length) throw new Error(`Art specifications have no catalog entry: ${unconfigured.join(", ")}`);

  await writeAsset("images/image-prompts.json", `${JSON.stringify(promptManifest, null, 2)}\n`);
  await writeAsset("images/brand/logo.svg", logoSvg());
  await writeAsset("images/brand/mark.svg", markSvg(128, false));
  await writeAsset("images/brand/favicon.svg", markSvg(64, true));
  await writeAsset("images/backgrounds/hero-grid.svg", heroGridSvg());
  await writeAsset("images/backgrounds/contact-terminal.svg", contactTerminalSvg());
  await writeAsset("images/backgrounds/404-world.svg", notFoundSvg());
  await writeAsset("images/open-graph.svg", openGraphSvg());

  console.log(`Generated ${generatedGameAssets} game SVGs for ${catalog.games.length} games.`);
  console.log("Generated image prompt manifest and 7 shared brand/background assets.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
