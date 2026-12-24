import { GIFEncoder, quantize, applyPalette } from "gifenc";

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

    function snapshot(width) {
        const source = renderer.domElement;
        const canvas = document.createElement("canvas");
        const w = canvas.width = width;
        const h = canvas.height = Math.round(width * source.height / source.width);
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        paintBackground(ctx, w, h);
        renderer.render(scene, camera);
        ctx.drawImage(source, 0, 0, w, h);
        return canvas;
    }

    async function eachFrame(fps, use) {
        const seconds = Math.PI * 2 / SPEED;
        const total = Math.round(seconds * fps);
        const steps = Math.round(seconds * 6 / (Math.PI * 2));
        const width = Math.min(720, renderer.domElement.width);
        const startAngle = root.rotation.y;
        for (let i = 0; i < total; i++) {
            root.rotation.y = (i / total) * Math.PI * 2;
            applyPose((i / total) * steps * (Math.PI * 2 / 6));
            await use(snapshot(width), i, total);
            button.textContent = `Saving… ${Math.round((i + 1) / total * 100)}%`;
            await new Promise(resolve => setTimeout(resolve));
        }
        root.rotation.y = startAngle;
    }

    async function makeApng() {
        const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
        let sequence = 0;
        await eachFrame(30, async (canvas, i, total) => {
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
        await eachFrame(25, canvas => {
            const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
            const palette = quantize(data, 256, { format, oneBitAlpha: clear });
            const hole = clear ? palette.findIndex(color => color[3] === 0) : -1;
            gif.writeFrame(applyPalette(data, palette, format), canvas.width, canvas.height, {
                palette, delay: 40,
                transparent: hole >= 0, transparentIndex: Math.max(hole, 0),
                dispose: clear ? 2 : -1,
            });
        });
        gif.finish();
        return new Blob([gif.bytes()], { type: "image/gif" });
    }

    const label = () => button.textContent = isSpinning() ? "Save Turntable Animation" : "Save Image";

    button.onclick = async () => {
        button.disabled = true;
        try {
            const spin = isSpinning(), gif = spin && $("#anim-format").value === "gif";
            const blob = !spin
                ? await new Promise(resolve => snapshot(renderer.domElement.width).toBlob(resolve))
                : gif ? await makeGif() : await makeApng();
            URL.revokeObjectURL(link.href);
            link.href = image.src = URL.createObjectURL(blob);
            link.download = `${getName()}${spin ? "-spin" : ""}.${gif ? "gif" : "png"}`;
            popup.showModal();
        } catch (error) { console.error(error); }
        button.disabled = false;
        label();
    };
    $("#camera-mode").addEventListener("change", label);
    $("#shot-close").onclick = () => popup.close();
    label();
}