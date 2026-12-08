function clone(instance) {
    return Object.assign(
        Object.create(
            Object.getPrototypeOf(instance),
        ),
        JSON.parse(JSON.stringify(instance)),
    );
}

class Tile {
    constructor(gx, gy, gw, gh, texture, autoHandled = true) {
        this.gx = Math.trunc(gx);
        this.gy = Math.trunc(gy);
        this.gw = Math.trunc(gw);
        this.gh = Math.trunc(gh);
        this.texture = texture;
        if (autoHandled) {
            tiles.push(this);
        }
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