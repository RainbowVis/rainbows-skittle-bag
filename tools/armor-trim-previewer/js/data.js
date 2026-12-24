const VERSIONS = {
    java: [
        "1.20",
        "1.21",
        "1.21.4",
        "1.21.9"
    ],

    bedrock: [
        "1.20.0",
        "1.21.0",
        "1.21.50",
        "1.21.111"
    ],
};

const make = (since, names) => names.map(name => ({ name, since }));

const DATA = {
    template: [
        ...make(0, [
            "Sentry",
            "Vex",
            "Wild",
            "Coast",
            "Dune",
            "Wayfinder",
            "Raiser",
            "Shaper",
            "Host",
            "Ward",
            "Silence",
            "Tide",
            "Snout",
            "Rib",
            "Eye",
            "Spire"
        ]),
        ...make(1, [
            "Flow",
            "Bolt"
        ]),
    ],

    material: [
        ...make(0, [
            "Iron",
            "Copper",
            "Gold",
            "Netherite",
            "Diamond",
            "Emerald",
            "Lapis",
            "Redstone",
            "Amethyst",
            "Quartz"
        ]),
        ...make(2, [
            "Resin"
        ]),
    ],
    
    armor: [],
};

const PIECES = [
    "Helmet",
    "Chestplate",
    "Leggings",
    "Boots"
];

["Leather", "Chainmail", "Iron", "Gold", "Diamond", "Netherite", "Copper"]
    .forEach(type => {
        const since = type === "Copper" ? 3 : 0;
        DATA.armor.push(...make(since, PIECES.map(piece => type + " " + piece)));
    });
DATA.armor.push({ name: "Turtle Helmet", since: 0 });