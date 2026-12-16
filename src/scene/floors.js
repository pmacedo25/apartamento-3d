// Pisos, forro e laje.

// Build Floors with Exact Real-World Metric Tile Scale
function buildFloors() {
    APARTMENT_DATA.rooms.forEach(room => [room.box, ...(room.extraBoxes || [])].forEach(box => {
        const [x1, z1, x2, z2] = box;
        const w = x2 - x1;
        const d = z2 - z1;
        const cx = x1 + w / 2;
        const cz = z1 + d / 2;

        const isWood = room.floor === 'wood';
        const floorBaseTex = isWood ? textures.wood : textures.tile;
        const tileW = isWood ? 1.20 : PORCELAIN.size;
        const tileD = isWood ? 0.80 : PORCELAIN.size;
        const roughness = isWood ? 0.7 : 0.45;
        const metalness = 0.05;

        // vinylFloor: comodo com o piso vinilico escolhido (data/finishes.js).
        let roomTex = room.vinylFloor ? createPlankTexture(PLANK_FLOOR, w, d) : null;
        if (!roomTex && floorBaseTex) {
            roomTex = floorBaseTex.clone();
            roomTex.needsUpdate = true;
            roomTex.repeat.set(w / tileW, d / tileD);
            // Grade presa a planta: o rejunte continua entre os retangulos e comodos.
            roomTex.offset.set((x1 / tileW) % 1, (-z2 / tileD) % 1);
        }

        const floorMat = new THREE.MeshStandardMaterial({
            map: roomTex || null,
            // finishedFloor: comodo com o porcelanato escolhido (data/finishes.js).
            color: room.finishedFloor ? FLOOR_COLOR : roomTex ? 0xffffff : 0xdddddd,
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
    slabMesh.position.set(LAYOUT.center.x, -0.11, LAYOUT.center.z);
    floorsGroup.add(slabMesh);
}
