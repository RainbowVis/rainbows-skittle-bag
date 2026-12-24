(() => {
    const $ = s => document.querySelector(s);
    const MENUS = { camera: "#camera-mode", bg: "#scene-select", pose: "#pose", model: "#model" };
    const CHECKS = { full: "#full-set", walk: "#walk" };
    let skinName = "";

    $("#load-skin").addEventListener("click", () => skinName = $("#username").value.trim());
    $("#skin-file").addEventListener("change", () => skinName = "");

    function buildLink() {
        const p = new URLSearchParams();
        const edition = $("#edition").value;
        p.set("edition", edition);
        p.set("version", VERSIONS[edition][$("#version").value]);
        for (const key in selected) if (selected[key]) p.set(key, selected[key]);
        p.set("view", $('[data-view][aria-pressed="true"]')?.dataset.view || "stand");
        for (const key in MENUS) p.set(key, $(MENUS[key]).value);
        if (p.get("bg") === "custom") p.set("bg", "theme");
        for (const key in CHECKS) p.set(key, $(CHECKS[key]).checked ? "1" : "0");
        if (/^\w{3,16}$/.test(skinName)) p.set("skin", skinName);
        return location.href.split("#")[0] + "#" + p;
    }

    function setMenu(selector, value) {
        const menu = $(selector);
        if (![...menu.options].some(o => o.value === value)) return;
        menu.value = value;
        menu.dispatchEvent(new Event("change"));
    }

    function openLink() {
        const p = new URLSearchParams(location.hash.slice(1));
        if (!p.has("edition")) return;

        setMenu("#edition", p.get("edition"));
        const index = VERSIONS[$("#edition").value].indexOf(p.get("version"));
        setMenu("#version", String(index));
        for (const key in selected) selected[key] = p.get(key);
        refresh();

        for (const key in CHECKS) {
            $(CHECKS[key]).checked = p.get(key) === "1";
        }
        $("#full-set").dispatchEvent(new Event("change"));
        for (const key in MENUS) setMenu(MENUS[key], p.get(key));
        document.querySelectorAll("[data-view]").forEach(button => {
            if (button.dataset.view === p.get("view")) button.click();
        });
        if (p.has("skin")) {
            $("#username").value = p.get("skin");
            $("#load-skin").click();
        }
    }

    $("#share").onclick = async () => {
        const link = buildLink();
        history.replaceState(null, "", link);
        try {
            await navigator.clipboard.writeText(link);
            $("#share-note").textContent = "Link copied!";
        } catch {
            $("#share-note").textContent = link;
        }
    };

    document.addEventListener("DOMContentLoaded", openLink);
    window.addEventListener("hashchange", openLink);
})();