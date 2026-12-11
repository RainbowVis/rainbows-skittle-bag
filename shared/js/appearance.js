// ---------- Interface Themes ----------
const UI_THEMES = {
    dark:         { name: 'Dark' },
    light:        { name: 'Light' },
    mint:         { name: 'Mint Green' },
    lime:         { name: 'Lime Green' },
    purple:       { name: 'Purple' },
    darkred:      { name: 'Dark Red' }
};

// ---------- Backgrounds ----------
// file = image inside the shared/assets/backgrounds/ (null = no picture)
// To add one: drop the file into the folder and add the line to the const.
const BACKGROUNDS = {
    none:             { name: 'None',        file: null },
    background_1:     { name: 'Library',     file: 'background_1.png' }
};

const UI_THEME_KEY = 'skittle-ui-theme';
const BG_KEY = 'skittle_background';
let currentUiTheme = 'dark';
let currentBackground = 'background_1';

try {
    const savedTheme = localStorage.getItem(UI_THEME_KEY);
    if (savedTheme in UI_THEMES) currentUiTheme = savedTheme;
    const savedBg = localStorage.getItem(BG_KEY);
    if (savedBg in BACKGROUNDS) currentBackground = savedBg;
} catch (err) { /* storage blocked: keep the defaults */ }

// Apply
function applyUiTheme() {
    document.documentElement.dataset.theme = currentUiTheme;
}

function applyBackground() {
    const layer = document.getElementById('bg-layer');
    if (!layer) return;
    const file = BACKGROUNDS[currentBackground].file;
    layer.style.backgroundImage = file ? `url('${ASSETS}/backgrounds/${file}')` : 'none';
}

applyUiTheme();

// ---------- Footer Dropdowns ----------
function fillSelect(id, options, current, onPick) {
    const select = document.getElementById(id);
    if (!select) return;
    select.innerHTML = Object.entries(options).map(([key, o]) =>
        `<option value="${key}" ${key === current ? 'selected' : ''}>${o.name}</option>`
    ).join('');
    select.addEventListener('change', () => onPick(select.value));
}

function setupAppearance() {
    fillSelect('ui-theme-select', UI_THEMES, currentUiTheme, (key) => {
        currentUiTheme = key;
        try {
            localStorage.setItem(UI_THEME_KEY, key);
        } catch (err) { }
        applyUiTheme();
    });

    fillSelect('bg-select', BACKGROUNDS, currentBackground, (key) => {
        currentBackground = key;
        try {
            localStorage.setItem(BG_KEY, key);
        } catch (err) { }
        applyBackground();
    });

    applyBackground();
}
