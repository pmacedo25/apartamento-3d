// Cenario da sala no prototipo (piso, paredes, vidro e bancada) em volta dos moveis soltos.
function buildRoom(room, living, kitchen) {
    const furniture = buildRoomFurniture(room, living);
    const group = furniture.group;

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, extra));
    const paint = {
        floor: std(0xffffff, { map: createPlankTexture(VINYL_FLOOR,
            room.bounds.x1 - room.bounds.x0, room.bounds.z1 - room.bounds.z0) }), porcelain: std(FLOOR_COLOR), wall: std(WALL_COLOR, { emissive: WALL_GLOW }), black: std(0x151517, { roughness: 0.5 }),
        glass: std(0xbcd3de, { transparent: true, opacity: 0.25 })
    };

    function box(x0, x1, y0, y1, z0, z1, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        group.add(mesh);
    }

    function shell() {
        const { x0, x1, z0, z1, height } = room.bounds;
        const { passage, glass } = room;
        box(x0, x1, -0.05, 0, z0, z1, paint.floor);
        // Faixa do lado da cozinha, com o porcelanato de la.
        box(x0, x1, -0.05, 0, z0 - 0.5, z0, paint.porcelain);
        // Parede sul, com a passagem para os quartos.
        box(x0, passage.x0, 0, height, z1, z1 + 0.1, paint.wall);
        box(passage.x1, x1, 0, height, z1, z1 + 0.1, paint.wall);
        box(passage.x0, passage.x1, passage.height, height, z1, z1 + 0.1, paint.wall);
        // Parede da TV; a pintura de destaque vem com os moveis soltos.
        box(x1, x1 + 0.1, 0, height, living.placement.z, z1, paint.wall);
        // Porta de vidro da varanda, com os montantes pretos e os trechos de alvenaria.
        box(x0 - 0.1, x0, 0, height, kitchen.island.placement.z + kitchen.island.width, glass.z0, paint.wall);
        box(x0 - 0.1, x0, 0, height, glass.z1, z1, paint.wall);
        // Alvenaria acima da porta de vidro.
        box(x0 - 0.1, x0, 2.45, height, glass.z0, glass.z1, paint.wall);
        box(x0 - 0.06, x0 - 0.04, 0, 2.45, glass.z0, glass.z1, paint.glass);
        const panel = (glass.z1 - glass.z0) / 3;
        for (let i = 0; i <= 3; i++) {
            box(x0 - 0.08, x0 - 0.02, 0, 2.45, glass.z0 + i * panel - 0.025, glass.z0 + i * panel + 0.025, paint.black);
        }
        box(x0 - 0.08, x0 - 0.02, 2.40, 2.45, glass.z0, glass.z1, paint.black);
    }

    shell();
    const bench = buildIslandUnit(kitchen, createKitchenMaterials());
    placeIslandUnit(bench.group, kitchen.island, { x: 0, z: 0 });
    group.add(bench.group);

    return furniture;
}
