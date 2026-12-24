export function setupBackgrounds(box) {
    const $ = s => document.querySelector(s);
    const SCENES = {
        sky: ["#6fb1ff", "#d8efff"], sunset: ["#3b2a6e", "#ff9a5c"],
        nether: ["#2a0505", "#8c2a12"], end: ["#0b0713", "#3a2a55"],
        studio: ["#ffffff", "#b8b8b8"], green: ["#00b140", "#00b140"],
    };
    let custom = null;

    function themeColor() {
        for (let el = box.parentElement; el; el = el.parentElement) {
            const color = getComputedStyle(el).backgroundColor;
            if (color !== "rgba(0, 0, 0, 0)") return color;
        }
        return "#453055";
    }

    function paint(ctx, w, h) {
        const choice = $("#scene-select").value;
        if (choice === "transparent") return;
        if (choice === "custom" && custom) {
            const scale = Math.max(w / custom.width, h / custom.height);
            const cw = custom.width * scale, ch = custom.height * scale;
            ctx.drawImage(custom, (w - cw) / 2, (h - ch) / 2, cw, ch);
            return;
        }
        let fill;
        if (SCENES[choice]) {
            fill = ctx.createLinearGradient(0, 0, 0, h);
            SCENES[choice].forEach((color, i) => fill.addColorStop(i, color));
        } else {
            ctx.fillStyle = themeColor();
            ctx.fillRect(0, 0, w, h);
            fill = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
            fill.addColorStop(0, "rgba(255, 255, 255, 0.18)");
            fill.addColorStop(1, "rgba(0, 0, 0, 0.45)");
        }
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, w, h);
    }

    function show() {
        const canvas = document.createElement("canvas");
        canvas.width = box.clientWidth || 600;
        canvas.height = box.clientHeight || 600;
        paint(canvas.getContext("2d"), canvas.width, canvas.height);
        box.style.background = $("#scene-select").value === "transparent"
            ? "repeating-conic-gradient(#999 0 25%, #ccc 0 50%) 0 0 / 24px 24px"
            : `url(${canvas.toDataURL()}) center / 100% 100%`;
    }

    $("#scene-select").onchange = show;
    $("#scene-file").onchange = e => {
        if (!e.target.files[0]) return;
        const img = new Image();
        img.onload = () => {
            custom = img;
            $("#scene-select").value = "custom";
            show();
        };
        img.src = URL.createObjectURL(e.target.files[0]);
    };
    $("#ui-theme-select")?.addEventListener("change", () => setTimeout(show, 100));
    new ResizeObserver(show).observe(box);
    return paint;
}