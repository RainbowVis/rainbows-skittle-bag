(() => {
    const INFO = {
        Sentry: ["Cobblestone", "Pillager outpost chests"],
        Vex: ["Cobblestone", "Woodland mansion chests"],
        Wild: ["Mossy Cobblestone", "Jungle temple chests"],
        Coast: ["Cobblestone", "Shipwreck chests"],
        Dune: ["Sandstone", "Desert pyramid chests"],
        Wayfinder: ["Terracotta", "Trail ruins (brush suspicious gravel)"],
        Raiser: ["Terracotta", "Trail ruins (brush suspicious gravel)"],
        Shaper: ["Terracotta", "Trail ruins (brush suspicious gravel)"],
        Host: ["Terracotta", "Trail ruins (brush suspicious gravel)"],
        Ward: ["Cobbled Deepslate", "Ancient city chests"],
        Silence: ["Cobbled Deepslate", "Ancient city chests"],
        Tide: ["Prismarine", "Dropped by elder guardians"],
        Snout: ["Blackstone", "Bastion remnant chests"],
        Rib: ["Netherrack", "Nether fortress chests"],
        Eye: ["End Stone", "Stronghold chests"],
        Spire: ["Purpur Block", "End city chests"],
        Flow: ["Breeze Rod", "Trial chambers, ominous vaults"],
        Bolt: ["Block of Copper", "Trial chambers, vaults"],
    };

    function cell(folder, name) {
        const div = document.createElement("div");
        div.className = "slot";
        div.title = name;
        const img = new Image();
        img.alt = name;
        img.onerror = () => div.textContent = name;
        img.src = `images/${folder}/${name.toLowerCase().replaceAll(" ", "_")}.png`;
        div.appendChild(img);
        return div;
    }

    document.addEventListener("trimchange", e => {
        const name = e.detail.template;
        const panel = document.querySelector("#trim-info");
        panel.hidden = !name;
        if (!name) return;

        const [block, where] = INFO[name];
        document.querySelector("#where").textContent = where;

        const d = () => cell("materials", "Diamond");
        document.querySelector("#craft").replaceChildren(
            d(), cell("trims", name), d(),
            d(), cell("blocks", block), d(),
            d(), d(), d());
    });
})();