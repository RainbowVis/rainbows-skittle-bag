import { GIFEncoder, quantize, applyPalette } from "gifenc";

export function setupCapture({ renderer, scene, camera, root, paintBackground, applyPose, isSpinning, getName }) {
    const $ = s => document.querySelector(s);
    const button = $("#capture"), popup = $("#shot");
    const image = $("#shot-image"), link = $("#shot-download");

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

    async function makeGif() {
        const gif = GIFEncoder();
        const FRAMES = 72, DELAY = 40;
        const startAngle = root.rotation.y;
        const width = Math.min(480, renderer.domElement.width);

        function frame(i) {
            root.rotation.y = (i / FRAMES) * Math.PI * 2;
            applyPose((i / FRAMES) * 3 * (Math.PI * 2 / 6));
            const canvas = snapshot(width);
            return canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
        }

        const samples = [0, 18, 36, 54].map(i => frame(i).data);
        const all = new Uint8ClampedArray(samples[0].length * 4);
        samples.forEach((data, i) => all.set(data, i * data.length));
        const palette = quantize(all, 256);

        for (let i = 0; i < FRAMES; i++) {
            const { data, width: w, height: h } = frame(i);
            gif.writeFrame(applyPalette(data, palette), w, h,
                i === 0 ? { palette, delay: DELAY } : { delay: DELAY });
            button.textContent = `Making GIF… ${Math.round((i + 1) / FRAMES * 100)}%`;
            await new Promise(resolve => setTimeout(resolve));
        }
        gif.finish();
        root.rotation.y = startAngle;
        return new Blob([gif.bytes()], { type: "image/gif" });
    }

    const label = () => button.textContent = isSpinning() ? "Save Turntable GIF" : "Save Image";

    button.onclick = async () => {
        button.disabled = true;
        try {
            const spin = isSpinning();
            const blob = spin ? await makeGif()
                : await new Promise(resolve => snapshot(renderer.domElement.width).toBlob(resolve));
            URL.revokeObjectURL(link.href);
            link.href = image.src = URL.createObjectURL(blob);
            link.download = `${getName()}.${spin ? "gif" : "png"}`;
            popup.showModal();
        } catch (error) { console.error(error); }
        button.disabled = false;
        label();
    };
    $("#camera-mode").addEventListener("change", label);
    $("#shot-close").onclick = () => popup.close();
    label();
}