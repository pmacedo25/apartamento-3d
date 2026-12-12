// Corte horizontal das paredes: recorta a alvenaria na altura pedida e tampa o topo com tijolo.
// As portas continuam abertas no corte porque a verga acima da altura deixa de ser desenhada.

const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.7);
const wallCaps = [];

function enableWallCut() {
    renderer.localClippingEnabled = true;
    wallCaps.length = 0;
    [wallMaterial, baseboardMaterial, pillarMaterial, shaftMaterial, beamMaterial, frameMaterial,
        doorWoodMaterial, glassMaterial, showerGlassMat, chromeMat].forEach(material => {
        material.clippingPlanes = [cutPlane];
    });
}

// Tampa de um bloco de alvenaria que vai de y0 a y1, com centro (x, z) dentro de parent.
function addWallCap(parent, x, z, width, depth, y0, y1) {
    const texture = textures.brick ? textures.brick.clone() : null;
    if (texture) {
        texture.needsUpdate = true;
        const along = Math.max(width, depth);
        const across = Math.min(width, depth);
        texture.repeat.set(along / 0.4, Math.max(1, Math.round(across / 0.2)));
        if (depth > width) {
            texture.center.set(0.5, 0.5);
            texture.rotation = Math.PI / 2;
        }
    }
    const material = new THREE.MeshBasicMaterial({ map: texture, color: texture ? 0xffffff : 0xb4532f });
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
    cap.rotation.x = -Math.PI / 2;
    cap.position.set(x, y1, z);
    cap.userData = { y0: y0, y1: y1 };
    parent.add(cap);
    wallCaps.push(cap);
}

function applyWallCut(height) {
    cutPlane.constant = height + 0.002;
    wallCaps.forEach(cap => {
        cap.visible = cap.userData.y0 < height && height <= cap.userData.y1 + 0.001;
        cap.position.y = height + 0.001;
    });
}
