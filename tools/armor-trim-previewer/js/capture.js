import * as THREE from "three";
import { GIFEncoder, quantize } from "gifenc";
import { gifFrame, reduceColors } from "./dither.js";

const CRC = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
});
function chunk(type, data) {
    const out = new Uint8Array(data.length + 12), view = new DataView(out.buffer);
    view.setUint32(0, data.length);
    out.set([...type].map(c => c.charCodeAt(0)), 4);
    out.set(data, 8);
    let crc = 0xffffffff;
    for (let i = 4; i < out.length - 4; i++) crc = CRC[(crc ^ out[i]) & 255] ^ (crc >>> 8);
    view.setUint32(out.length - 4, (crc ^ 0xffffffff) >>> 0);
    return out;
}
const numbers = (...pairs) => {
    const bytes = [];
    for (const [value, size] of pairs)
        for (let s = size - 1; s >= 0; s--) bytes.push((value >>> (s * 8)) & 255);
    return new Uint8Array(bytes);
};
async function readPng(canvas) {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    const file = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(file.buffer), found = { IHDR: [], IDAT: [] };
    for (let at = 8; at < file.length; at += view.getUint32(at) + 12) {
        const type = String.fromCharCode(...file.subarray(at + 4, at + 8));
        found[type]?.push(file.subarray(at + 8, at + 8 + view.getUint32(at)));
    }
    return found;
}

export function setupCapture({ renderer, scene, camera, root, paintBackground, applyPose, isSpinning, getName }) {
    const $ = s => document.querySelector(s);
    const button = $("#capture"), popup = $("#shot");
    const image = $("#shot-image"), link = $("#shot-download");
    const SPEED = 0.8;

    const MAX_ANIMATION = 4096;
    const chosenSize = () => Number($("#shot-size").value);
    const quality = () => Math.min(100, Math.max(1, Number($("#quality").value) || 100));
    const dither = () => $("#dither").value;

    const hidden = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    function snapshot(size) {
        hidden.setSize(size, size, false);
        const square = camera.clone();
        square.aspect = 1;
        square.updateProjectionMatrix();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        paintBackground(ctx, size, size);
        hidden.render(scene, square);
        ctx.drawImage(hidden.domElement, 0, 0, size, size);
        return canvas;
    }

    async function eachFrame(fps, use) {
        const seconds = Math.PI * 2 / SPEED;
        const total = Math.round(seconds * fps);
        const steps = Math.round(seconds * 6 / (Math.PI * 2));
        const size = Math.min(chosenSize(), MAX_ANIMATION);
        const startAngle = root.rotation.y;
        for (let i = 0; i < total; i++) {
            root.rotation.y = (i / total) * Math.PI * 2;
            applyPose((i / total) * steps * (Math.PI * 2 / 6));
            const shot = snapshot(size);
            await use(shot, i, total);
            shot.width = shot.height = 0;
            button.textContent = `Saving… ${Math.round((i + 1) / total * 100)}%`;
            await new Promise(resolve => setTimeout(resolve));
        }
        root.rotation.y = startAngle;
    }

    async function makeApng() {
        const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
        let sequence = 0;
        await eachFrame(30, async (canvas, i, total) => {
            if (quality() < 100) {
                const ctx = canvas.getContext("2d");
                const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
                reduceColors(image, quality(), dither());
                ctx.putImageData(image, 0, 0);
            }

            const { IHDR, IDAT } = await readPng(canvas);
            if (i === 0) {
                parts.push(chunk("IHDR", IHDR[0]));
                parts.push(chunk("acTL", numbers([total, 4], [0, 4])));
            }
            parts.push(chunk("fcTL", numbers([sequence++, 4], [canvas.width, 4], [canvas.height, 4],
                [0, 4], [0, 4], [1, 2], [30, 2], [0, 1], [0, 1])));
            for (const data of IDAT) {
                if (i === 0) { parts.push(chunk("IDAT", data)); continue; }
                const frameData = new Uint8Array(data.length + 4);
                frameData.set(numbers([sequence++, 4]));
                frameData.set(data, 4);
                parts.push(chunk("fdAT", frameData));
            }
        });
        parts.push(chunk("IEND", new Uint8Array()));
        return new Blob(parts, { type: "image/png" });
    }

    async function makeGif() {
        const gif = GIFEncoder();
        const clear = $("#scene-select").value === "transparent";
        const format = clear ? "rgba4444" : "rgb565";
        const colors = Math.max(2, Math.round(quality() * 2.56));
        const makePalette = data => quantize(data, colors, { format, oneBitAlpha: clear });
        const pixels = canvas =>
            canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;

        let shared = null;
        if ($("#global-palette").checked) {
            const start = root.rotation.y;
            const samples = [0, 1, 2, 3].map(side => {
                root.rotation.y = side * Math.PI / 2;
                return pixels(snapshot(256));
            });
            root.rotation.y = start;
            const all = new Uint8ClampedArray(samples[0].length * 4);
            samples.forEach((data, i) => all.set(data, i * data.length));
            shared = makePalette(all);
        }

        await eachFrame(25, (canvas, i) => {
            const data = pixels(canvas);
            const palette = shared || makePalette(data);
            const hole = clear ? palette.findIndex(color => color[3] === 0) : -1;
            const index = gifFrame(data, canvas.width, canvas.height, palette, dither(), format);
            gif.writeFrame(index, canvas.width, canvas.height, {
                palette: shared && i > 0 ? undefined : palette,
                delay: 40,
                transparent: hole >= 0,
                transparentIndex: Math.max(hole, 0),
                dispose: clear ? 2 : -1,
            });
        });
        gif.finish();
        return new Blob([gif.bytes()], { type: "image/gif" });
    }

    const label = () => button.textContent = isSpinning() ? "Save Turntable Animation" : "Save Image";

    button.onclick = async () => {
        if (isSpinning() && chosenSize() > 1024 && !confirm(
            "Large animations can take several minutes to render. It can crash the tab because of excessive usage. Continue?")) return;
        button.disabled = true;
        try {
            const spin = isSpinning(), gif = spin && $("#anim-format").value === "gif";
            const blob = !spin
                ? await new Promise(resolve => snapshot(chosenSize()).toBlob(resolve))
                : gif ? await makeGif() : await makeApng();
            URL.revokeObjectURL(link.href);
            link.href = image.src = URL.createObjectURL(blob);
            const size = spin ? Math.min(chosenSize(), MAX_ANIMATION) : chosenSize();
            link.download = `${getName()}${spin ? "-spin" : ""}-${size}px.${gif ? "gif" : "png"}`;
            popup.showModal();
        } catch (error) { console.error(error); }
        button.disabled = false;
        label();
    };
    $("#camera-mode").addEventListener("change", label);
    $("#shot-close").onclick = () => popup.close();
    label();
}