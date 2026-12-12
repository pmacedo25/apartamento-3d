// Texturas procedurais e materiais.

// Procedural Canvas Textures for PBR (High albedo, bright and clean)
function initTextures() {
    try {
        // 1. Porcelain Tile (Living / Kitchen / Hall) - Light Grey contrasting with white walls
        const cvPorcelain = document.createElement('canvas');
        cvPorcelain.width = 256; cvPorcelain.height = 256;
        const ctxP = cvPorcelain.getContext('2d');
        ctxP.fillStyle = '#b8bec6';
        ctxP.fillRect(0, 0, 256, 256);
        ctxP.strokeStyle = '#9ca4ae';
        ctxP.lineWidth = 4;
        ctxP.strokeRect(1, 1, 254, 254);
        const texPorcelain = new THREE.CanvasTexture(cvPorcelain);
        texPorcelain.wrapS = THREE.RepeatWrapping;
        texPorcelain.wrapT = THREE.RepeatWrapping;
        textures.porcelain = texPorcelain;

        // 2. Wood Laminate Planks (Suites & Circulation)
        const cvWood = document.createElement('canvas');
        cvWood.width = 256; cvWood.height = 256;
        const ctxW = cvWood.getContext('2d');
        ctxW.fillStyle = '#ceb494';
        ctxW.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 42) {
            ctxW.strokeStyle = '#ab8e6a';
            ctxW.lineWidth = 2;
            ctxW.beginPath(); ctxW.moveTo(0, y); ctxW.lineTo(256, y); ctxW.stroke();
        }
        const texWood = new THREE.CanvasTexture(cvWood);
        texWood.wrapS = THREE.RepeatWrapping;
        texWood.wrapT = THREE.RepeatWrapping;
        textures.wood = texWood;

        // 3. Terrace Outdoor Tile (Gourmet) - Distinct Outdoor Grey
        const cvTerrace = document.createElement('canvas');
        cvTerrace.width = 256; cvTerrace.height = 256;
        const ctxT = cvTerrace.getContext('2d');
        ctxT.fillStyle = '#a8b0b8';
        ctxT.fillRect(0, 0, 256, 256);
        ctxT.strokeStyle = '#858e98';
        ctxT.lineWidth = 4;
        ctxT.strokeRect(1, 1, 254, 254);
        const texTerrace = new THREE.CanvasTexture(cvTerrace);
        texTerrace.wrapS = THREE.RepeatWrapping;
        texTerrace.wrapT = THREE.RepeatWrapping;
        textures.terrace = texTerrace;

        // 4. Bath Tile / Ceramic - Soft Light Grey Tile
        const cvBath = document.createElement('canvas');
        cvBath.width = 256; cvBath.height = 256;
        const ctxB = cvBath.getContext('2d');
        ctxB.fillStyle = '#b2b8c0';
        ctxB.fillRect(0, 0, 256, 256);
        ctxB.strokeStyle = '#929aa5';
        ctxB.lineWidth = 4;
        ctxB.strokeRect(1, 1, 254, 254);
        const texBath = new THREE.CanvasTexture(cvBath);
        texBath.wrapS = THREE.RepeatWrapping;
        texBath.wrapT = THREE.RepeatWrapping;
        textures.bath = texBath;
    } catch(e) {
        console.warn('Erro ao criar texturas procedurais:', e);
    }
}

// Materials
const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.0 });
const baseboardMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.0 });
const shaftMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.0 });
const beamMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.0 });
const graniteBlackMat = new THREE.MeshStandardMaterial({ color: 0x242528, roughness: 0.25, metalness: 0.1 });
const marbleLightMat = new THREE.MeshStandardMaterial({ color: 0xf2eee7, roughness: 0.20, metalness: 0.05 });
const ceramicWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.05 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.15, metalness: 0.95 });
const steelSinkMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.25, metalness: 0.85 });
const glassMaterial = new THREE.MeshStandardMaterial({ color: 0x9ec7db, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const showerGlassMat = new THREE.MeshStandardMaterial({ color: 0xa8d4e6, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.4, metalness: 0.5 });
const doorWoodMaterial = new THREE.MeshStandardMaterial({ color: 0xd6c2a8, roughness: 0.45, metalness: 0.05 });
