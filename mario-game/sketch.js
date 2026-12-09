let canvasWidth = window.innerWidth;
let canvasHeight = window.innerHeight;

const GRID_SIZE = window.innerHeight / 14;
const TEXTURE_SIZE = window.innerHeight / 14;

let selectedKey = "rock.png";

let textures = {};
let selectedImg;
let tilePreview;
let tiles = [];

let scrollX = 0;

let debugEl;

function fixResize() {
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    resizeCanvas(canvasWidth, canvasHeight);
}

async function loadTexture(path, renderer) {
    const img = await loadImage("images/" + path);
    const tex = renderer.getTexture(img);
    tex.setInterpolation(NEAREST, NEAREST);
    textures[path] = img;
    return img;
}

async function setup() {
    window.addEventListener("resize", fixResize);
    const canvas = createCanvas(canvasWidth, canvasHeight, WEBGL);
    ortho();
    noSmooth();

    // load images
    await loadTexture("brick.png", canvas);
    await loadTexture("rock.png", canvas);

    // select img
    selectedImg = textures[selectedKey];
    tilePreview = new Tile(0, 0, 1, 1, selectedImg, false);

    const canvasEl = canvas.elt || document.querySelector("canvas");
    if (canvasEl) {
        canvasEl.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    
    // debug element
    debugEl = createDiv("");
    debugEl.style("position", "fixed");
    debugEl.style("top", "10px");
    debugEl.style("left", "10px");
    debugEl.style("color", "#fff");
    debugEl.style("font-family", "monospace");
    debugEl.style("font-size", "14px");
    debugEl.style("pointer-events", "none");
}

function draw() {
    background(92, 148, 252);
    noStroke();
    translate(-canvasWidth / 2 - scrollX, -canvasHeight / 2);

    // update
    if (tilePreview) {
        tilePreview.gx = Math.floor((mouseX + scrollX) / GRID_SIZE);
        tilePreview.gy = Math.floor(mouseY / GRID_SIZE);

        if (mouseButton.right) {
            const target = tileAt(tilePreview.gx, tilePreview.gy);
            if (target) {
                const idx = tiles.indexOf(target);
                if (idx !== -1) {
                    tiles.splice(idx, 1);
                }
            }
        } else if (mouseButton.left && !tileAt(tilePreview.gx, tilePreview.gy)) {
            new Tile(
                tilePreview.gx,
                tilePreview.gy,
                tilePreview.gw,
                tilePreview.gh,
                selectedImg,
                true,
                selectedKey
            );
        }
    }

    // draw
    for (let i = 0; i < tiles.length; i++) {
        tiles[i].draw();
    }

    if (tilePreview) {
        push();
        tint(255, 255, 255, 50);
        tilePreview.draw();
        noTint();
        pop();
    }

    // debug print
    if (debugEl && tilePreview) {
        debugEl.html(`
            LMB: place<br>
            RMB: remove<br>
            1-9: switch texture<br>
            C: save to clipboard<br>
            V: load from clipboard<br>
            ----------------------------------<br>
            tiles: ${tiles.length}<br>
            selected key: ${selectedKey}<br>
        `);
    }
}

async function keyPressed() {
    if (key === "c" || key === "C") {
        await saveLevelToClipboard();
    } else if (key === "v" || key === "V") {
        await loadLevelFromClipboard();
    } else if (key === "x" || key === "X") {
        tiles.length = 0;
    }
    
    // texture switching
    else if (key === "1") {
        selectTextureKey("brick.png")
    } else if (key === "2") {
        selectTextureKey("rock.png")
    }
}

async function saveLevelToClipboard() {
    const exportData = tiles.map(t => ({
        gx: t.gx,
        gy: t.gy,
        gw: t.gw,
        gh: t.gh,
        textureKey: t.textureKey ?? null
    }));

    const data = JSON.stringify(exportData, null, 2);
    await navigator.clipboard.writeText(data);
    console.log(`saved ${exportData.length} tiles to clipboard`);
}

async function loadLevelFromClipboard() {
    const text = await navigator.clipboard.readText();
    const parsed = JSON.parse(text);

    if (!Array.isArray(parsed)) {
        throw new Error("clipboard level data must be an array");
    }

    tiles.length = 0;

    for (const item of parsed) {
        const tex =
            (item.textureKey && textures[item.textureKey]) ||
            selectedImg ||
            Object.values(textures)[0];

        if (!tex) continue;

        new Tile(
            item.gx,
            item.gy,
            item.gw ?? 1,
            item.gh ?? 1,
            tex,
            true,
            item.textureKey ?? null
        );
    }

    console.log(`loaded ${tiles.length} tiles from clipboard`);
}

function selectTextureKey(textureKey) {
    if (!tilePreview) return;
    selectedKey = textureKey
    selectedImg = textures[selectedKey]; 
    tilePreview.texture = selectedImg;
}

function mouseWheel(event) {
    scrollX += event.delta*0.5;
    return false;
}