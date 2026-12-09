(function () {
    const KEY = 'skittle-loader-screen';
    const ALWAYS_SHOW = false;
    const MIN_MS = 700;

    try {
        if (!ALWAYS_SHOW && sessionStorage.getItem(KEY)) return;
        sessionStorage.setItem(KEY, '1');
    } catch (err) { /* storage blocked: just show it */ }

    document.body.insertAdjacentHTML('afterbegin', `
        <div id="loader">
            <img src="${ROOT}shared/images/icons/anvil.png" alt="" onerror="this.remove()">
            <p>Loading...</p>
            <div class="loader-bar"><div class="loader-fill"></div></div>
        </div>`);
    
    const loader = document.getElementById('loader');
    const shownAt = performance.now();

    function finish() {
        loader.classList.add('done');
        setTimeout(() => loader.classList.add('hidden'), 200);
        setTimeout(() => loader.remove(), 700);
    }

    function ready() {
        const wait = Math.max(0, MIN_MS - (performance.now() - shownAt));
        setTimeout(finish, wait);
    }

    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready);

    setTimeout(finish, 5000);
})();