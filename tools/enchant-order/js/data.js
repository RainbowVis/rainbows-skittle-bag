// ---------- Item Groups ----------
const ARMOR = ['helmet', 'chestplate', 'leggings', 'boots'];
const TOOLS = ['pickaxe', 'axe', 'shovel', 'hoe'];
const MISC  = ['shears', 'shield', 'elytra', 'flint_steel', 'carrot_stick', 'fungus_stick', 'brush'];
const ALL   = ['sword', ...TOOLS, 'bow', 'crossbow', 'trident', 'mace', 'rod', 'spear', ...ARMOR, ...MISC];

// ---------- Materials ----------
const MATERIALS = {
    wooden:        { name: 'Wooden',          since: 0 },
    leather:       { name: 'Leather',         since: 0 },
    stone:         { name: 'Stone',           since: 0 },
    chainmail:     { name: 'Chainmail',       since: 0 },
    iron:          { name: 'Iron',            since: 0 },
    golden:        { name: 'Golden',          since: 0 },
    diamond:       { name: 'Diamond',         since: 0 },
    turtle:        { name: 'Turtle Shell',    since: 13 },
    netherite:     { name: 'Netherite',       since: 16 },
    copper:        { name: 'Copper',          since: 21.09 }
};

const TOOL_MATS = [
    'wooden',
    'stone',
    'copper',
    'iron',
    'golden',
    'diamond',
    'netherite'
];

const ARMOR_MATS = [
    'leather',
    'chainmail',
    'copper',
    'iron',
    'golden',
    'diamond',
    'netherite'
];

// ---------- Items: "since" = first Java minor version it exists (1.14 -> 14) ----------
const ITEMS = {
    sword:          { name: 'Sword',                    since: 0,          materials: TOOL_MATS },
    pickaxe:        { name: 'Pickaxe',                  since: 0,          materials: TOOL_MATS },
    axe:            { name: 'Axe',                      since: 0,          materials: TOOL_MATS },
    shovel:         { name: 'Shovel',                   since: 0,          materials: TOOL_MATS },
    hoe:            { name: 'Hoe',                      since: 0,          materials: TOOL_MATS },
    bow:            { name: 'Bow',                      since: 0 },
    rod:            { name: 'Fishing Rod',              since: 0 },
    helmet:         { name: 'Helmet',                   since: 0,          materials: [...ARMOR_MATS, 'turtle'] },
    chestplate:     { name: 'Chestplate',               since: 0,          materials: ARMOR_MATS },
    leggings:       { name: 'Leggings',                 since: 0,          materials: ARMOR_MATS },
    boots:          { name: 'Boots',                    since: 0,          materials: ARMOR_MATS },
    trident:        { name: 'Trident',                  since: 13 },
    crossbow:       { name: 'Crossbow',                 since: 14 },
    mace:           { name: 'Mace',                     since: 21 },
    shears:         { name: 'Shears',                   since: 0 },
    flint_steel:    { name: 'Flint and Steel',          since: 0 },
    carrot_stick:   { name: 'Carrot on a Stick',        since: 0 },
    shield:         { name: 'Shield',                   since: 9 },
    elytra:         { name: 'Elytra',                   since: 9 },
    fungus_stick:   { name: 'Warped Fungus on a Stick', since: 16 },
    brush:          { name: 'Brush',                    since: 20 },
    spear:          { name: 'Spear',                    since: 21.11,      materials: TOOL_MATS }
};

// ---------- Enchantments ----------
// max       = maximum level of the enchantment
// mult      = ITEM anvil cost multiplier (a book uses half of this, minimum 1)
// since     = first Java minor version it exists
// items     = array of items that can be enchanted with this enchantment
// group     = group of enchantments that are mutually exclusive (only one can be applied to an item)
// conflicts = array of enchantments that cannot be applied to the same item
const ENCHANTS = [
    // --- Armor Enchants ---
    { id: 'protection',            name: 'Protection',            max: 4, mult: 1, since: 0,      items: ARMOR, group: 'prot' },
    { id: 'fire_protection',       name: 'Fire Protection',       max: 4, mult: 2, since: 0,      items: ARMOR, group: 'prot' },
    { id: 'blast_protection',      name: 'Blast Protection',      max: 4, mult: 4, since: 0,      items: ARMOR, group: 'prot' },
    { id: 'projectile_protection', name: 'Projectile Protection', max: 4, mult: 2, since: 0,      items: ARMOR, group: 'prot' },
    { id: 'thorns',                name: 'Thorns',                max: 3, mult: 8, since: 0,      items: ARMOR },
    { id: 'respiration',           name: 'Respiration',           max: 3, mult: 4, since: 0,      items: ['helmet'] },
    { id: 'aqua_affinity',         name: 'Aqua Affinity',         max: 1, mult: 4, since: 0,      items: ['helmet'] },
    { id: 'feather_falling',       name: 'Feather Falling',       max: 4, mult: 2, since: 0,      items: ['boots'] },
    { id: 'depth_strider',         name: 'Depth Strider',         max: 3, mult: 4, since: 0,      items: ['boots'], group: 'walk' },
    { id: 'frost_walker',          name: 'Frost Walker',          max: 2, mult: 4, since: 9,      items: ['boots'], group: 'walk' },
    { id: 'soul_speed',            name: 'Soul Speed',            max: 3, mult: 8, since: 16,     items: ['boots'] },
    { id: 'swift_sneak',           name: 'Swift Sneak',           max: 3, mult: 8, since: 19,     items: ['leggings'] },
    { id: 'binding_curse',         name: 'Curse of Binding',      max: 1, mult: 8, since: 11,     items: [...ARMOR, 'elytra'] },

    // --- Weapon Enchants ---
    { id: 'sharpness',             name: 'Sharpness',             max: 5, mult: 1, since: 0,      items: ['sword', 'axe', 'spear'], group: 'dmg' },
    { id: 'smite',                 name: 'Smite',                 max: 5, mult: 2, since: 0,      items: ['sword', 'axe', 'mace', 'spear'], group: 'dmg' },
    { id: 'bane_of_arthropods',    name: 'Bane of Arthropods',    max: 5, mult: 2, since: 0,      items: ['sword', 'axe', 'mace', 'spear'], group: 'dmg' },
    { id: 'knockback',             name: 'Knockback',             max: 2, mult: 2, since: 0,      items: ['sword', 'spear'] },
    { id: 'fire_aspect',           name: 'Fire Aspect',           max: 2, mult: 4, since: 0,      items: ['sword', 'mace', 'spear'] },
    { id: 'looting',               name: 'Looting',               max: 3, mult: 4, since: 0,      items: ['sword', 'spear'] },
    { id: 'sweeping_edge',         name: 'Sweeping Edge',         max: 3, mult: 4, since: 11,     items: ['sword'] },
    { id: 'lunge',                 name: 'Lunge',                 max: 3, mult: 2, since: 21.11,  items: ['spear'] },

    // --- Tool Enchants ---
    { id: 'efficiency',            name: 'Efficiency',            max: 5, mult: 1, since: 0,      items: [...TOOLS, 'shears'] },
    { id: 'silk_touch',            name: 'Silk Touch',            max: 1, mult: 8, since: 0,      items: [...TOOLS, 'shears'], group: 'fortune' },
    { id: 'fortune',               name: 'Fortune',               max: 3, mult: 4, since: 0,      items: TOOLS, group: 'fortune' },

    // --- Mace Enchants ---
    { id: 'density',               name: 'Density',               max: 5, mult: 2, since: 21,     items: ['mace'], group: 'dmg' },
    { id: 'breach',                name: 'Breach',                max: 4, mult: 4, since: 21,     items: ['mace'], group: 'dmg' },
    { id: 'wind_burst',            name: 'Wind Burst',            max: 3, mult: 4, since: 21,     items: ['mace'] },

    // --- Bow Enchants ---
    { id: 'power',                 name: 'Power',                 max: 5, mult: 1, since: 0,      items: ['bow'] },
    { id: 'punch',                 name: 'Punch',                 max: 2, mult: 4, since: 0,      items: ['bow'] },
    { id: 'flame',                 name: 'Flame',                 max: 1, mult: 4, since: 0,      items: ['bow'] },
    { id: 'infinity',              name: 'Infinity',              max: 1, mult: 8, since: 0,      items: ['bow'], group: 'inf' },

    // --- Crossbow Enchants ---
    { id: 'multishot',             name: 'Multishot',             max: 1, mult: 4, since: 14,     items: ['crossbow'], group: 'xbow' },
    { id: 'piercing',              name: 'Piercing',              max: 4, mult: 1, since: 14,     items: ['crossbow'], group: 'xbow' },
    { id: 'quick_charge',          name: 'Quick Charge',          max: 3, mult: 2, since: 14,     items: ['crossbow'] },

    // --- Trident Enchants ---
    { id: 'impaling',              name: 'Impaling',              max: 5, mult: 4, since: 13,     items: ['trident'] },
    { id: 'riptide',               name: 'Riptide',               max: 3, mult: 4, since: 13,     items: ['trident'], conflicts: ['loyalty', 'channeling'] },
    { id: 'loyalty',               name: 'Loyalty',               max: 3, mult: 2, since: 13,     items: ['trident'] },
    { id: 'channeling',            name: 'Channeling',            max: 1, mult: 8, since: 13,     items: ['trident'] },

    // --- Fishing Rod Enchants ---
    { id: 'luck_of_the_sea',       name: 'Luck of the Sea',       max: 3, mult: 4, since: 0,      items: ['rod'] },
    { id: 'lure',                  name: 'Lure',                  max: 3, mult: 4, since: 0,      items: ['rod'] },

    // --- Miscellaneous Enchants ---
    { id: 'unbreaking',            name: 'Unbreaking',            max: 3, mult: 2, since: 0,      items: ALL },
    { id: 'mending',               name: 'Mending',               max: 1, mult: 4, since: 9,      items: ALL, group: 'inf' },
    { id: 'vanishing_curse',       name: 'Curse of Vanishing',    max: 1, mult: 8, since: 11,     items: ALL }
];

// ---------- Helper Functions ----------
const bookMult = (e) => Math.max(1, Math.floor(e.mult / 2));

const itemsFor = (ver) =>
    Object.keys(ITEMS).filter((k) => ITEMS[k].since <= ver);

const materialsFor = (item, ver) =>
    (ITEMS[item].materials || []).filter((m) => MATERIALS[m].since <= ver);

const enchantsFor = (item, ver) =>
    ENCHANTS.filter((e) => e.items.includes(item) && e.since <= ver);

const conflicts = (a, b) =>
    a.id !== b.id && (
        (a.group && a.group === b.group) ||
        (a.conflicts || []).includes(b.id) ||
        (b.conflicts || []).includes(a.id)
    );