const $ = selector => document.querySelector(selector);
const picker = $("#picker");
const grid = $("#picker-grid");
const slots = document.querySelectorAll("button.slot[data-type]");
const labels = { template: "Trim", armor: "Armor", material: "Material" };
const selected = { template: null, armor: null, material: null };
const FOLDERS = { template: "trims", armor: "armors", material: "materials" };

const MATERIAL_FILES = {
    Iron: ["iron_ingot"], Copper: ["copper_ingot"], Gold: ["gold_ingot"],
    Netherite: ["netherite_ingot"], Diamond: ["diamond"], Emerald: ["emerald"],
    Lapis: ["lapis_lazuli"], Redstone: ["redstone_dust", "redstone"],
    Amethyst: ["amethyst_shard"], Quartz: ["nether_quartz", "quartz"],
    Resin: ["resin_brick"],
};

const LEATHER_FILES = {
    Helmet: "leather_cap", Chestplate: "leather_tunic",
    Leggings: "leather_pants", Boots: "leather_boots",
};

function fileNames(type, name) {
    if (type === "material") return MATERIAL_FILES[name];
    const file = name.toLowerCase().replaceAll(" ", "_");
    const [kind, piece] = name.split(" ");
    if (name === "Turtle Helmet") return ["turtle_shell"];
    if (type === "armor" && kind === "Leather") return [LEATHER_FILES[piece]];
    if (type === "armor" && kind === "Gold") return [file.replace("gold", "golden"), file];
    return [file];
}

function fill(el, type, name) {
    el.textContent = "";
    el.title = name;
    const names = fileNames(type, name);
    const img = new Image();
    let i = 0;
    const path = () => `images/${FOLDERS[type]}/${names[i]}.png`;
    img.alt = name;
    img.onerror = () => {
        if (++i < names.length) img.src = path();
        else el.textContent = name;
    };
    img.src = path();
    el.appendChild(img);
}

let resultId = 0;
async function drawResult() {
    const id = ++resultId;
    const el = $("#result");
    const { template, armor, material } = selected;
    if (!(template && armor && material)) {
        el.textContent = "?";
        return;
    }
    const [type, piece] = armor.split(" ");
    const { recolor } = await import("./textures.js");
    const overlay = await recolor(`trims/items/${piece.toLowerCase()}_trim`, material, type);
    if (id !== resultId) return; // a newer pick won

    fill(el, "armor", armor);
    el.appendChild(overlay);
    const badge = new Image();
    badge.className = "badge";
    badge.src = `images/trims/${template.toLowerCase()}.png`;
    el.appendChild(badge);
    el.title = `${material} ${template} trim on ${armor}`;
}

const level = () => Number($("#version").value);
const available = type => DATA[type].filter(item => item.since <= level());

function fillVersions() {
    const list = VERSIONS[$("#edition").value.toLowerCase()];
    $("#version").innerHTML = list
        .map((v, i) => `<option value="${i}">${v}${i === list.length - 1 ? "+" : ""}</option>`)
        .reverse()
        .join("");
}

function refresh() {
    slots.forEach(slot => {
        const type = slot.dataset.type;
        if (!available(type).some(item => item.name === selected[type])) {
            selected[type] = null;
        }
        if (selected[type]) fill(slot, type, selected[type]);
        else slot.textContent = labels[type];
    });

    const { template, armor, material } = selected;
    $("#summary").textContent = template && armor && material
        ? `${material} ${template} trim on ${armor}`
        : "Pick all three slots.";
    drawResult().catch(console.error);
    document.dispatchEvent(new CustomEvent("trimchange", { detail: { ...selected } }));
}

slots.forEach(slot => {
    slot.onclick = () => {
        const type = slot.dataset.type;
        $("#picker-title").textContent = "Choose " + labels[type];
        grid.innerHTML = "";
        available(type).forEach(({ name }) => {
            const item = document.createElement("button");
            item.className = "slot";
            fill(item, type, name);
            item.onclick = () => {
                selected[type] = name;
                refresh();
                picker.close();
            };
            grid.appendChild(item);
        });
        picker.showModal();
    };
});

$("#edition").onchange = () => { fillVersions(); refresh(); };
$("#version").onchange = refresh;
$("#picker-close").onclick = () => picker.close();

fillVersions();
refresh();