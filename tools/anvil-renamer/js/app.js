const colors = {
    0: "#000000",
    1: "#0000AA",
    2: "#00AA00",
    3: "#00AAAA",
    4: "#AA0000",
    5: "#AA00AA",
    6: "#FFAA00",
    7: "#AAAAAA",
    8: "#555555",
    9: "#5555FF",
    a: "#55FF55",
    b: "#55FFFF",
    c: "#FF5555",
    d: "#FF55FF",
    e: "#FFFF55",
    f: "#FFFFFF"
};

const colorNames = [
    "black",
    "dark_blue",
    "dark_green",
    "dark_aqua",
    "dark_red",
    "dark_purple",
    "gold",
    "gray",
    "dark_gray",
    "blue",
    "green",
    "aqua",
    "red",
    "light_purple",
    "yellow",
    "white"
];

const labels = {
    k: "?",
    l: "B",
    n: "U",
    o: "I",
    r: "R"
};

const names = {
    k: "Obfuscated",
    l: "Bold",
    n: "Underlined",
    o: "Italic",
    r: "Reset"
};

const $ = id => document.getElementById(id);
const nameBox = $("item-name");
const toSection = text => text.replace(/&([0-9a-fklnor])/gi, "§$1");

function update() {
    const text = toSection(nameBox.value);
    const item = $("item").value;
    const preview = $("name-preview");
    preview.textContent = "";
    let style = {};
    const parts = [];

    text.split(/§([0-9a-fklnor])/i).forEach((part, i) => {
        if (i % 2) {
            const code = part.toLowerCase();
            if (colors[code]) style = {
                color: code
            }
            else if (code === "r") style = {};
            else style[code] = true;
        }   else if (part) {
            const span = document.createElement("span");
            span.textContent = part;
            span.style.color = colors[style.color] || "";
            span.style.fontWeight = style.l ? "bold" : "normal";
            span.style.fontStyle = style.o ? "italic" : "normal";
            span.style.textDecoration = style.n ? "underline" : "none";
            if (style.k) {
                span.className = "obfuscated";
                span.dataset.text = part;
            }
            preview.appendChild(span);

            const piece = {
                text: part,
                italic: !!style.o
            };
            if (style.color) piece.color = colorNames[parseInt(style.color, 16)];
            if (style.l) piece.bold = true;
            if (style.n) piece.underlined = true;
            if (style.k) piece.obfuscated = true;
            parts.push(piece);
        }
    });

    const hasName = preview.textContent.trim() !== "";
    if (!hasName) preview.textContent = $("item").selectedOptions[0].text;

    $("icon-in").src = $("icon-out").src = `images/${item}.png`;
    $("slot-out").classList.toggle("empty", !hasName);
    $("tooltip").replaceChildren(...[...preview.childNodes].map(node => node.cloneNode(true)));

    const isJava = $("edition").value === "java";
    const canCommand = isJava && hasName;
    let command = isJava ? "Type a name first." : "Bedrock's /give can't set item names.";
    if (canCommand) {
        const name = JSON.stringify({ text: "", italic: false, extra: parts });
        command = `/give @p minecraft:${item}[custom_name=${name}]`;
    }
    $("command").textContent = command;
    $("copy-command").disabled = !canCommand;

    $("arrow").textContent = hasName ? "➜" : "✖";
    $("cost").hidden = !hasName;
    $("char-count").textContent = nameBox.value.length;
    
    let note = "";
    if (canCommand && command.length > 256) note = "Too long for chat: paste the command into a command block!";
    else if (isJava && text.includes("§")) note = "A Java anvil can't apply these codes, but the /give command can!";
    else if (!isJava && /§n/i.test(text)) note = "Bedrock shows §n as a color, not underline!";
    $("note").textContent = note;
}

[..."0123456789abcdefklnor"].forEach(code => {
    const button = document.createElement("button");
    button.type = "button";
    button.title = (names[code] || "Color") + " &" + code;;
    if (colors[code]) button.style.background = colors[code];
    else button.textContent = labels[code];

    button.addEventListener("click", () => {
        if (nameBox.value.length + 2 > nameBox.maxLength) return;
        nameBox.setRangeText("&" + code, nameBox.selectionStart, nameBox.selectionEnd, "end");
        nameBox.focus();
        update();
    });
    $(colors[code] ? "swatches" : "style-swatches").appendChild(button);
});

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&?";

setInterval(() => {
    document.querySelectorAll(".obfuscated").forEach(span => {
        span.textContent = span.dataset.text.replace(/\S/g,
            () => glyphs[Math.floor(Math.random() * glyphs.length)]);
    });
}, 60);

function copy(button, text) {
    const label = button.textContent;
    const show = message => {
        button.textContent = message;
        setTimeout(() => button.textContent = label, 1500);
    };
    navigator.clipboard.writeText(text)
        .then(() => show("Copied!"))
        .catch(() => show("Copy Failed!"));
}

nameBox.addEventListener("input", update);
$("edition").addEventListener("change", update);
$("item").addEventListener("change", update);
$("copy").addEventListener("click", e => copy(e.target, toSection(nameBox.value)));
$("copy-command").addEventListener("click", e => copy(e.target, $("command").textContent));


update();
setupAppearance();