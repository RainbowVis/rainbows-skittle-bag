// ---------- Book Texture Themes ----------
// folder     = folder inside shared/assets/books/
// generic    = this theme's own "any enchantment" image (optional)
// gifs       = enchant files in this theme that are .gif instead of .png (optional)
// alias      = { enchantId: 'file name used by this pack' } (optional)
const ASSETS = '../../shared/assets';

const BOOK_THEMES = {
    default:
        {
            name: 'Default',
            folder: 'default'
        },
    
    xali:
        {
            name: "Xali's Enchanted Books",
            folder: 'xali',
            generic: 'generic.gif'
        },
    beautiful:    
        {
            name: 'Beautiful Enchanted Books',
            folder: 'beautiful',
            generic: 'generic.gif'
        },
    
    better:
        {
            name: 'Even Better Enchants',
            folder: 'better',
            generic: 'generic.png'
        },
    
    mars:
        {
            name: "Mar's Enchanted Books",
            folder: 'mars',
            alias: {
                sweeping_edge: 'sweeping'
            }
        },
    
    recovered:
        {
            name: 'Re-covered',
            folder: 'recovered',
            gifs: [
                'depth_strider',
                'fire_aspect',
                'fire_protection',
                'flame',
                'respiration',
                'soul_speed',
                'swift_sneak',
                'vanishing_curse'
            ]
        },
    
    bibliophilia:
        {
            name: 'Bibliophilia',
            folder: 'bibliophilia',
        }
};

const THEME_KEY = 'skittle-book-theme';
let currentTheme = 'default';

try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved in BOOK_THEMES) currentTheme = saved;
} catch (err) { /* storage blocked: keep the default */ }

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