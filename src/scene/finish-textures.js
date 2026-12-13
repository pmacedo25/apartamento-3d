// Texturas desenhadas em canvas para os acabamentos de data/finishes.js (tour e prototipos).

// Piso em reguas cobrindo um retangulo de sizeX por sizeZ metros, com as reguas no eixo x.
// Uma textura cobre 2 reguas de comprimento por 6 de largura, com as emendas desencontradas.
function createPlankTexture(finish, sizeX, sizeZ) {
    const { base, tones, grain, joint, plank } = finish;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const g = c.getContext("2d");
    const length = c.width / 2;
    const width = c.height / 6;
    g.fillStyle = base;
    g.fillRect(0, 0, c.width, c.height);
    for (let row = 0; row < 6; row++) {
        const y = row * width;
        const shift = (row * 197) % length;
        for (let i = -1; i < 2; i++) {
            const x = shift + i * length;
            g.fillStyle = tones[(row + i + 3) % tones.length];
            g.fillRect(x, y, length, width);
            g.fillStyle = joint;
            g.fillRect(x, y, 2, width);
        }
        g.fillStyle = grain;
        for (let v = 0; v < 14; v++) {
            g.fillRect((row * 131 + v * 277) % c.width, y + (v * 29) % (width - 4) + 2, 90 + (v * 53) % 180, 1);
        }
        g.fillStyle = joint;
        g.fillRect(0, y, c.width, 1.5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.repeat.set(sizeX / (2 * plank.length), sizeZ / (6 * plank.width));
    return t;
}

// Estampa do tapete: formas sobre o recorte da foto, mais a trama do tecido.
function createRugTexture(pattern) {
    const { view, base, shapes } = pattern;
    const [left, top, width, height] = view;
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const g = c.getContext("2d");
    g.fillStyle = base;
    g.fillRect(0, 0, width, height);
    g.translate(-left, -top);
    shapes.forEach(shape => {
        g.fillStyle = shape.color;
        g.fill(new Path2D(shape.path));
    });
    g.fillStyle = "rgba(255,255,255,0.07)";
    for (let y = top; y < top + height; y += 6) g.fillRect(left, y, width, 2);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    return t;
}

// Trama de linho: fios curtos na horizontal e na vertical, sempre nas mesmas posicoes.
function createLinenTexture(finish, sizeX, sizeY) {
    const { base, threads, tile } = finish;
    const size = 512;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    g.fillStyle = base;
    g.fillRect(0, 0, size, size);
    for (let i = 0; i < 9000; i++) {
        const x = (i * 193) % size;
        const y = (i * 389 + Math.floor(i / size) * 7) % size;
        const length = 6 + (i * 31) % 22;
        g.fillStyle = threads[i % threads.length];
        if (i % 2) g.fillRect(x, y, length, 1.4);
        else g.fillRect(x, y, 1.4, length);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.repeat.set(sizeX / tile, sizeY / tile);
    return t;
}
