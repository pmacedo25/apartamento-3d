// Geometria da marcenaria da cozinha, usada pelo tour e pelo prototipo.
// Coordenadas locais: x ao longo da parede, y altura, z da parede para a frente.

function createKitchenMaterials() {
    function woodTexture() {
        const t = new THREE.TextureLoader().load(WOOD_SAMPLE);
        // Espelhada ao repetir, para nao aparecer emenda.
        t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
        t.anisotropy = 8;
        return t;
    }

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    return {
        wood: std(WOOD_FINISH.tint, { map: woodTexture(), userData: { grainTile: WOOD_FINISH.tile } }),
        cream: std(UPPER_COLOR),
        quartz: std(0xf4f3f0, { roughness: 0.25 }),
        fridge: std(0x2a2a2d, { metalness: 0.1, roughness: 0.3 }),
        splash: std(SPLASH_COLOR),
        steel: std(0xd6d2cb, { metalness: 0.15, roughness: 0.3 }),
        steelDark: std(0x77736d, { metalness: 0.2, roughness: 0.4 }),
        black: std(0x171513, { roughness: 0.25 }),
        dark: std(0x3b2a1d),
        led: new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
    };
}

// Pecas basicas (caixas, portas, gavetas...) compartilhadas pela parede e pela bancada.
function createJoinery(data, mat) {
    const GAP = 0.004;
    const OPEN_ANGLE = Math.PI * 0.55;
    const DRAWER_TRAVEL = 0.35;
    const kitchen = new THREE.Group();
    const movable = [];

    function box(x0, x1, y0, y1, z0, z1, material, parent) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        (parent || kitchen).add(mesh);
        return mesh;
    }

    // Folha com pivo na borda da dobradica.
    function addDoor(leaf, material) {
        const pivot = new THREE.Group();
        const width = leaf.x1 - leaf.x0 - GAP;
        const left = leaf.hinge === "left";
        pivot.position.set(left ? leaf.x0 : leaf.x1, 0, leaf.depth);
        const x0 = left ? GAP / 2 : -GAP / 2 - width;
        box(x0, x0 + width, leaf.y0 + GAP, leaf.y1 - 0.025, -0.02, 0, material, pivot);
        pivot.userData = { name: "porta do armário", property: "rotation", axis: "y", openValue: left ? -OPEN_ANGLE : OPEN_ANGLE };
        kitchen.add(pivot);
        movable.push(pivot);
    }

    // openTop: sem tampo de caixa (so travessas), para o bojo da cuba descer.
    function carcass(x0, x1, y0, y1, depth, openTop) {
        const t = data.board;
        box(x0, x1, y0, y0 + t, 0, depth - 0.02, mat.wood);
        if (openTop) {
            box(x0, x1, y1 - t, y1, 0, 0.08, mat.wood);
            box(x0, x1, y1 - t, y1, depth - 0.10, depth - 0.02, mat.wood);
        } else box(x0, x1, y1 - t, y1, 0, depth - 0.02, mat.wood);
        box(x0, x0 + t, y0, y1, 0, depth - 0.02, mat.wood);
        box(x1 - t, x1, y0, y1, 0, depth - 0.02, mat.wood);
        box(x0, x1, y0, y1, 0, data.back, mat.dark);
    }

    const builders = {
        doors(column, zone) {
            const x0 = column.x0 + zone.dx;
            carcass(x0, x0 + zone.width, zone.y0, zone.y1, zone.depth, zone.openTop);
            const t = data.board;
            KitchenLayout.shelves(zone, t).bases.forEach(y =>
                box(x0 + t, x0 + zone.width - t, y, y + t, data.back, zone.depth - 0.02, mat.wood));
            const upper = zone.y0 >= data.counter.height && zone.depth < data.counter.depth;
            KitchenLayout.doorLeaves(column, zone).forEach(leaf => addDoor(leaf, upper || zone.y0 >= 1.5 ? mat.cream : mat.wood));
        },
        drawers(column, zone) {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            const height = (zone.y1 - zone.y0) / zone.count;
            carcass(x0, x1, zone.y0, zone.y1, zone.depth);
            for (let i = 0; i < zone.count; i++) {
                const y0 = zone.y0 + i * height;
                const drawer = new THREE.Group();
                box(x0 + GAP, x1 - GAP, y0 + GAP, y0 + height - 0.02, zone.depth - 0.02, zone.depth, mat.wood, drawer);
                box(x0 + 0.04, x1 - 0.04, y0 + 0.03, y0 + height - 0.06, 0.08, zone.depth - 0.02, mat.dark, drawer);
                drawer.userData = { name: "gaveta", property: "position", axis: "z", openValue: DRAWER_TRAVEL };
                kitchen.add(drawer);
                movable.push(drawer);
            }
        },
        // Fechamento fixo de madeira, sem abertura.
        panel(column, zone) {
            const x0 = column.x0 + zone.dx;
            box(x0, x0 + zone.width, zone.y0, zone.y1, 0, zone.depth, mat.wood);
        },
        niche(column, zone) {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            carcass(x0, x1, zone.y0, zone.y1, zone.depth);
            // Fita de LED so nos nichos aereos, que iluminam a bancada.
            if (zone.y0 > data.counter.height) box(x0 + 0.03, x1 - 0.03, zone.y0 - 0.012, zone.y0, 0.06, 0.09, mat.led);
        },
        oven(column, zone) {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            const d = zone.depth;
            box(x0, x1, data.toeKick, zone.y0, 0, d - 0.02, mat.wood);
            box(x0, x1, zone.y1, data.counter.height - data.counter.thickness, 0, d - 0.02, mat.wood);
            box(x0 + GAP, x1 - GAP, zone.y0, zone.y1, 0.05, d, mat.black);
            box(x0 + 0.06, x1 - 0.06, zone.y1 - 0.17, zone.y1 - 0.145, d, d + 0.035, mat.steel);
            [0.14, 0.46].forEach(dx => box(x0 + dx - 0.025, x0 + dx + 0.025, zone.y1 - 0.09, zone.y1 - 0.04, d, d + 0.02, mat.steel));
        },
        dishwasher(column, zone) {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            box(x0 + GAP, x1 - GAP, zone.y0, zone.y1, 0.05, zone.depth, mat.steel);
            box(x0 + GAP, x1 - GAP, zone.y1 - 0.09, zone.y1 - 0.01, zone.depth, zone.depth + 0.004, mat.black);
        },
        fridge(column, zone) {
            const x0 = column.x0 + zone.dx + 0.01;
            const x1 = column.x0 + zone.dx + zone.width - 0.01;
            const d = zone.depth;
            // Inversa: geladeira em cima, freezer embaixo, uma porta cada.
            const freezerTop = 0.72;
            box(x0, x1, 0.02, zone.y1 - 0.01, 0.03, d - 0.05, mat.fridge);
            box(x0, x1, 0.04, freezerTop, d - 0.05, d, mat.fridge);
            box(x0, x1, freezerTop + 2 * GAP, zone.y1 - 0.01, d - 0.05, d, mat.fridge);
            box(x0 + 0.05, x0 + 0.075, freezerTop + 0.08, freezerTop + 0.75, d, d + 0.035, mat.steel);
            box(x0 + 0.05, x0 + 0.075, freezerTop - 0.40, freezerTop - 0.06, d, d + 0.035, mat.steel);
        },
        hood(column, zone) {
            const x0 = column.x0 + zone.dx;
            const cx = x0 + zone.width / 2;
            box(x0 + 0.05, x0 + zone.width - 0.05, zone.y0, zone.y0 + 0.08, 0, 0.45, mat.steel);
            box(cx - 0.16, cx + 0.16, zone.y0 + 0.08, zone.y1, 0, 0.28, mat.steel);
            box(cx - 0.12, cx + 0.12, zone.y0 + 0.025, zone.y0 + 0.055, 0.45, 0.452, mat.black);
        },
        cooktop(column, zone) {
            const x0 = column.x0 + zone.dx;
            const y = data.counter.height;
            box(x0, x0 + zone.width, y, y + 0.012, 0.08, 0.52, mat.black);
            [[0.18, 0.2], [0.18, 0.4], [0.5, 0.3], [0.82, 0.2], [0.82, 0.4]].forEach(([fx, z]) => {
                const burner = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), mat.steelDark);
                burner.rotation.x = Math.PI / 2;
                burner.position.set(x0 + zone.width * fx, y + 0.03, z);
                kitchen.add(burner);
            });
        },
        // Cuba de sobrepor: aba sobre o tampo, bojo descendo pelo recorte feito em buildKitchenUnit.
        sink(column, zone) {
            const x0 = column.x0 + zone.dx;
            const cx = x0 + zone.width / 2;
            const y = data.counter.height;
            const t = 0.004;
            const z0 = zone.setback;
            const z1 = z0 + zone.depth;
            const { bowl } = zone;
            const bx0 = cx - bowl.width / 2;
            const bx1 = cx + bowl.width / 2;
            const bz0 = z0 + (zone.depth - bowl.depth) / 2;
            const bz1 = bz0 + bowl.depth;
            const steel = mat.steelDark;
            // aba: quatro faixas em volta do recorte
            box(x0, x0 + zone.width, y, y + t, z0, bz0, steel);
            box(x0, x0 + zone.width, y, y + t, bz1, z1, steel);
            box(x0, bx0, y, y + t, bz0, bz1, steel);
            box(bx1, x0 + zone.width, y, y + t, bz0, bz1, steel);
            // bojo
            const floor = y - bowl.height;
            box(bx0, bx1, floor, floor + t, bz0, bz1, steel);
            box(bx0, bx1, floor, y, bz0, bz0 + t, steel);
            box(bx0, bx1, floor, y, bz1 - t, bz1, steel);
            box(bx0, bx0 + t, floor, y, bz0, bz1, steel);
            box(bx1 - t, bx1, floor, y, bz0, bz1, steel);
            // ralo
            const dz = z0 + zone.drain;
            box(cx - 0.045, cx + 0.045, floor + t, floor + t + 0.003, dz - 0.045, dz + 0.045, mat.black);
            // torneira no centro, na faixa de tras
            const tz = z0 + 0.04;
            box(cx - 0.015, cx + 0.015, y, y + 0.38, tz, tz + 0.03, steel);
            box(cx - 0.012, cx + 0.012, y + 0.36, y + 0.39, tz, tz + 0.24, steel);
            box(cx - 0.014, cx + 0.014, y + 0.27, y + 0.37, tz + 0.21, tz + 0.24, steel);
        }
    };

    return { group: kitchen, movable, box, builders };
}

// Tampo de pedra inteiro, com o recorte do bojo da cuba (quatro pecas em volta).
function counterTop(columns, run, data, box, mat) {
    const { height, thickness, depth } = data.counter;
    const y0 = height - thickness;
    const z1 = depth + 0.02;
    const start = run[0].x0;
    const end = run[run.length - 1].x1;
    const found = columns.map(column => ({ column, zone: column.zones.find(z => z.type === "sink") })).find(c => c.zone);
    if (!found) return box(start, end, y0, height, 0, z1, mat.quartz);
    const { column, zone } = found;
    const cx = column.x0 + zone.dx + zone.width / 2;
    const ox0 = cx - zone.bowl.width / 2;
    const ox1 = cx + zone.bowl.width / 2;
    const oz0 = zone.setback + (zone.depth - zone.bowl.depth) / 2;
    const oz1 = oz0 + zone.bowl.depth;
    box(start, ox0, y0, height, 0, z1, mat.quartz);
    box(ox1, end, y0, height, 0, z1, mat.quartz);
    box(ox0, ox1, y0, height, 0, oz0, mat.quartz);
    box(ox0, ox1, y0, height, oz1, z1, mat.quartz);
}

function buildKitchenUnit(data, mat) {
    const { group, movable, box, builders } = createJoinery(data, mat);
    const columns = KitchenLayout.columns(data);
    const run = columns.slice(0, data.run.length);
    const runStart = run[0].x0;
    const runEnd = run[run.length - 1].x1;
    const counter = data.counter;

    box(runStart, runEnd, counter.height, 1.45, 0, 0.008, mat.splash);
    box(runStart, runEnd, 0, data.toeKick, 0, counter.depth - 0.07, mat.quartz);
    counterTop(columns, run, data, box, mat);
    box(runStart, runEnd, counter.height, counter.height + 0.08, 0, 0.025, mat.quartz);
    columns.forEach(column => column.zones.forEach(zone => builders[zone.type](column, zone)));
    fitWoodGrain(group);

    return { group, movable };
}

// Coordenadas locais: x a partir da lateral de pedra, z = 0 no fundo dos armarios,
// portas para +z e balanco das banquetas em -z.
function buildIslandUnit(data, mat) {
    const { group, movable, box, builders } = createJoinery(data, mat);
    const island = data.island;
    const columns = KitchenLayout.islandColumns(island);
    const length = island.length - island.thickness;
    const depth = island.width - island.overhang;
    const underside = island.height - island.thickness;

    box(0, length, 0, island.toeKick, 0, depth - 0.07, mat.quartz);
    box(0, length, underside, island.height, -island.overhang, depth, mat.quartz);
    box(-island.thickness, 0, 0, island.height, -island.overhang, depth, mat.quartz);
    box(0, length, island.toeKick, underside, -data.board, 0, mat.wood);
    columns.forEach(column => column.zones.forEach(zone => builders[zone.type](column, zone)));

    const { seat, leg, footrest } = island.stools;
    const under = seat.height - seat.thickness;
    KitchenLayout.stools(data).forEach(({ x0, x1, z0, z1 }) => {
        box(x0, x1, under, seat.height, z0, z1, mat.black);
        [x0 + 0.02, x1 - 0.02 - leg].forEach(x => {
            [z0 + 0.02, z1 - 0.02 - leg].forEach(z => box(x, x + leg, 0, under, z, z + leg, mat.black));
            box(x, x + leg, footrest, footrest + leg, z0 + 0.02, z1 - 0.02, mat.black);
        });
        [z0 + 0.02, z1 - 0.02 - leg].forEach(z => box(x0 + 0.02, x1 - 0.02, footrest, footrest + leg, z, z + leg, mat.black));
    });

    const oven = KitchenLayout.islandMicrowave(data);
    const front = oven.z1;
    box(oven.x0, oven.x1, oven.y0, oven.y1, oven.z0, front - 0.012, mat.steelDark);
    box(oven.x0 + 0.02, oven.x1 - 0.15, oven.y0 + 0.03, oven.y1 - 0.03, front - 0.012, front, mat.black);
    box(oven.x1 - 0.12, oven.x1 - 0.02, oven.y0 + 0.03, oven.y1 - 0.03, front - 0.012, front, mat.black);
    fitWoodGrain(group);

    return { group, movable };
}

// Girada meia volta, para as portas abrirem para a cozinha. "origin" e o ponto da
// planta que a cena usa como zero (o tour usa a propria planta).
function placeIslandUnit(group, island, origin) {
    const { placement, length, width, overhang, thickness } = island;
    group.rotation.y = Math.PI;
    group.position.set(placement.x - origin.x + length - thickness, 0, placement.z - origin.z + width - overhang);
}
