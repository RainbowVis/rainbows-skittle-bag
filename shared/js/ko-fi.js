(function () {
    const KOFI_URL = 'https://ko-fi.com/K3K3MTZAF';
    const LABEL = 'Support me on Ko-fi';

    document.addEventListener('DOMContentLoaded', () => {
        const footer = document.querySelector('footer');
        if (!footer) return;

        const slot = document.createElement('div');
        slot.className = 'support-slot';
        slot.innerHTML = `
            <a class="support-link" href="${KOFI_URL}" target="_blank" rel="noopener">
                <img src="${ROOT}shared/images/icons/kofi.png" alt="" onerror="this.remove()">
                <span>${LABEL}</span>
            </a>`;
        footer.appendChild(slot);
    });
})();
