import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { armorTexture } from "./textures.js";
import { setupCapture } from "./capture.js";
import { setupBackgrounds } from "./backgrounds.js";

const $ = s => document.querySelector(s);
const box = $("#viewer");
box.textContent = "";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 1, 500);
camera.position.set(25, 28, 50);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(window.devicePixelRatio);
box.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(20, 40, 30);
scene.add(sun);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 16, 0);
controls.enablePan = true;
controls.minDistance = 20;
controls.maxDistance = 120;

const root = new THREE.Group();
const stand = new THREE.Group(), player = new THREE.Group(), armor = new THREE.Group();
root.add(stand, player, armor);
scene.add(root);

function pixelate(map) {
    map.magFilter = map.minFilter = THREE.NearestFilter;
    map.generateMipmaps = false;
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
}
const skinMaterial = map => new THREE.MeshLambertMaterial(
    { map: pixelate(map), alphaTest: 0.5, side: THREE.DoubleSide });

function addBox(group, material, [w, h, d], [u, v], [x, y, z],
    { grow = 0, mirror = false, tex = [64, 32] } = {}) {
        const geo = new THREE.BoxGeometry(w + grow * 2, h + grow * 2, d + grow * 2);
        const faces = [
            [u + d + w, v + d, d, h], [u, v + d, d, h],
            [u + d, v, w, d], [u + d + w, v, w, d],
            [u + d, v + d, w, h], [u + d * 2 + w, v + d, w, h],
        ];
        if (mirror) [faces[0], faces[1]] = [faces[1], faces[0]];
        faces.forEach(([fx, fy, fw, fh], i) => {
            const x0 = fx + 0.05, x1 = fx + fw - 0.05;
            const [l, r] = mirror ? [x1, x0] : [x0, x1];
            const t = 1 - (fy + 0.05) / tex[1], b = 1 - (fy + fh - 0.05) / tex[1];
            [[l, t], [r, t], [l, b], [r, b]].forEach(([px, py], j) =>
                geo.attributes.uv.setXY(i * 4 + j, px / tex[0], py));
        });
        const mesh = new THREE.Mesh(geo, material);
        mesh.position.set(x, y, z);
        mesh.userData.home = mesh.position.clone();
        group.add(mesh);
}

function empty(group) {
    group.children.forEach(m => {
        m.geometry.dispose();
        m.material.map.dispose();
        m.material.dispose();
    });
    group.clear();
}

const standMaterial = skinMaterial(new THREE.TextureLoader().load(
    "https://raw.githubusercontent.com/misode/mcmeta/26.2-assets/assets/minecraft/textures/entity/armorstand/armorstand.png"));
[
    [[2, 11, 2], [8, 0], [-2, 6.5, 0]], [[2, 11, 2], [40, 16], [2, 6.5, 0], true],
    [[8, 2, 2], [0, 48], [0, 13, 0]],
    [[2, 7, 2], [16, 0], [-3, 17.5, 0]], [[2, 7, 2], [48, 16], [3, 17.5, 0]],
    [[12, 3, 3], [0, 26], [0, 22.5, 0]],
    [[2, 7, 2], [0, 0], [0, 27.5, 0]],
    [[12, 1, 12], [0, 32], [0, 0.5, 0]],
].forEach(([size, uv, pos, mirror]) =>
    addBox(stand, standMaterial, size, uv, pos, { mirror, tex: [64, 64] }));
    
let customSkin = null;
let skinRequest = 0;

const loadImage = url => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load " + url));
    img.src = url;
});

function isSlim(skin) {
    if (skin.height !== skin.width) return false;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(skin, 0, 0, 64, 64);
    return ctx.getImageData(54, 20, 1, 1).data[3] === 0;
}

async function buildPlayer() {
    const id = ++skinRequest;
    const slim = $("#model").value === "alex";
    const defaults = "https://raw.githubusercontent.com/misode/mcmeta/26.2-assets/assets/minecraft/textures/entity/player/";
    const skin = customSkin ||
        await loadImage(defaults + (slim ? "slim/alex.png" : "wide/steve.png"));
    if (id !== skinRequest) return;

    empty(player);
    const material = skinMaterial(new THREE.CanvasTexture(skin));
    const old = skin.height === skin.width / 2;
    const tex = [64, old ? 32 : 64];
    const aw = slim ? 3 : 4, ax = 4 + aw / 2;

    [
        [[8, 8, 8], [0, 0], [32, 0], [0, 28, 0]],
        [[8, 12, 4], [16, 16], [16, 32], [0, 18, 0]],
        [[aw, 12, 4], [40, 16], [40, 32], [-ax, 18, 0]],
        [[aw, 12, 4], [32, 48], [48, 48], [ax, 18, 0], true],
        [[4, 12, 4], [0, 16], [0, 32], [-2, 6, 0]],
        [[4, 12, 4], [16, 48], [0, 48], [2, 6, 0], true],
    ].forEach(([size, uv, outer, pos, left], i) => {
        const mirror = old && left;
        const spot = mirror ? (i === 3 ? [40, 16] : [0, 16]) : uv;
        addBox(player, material, size, spot, pos, { tex, mirror });
        if (!old || i === 0) {
            const grow = i === 0 ? 0.5 : left ? 0.26 : 0.25;
            addBox(player, material, size, outer, pos, { tex, grow });
        }
    });
}

const HEAD = [[8, 8, 8], [0, 0]], BODY = [[8, 12, 4], [16, 16]];
const ARM = [[4, 12, 4], [40, 16]], LEG = [[4, 12, 4], [0, 16]];
const SHAPES = {
    Helmet: [[HEAD, 1, 0, 28]],
    Chestplate: [[BODY, 1, 0, 18], [ARM, 1.02, -6, 18], [ARM, 1.02, 6, 18, true]],
    Leggings: [[BODY, 0.54, 0, 18], [LEG, 0.52, -2, 6], [LEG, 0.52, 2, 6, true]],
    Boots: [[LEG, 1, -2, 6], [LEG, 1.02, 2, 6, true]],
};
const HEIGHT = { Helmet: 28, Chestplate: 18, Leggings: 9, Boots: 3 };

let view = "stand", current = null, latest = 0, spinning = false;

let baseY = 16;

function aim() {
    const piece = current?.armor?.split(" ")[1];
    const y = view === "floating" && piece && !$("#full-set").checked ? HEIGHT[piece] : 16;

    if (spinning) {
        controls.target.set(0, y, 0);
        camera.position.set(0, y + 10, 60);
    } else {
        const shift = y - baseY;
        controls.target.y += shift;
        camera.position.y += shift;
    }
    baseY = y;
    controls.update();
}

async function draw() {
    const id = ++latest;
    const built = [];
    if (current?.armor) {
        const [type, picked] = current.armor.split(" ");
        const full = $("#full-set").checked && type !== "Turtle";
        try {
            for (const piece of full ? Object.keys(SHAPES) : [picked]) {
                const armorName = `${type} ${piece}`;
                built.push([piece, await armorTexture({ ...current, armor: armorName })]);
            }
        } catch (error) { console.error(error); }
    }
    if (id !== latest) return;

    empty(armor);
    built.forEach(([piece, canvas]) => {
        const material = skinMaterial(new THREE.CanvasTexture(canvas));
        SHAPES[piece].forEach(([[size, uv], grow, x, y, mirror]) =>
            addBox(armor, material, size, uv, [x, y, 0], { grow, mirror }));
    });
    aim();
}

function show() {
    stand.visible = view === "stand";
    player.visible = view === "player";
    $("#player-options").hidden = view !== "player";
    document.querySelectorAll("[data-view]").forEach(b =>
        b.setAttribute("aria-pressed", b.dataset.view === view));
    aim();
}

document.addEventListener("trimchange", e => { current = e.detail; draw(); });
document.querySelectorAll("[data-view]").forEach(button => {
    button.onclick = () => { view = button.dataset.view; show(); };
});

$("#camera-mode").onchange = e => {
    spinning = e.target.value === "spin";
    controls.enabled = !spinning;
    root.rotation.y = 0;
    aim();
};

async function useSkin(url) {
    try {
        customSkin = await loadImage(url);
        $("#model").value = isSlim(customSkin) ? "alex" : "steve";
        await buildPlayer();
        $("#skin-note").textContent = "Skin Loaded!";
    } catch {
        $("#skin-note").textContent = "Couldn't load the skin!";
    }
}

$("#load-skin").onclick = () => {
    const name = $("#username").value.trim();
    if (!/^\w{3,16}$/.test(name)) {
        $("#skin-note").textContent = "Enter a valid Java Username!";
        return;
    }
    useSkin("https://minotar.net/skin/" + name);
};
$("#skin-file").onchange = e => {
    if (e.target.files[0]) useSkin(URL.createObjectURL(e.target.files[0]));
};
$("#model").onchange = buildPlayer;

new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = box;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
}).observe(box);

const PIVOT = {
    rightArm: new THREE.Vector3(-5, 22, 0), leftArm: new THREE.Vector3(5, 22, 0),
    rightLeg: new THREE.Vector3(-2, 12, 0), leftLeg: new THREE.Vector3(2, 12, 0),
};
const POSES = {
    stand:   {},
    tpose:   { rightArm: [0, 0, -1.57], leftArm: [0, 0, 1.57] },
    sit:     { rightArm: [-0.6, 0, 0], leftArm: [-0.6, 0, 0],
               rightLeg: [-1.57, 0, -0.15], leftLeg: [-1.57, 0, 0.15] },
    zombie:  { rightArm: [-1.57, 0, 0], leftArm: [-1.57, 0, 0] },
    victory: { rightArm: [0, 0, -2.6], leftArm: [0, 0, 2.6] },
    wave:    { rightArm: [0, 0, -2.5] },
    point:   { rightArm: [-1.57, 0, 0] },
    run:     { rightArm: [1, 0, 0], leftArm: [-1, 0, 0],
               rightLeg: [-0.8, 0, 0], leftLeg: [0.8, 0, 0] },
    dab:     { rightArm: [-1.9, 0, 0.7], leftArm: [0, 0, 1.9] },
    fight:   { rightArm: [-1.9, 0, -0.15], leftArm: [-1, 0, 0.3],
               rightLeg: [0.35, 0, 0], leftLeg: [-0.35, 0, 0] },
};

function limbOf({ x, y }) {
    if (y === 6) return x < 0 ? "rightLeg" : "leftLeg";
    if (y === 18 && Math.abs(x) > 4) return x < 0 ? "rightArm" : "leftArm";
    return null;
}

function applyPose(time) {
    const active = view === "player";
    const slim = active && $("#model").value === "alex";
    const pose = active ? $("#pose").value : "stand";
    const walking = active && $("#walk").checked && pose !== "sit";
    player.position.y = armor.position.y = pose === "sit" ? -10 : 0;

    [...player.children, ...armor.children].forEach(mesh => {
        const { home } = mesh.userData;
        const limb = limbOf(home);
        if (!limb) return;
        
        const slimSleeve = slim && mesh.parent === armor && limb.endsWith("Arm");
        const spot = home.clone();
        if (slimSleeve) spot.x = Math.sign(home.x) * 5.5;
        mesh.scale.x = slimSleeve ? 5 / 6 : 1;

        let turn = POSES[pose][limb] || [0, 0, 0];
        if (walking) {
            const sign = limb === "rightArm" || limb === "leftLeg" ? 1 : -1;
            turn = [Math.sin(time * 6) * 0.6 * sign, 0, 0];
        }
        const angle = new THREE.Euler(...turn);
        mesh.position.copy(spot).sub(PIVOT[limb]).applyEuler(angle).add(PIVOT[limb]);
        mesh.rotation.copy(angle);
    });
}

$("#full-set").onchange = draw;

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
    const seconds = clock.getDelta();
    if (spinning) root.rotation.y += seconds * 0.8;
    applyPose(clock.elapsedTime);
    renderer.render(scene, camera);
});

renderer.domElement.ondblclick = () => {
    if (spinning) return;
    controls.target.set(0, baseY, 0);
    camera.position.set(25, baseY + 12, 50);
    controls.update();
};

show();
buildPlayer().catch(console.error);
setupCapture({
    renderer, scene, camera, root, paintBackground: setupBackgrounds(box), applyPose,
    isSpinning: () => spinning,
    getName: () => current?.armor
        ? current.armor.replaceAll(" ", "-").toLowerCase() : "armor-preview",
});