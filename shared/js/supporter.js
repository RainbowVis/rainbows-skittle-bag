(function () {
    const BMAC_URL = 'https://www.buymeacoffee.com/RainbowVis';
    const BUTTON_IMG = 'https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee'
        + '&emoji=&slug=RainbowVis&button_colour=7400b3&font_colour=ffffff'
        + '&font_family=Cookie&outline_colour=ffffff&coffee_colour=FFDD00';

    document.addEventListener('DOMContentLoaded', () => {
        let footer = document.querySelector(".footer-container, footer");
        if (!footer) {
            footer = document.createElement("footer");
            document.body.appendChild(footer);
        }
        footer.classList.add("footer-container");

        const slot = document.createElement('div');
        slot.className = 'support-slot';
        slot.innerHTML = `
            <a class="support-link" href="${BMAC_URL}" target="_blank" rel="noopener">
                <img src="${BUTTON_IMG}" alt="Buy me a coffee">
            </a>`;
        footer.appendChild(slot);
    });
})();