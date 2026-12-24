const BASE = "https://raw.githubusercontent.com/misode/mcmeta/26.2-assets/assets/minecraft/textures/";
const cache = new Map();

function load(path) {
    if (!cache.has(path)) {
        cache.set(path, new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = () => { cache.delete(path); reject(new Error("Missing: " + path)); };
            img.src = BASE + path + ".png";
        }));
    }
    return cache.get(path);
}

function toCanvas(img) {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    return [canvas, ctx];
}

async function pixels(path) {
    const [c, ctx] = toCanvas(await load(path));
    return ctx.getImageData(0, 0, c.width, c.height);
}

export async function recolor(path, material, type) {
    const palette = material.toLowerCase() + (type === material ? "_darker" : "");
    const [pattern, keys, colors] = await Promise.all([
        pixels(path),
        pixels("trims/color_palettes/trim_palette"),
        pixels(`trims/color_palettes/${palette}`),
    ]);

    const p = pattern.data, k = keys.data;
    for (let i = 0; i < p.length; i += 4) {
        if (p[i + 3] === 0) continue;
        for (let j = 0; j < k.length; j += 4) {
            if (p[i] === k[j] && p[i + 1] === k[j + 1] && p[i + 2] === k[j + 2]) {
                p.set(colors.data.slice(j, j + 3), i);
                break;
            }
        }
    }
    const canvas = document.createElement("canvas");
    canvas.width = pattern.width;
    canvas.height = pattern.height;
    canvas.getContext("2d").putImageData(pattern, 0, 0);
    return canvas;
}

export async function armorTexture({ template, armor, material }) {
    const [type, piece] = armor.split(" ");
    const layer = piece === "Leggings" ? "humanoid_leggings" : "humanoid";
    const file = type === "Turtle" ? "turtle_scute" : type.toLowerCase();
    const base = await load(`entity/equipment/${layer}/${file}`);
    const [canvas, ctx] = toCanvas(base);

    if (type === "Leather") {
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = "#a06540";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(base, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(await load(`entity/equipment/${layer}/leather_overlay`), 0, 0);
    }

    if (template && material) {
        const path = `trims/entity/${layer}/${template.toLowerCase()}`;
        ctx.drawImage(await recolor(path, material, type), 0, 0);
    }
    return canvas;
}