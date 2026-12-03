// ---------- State ----------
const state = {
    edition: 'java',
    version: 26.02,
    item: 'sword',
    material: 'diamond',
    picked: {},
    levels: {}
};

const VERSIONS = {
    java: [
        { label: '26.2',                num: 26.02 },
        { label: '26.1',                num: 26.01 },
        { label: '1.21.9 - 1.21.11',    num: 21.09 },
        { label: '1.21 - 1.21.8',       num: 21 },
        { label: '1.20.x',              num: 20 },
        { label: '1.19.x',              num: 19 },
        { label: '1.18.x',              num: 18 },
        { label: '1.16.x - 1.17.x',     num: 16 },
        { label: '1.14 - 1.15',         num: 14},
        { label: '1.9 - 1.13',          num: 9}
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
const levelOf = (e) => state.picked[e.id] || state.levels[e.id] || e.max;

// ---------- Rendering ----------
function slotIcon(kind, ench, cls = '') {
    const names = ench.map((p) => `${enchById(p.id).name} ${ROMAN[p.level]}`).join(', ');
    if (kind === 'item') {
        const tip = ITEMS[state.item].name + (names ? ` (${names})` : '');
        return iconTag(itemSources(state.item, state.material, false), cls, tip);
    }
    const src = ench.length === 1 ? bookSources(ench[0].id, ench[0].level) : bookGenericSources();
    return iconTag(src, cls, names);
}

function renderVersions() {
    $('version-select').innerHTML = VERSIONS[state.edition]
        .map((v) => `<option value="${v.num}">${v.label}</option>`).join('');
    state.version = Number($('version-select').value);
}

function renderItems() {
    const ids = itemsFor(state.version);
    if (!ids.includes(state.item)) state.item = 'sword';
    $('items').innerHTML = ids.map((id) => {
        const mat = ITEMS[id].materials ? 'diamond' : null;
        return `<button class="slot ${id === state.item ? 'selected' : ''}" data-item="${id}">${iconTag(itemSources(id, mat, false))}${ITEMS[id].name}</button>`
    }).join('');
}

function renderMaterials() {
    const list = materialsFor(state.item, state.version);
    $('material-panel').hidden = list.length === 0;
    if (!list.includes(state.material)) {
        state.material = list.includes('diamond') ? 'diamond' : (list[0] || null);
    }
    $('materials').innerHTML = list.map((m) =>
        `<button class="slot ${m === state.material ? 'selected' : ''}" data-material="${m}">${iconTag(itemSources(state.item, m, false))}${MATERIALS[m].name}</button>`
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
        const level = levelOf(e);
        const options = Array.from({ length: e.max }, (_, i) =>
            `<option value="${i + 1}" ${i + 1 === level ? 'selected' : ''}>${ROMAN[i + 1]}</option>`
        ).join('');

        return `<div class="row ${blocked ? 'blocked' : ''}">
            <input type="checkbox" id="e-${e.id}" data-ench="${e.id}" ${on ? 'checked' : ''} ${blocked ? 'disabled' : ''}>
            <label for="e-${e.id}">${iconTag(bookSources(e.id, level))}${e.name}</label>
            <select data-level="${e.id}">${options}</select>
        </div>`;
    }).join('');
}

function updateButton() {
    $('calculate-btn').disabled = Object.keys(state.picked).length === 0;
}

function refresh() {
    renderItems();
    renderMaterials();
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

$('materials').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-material]');
    if (!btn) return;
    state.material = btn.dataset.material;
    renderMaterials();
})

$('ench').addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.ench) {
        const id = t.dataset.ench;
        if (t.checked) state.picked[id] = Number(document.querySelector(`[data-level="${id}"]`).value);
        else delete state.picked[id];
    }   else if (t.dataset.level) {
        const id = t.dataset.level;
        state.levels[id] = Number(t.value);
        if (id in state.picked) state.picked[id] = state.levels[id];
    }
    renderEnchants();
    updateButton();
});

$('calculate-btn').addEventListener('click', () => {
    const picks = Object.entries(state.picked).map(([id, level]) => ({ id, level }));

    let plan = optimize(state.item, picks);
    let tooMuch = false;

    if (!plan) {
        plan = optimize(state.item, picks, false);
        tooMuch = true;
    }

    const books = picks.map((p) =>
        iconTag(bookSources(p.id, p.level), 'small', `${enchById(p.id).name} ${ROMAN[p.level]}`)
    ).join('');
    const showcase = `<div class="showcase">
        ${iconTag(itemSources(state.item, state.material, false), 'big')}
        <span class="sign">+</span>
        <div class="books">${books}</div>
        <span class="sign">=</span>
        ${iconTag(itemSources(state.item, state.material, true), 'big')}
    </div>`;

    const steps = plan.steps.map((s, i) => {
        const bad = s.cost > MAX_LEVELS;
        return `<div class="step">
            <span class="num">${i + 1}</span>
            <div class="step-main">
                <div class="mini-anvil">
                    ${slotIcon(s.leftKind, s.leftEnch, 'small')}
                    <span class="sign">+</span>
                    ${slotIcon('book', s.rightEnch, 'small')}
                    <span class="sign">=</span>
                    ${slotIcon(s.resultKind, s.resultEnch, 'small')}
                </div>
                <span class="step-text">${s.left} + ${s.right}</span>
            </div>
            <span class="cost ${bad ? 'too-much' : ''}">${s.cost} lvls</span>
        </div>`;
    }).join('');

    const warning = tooMuch
        ? `<div class="notice">Too Expensive! Every order has at least one step costing 40+ levels in Survival.</div>`
        : '';
    
    $('result').innerHTML = showcase + warning + steps +
        `<div class="total">Total: ${plan.total} levels</div>`;
});

// ---------- Start ----------
setupThemeSelect(() => {
    refresh();
    if ($('result').innerHTML) {
        if ($('calculate-btn').disabled) $('result').innerHTML = '';
        else $('calculate-btn').click();
    }
});
renderVersions();
refresh();