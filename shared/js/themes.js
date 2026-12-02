// ---------- Book Texture Themes ----------
const BOOK_THEMES = {
    normal:      { name: 'Normal',                       folder: 'normal' },
    xali:        { name: "Xali's Enchanted Books",       folder: 'xali' },
    beautiful:   { name: 'Beautiful Enchanted Books',    folder: 'beautiful' }
};

const THEME_KEY = 'skittle-book-theme';
let currentTheme = 'normal';

try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved in BOOK_THEMES) currentTheme = saved;
} catch (err) { /* storage blocked: keep the default */ }

// ---------- Image Paths ----------
const ASSETS = '../../shared/assets';
const bookIconPath = (enchId) => `${ASSETS}/books/${BOOK_THEMES[currentTheme].folder}/${enchId}.png`;
const itemIconPath = (itemId) => `${ASSETS}/items/${itemId}.png`;
const iconTag = (src) => `<img class="icon" src="${src}" alt="" onerror="this.remove()">`;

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