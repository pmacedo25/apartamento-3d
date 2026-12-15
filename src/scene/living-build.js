// Geometria do movel da sala, usada pelo tour e pelo prototipo.
// Coordenadas locais: x ao longo da parede, y altura, z da parede para a frente.

function createLivingMaterials(wood) {
    const std = color => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    return {
        wood, inside: std(0x3b2a1d),
        screen: new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.15, metalness: 0.2 }),
        leaf: std(0x3f6b3a), cone: std(0x3a3d42), light: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
        mirror: std(0xcfd8dc), pot: std(0xc9b29a), lampBase: std(0xc9ab85),
        books: [std(0x8c5a32), std(0xd8cbb0), std(0x4d5a45), std(0x6e4a3a)]
    };
}

// Devolve o grupo do movel e as pecas que abrem (portas e gavetas).
function buildLivingUnit(data, paint) {
    const GAP = 0.004;
    const OPEN_ANGLE = Math.PI * 0.55;
    const DECOR_DEPTH = 0.22;
    const DRAWER_TRAVEL = 0.3;
    const wood = paint.wood;
    const std = color => new THREE.MeshStandardMaterial({ color, roughness: 0.7, clippingPlanes: paint.wood.clippingPlanes });
    const group = new THREE.Group();
    const movable = [];

    function add(mesh, parent) { (parent || group).add(mesh); return mesh; }

    function box(x0, x1, y0, y1, z0, z1, material, parent) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        return add(mesh, parent);
    }

    // Folha lisa com pivo na borda da dobradica.
    function addDoor(leaf) {
        const { board } = data.cabinet;
        const pivot = new THREE.Group();
        const width = leaf.x1 - leaf.x0 - GAP;
        const left = leaf.hinge === "left";
        pivot.position.set(left ? leaf.x0 : leaf.x1, 0, leaf.depth);
        const x0 = left ? GAP / 2 : -GAP / 2 - width;
        box(x0, x0 + width, leaf.y0, leaf.y1, -board, 0, wood, pivot);
        pivot.userData = { name: "porta do armário da sala", property: "rotation", axis: "y",
            openValue: left ? -OPEN_ANGLE : OPEN_ANGLE };
        movable.push(add(pivot));
    }

    // Gaveta com frente e caixa, e a chapa que a separa do nicho.
    function addDrawer(slot) {
        const { board } = data.cabinet;
        const middle = LivingLayout.split(data);
        box(slot.x0, slot.x1, middle - board / 2, middle + board / 2, 0, slot.depth, wood);
        const drawer = new THREE.Group();
        box(slot.x0 + GAP, slot.x1 - GAP, slot.y0 + GAP, slot.y1 - GAP, slot.depth - board, slot.depth, wood, drawer);
        box(slot.x0 + 0.04, slot.x1 - 0.04, slot.y0 + 0.02, slot.y1 - 0.05, 0.06, slot.depth - board, paint.inside, drawer);
        drawer.userData = { name: "gaveta da sala", property: "position", axis: "z", openValue: DRAWER_TRAVEL };
        movable.push(add(drawer));
    }

    // Receiver apoiado no nicho, centralizado, com visor e botao de volume.
    function addReceiver(open) {
        const { width, height, depth } = data.cabinet.receiver;
        const center = (open.clear.x0 + open.clear.x1) / 2;
        const front = open.depth - 0.012;
        box(center - width / 2, center + width / 2, open.y0, open.y0 + height, front - depth, front, paint.screen);
        box(center - 0.09, center + 0.05, open.y0 + height * 0.55, open.y0 + height * 0.75, front, front + 0.002, paint.cone);
        const knob = new THREE.Mesh(new THREE.CircleGeometry(height * 0.2, 24), paint.cone);
        knob.position.set(center + width * 0.33, open.y0 + height * 0.55, front + 0.003);
        add(knob);
    }

    // Caixa de som apoiada no fundo do nicho, centralizada.
    function buildSpeaker() {
        const open = LivingLayout.niche(data);
        const { y0, board, depth, niche: { speaker } } = data.cabinet;
        const center = (open.clear.x0 + open.clear.x1) / 2;
        const base = y0 + board;
        const front = depth - 0.03;
        box(center - speaker.width / 2, center + speaker.width / 2, base, base + speaker.height,
            front - speaker.depth, front, paint.screen);
        [[0.22, 0.09], [0.68, 0.05]].forEach(([level, radius]) => {
            const cone = new THREE.Mesh(new THREE.CircleGeometry(radius * speaker.width / 0.32, 32), paint.cone);
            cone.position.set(center, base + speaker.height * (1 - level), front + 0.002);
            add(cone);
        });
    }

    function buildCabinet() {
        const { x0, x1, y0, y1, depth, board } = data.cabinet;
        box(x0, x1, y0, y0 + board, 0, depth, wood);
        box(x0, x1, y1 - board, y1, 0, depth, wood);
        box(x0, x1, y0, y1, 0, 0.012, paint.inside);
        LivingLayout.dividers(data).forEach(x => box(x, x + board, y0, y1, 0, depth - board, wood));
        buildSpeaker();
        LivingLayout.doors(data).forEach(addDoor);
        LivingLayout.drawers(data).forEach(addDrawer);
        LivingLayout.openNiches(data).forEach(addReceiver);
    }

    const decorBuilders = {
        vase(item) {
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(item.radius * 0.7, item.radius, item.height, 24), std(item.color));
            mesh.position.set(item.x, item.y + item.height / 2, DECOR_DEPTH / 2);
            add(mesh);
        },
        books(item) {
            for (let i = 0; i < item.count; i++) {
                const material = paint.books[i % paint.books.length];
                if (item.lying) {
                    box(item.x - 0.11, item.x + 0.11, item.y + i * 0.03, item.y + (i + 1) * 0.03, 0.03, 0.19, material);
                } else {
                    const x = item.x + i * 0.04;
                    box(x, x + 0.034, item.y, item.y + 0.2 + (i % 2) * 0.02, 0.04, 0.18, material);
                }
            }
        },
        plant(item) {
            box(item.x - 0.07, item.x + 0.07, item.y, item.y + 0.09, 0.05, 0.19, paint.pot);
            // Folhagem pendente, deterministica.
            for (let i = 0; i < 60; i++) {
                const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), paint.leaf);
                const drop = (i % 12) * 0.033;
                leaf.position.set(item.x + ((i * 37) % 23 - 11) * 0.009, item.y + 0.11 - drop, DECOR_DEPTH + ((i * 17) % 7) * 0.008);
                add(leaf);
            }
        },
        lamp(item) {
            const base = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), paint.lampBase);
            base.position.set(item.x, item.y + 0.11, DECOR_DEPTH / 2 + 0.05);
            add(base);
            const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, item.height - 0.3, 28), paint.light);
            shade.position.set(item.x, item.y + 0.3 + (item.height - 0.3) / 2 - 0.05, DECOR_DEPTH / 2 + 0.05);
            add(shade);
        },
        // Folhagem em pe, para vasos apoiados.
        bush(item) {
            for (let i = 0; i < 40; i++) {
                const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), paint.leaf);
                leaf.position.set(item.x + ((i * 37) % 21 - 10) * 0.009, item.y + (i % 8) * 0.022,
                    DECOR_DEPTH / 2 + ((i * 17) % 9 - 4) * 0.01);
                add(leaf);
            }
        },
        frame(item) {
            box(item.x - item.width / 2, item.x + item.width / 2, item.y, item.y + item.height, 0, 0.03, wood);
            box(item.x - item.width / 2 + 0.02, item.x + item.width / 2 - 0.02,
                item.y + 0.02, item.y + item.height - 0.02, 0.03, 0.035, paint.mirror);
        }
    };

    LivingLayout.uprights(data).concat(LivingLayout.sides(data))
        .forEach(p => box(p.x0, p.x1, p.y0, p.y1, 0, p.depth, wood));
    data.shelves.forEach(shelf => {
        const under = shelf.y - data.board;
        box(shelf.x0, shelf.x1, under, shelf.y, 0, shelf.depth, wood);
        if (shelf.led) box(shelf.x0, shelf.x1, under - 0.008, under, 0.03, 0.06, paint.light);
    });
    buildCabinet();
    const tv = LivingLayout.tvBox(data);
    box(tv.x0, tv.x1, tv.y0, tv.y1, 0, data.tv.depth, paint.screen);
    data.decor.forEach(item => decorBuilders[item.type](item));
    fitWoodGrain(group);

    return { group, movable };
}
