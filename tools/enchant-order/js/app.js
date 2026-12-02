// ---------- State ----------
const state = {
    edition: 'java',
    version: 21,
    item: 'sword',
    picked: {}
};

const VERSIONS = {
    java: [
        { label: '1.21.x', num: 21 },
        { label: '1.20.x', num: 20 },
        { label: '1.19.x', num: 19 },
        { label: '1.18.x', num: 18 },
        { label: '1.16.x', num: 16 },
        { label: '1.14 - 1.15', num: 14},
        { label: '1.9 - 1.13', num: 9}
    ],
    bedrock: [  // Placeholder list til I get specifications for Bedrock Edition enchantment rules
        { label: '1.21.x', num: 21 },
        { label: '1.20.x', num: 20 },
        { label: '1.19.x', num: 19 },
        { label: '1.16 - 1.18', num: 16 }
    ]
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const $ = (id) => document.getElementById(id);

// ---------- Rendering ----------
function renderVersions() {
    $('version-select').innerHTML = VERSIONS[state.edition]
        .map((v) => `<option value="${v.num}">${v.label}</option>`).join('');
    state.version = Number($('version-select').value);
}

function renderItems() {
    const ids = itemsFor(state.version);
    if (!ids.includes(state.item)) state.item = 'sword';
    $('items').innerHTML = ids.map((id) =>
        `<button class="slot ${id === state.item ? 'selected' : ''}" data-item="${id}">${ITEMS[id].name}</button>`
    ).join('');
}

function renderEnchants() {
    const list = enchantsFor(state.item, state.version);

    Object.keys(state.picked).forEach((id) => {
        if (!list.some((e) => e.id === id)) delete state.picked[id];
    });

    $('ench').innerHTML = list.map((e) => {
        const on = e.id in state.picked;
        const blocked = !on && Object.keys(state.picked).some(
            (id) => conflicts(e, ENCHANTS.find((x) => x.id === id))
        );
        const level = state.picked[e.id] || e.max;
        const options = Array.from({ length: e.max }, (_, i) =>
            `<option value="${i + 1}" ${i + 1 === level ? 'selected' : ''}>${ROMAN[i + 1]}</option>`
        ).join('');

        return `<div class="row ${blocked ? 'blocked' : ''}">
            <input type="checkbox" id="e-${e.id}" data-ench="${e.id}" ${on ? 'checked' : ''} ${blocked ? 'disabled' : ''}>
            <label for="e-${e.id}">${e.name}</label>
            <select data-level="${e.id}">${options}</select>
        </div>`;
    }).join('');
}

function updateButton() {
    $('calculate-btn').disabled = Object.keys(state.picked).length === 0;
}

function refresh() {
    renderItems();
    renderEnchants();
    updateButton();
}

// ---------- Events ----------
document.querySelectorAll('[data-edition]').forEach((btn) => {
    btn.addEventListener('click', () => {
        state.edition = btn.dataset.edition;
        document.querySelectorAll('[data-edition]').forEach((b) =>
            b.classList.toggle('selected', b === btn));
        renderVersions();
        refresh();
    });
});

$('version-select').addEventListener('change', (e) => {
    state.version = Number(e.target.value);
    refresh();
});

$('items').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-item]');
    if (!btn) return;
    state.item = btn.dataset.item;
    state.picked = {};
    refresh();
});

$('ench').addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.ench) {
        const id = t.dataset.ench;
        if (t.checked) state.picked[id] = Number(document.querySelector(`[data-level="${id}"]`).value);
        else delete state.picked[id];
    }   else if (t.dataset.level) {
        if (t.dataset.level in state.picked) state.picked[t.dataset.level] = Number(t.value);
    }
    renderEnchants();
    updateButton();
});

$('calculate-btn').addEventListener('click', () => {
    // PLACEHOLDER
    $('result').innerHTML = Object.entries(state.picked).map(([id, lvl]) => {
        const e = ENCHANTS.find((x) => x.id === id);
        return `<div class="step"><span>${e.name} ${ROMAN[lvl]}</span></div>`;
    }).join('');
});

// ---------- Start ----------
renderVersions();
refresh();