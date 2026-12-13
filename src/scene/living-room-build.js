// Moveis soltos da sala (Three.js r128), em coordenadas da planta. Usado pelo tour e pelo prototipo.
// Devolve o grupo, o que fica suspenso e os assentos retrateis do sofa.
function buildRoomFurniture(room, living) {
    const group = new THREE.Group();
    const hanging = new THREE.Group();
    group.add(hanging);

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, extra));
    const paint = {
        white: std(0xece9e4), rug: std(RUG_TINT, { map: createRugTexture(RUG_PATTERN) }),
        leather: std(0x0b0c0e, { roughness: 0.7 }), cushion: std(0x141518, { roughness: 0.7 }),
        black: std(0x151517, { roughness: 0.5 }), wood: createKitchenMaterials().wood,
        cream: std(0xd8cbb0), terracotta: std(0xa4632f), art: std(0x2b3a52), leaf: std(0x56803f), pot: std(0x9a8670),
        curtain: std(WALL_COLOR, { emissive: WALL_GLOW }), light: new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
    };

    function add(mesh, parent) { (parent || group).add(mesh); return mesh; }

    function box(x0, x1, y0, y1, z0, z1, material, parent) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        return add(mesh, parent);
    }

    function cylinder(x, z, y0, y1, top, bottom, material, parent) {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, y1 - y0, 28), material);
        mesh.position.set(x, (y0 + y1) / 2, z);
        return add(mesh, parent);
    }

    function plant(x, z, y, radius) {
        cylinder(x, z, y, y + radius * 0.9, radius, radius * 0.7, paint.pot);
        for (let i = 0; i < 45; i++) {
            const leaf = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.22, 6, 5), paint.leaf);
            leaf.position.set(x + ((i * 37) % 21 - 10) * radius * 0.09, y + radius + (i % 7) * radius * 0.13,
                z + ((i * 17) % 19 - 9) * radius * 0.1);
            add(leaf);
        }
    }

    // Papel de parede no fundo da parede da TV, rente a alvenaria.
    function wallpaper() {
        const { x, z } = living.placement;
        const { width, height } = living.wall;
        const paper = std(0xffffff, { map: createLinenTexture(WALLPAPER, width, height) });
        // 12 mm de folga: a face da alvenaria varia alguns milimetros em torno de x.
        box(x - 0.012, x, 0, height, z, z + width, paper);
    }

    function curtain() {
        const { x0 } = room.bounds;
        const { glass } = room;
        // Cortina aberta: recolhida nas duas pontas do vao.
        const middle = x0 + room.curtain.depth / 2;
        [[glass.z0 - 0.05, glass.z0 + 0.55], [glass.z1 - 0.55, glass.z1 + 0.15]].forEach(([from, to]) => {
            for (let z = from; z < to; z += 0.07) cylinder(middle, z, 0.02, 2.55, 0.045, 0.045, paint.curtain);
        });
        box(x0, x0 + room.curtain.depth, 2.55, 2.58, glass.z0 - 0.1, glass.z1 + 0.2, paint.white, hanging);
    }

    function diningSet() {
        const top = RoomLayout.table(room);
        const { height, thickness } = room.table;
        box(top.x0, top.x1, height - thickness, height, top.z0, top.z1, paint.wood);
        // Pes em quadro de metal preto, um em cada ponta.
        [top.z0 + 0.18, top.z1 - 0.22].forEach(z => {
            [top.x0 + 0.08, top.x1 - 0.12].forEach(x => box(x, x + 0.04, 0, height - thickness, z, z + 0.04, paint.black));
            box(top.x0 + 0.08, top.x1 - 0.08, 0, 0.04, z, z + 0.04, paint.black);
        });
        plant((top.x0 + top.x1) / 2, (top.z0 + top.z1) / 2, height, 0.16);

        RoomLayout.chairs(room).forEach(chair => {
            const { seat, back } = room.chair;
            box(chair.x0, chair.x1, seat - 0.07, seat, chair.z0, chair.z1, paint.black);
            if (chair.axis === "x") {
                const x = chair.side < 0 ? chair.x0 : chair.x1 - 0.05;
                box(x, x + 0.05, seat, back, chair.z0 + 0.02, chair.z1 - 0.02, paint.black);
            } else {
                const z = chair.side < 0 ? chair.z0 : chair.z1 - 0.05;
                box(chair.x0 + 0.02, chair.x1 - 0.02, seat, back, z, z + 0.05, paint.black);
            }
            [chair.x0 + 0.02, chair.x1 - 0.05].forEach(lx => [chair.z0 + 0.02, chair.z1 - 0.05].forEach(lz =>
                box(lx, lx + 0.03, 0, seat - 0.07, lz, lz + 0.03, paint.black)));
        });

        room.pendants.z.forEach(z => {
            const x = (top.x0 + top.x1) / 2;
            const { bottom, radius } = room.pendants;
            cylinder(x, z, bottom, bottom + radius, radius * 0.3, radius, paint.black, hanging);
            cylinder(x, z, bottom - 0.005, bottom, radius * 0.85, radius * 0.85, paint.light, hanging);
            box(x - 0.006, x + 0.006, bottom + radius, room.bounds.height, z - 0.006, z + 0.006, paint.black, hanging);
        });
    }

    function sofaSet() {
        const couch = RoomLayout.sofa(room, living);
        const { seat, arm, back, armWidth } = room.sofa;
        const inner = [couch.z0 + armWidth, couch.z1 - armWidth];
        const half = (inner[1] - inner[0]) / 2;
        // Bracos, encosto fixo e base.
        box(couch.x0, couch.x1, 0.06, arm, couch.z0, inner[0], paint.leather);
        box(couch.x0, couch.x1, 0.06, arm, inner[1], couch.z1, paint.leather);
        box(couch.x0, couch.x0 + 0.24, 0.06, seat, inner[0], inner[1], paint.leather);
        // Fundo fixo sob os assentos, que aparece quando eles avancam.
        box(couch.x0 + 0.24, couch.x1 - 0.01, 0.07, seat - 0.11, inner[0], inner[1], paint.leather);
        const seats = [0, 1].map(i => {
            const z0 = inner[0] + i * half;
            box(couch.x0 + 0.10, couch.x0 + 0.38, seat, back, z0 + 0.01, z0 + half - 0.01, paint.cushion);
            const moving = new THREE.Group();
            box(couch.x0 + 0.24, couch.x1, 0.10, seat - 0.10, z0 + 0.005, z0 + half - 0.005, paint.leather, moving);
            box(couch.x0 + 0.38, couch.x1 + 0.005, seat - 0.10, seat, z0 + 0.01, z0 + half - 0.01, paint.cushion, moving);
            return add(moving);
        });
        [[couch.z0 + armWidth + 0.02, paint.terracotta], [couch.z1 - armWidth - 0.40, paint.cream]].forEach(([z, material]) =>
            box(couch.x0 + 0.38, couch.x0 + 0.50, seat, seat + 0.34, z, z + 0.38, material));
        return seats;
    }

    function extras() {
        const { rug, sideTable, wallDecor } = room;
        box(rug.x0, rug.x1, 0, 0.012, rug.z0, rug.z1, paint.rug);
        cylinder(sideTable.x, sideTable.z, sideTable.height - 0.03, sideTable.height, sideTable.radius, sideTable.radius, paint.wood);
        cylinder(sideTable.x, sideTable.z, 0, sideTable.height - 0.03, 0.02, 0.02, paint.black);
        cylinder(sideTable.x, sideTable.z, 0, 0.02, sideTable.radius * 0.8, sideTable.radius * 0.8, paint.black);
        plant(sideTable.x, sideTable.z, sideTable.height, 0.09);

        const wall = room.bounds.z1;
        const { frames, lamp } = wallDecor;
        frames.forEach((frame, i) => {
            const left = frame.x - frame.width / 2;
            box(left, left + frame.width, frame.y - frame.height / 2, frame.y + frame.height / 2, wall - 0.03, wall, paint.wood);
            box(left + 0.03, left + frame.width - 0.03, frame.y - frame.height / 2 + 0.03,
                frame.y + frame.height / 2 - 0.03, wall - 0.035, wall - 0.03, paint.cream);
            box(left + 0.10, left + frame.width - 0.10, frame.y - frame.height / 4, frame.y + frame.height / 8,
                wall - 0.04, wall - 0.035, i ? paint.art : paint.terracotta);
        });
        cylinder(lamp.x, lamp.z, 0, 0.03, 0.14, 0.14, paint.black);
        cylinder(lamp.x, lamp.z, 0.03, lamp.height, 0.012, 0.012, paint.black);
        cylinder(lamp.x, lamp.z - 0.12, lamp.height - 0.12, lamp.height, 0.05, 0.12, paint.black);
    }

    wallpaper();
    curtain();
    diningSet();
    const seats = sofaSet();
    extras();
    seats.forEach(seat => {
        seat.userData = { name: "assento do sofá", property: "position", axis: "x", openValue: room.sofa.extend };
    });

    return { group, hanging, seats, extend: room.sofa.extend };
}
