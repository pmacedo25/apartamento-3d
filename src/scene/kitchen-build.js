// Geometria da marcenaria da cozinha, usada pelo tour e pelo prototipo.
// Coordenadas locais: x ao longo da parede, y altura, z da parede para a frente.

function createKitchenMaterials() {
    function woodTexture() {
        const c = document.createElement("canvas");
        c.width = c.height = 256;
        const g = c.getContext("2d");
        g.fillStyle = "#a9693a";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 160; i++) {
            const x = (i * 83) % 256;
            g.fillStyle = i % 2 ? "rgba(70,35,12,0.14)" : "rgba(225,170,120,0.12)";
            g.fillRect(x, 0, 1 + (i % 4), 256);
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        return t;
    }

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    return {
        wood: std(0xffffff, { map: woodTexture() }),
        cream: std(0xd9d1c5),
        quartz: std(0xf4f3f0, { roughness: 0.25 }),
        fridge: std(0x2a2a2d, { metalness: 0.1, roughness: 0.3 }),
        splash: std(0xbdb5aa),
        steel: std(0xd6d2cb, { metalness: 0.15, roughness: 0.3 }),
        steelDark: std(0x77736d, { metalness: 0.2, roughness: 0.4 }),
        black: std(0x171513, { roughness: 0.25 }),
        dark: std(0x3b2a1d),
        bottle: std(0x4f8a5b, { roughness: 0.2 }),
        cap: std(0xc24a55),
        leaf: std(0x5f8f4e, { roughness: 0.8 }),
        books: [std(0x8c3b32), std(0x2f4a6b), std(0xd8cbb0), std(0x4d5a45)],
        led: new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
    };
}

function buildKitchenUnit(data, mat) {
    const GAP = 0.004;
    const OPEN_ANGLE = Math.PI * 0.55;
    const LIFT_ANGLE = Math.PI * 0.42;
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
        if (leaf.hinge === "top") {
            pivot.position.set(leaf.x0 + GAP / 2, leaf.y1 - 0.025, leaf.depth);
            box(0, width, leaf.y0 - leaf.y1 + 0.025 + GAP, 0, -0.02, 0, material, pivot);
            pivot.userData = { name: "porta basculante", property: "rotation", axis: "x", openValue: -LIFT_ANGLE };
        } else {
            const left = leaf.hinge === "left";
            pivot.position.set(left ? leaf.x0 : leaf.x1, 0, leaf.depth);
            const x0 = left ? GAP / 2 : -GAP / 2 - width;
            box(x0, x0 + width, leaf.y0 + GAP, leaf.y1 - 0.025, -0.02, 0, material, pivot);
            pivot.userData = { name: "porta do armário", property: "rotation", axis: "y", openValue: left ? -OPEN_ANGLE : OPEN_ANGLE };
        }
        kitchen.add(pivot);
        movable.push(pivot);
    }

    function carcass(x0, x1, y0, y1, depth) {
        const t = data.board;
        box(x0, x1, y0, y0 + t, 0, depth - 0.02, mat.wood);
        box(x0, x1, y1 - t, y1, 0, depth - 0.02, mat.wood);
        box(x0, x0 + t, y0, y1, 0, depth - 0.02, mat.wood);
        box(x1 - t, x1, y0, y1, 0, depth - 0.02, mat.wood);
        box(x0, x1, y0, y1, 0, data.back, mat.dark);
    }

    // Garrafa deitada com o gargalo para a frente.
    function bottle(x, y, depth, body) {
        [[body, 0.21, 0.125, mat.bottle], [0.014, 0.08, 0.27, mat.bottle], [0.016, 0.025, 0.322, mat.cap]]
            .forEach(([radius, length, z, material]) => {
                const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 18), material);
                mesh.rotation.x = Math.PI / 2;
                mesh.position.set(x, y, Math.min(z, depth - length / 2));
                kitchen.add(mesh);
            });
    }

    const builders = {
        doors(column, zone) {
            const x0 = column.x0 + zone.dx;
            carcass(x0, x0 + zone.width, zone.y0, zone.y1, zone.depth);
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
        // Adega: trelica em X com uma garrafa deitada por losango.
        wine(column, zone) {
            const x0 = column.x0 + zone.dx;
            carcass(x0, x0 + zone.width, zone.y0, zone.y1, zone.depth);
            const lattice = KitchenLayout.wineLattice(zone);
            const reach = (zone.depth - 0.03) / 2;
            lattice.boards.forEach(line => {
                const length = Math.hypot(line.x1 - line.x0, line.y1 - line.y0);
                const board = box(-length / 2, length / 2, -zone.board / 2, zone.board / 2, -reach, reach, mat.wood);
                board.position.set(x0 + (line.x0 + line.x1) / 2, zone.y0 + (line.y0 + line.y1) / 2, (zone.depth - 0.02) / 2);
                board.rotation.z = Math.atan2(line.y1 - line.y0, line.x1 - line.x0);
            });
            lattice.slots.forEach(slot => bottle(x0 + slot.x, zone.y0 + slot.y, zone.depth, zone.bottleRadius));
        },
        // Prateleira aberta: vasos a esquerda e livros em pe a direita.
        plants(column, zone) {
            const x0 = column.x0 + zone.dx;
            carcass(x0, x0 + zone.width, zone.y0, zone.y1, zone.depth);
            const floor = zone.y0 + 0.018;
            for (let i = 0; i < zone.pots; i++) {
                const x = x0 + (i + 0.5) * zone.width * 0.6 / zone.pots;
                const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 20), mat.quartz);
                pot.position.set(x, floor + 0.035, zone.depth - 0.12);
                kitchen.add(pot);
                [[0, 0.105, 0, 0.045], [-0.038, 0.09, 0.01, 0.032], [0.038, 0.095, -0.01, 0.034]].forEach(([dx, dy, dz, radius]) => {
                    const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 0), mat.leaf);
                    leaves.position.set(x + dx, floor + dy, zone.depth - 0.12 + dz);
                    kitchen.add(leaves);
                });
            }
            let left = x0 + zone.width * 0.64;
            (zone.books || []).forEach((height, i) => {
                const thickness = 0.028 + (i % 3) * 0.007;
                box(left, left + thickness, floor, floor + height, zone.depth - 0.2, zone.depth - 0.04, mat.books[i % mat.books.length]);
                left += thickness + 0.003;
            });
        },
        niche(column, zone) {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            carcass(x0, x1, zone.y0, zone.y1, zone.depth);
            box(x0 + 0.03, x1 - 0.03, zone.y0 - 0.012, zone.y0, 0.06, 0.09, mat.led);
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
        microwave(column, zone) {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            const d = zone.depth;
            carcass(x0, x1, zone.y0, zone.y1, d);
            box(x0 + 0.04, x1 - 0.04, zone.y0 + 0.02, zone.y1 - 0.06, 0.02, d - 0.02, mat.steelDark);
            box(x0 + 0.06, x1 - 0.19, zone.y0 + 0.05, zone.y1 - 0.09, d - 0.02, d - 0.012, mat.black);
            box(x1 - 0.16, x1 - 0.06, zone.y0 + 0.05, zone.y1 - 0.09, d - 0.02, d - 0.012, mat.black);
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
        sink(column, zone) {
            const x0 = column.x0 + zone.dx;
            const cx = x0 + zone.width / 2;
            const y = data.counter.height;
            box(x0, x0 + zone.width, y, y + 0.004, 0.12, 0.50, mat.steelDark);
            box(cx - 0.015, cx + 0.015, y, y + 0.38, 0.06, 0.09, mat.steelDark);
            box(cx - 0.012, cx + 0.012, y + 0.36, y + 0.39, 0.06, 0.27, mat.steelDark);
            box(cx - 0.014, cx + 0.014, y + 0.27, y + 0.37, 0.24, 0.27, mat.steelDark);
        }
    };

    const columns = KitchenLayout.columns(data);
    const run = columns.slice(0, data.run.length);
    const runStart = run[0].x0;
    const runEnd = run[run.length - 1].x1;
    const counter = data.counter;

    box(runStart, runEnd, counter.height, 1.45, 0, 0.008, mat.splash);
    box(runStart, runEnd, 0, data.toeKick, 0, counter.depth - 0.07, mat.quartz);
    box(runStart, runEnd, counter.height - counter.thickness, counter.height, 0, counter.depth + 0.02, mat.quartz);
    box(runStart, runEnd, counter.height, counter.height + 0.08, 0, 0.025, mat.quartz);
    columns.forEach(column => column.zones.forEach(zone => builders[zone.type](column, zone)));

    return { group: kitchen, movable };
}
