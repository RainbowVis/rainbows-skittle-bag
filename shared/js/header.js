function buildHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;
    const current = document.body.dataset.page;

    const tabs = SITE_TABS.map(tab => {
        const entries = tab.items.length
            ? tab.items.map(item => {
                const inner = `
                    <img class="dropdown-icon" src="${ROOT}${item.icon}" alt="" onerror="this.remove()">
                    <span class="dropdown-text">
                        <span class="dropdown-title">${item.title}</span>
                        <span class="dropdown-desc">${item.desc}</span>
                    </span>`;
                return item.soon
                    ? `<div class="dropdown-item soon">${inner}</div>`
                    : `<a class="dropdown-item" href="${ROOT}${item.href}">${inner}</a>`;
            }).join('')
            : `<span class="dropdown-empty">Nothing here yet...</span>`;
        
        return `
            <div class="nav-item${tab.id === current ? ' current' : ''}">
                <a class="${tab.id}" href="${ROOT}${tab.href}">${tab.name}</a>
                <div class="dropdown">${entries}</div>
            </div>`;
    }).join('');

    mount.innerHTML = `<div class="header-row">${tabs}</div>`;
}

document.addEventListener('DOMContentLoaded', buildHeader);