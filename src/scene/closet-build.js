// Armario de parede (Three.js r128), descrito pelos dados: suite master e quarto infantil. Coordenadas locais como na cozinha: x ao longo da
// parede, y altura, z da parede para a frente. Devolve o grupo, as pecas que abrem e as portas.
function buildClosetFurniture(data, mat) {
    const { group, movable, box } = createJoinery(data, mat);
    const { run, board, plinth, top, handle, notch, bench, colors } = data;
    const GAP = 0.004;
    const FRONT = 0.018;
    const OPEN_ANGLE = Math.PI * 0.55;
    const DRAWER_TRAVEL = 0.35;
    const inner = run.depth - FRONT - 0.004;
    const doors = [];
    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    const shade = (base, factor) => {
        const material = base.clone();
        material.color.multiplyScalar(factor);
        material.emissive.multiplyScalar(factor);
        return material;
    };
    const body = mat.cream.clone();
    body.color.setHex(colors.body);
    const paint = {
        rod: std(colors.rod, { metalness: 0.3, roughness: 0.35 }),
        mirror: std(colors.mirror, { emissive: 0x50575a, metalness: 0.3, roughness: 0.15 }),
        frame: std(colors.frame, { roughness: 0.4 }),
        // Tudo na cor do armario (body), sombreada nos filetes, e no fundo.
        shadow: shade(body, data.lineShade),
        notch: shade(body, notch.shade),
        back: shade(body, data.backShade)
    };

    // Folha inteirica com pivo na borda da dobradica e o puxador na borda oposta.
    function door(leaf) {
        const left = leaf.hinge === "left";
        const side = left ? 1 : -1;
        const pivot = new THREE.Group();
        pivot.position.set(left ? leaf.u0 : leaf.u1, 0, run.depth);
        const width = leaf.u1 - leaf.u0 - GAP;
        // "from" e "to" medem a partir da dobradica; z = 0 e a face da porta.
        const part = (from, to, yFrom, yTo, z0, z1, material) => {
            const x = [side * (GAP / 2 + from), side * (GAP / 2 + to)].sort((a, b) => a - b);
            box(x[0], x[1], yFrom, yTo, z0, z1, material, pivot);
        };
        const edge = width - handle.width;
        part(0, width, plinth, top, -FRONT, 0, body);
        part(edge, width, plinth, handle.top, 0, handle.depth, mat.wood);
        pivot.userData = { name: "porta do armário", property: "rotation", axis: "y", openValue: left ? -OPEN_ANGLE : OPEN_ANGLE };
        group.add(pivot);
        movable.push(pivot);
        doors.push(pivot);
    }

    // Pilha de gavetas com a cava no alto de cada frente; "face" e o plano da frente.
    function drawers(x0, x1, y0, y1, count, face) {
        const height = (y1 - y0) / count;
        const middle = (x0 + x1) / 2;
        for (let i = 0; i < count; i++) {
            const y = y0 + i * height;
            const tray = new THREE.Group();
            box(x0 + GAP / 2, x1 - GAP / 2, y + GAP / 2, y + height - GAP / 2, face - FRONT, face, body, tray);
            // Filete de sombra entre as frentes, que sao da mesma cor.
            box(x0 + GAP / 2, x1 - GAP / 2, y + GAP / 2, y + GAP * 1.5, face, face + 0.001, paint.shadow, tray);
            box(middle - notch.width / 2, middle + notch.width / 2, y + height - notch.height, y + height - GAP,
                face, face + 0.001, paint.notch, tray);
            box(x0 + 0.02, x1 - 0.02, y + 0.02, y + height - 0.05, 0.06, face - FRONT, body, tray);
            tray.userData = { name: "gaveta do armário", property: "position", axis: "z", openValue: DRAWER_TRAVEL };
            group.add(tray);
            movable.push(tray);
        }
    }

    function wardrobe({ u0, u1, parts }) {
        const width = u1 - u0;
        box(u0, u0 + board, plinth, top, 0, inner, body);
        box(u1 - board, u1, plinth, top, 0, inner, body);
        box(u0, u1, plinth, top, 0, 0.006, paint.back);
        box(u0, u1, plinth, plinth + board, 0, inner, body);
        parts.forEach(part => {
            const a = u0 + part.from * width + board;
            const b = u0 + part.to * width - (part.to === 1 ? board : 0);
            box(a, b, part.top - board, part.top, 0, inner, body);
            // Divisoria entre partes lado a lado.
            if (part.to < 1) box(b, b + board, part.bottom, part.top, 0, inner, body);
            (part.shelves || []).forEach(y => box(a, b, y, y + board, 0, inner, body));
            (part.rods || []).forEach(y => box(a, b, y - 0.012, y + 0.012, inner / 2 - 0.012, inner / 2 + 0.012, paint.rod));
            if (part.drawers) drawers(a, b, part.bottom + board, part.top - board, part.drawers, inner - 0.012);
        });
        box(u0, u1, 0, plinth, 0, run.depth - 0.05, body);
        box(u0, u1, top + GAP, run.height, 0, run.depth, body);
    }

    // Gavetas de madeira com o puxador embutido: a frente para antes do alto e o rasgo mostra,
    // recuada, a mesma madeira.
    function woodDrawers(x0, x1, y0, y1, count, face) {
        const height = (y1 - y0) / count;
        for (let i = 0; i < count; i++) {
            const y = y0 + i * height;
            const lip = y + height - bench.grip.height;
            const tray = new THREE.Group();
            box(x0 + GAP / 2, x1 - GAP / 2, y + GAP / 2, lip, face - FRONT, face, mat.wood, tray);
            box(x0 + GAP / 2, x1 - GAP / 2, lip - FRONT, y + height - GAP / 2, face - 2 * FRONT, face - FRONT, paint.recess, tray);
            box(x0 + 0.02, x1 - 0.02, y + 0.02, lip - 0.02, 0.06, face - 2 * FRONT, mat.wood, tray);
            tray.userData = { name: "gaveta da penteadeira", property: "position", axis: "z", openValue: DRAWER_TRAVEL };
            group.add(tray);
            movable.push(tray);
        }
    }

    // Penteadeira: tampo, gavetas e o espelho na parede.
    function benchUnit({ u0, u1 }) {
        const { height, thickness, desk, mirror } = bench;
        const { depth } = run;
        paint.recess = shade(mat.wood, bench.grip.shade);
        const split = u0 + desk.width;
        const under = height - thickness;
        box(u0, u1, under, height, 0, depth, mat.wood);
        const column = desk.width / desk.columns;
        for (let i = 0; i < desk.columns; i++) {
            woodDrawers(u0 + i * column, u0 + (i + 1) * column, under - desk.drawer, under, 1, depth);
        }
        box(split, split + board, 0, under, 0, depth - FRONT, mat.wood);
        woodDrawers(split + board, u1, plinth, under, bench.drawers, depth);
        box(split + board, u1, 0, plinth, 0, depth - 0.05, mat.wood);
        const left = u0 + (desk.width - mirror.width) / 2;
        const right = left + mirror.width;
        const top = mirror.bottom + mirror.height;
        box(left, right, mirror.bottom, top, 0, mirror.depth, paint.frame);
        box(left + mirror.frame, right - mirror.frame, mirror.bottom + mirror.frame, top - mirror.frame,
            mirror.depth, mirror.depth + 0.002, paint.mirror);
    }

    ClosetLayout.sections(data).forEach(section => (section.type === "bench" ? benchUnit : wardrobe)(section));
    ClosetLayout.leaves(data).forEach(door);
    group.position.set(run.x0, 0, run.back);
    fitWoodGrain(group);

    return { group, movable, doors };
}
