// Texturas procedurais e materiais.

// Procedural Canvas Textures for PBR (High albedo, bright and clean)
function createRepeatingTexture(width, height, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext('2d'), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
}

// Laminado madeira media: a textura cobre 1,20 m x 0,80 m (4 reguas de 20 cm).
function paintWood(ctx, width, height) {
    const rows = [
        { joint: 0, shades: ['#70451f', '#683f1c'] },
        { joint: 340, shades: ['#774b24', '#6c421e'] },
        { joint: 170, shades: ['#643c1a', '#724822'] },
        { joint: 430, shades: ['#6e441f', '#754a23'] }
    ];
    const rowHeight = height / rows.length;
    rows.forEach((row, index) => {
        const y = index * rowHeight;
        ctx.fillStyle = row.shades[0];
        ctx.fillRect(0, y, width, rowHeight);
        ctx.fillStyle = row.shades[1];
        ctx.fillRect(row.joint, y, width / 2, rowHeight);
        ctx.fillRect(row.joint - width, y, width / 2, rowHeight);
        ctx.fillStyle = 'rgba(60, 35, 15, 0.18)';
        for (let grain = 1; grain < 5; grain++) {
            ctx.fillRect(0, y + grain * rowHeight / 5, width, 1);
        }
        ctx.fillStyle = 'rgba(45, 26, 12, 0.65)';
        ctx.fillRect(0, y, width, 2);
        ctx.fillRect(row.joint, y, 2, rowHeight);
    });
}

// Porcelanato (data/finishes.js): a textura cobre uma placa, com meio rejunte em cada borda.
function paintTile(ctx, width, height) {
    ctx.fillStyle = PORCELAIN.base;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = PORCELAIN.joint;
    ctx.lineWidth = PORCELAIN.jointWidth / PORCELAIN.size * width;
    ctx.strokeRect(0, 0, width, height);
}

// Tijolo aparente no topo (corte) das paredes: a textura cobre 0,40 m x 0,20 m.
function paintBrick(ctx, width, height) {
    ctx.fillStyle = '#d9c3ad';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#b4532f';
    ctx.fillRect(2, 3, width / 2 - 4, height - 6);
    ctx.fillStyle = '#a84a2a';
    ctx.fillRect(width / 2 + 2, 3, width / 2 - 4, height - 6);
}

function initTextures() {
    try {
        textures.wood = createRepeatingTexture(512, 512, paintWood);
        textures.tile = createRepeatingTexture(256, 256, paintTile);
        textures.brick = createRepeatingTexture(128, 64, paintBrick);
    } catch(e) {
        console.warn('Erro ao criar texturas procedurais:', e);
    }
}

// Materials
const wallMaterial = new THREE.MeshStandardMaterial({ color: WALL_COLOR, emissive: WALL_GLOW, roughness: 0.65, metalness: 0.0 });
const baseboardMaterial = new THREE.MeshStandardMaterial({ color: TRIM_COLOR, emissive: TRIM_GLOW, roughness: 0.35 });
const pillarMaterial = new THREE.MeshStandardMaterial({ color: WALL_COLOR, emissive: WALL_GLOW, roughness: 0.65, metalness: 0.0 });
const shaftMaterial = new THREE.MeshStandardMaterial({ color: WALL_COLOR, emissive: WALL_GLOW, roughness: 0.65, metalness: 0.0 });
const beamMaterial = new THREE.MeshStandardMaterial({ color: WALL_COLOR, emissive: WALL_GLOW, roughness: 0.65, metalness: 0.0 });
const graniteBlackMat = new THREE.MeshStandardMaterial({ color: 0x242528, roughness: 0.25, metalness: 0.1 });
const marbleLightMat = new THREE.MeshStandardMaterial({ color: 0xf2eee7, roughness: 0.20, metalness: 0.05 });
const ceramicWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.05 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.15, metalness: 0.95 });
const steelSinkMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.25, metalness: 0.85 });
const glassMaterial = new THREE.MeshStandardMaterial({ color: 0x9ec7db, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const showerGlassMat = new THREE.MeshStandardMaterial({ color: 0xa8d4e6, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.4, metalness: 0.5 });
// Folha e batente das portas de abrir (as esquadrias de vidro usam frameMaterial).
const doorMaterial = new THREE.MeshStandardMaterial({ color: TRIM_COLOR, emissive: TRIM_GLOW, roughness: 0.4 });
