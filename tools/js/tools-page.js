document.addEventListener('DOMContentLoaded', () => {
    const tools = SITE_TABS.find(t => t.id === 'tools').items;
    document.getElementById('tool-grid').innerHTML = tools.map(tool => {
        const inner = `
            <img class="tool-card.icon" src="${ROOT}${tool.icon}" alt="" onerror="this.remove()">
            <h3>${tool.title}</h3>
            <p>${tool.desc}</p>`;
        return tool.soon
            ? `<div class="tool-card soon">${inner}</div>`
            : `<a class="tool-card" href="${ROOT}${tool.href}">${inner}</a>`;
    }).join('');

    setupAppearance();
});