(() => {
    const COLORS = {
        Quartz: "#e3d4c4",
        Iron: "#ececec",
        Netherite: "#8a7f80",
        Redstone: "#c4220f",
        Copper: "#b4684d",
        Gold: "#deb12d",
        Emerald: "#11a036",
        Diamond: "#6eecd2",
        Lapis: "#5a88bd",
        Amethyst: "#9a5cc6",
        Resin: "#fc7812",
    };
    const tip = document.createElement("div");
    tip.id = "mc-tooltip";
    tip.popover = "manual";
    let picks = {};
    document.addEventListener("trimchange", e => picks = e.detail);

    function line(text, color = "") {
        const div = document.createElement("div");
        div.textContent = text;
        div.style.color = color;
        return div;
    }

    function linesFor(el, name) {
        if (el.id === "result") {
            const { template, armor, material } = picks;
            return [line(armor), line("Upgrade:", "#aaa"),
                line(` ${template} Armor Trim`, COLORS[material]),
                line(` ${material} Material`, COLORS[material])];
            }
            if (DATA.template.some(t => t.name === name)) {
                return [line(`${name} Armor Trim`, "#55ffff"), line("Smithing Template", "#aaa")];
            }
            if (DATA.material.some(m => m.name === name)) {
                return [line(name, COLORS[name]), line("Trim Material", "#aaa")];
            }
            return [line(name)];
        }

        const hide = () => { if (tip.matches(":popover-open")) tip.hidePopover(); };
        function move(e) {
            tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px";
            tip.style.top = Math.max(8, e.clientY - 30) + "px";
        }

        document.addEventListener("mouseover", e => {
            hide();
            const el = e.target.closest(".slot");
            const name = el && (el.title || el.dataset.tip);
            if (!name || (!el.querySelector("img") && el.textContent !== name)) return;
            el.dataset.tip = name;
            el.removeAttribute("title");
            tip.replaceChildren(...linesFor(el, name));
            (el.closest("dialog") || document.body).appendChild(tip);
            tip.showPopover();
            move(e);
        });
        document.addEventListener("mousemove", move);
        document.addEventListener("click", hide);
})();