let canvasWidth = window.innerWidth;
let canvasHeight = window.innerHeight;

const GRID_SIZE = window.innerHeight / 14;
const TEXTURE_SIZE = window.innerHeight / 14;

let textures = {};
let selectedImg;
let tilePreview;
let tiles = [];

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
    selectedImg = textures["rock.png"];
    tilePreview = new Tile(0, 0, 1, 1, selectedImg, false);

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
    translate(-canvasWidth / 2, -canvasHeight / 2);

    // update
    if (tilePreview) {
        tilePreview.gx = Math.floor(mouseX / GRID_SIZE);
        tilePreview.gy = Math.floor(mouseY / GRID_SIZE);

        if (mouseIsPressed && !tileAt(tilePreview.gx, tilePreview.gy)) {
            new Tile(
                tilePreview.gx,
                tilePreview.gy,
                tilePreview.gw,
                tilePreview.gh,
                selectedImg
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
            tiles: ${tiles.length}<br>
        `);
    }
}