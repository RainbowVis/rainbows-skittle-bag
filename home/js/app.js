const grid = document.getElementById('page-cards');

SITE_TABS.find(tab => tab.id === 'home').items.forEach(item => {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = ROOT + item.href;
    card.innerHTML = `<img class="icon big" src="${ROOT + item.icon}" alt="">
        <h2>${item.title}</h2><p>${item.desc}</p>`;
    grid.append(card);
});

document.querySelectorAll('[data-tab]').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('selected', b === button));
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.hidden = panel.id !== button.dataset.tab;
        });
    });
});

const player = new Twitch.Player('twitch', {
    channel: 'rainbow_vis', width: '100%', height: '100%', autoplay: false
});
const badge = document.getElementById('live-badge');
player.addEventListener(Twitch.Player.ONLINE, () => badge.hidden = false);
player.addEventListener(Twitch.Player.OFFLINE, () => badge.hidden = true);


const discord = document.getElementById('discord');

function matchDiscord() {
    const bg = getComputedStyle(document.querySelector('.card')).backgroundColor;
    const [r, g, b] = bg.match(/\d+/g).map(Number);
    const theme = (r + g + b) / 3 > 128 ? 'light' : 'dark';
    const url = new URL(discord.src);
    if (url.searchParams.get('theme') !== theme) {
        url.searchParams.set('theme', theme);
        discord.src = url;
    }
}

matchDiscord();
const watcher = new MutationObserver(matchDiscord);
watcher.observe(document.documentElement, { attributes: true });
watcher.observe(document.body, { attributes: true });