// Works wherever the site's root is, no matter how deep the file actually is
const ROOT = new URL('../../', document.currentScript.src).href;
const ASSETS = ROOT + 'shared/assets';