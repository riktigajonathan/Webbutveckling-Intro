function clone(instance) {
    return Object.assign(
        Object.create(
            Object.getPrototypeOf(instance),
        ),
        JSON.parse(JSON.stringify(instance)),
    );
}

class Tile {
    constructor(gx, gy, gw, gh, texture, autoHandled = true, textureKey = null) {
        this.gx = Math.trunc(gx);
        this.gy = Math.trunc(gy);
        this.gw = Math.trunc(gw);
        this.gh = Math.trunc(gh);
        this.texture = texture;
        if (autoHandled) {
            tiles.push(this);
        }
        this.textureKey = textureKey;
    }

    draw() {
        if (!this.texture) return;

        const pixelX = this.gx * GRID_SIZE;
        const pixelY = this.gy * GRID_SIZE;
        const pixelW = this.gw * TEXTURE_SIZE;
        const pixelH = this.gh * TEXTURE_SIZE;

        push();
        translate(pixelX + pixelW / 2, pixelY + pixelH / 2);
        noStroke();
        texture(this.texture);
        plane(pixelW, pixelH);
        pop();
    }
}

function tileAt(gx, gy) {
    const x = Math.trunc(gx);
    const y = Math.trunc(gy);

    for (let i = tiles.length - 1; i >= 0; i--) {
        const t = tiles[i];
        const withinX = x >= t.gx && x < t.gx + t.gw;
        const withinY = y >= t.gy && y < t.gy + t.gh;
        if (withinX && withinY) {
            return t;
        }
    }

    return null;
}