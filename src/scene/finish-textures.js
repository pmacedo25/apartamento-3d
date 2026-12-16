// Texturas desenhadas em canvas para os acabamentos de data/finishes.js (tour e prototipos).

// Piso em reguas cobrindo um retangulo de sizeX por sizeZ metros, com as reguas no eixo x.
// Uma textura cobre 2 reguas de comprimento por 6 de largura, com as emendas desencontradas.
// Cada regua e montada com a amostra (FLOOR_SAMPLE) na escala real de plank.length x plank.width.
function createPlankTexture(finish, sizeX, sizeZ) {
    const { base, tint, sample, flips, shades, joint, plank } = finish;
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 1024;
    const g = c.getContext("2d");
    const length = c.width / 2;
    const width = c.height / 6;
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.repeat.set(sizeX / (2 * plank.length), sizeZ / (6 * plank.width));

    // Uma regua: a amostra repetida ao longo do comprimento, cada pedaco com altura e espelhamento proprios.
    function plankFrom(photo, x, y, seed) {
        const tilePx = sample.tile * c.width / (2 * plank.length);
        const cropH = Math.min(photo.height, photo.height * width / tilePx);
        for (let k = 0, px = 0; px < length; k++, px += tilePx) {
            const hash = (seed * 31 + k * 17) % 97;
            const flip = flips[hash % flips.length];
            const sy = (hash / 97) * (photo.height - cropH);
            g.save();
            g.beginPath();
            g.rect(x + px, y, tilePx, width);
            g.clip();
            g.translate(x + px + (flip < 0 ? tilePx : 0), y);
            g.scale(flip, 1);
            g.drawImage(photo, 0, sy, photo.width, cropH, 0, 0, tilePx, width);
            g.restore();
        }
    }

    function paint(photo) {
        g.fillStyle = base;
        g.fillRect(0, 0, c.width, c.height);
        for (let row = 0; row < 6; row++) {
            const y = row * width;
            const shift = (row * 397) % length;
            for (let i = -1; i < 2; i++) {
                const x = shift + i * length;
                if (photo) {
                    plankFrom(photo, x, y, row * 5 + i + 7);
                    const shade = shades[(row * 3 + i + 5) % shades.length];
                    g.fillStyle = shade > 0 ? "rgba(255,255,255," + shade + ")" : "rgba(0,0,0," + -shade + ")";
                    g.fillRect(x, y, length, width);
                }
                g.fillStyle = joint;
                g.fillRect(x, y, 3, width);
            }
            g.fillStyle = joint;
            g.fillRect(0, y, c.width, 2);
        }
        if (photo) {
            g.globalCompositeOperation = "multiply";
            g.fillStyle = tint;
            g.fillRect(0, 0, c.width, c.height);
            g.globalCompositeOperation = "source-over";
        }
        t.needsUpdate = true;
    }

    paint(null);
    if (typeof FLOOR_SAMPLE !== "undefined") {
        const photo = new Image();
        photo.onload = () => paint(photo);
        photo.src = FLOOR_SAMPLE;
    }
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

// Tinta de destaque sem efeito da luz da cena: a parede mostra o proprio tom da tinta.
function createAccentPaint(paint, extra) {
    return new THREE.MeshBasicMaterial(Object.assign({ color: paint.color, toneMapped: false }, extra));
}
