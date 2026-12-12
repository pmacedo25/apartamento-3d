// Pisos, forro e laje.

// Build Floors with Exact Real-World Metric Tile Scale
function buildFloors() {
    APARTMENT_DATA.rooms.forEach(room => [room.box, ...(room.extraBoxes || [])].forEach(box => {
        const [x1, z1, x2, z2] = box;
        const w = x2 - x1;
        const d = z2 - z1;
        const cx = x1 + w / 2;
        const cz = z1 + d / 2;

        let floorBaseTex = textures.porcelain;
        let tileW = 0.90; // 90cm porcelain slabs
        let tileD = 0.90;
        let roughness = 0.35;
        let metalness = 0.05;

        if (room.floor === 'wood') {
            floorBaseTex = textures.wood;
            tileW = 1.20; // 1.20m wood planks
            tileD = 0.20;
            roughness = 0.55;
        } else if (room.floor === 'deck_or_tile') {
            floorBaseTex = textures.terrace;
            tileW = 0.60;
            tileD = 0.60;
            roughness = 0.6;
        } else if (room.floor === 'tile_light' || room.floor === 'tile_dark' || room.floor === 'concrete') {
            floorBaseTex = textures.bath;
            tileW = 0.60;
            tileD = 0.60;
            roughness = 0.35;
        }

        let roomTex = null;
        if (floorBaseTex) {
            roomTex = floorBaseTex.clone();
            roomTex.needsUpdate = true;
            roomTex.repeat.set(w / tileW, d / tileD);
        }

        const floorMat = new THREE.MeshStandardMaterial({
            map: roomTex || null,
            color: roomTex ? 0xffffff : 0xdddddd,
            roughness: roughness,
            metalness: metalness
        });

        const floorGeo = new THREE.PlaneGeometry(w, d);
        const floorMesh = new THREE.Mesh(floorGeo, floorMat);
        floorMesh.rotation.x = -Math.PI / 2;
        floorMesh.position.set(cx, 0.001, cz);
        floorMesh.userData = { room: room };
        floorsGroup.add(floorMesh);

        // Ceiling (removable)
        const ceilGeo = new THREE.PlaneGeometry(w, d);
        const ceilMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.85,
            side: THREE.DoubleSide
        });
        const ceilMesh = new THREE.Mesh(ceilGeo, ceilMat);
        ceilMesh.rotation.x = Math.PI / 2;
        ceilMesh.position.set(cx, 2.70, cz);
        ceilingGroup.add(ceilMesh);
    }));

    // Base ground slab underneath apartment
    const slabGeo = new THREE.BoxGeometry(LAYOUT.slab.w, 0.2, LAYOUT.slab.d);
    const slabMat = new THREE.MeshStandardMaterial({ color: 0x1f2229, roughness: 0.9 });
    const slabMesh = new THREE.Mesh(slabGeo, slabMat);
    slabMesh.position.set(LAYOUT.center.x, -0.1, LAYOUT.center.z);
    floorsGroup.add(slabMesh);
}
