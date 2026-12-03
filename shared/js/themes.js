// ---------- Book Texture Themes ----------
const BOOK_THEMES = {
    default:      { name: 'Default',                      folder: 'default' },
    xali:         { name: "Xali's Enchanted Books",       folder: 'xali',         map: {} },
    beautiful:    { name: 'Beautiful Enchanted Books',    folder: 'beautiful',    map: {} },
    better:       { name: 'Even Better Enchants',         folder: 'better',       map: {} },
    mars:         { name: "Mar's Enchanted Books",        folder: 'mars',         map: {} },
    recovered:    { name: 'Re-covered',                   folder: 'recovered',    map: {} },
    bibliophilia: { name: 'Bibliophilia',                 folder: 'bibliophilia', map: {} }
};

const THEME_KEY = 'skittle-book-theme';
let currentTheme = 'default';

try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved in BOOK_THEMES) currentTheme = saved;
} catch (err) { /* storage blocked: keep the default */ }

// ---------- Image Paths ----------
const ASSETS = '../../shared/assets';

const bookFolder = () => `${ASSETS}/books/${BOOK_THEMES[currentTheme].folder}`;

const bookIconPath = (enchId) => {
    const map = BOOK_THEMES[currentTheme].map || {};
    return `${bookFolder()}/${map[enchId] || enchId + '.png'}`;
};

const bookGenericPath = () => `${bookFolder()}/generic.gif`;
const itemIconPath = (itemId) => `${ASSETS}/items/${itemId}.png`;

// Fallback
const iconTag = (src, fallback) => {
    const onerr = fallback
        ? `this.onerror=function(){this.remove()};this.src='${fallback}'`
        : `this.remove()`;
    return `<img class="icon" src="${src}" alt="" onerror="${onerr}">`;
}

// ---------- Footer Dropdown ----------
function setupThemeSelect(onChange) {
    const select = document.getElementById('theme-select');
    select.innerHTML = Object.entries(BOOK_THEMES).map(([key, t]) =>
        `<option value="${key}" ${key === currentTheme ? 'selected' : ''}>${t.name}</option>`
    ).join('');

    select.addEventListener('change', () => {
        currentTheme = select.value;
        try { localStorage.setItem(THEME_KEY, currentTheme); } catch (err) { }
        onChange();
    });
}