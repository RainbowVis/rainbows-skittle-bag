import { applyPalette } from "gifenc";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function patterned(data, width, strength) {
    const copy = new Uint8ClampedArray(data);
    for (let i = 0, p = 0; i < copy.length; i += 4, p++) {
        const x = p % width, y = Math.floor(p / width);
        const nudge = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.47) * strength;
        copy[i] += nudge;
        copy[i + 1] += nudge;
        copy[i + 2] += nudge;
    }
    return copy;
}

function diffuse(data, width, height, pick, write) {
    let now = new Float32Array((width + 2) * 3), next = now.slice();
    const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = y * width + x, i = p * 4, e = (x + 1) * 3;
            if (data[i + 3] < 128) { write(p, null); continue; }
            const r = clamp(data[i] + now[e]);
            const g = clamp(data[i + 1] + now[e + 1]);
            const b = clamp(data[i + 2] + now[e + 2]);
            const color = pick(r, g, b);
            write(p, color);
            const share = (row, at, part) => {
                row[at] += (r - color[0]) * part;
                row[at + 1] += (g - color[1]) * part;
                row[at + 2] += (b - color[2]) * part;
            };
            share(now, e + 3, 7 / 16);
            share(next, e - 3, 3 / 16);
            share(next, e, 5 / 16);
            share(next, e + 3, 1 / 16);
        }
        [now, next] = [next, now];
        next.fill(0);
    }
}

export function gifFrame(data, width, height, palette, mode, format) {
    if (mode === "none") return applyPalette(data, palette, format);
    if (mode === "bayer") return applyPalette(patterned(data, width, 32), palette, format);

    const solid = palette.map((c, i) => [c[0], c[1], c[2], i, c[3] ?? 255]).filter(c => c[4] > 0);
    const hole = Math.max(0, palette.findIndex(c => c[3] === 0));
    const cache = new Map();
    const nearest = (r, g, b) => {
        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        let best = cache.get(key);
        if (!best) {
            let least = Infinity;
            for (const c of solid) {
                const gap = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2;
                if (gap < least) { least = gap; best = c; }
            }
            cache.set(key, best);
        }
        return best;
    };
    const out = new Uint8Array(width * height);
    diffuse(data, width, height, nearest, (p, color) => out[p] = color ? color[3] : hole);
    return out;
}

export function reduceColors(image, quality, mode) {
    const { data, width, height } = image;
    const step = 255 / (Math.max(4, Math.round(quality * 0.64)) - 1);
    const snap = v => Math.round(Math.round(v / step) * step);
    if (mode === "floyd") {
        diffuse(data, width, height, (r, g, b) => [snap(r), snap(g), snap(b)],
            (p, color) => { if (color) data.set(color, p * 4); });
        return;
    }
    const source = mode === "bayer" ? patterned(data, width, step) : data;
    for (let i = 0; i < data.length; i += 4) {
        for (let c = 0; c < 3; c++) data[i + c] = snap(source[i + c]);
    }
}