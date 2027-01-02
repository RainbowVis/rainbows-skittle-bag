const panel = document.getElementById('updates-panel');
const newTag = document.getElementById('updates-new');

// For local time-zone reading
function formatWhen(value) {
    return new Date(value).toLocaleString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
    });
}

// Build a section per update
document.getElementById('updates-list').innerHTML = UPDATES.map(u => `
    <article class="update-card">
        <h3>${u.title}</h3>
        <small><time datetime="${u.date}">${formatWhen(u.date)}</time></small>
        <ul>${u.changes.map(c => `<li>${c}</li>`).join('')}</ul>
    </article>`).join('');

// Keeps everything between the header and footer
function placeUpdates() {
    const top = document.querySelector('header').getBoundingClientRect().bottom;
    const footerTop = document.querySelector('footer').getBoundingClientRect().top;
    const root = document.documentElement.style;
    root.setProperty('--updates-top', Math.max(0, top) + 8 + 'px');
    root.setProperty('--updates-bottom', Math.max(0, innerHeight - footerTop) + 8 + 'px');
}

// Shows NEW tag until the update has been opened
const latest = UPDATES[0].date + UPDATES[0].title;
newTag.hidden = localStorage.getItem('skittle-updates-seen') === latest;
const updatesBtn = document.getElementById('updates-btn');
updatesBtn.classList.toggle('unseen', !newTag.hidden);

const updatesWindow = panel.querySelector('.updates-box');
const slide = [{ transform: 'translateX(100vw)', opacity: 0 }, { transform: 'none', opacity: 1 }];
let closing = false;

updatesBtn.classList.toggle('tucked', newTag.hidden);

function openUpdates() {
    placeUpdates();
    panel.hidden = false;
    updatesWindow.animate(slide, { duration: 350, easing: 'ease-out' });
    localStorage.setItem('skittle-updates-seen', latest);
    newTag.hidden = true;
    updatesBtn.classList.remove('unseen');
}

function closeUpdates() {
    if (panel.hidden || closing) return;
    closing = true;
    updatesWindow.animate(slide, { duration: 350, direction: 'reverse' }).onfinish = () => {
        panel.hidden = true;
        closing = false;
        updatesBtn.classList.add('tucked');
    };
}

updatesBtn.addEventListener('click', openUpdates);
document.getElementById('updates-close').addEventListener('click', closeUpdates);
panel.addEventListener('click', e => { if (e.target === panel) closeUpdates(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeUpdates(); });

window.addEventListener('load', placeUpdates);
window.addEventListener('resize', placeUpdates);
window.addEventListener('scroll', placeUpdates);