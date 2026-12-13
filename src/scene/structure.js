// Pilares e shafts.

// Build Structural Concrete Pillars (Pilares Estruturais)
function buildPillars() {
    if (!APARTMENT_DATA.pillars) return;
    APARTMENT_DATA.pillars.forEach(p => {
        const pObj = new THREE.Group();
        pObj.position.set(p.x, 0, p.z);
        pObj.userData = { pillarData: p, baseHeight: p.h || 2.70 };

        const geo = new THREE.BoxGeometry(p.w, p.h || 2.70, p.d);
        const mesh = new THREE.Mesh(geo, pillarMaterial);
        mesh.position.set(p.w / 2, (p.h || 2.70) / 2, p.d / 2);
        pObj.add(mesh);
        addWallCap(pObj, p.w / 2, p.d / 2, p.w, p.d, 0, p.h || 2.70);

        // Skirting / Baseboard around pillar
        const bbGeo = new THREE.BoxGeometry(p.w + 0.02, BASEBOARD_HEIGHT, p.d + 0.02);
        const bbMesh = new THREE.Mesh(bbGeo, baseboardMaterial);
        bbMesh.position.set(p.w / 2, BASEBOARD_HEIGHT / 2, p.d / 2);
        pObj.add(bbMesh);

        pillarsGroup.add(pObj);
    });
}

// Build Technical Shafts (Shafts Hidráulicos / Ventilação)
function buildShafts() {
    if (!APARTMENT_DATA.shafts) return;
    APARTMENT_DATA.shafts.forEach(s => {
        const sObj = new THREE.Group();
        sObj.position.set(s.x, 0, s.z);
        sObj.userData = { shaftData: s, baseHeight: s.h || 2.70 };

        const geo = new THREE.BoxGeometry(s.w, s.h || 2.70, s.d);
        const mesh = new THREE.Mesh(geo, shaftMaterial);
        mesh.position.set(s.w / 2, (s.h || 2.70) / 2, s.d / 2);
        sObj.add(mesh);
        addWallCap(sObj, s.w / 2, s.d / 2, s.w, s.d, 0, s.h || 2.70);

        // Baseboard
        const bbGeo = new THREE.BoxGeometry(s.w + 0.02, BASEBOARD_HEIGHT, s.d + 0.02);
        const bbMesh = new THREE.Mesh(bbGeo, baseboardMaterial);
        bbMesh.position.set(s.w / 2, BASEBOARD_HEIGHT / 2, s.d / 2);
        sObj.add(bbMesh);

        shaftsGroup.add(sObj);
    });
}
