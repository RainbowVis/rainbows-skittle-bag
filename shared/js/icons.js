// ---------- Item Images ----------
const ICON_NAMES = {
    'leather:helmet':      'leather_cap',
    'leather:chestplate':  'leather_tunic',
    'leather:leggings':    'leather_pants',
    'turtle:helmet':       'turtle_shell'
};

function itemBase(itemId, material) {
    if (!material) return itemId;
    return ICON_NAMES[`${material}:${itemId}`] || `${material}_${itemId}`;
}

// Returns the list of files to try, in order
function itemSources(itemId, material, enchanted) {
    const base = itemBase(itemId, material);
    const dir = `${ASSETS}/items/${itemId}`;
    if (!enchanted) return [`${dir}/${base}.png`, `${dir}/${base}.webp`];
    return [
        `${dir}/enchanted_${base}.gif`,
        `${dir}/enchanted_${base}.webp`,
        `${dir}/${base}.png`
    ];
}

// ---------- Enchanted Book Images ----------
function bookSources(enchId, level) {
    const theme = BOOK_THEMES[currentTheme];
    const dir = `${ASSETS}/books/${theme.folder}`;
    const name = (theme.alias && theme.alias[enchId]) || enchId;
    const ext = (theme.gifs || []).includes(name) ? 'gif' : 'png';
    const list = [];

    if (theme.folder !== 'default') {
        list.push(`${dir}/${name}_${level}.${ext}`);
        list.push(`${dir}/${name}.${ext}`);
        if (theme.generic) list.push(`${dir}/${theme.generic}`);
    }
    list.push(`${ASSETS}/books/default/generic.gif`);
    return list;
}

// This is for "any enchantment" book, used for books holding several enchantments
function bookGenericSources() {
    const theme = BOOK_THEMES[currentTheme];
    const list = [];
    if (theme.folder !== 'default' && theme.generic) {
        list.push(`${ASSETS}/books/${theme.folder}/${theme.generic}`);
    }
    list.push(`${ASSETS}/books/default/generic.gif`);
    return list;
}

// ---------- <img> Builder (w/ fallbacks) ----------
function iconTag(sources, cls = '', title = '') {
    const list = Array.isArray(sources) ? sources : [sources];
    return `<img class="icon ${cls}" src="${list[0]}" data-fallbacks="${list.slice(1).join('|')}" alt="" title="${title}">`;
}

// ---------- Image Fail Checker ----------
document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.classList.contains('icon')) return;
    const rest = (img.dataset.fallbacks || '').split('|').filter(Boolean);
    if (rest.length) {
        img.src = rest.shift();
        img.dataset.fallbacks = rest.join('|');
    } else {
        img.remove();
    }
}, true);