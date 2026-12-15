// Marcenaria, tampo, cubas, torneiras e armario espelhado de um banheiro (Three.js r128), descrito pelos dados.
// Devolve o grupo e as pecas que abrem (userData.property / axis / openValue).
function buildBathFurniture(data, wood) {
    const group = new THREE.Group();
    const movable = [];
    const { colors, counter, cabinet, mirror, bounds } = data;
    const GAP = 0.004;
    const FRONT = 0.018;
    const OPEN_ANGLE = Math.PI * 0.55;
    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    const paint = {
        counter: std(colors.counter, { roughness: counter.roughness, emissive: colors.glow || 0 }),
        basin: std(colors.basin, { roughness: 0.25, emissive: colors.glow || 0 }),
        faucet: std(colors.faucet, { metalness: 0.3, roughness: 0.35 }),
        mirror: std(colors.mirror, { emissive: 0x50575a, metalness: 0.3, roughness: 0.15 }),
        carcass: std(colors.carcass), gap: std(colors.gap), amber: std(colors.amber, { roughness: 0.3 }),
        tray: std(colors.tray), label: std(colors.label)
    };

    // Fundo do rasgo: a mesma madeira, sombreada para o puxador aparecer.
    const recessWood = wood.clone();
    recessWood.color.multiplyScalar(cabinet.gripShade);

    const north = data.wall === "north";
    // Geometria com "along" ao longo da parede e "out" para fora dela.
    const solid = (along, height, out) => north
        ? new THREE.BoxGeometry(along, height, out)
        : new THREE.BoxGeometry(out, height, along);

    function add(mesh, parent) { (parent || group).add(mesh); return mesh; }

    // Caixa em coordenadas da parede: u ao longo dela, y altura, v para fora.
    function box(u0, u1, y0, y1, v0, v1, material, parent) {
        const mesh = new THREE.Mesh(solid(u1 - u0, y1 - y0, v1 - v0), material);
        const at = BathLayout.onWall(data, (u0 + u1) / 2, (v0 + v1) / 2);
        mesh.position.set(at.x, (y0 + y1) / 2, at.z);
        return add(mesh, parent);
    }

    function cylinder(u, v, y, radius, height, material) {
        const at = BathLayout.onWall(data, u, v);
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 24), material);
        mesh.position.set(at.x, y + height / 2, at.z);
        return add(mesh);
    }

    // Folha com pivo na borda da dobradica. "from" e "to" em u; a frente fica em v = depth.
    function door(from, to, y0, y1, depth, hinge, material) {
        const pivot = new THREE.Group();
        const left = hinge === "left";
        const edge = left ? from : to;
        const hingeAt = BathLayout.onWall(data, edge, depth);
        pivot.position.set(hingeAt.x, 0, hingeAt.z);
        const width = to - from - GAP;
        const leaf = new THREE.Mesh(solid(width, y1 - y0, FRONT), material);
        const middle = (left ? 1 : -1) * (GAP / 2 + width / 2);
        leaf.position.set(north ? middle : -FRONT / 2, (y0 + y1) / 2, north ? -FRONT / 2 : middle);
        pivot.add(leaf);
        // Na parede norte o sentido de abrir e o espelhado.
        const turn = (left ? OPEN_ANGLE : -OPEN_ANGLE) * (north ? -1 : 1);
        const name = material === paint.mirror ? "porta do espelho" : "porta do gabinete";
        pivot.userData = { name, property: "rotation", axis: "y", openValue: turn };
        movable.push(pivot);
        return add(pivot);
    }

    // Frentes encostadas; o unico vao e o rasgo do puxador, fechado ao fundo pela propria madeira.
    function drawers(module, y0, y1) {
        const height = (y1 - y0) / module.count;
        const front = cabinet.depth;
        const u0 = module.u0 + GAP / 2;
        const u1 = module.u1 - GAP / 2;
        for (let i = 0; i < module.count; i++) {
            const tray = new THREE.Group();
            const from = y0 + i * height;
            const hasGrip = cabinet.gripAll || i < module.count - 1;
            const to = hasGrip ? from + height - cabinet.grip : from + height - GAP;
            box(u0, u1, from, to, front - FRONT, front, wood, tray);
            // O rasgo do alto do gabinete e uma peca unica e fixa; aqui so os rasgos entre gavetas.
            if (i < module.count - 1) box(u0, u1, to - FRONT, from + height, front - 2 * FRONT, front - FRONT, recessWood, tray);
            box(module.u0 + 0.03, module.u1 - 0.03, from + 0.02, to - 0.03, 0.06, front - 2 * FRONT, paint.gap, tray);
            tray.userData = { name: "gaveta do gabinete", property: "position", axis: north ? "z" : "x", openValue: 0.30 };
            movable.push(tray);
            add(tray);
        }
    }

    function vanity() {
        const top = counter.top - counter.slab;
        const y1 = top - cabinet.rail;
        const inner = cabinet.depth - FRONT;
        const length = counter.length;
        box(0, length, cabinet.bottom, cabinet.bottom + 0.018, 0, inner, wood);
        box(0, 0.018, cabinet.bottom, top, 0, inner, wood);
        box(length - 0.018, length, cabinet.bottom, top, 0, inner, wood);
        box(0, length, cabinet.bottom, top, 0, 0.018, paint.gap);
        // Regua de madeira sob o tampo, como na referencia.
        box(0, length, y1, top, inner, cabinet.depth, wood);
        // Puxador embutido em todas as frentes: elas param na mesma linha e o fundo e continuo.
        const lip = cabinet.gripAll ? y1 - cabinet.grip : y1 - GAP;
        if (cabinet.gripAll) box(0, length, lip - FRONT, y1, inner - FRONT, inner, recessWood);
        BathLayout.modules(data).forEach(module => {
            if (module.type === "drawers") return drawers(module, cabinet.bottom, y1);
            door(module.u0, module.u1, cabinet.bottom, lip, cabinet.depth, module.hinge, wood);
        });
    }

    // Cuba esculpida no tampo: so o fundo, abaixo da superficie.
    function carvedBasin({ u0, u1, v0, v1 }) {
        const { top, slab } = counter;
        const { recess } = data.basins;
        box(u0, u1, top - slab, top - recess, v0, v1, paint.basin);
        return top - recess;
    }

    // Cuba de apoio: fundo e quatro bordas sobre o tampo.
    function vesselBasin({ u0, u1, v0, v1 }) {
        const { top } = counter;
        const { height, wall } = data.basins;
        const rim = top + height;
        box(u0, u1, top, top + wall, v0, v1, paint.basin);
        box(u0, u0 + wall, top, rim, v0, v1, paint.basin);
        box(u1 - wall, u1, top, rim, v0, v1, paint.basin);
        box(u0 + wall, u1 - wall, top, rim, v0, v0 + wall, paint.basin);
        box(u0 + wall, u1 - wall, top, rim, v1 - wall, v1, paint.basin);
        return top + wall;
    }

    function countertop() {
        const { top, slab, backsplash, splashThickness, length } = counter;
        const basin = data.basins.type === "vessel" ? vesselBasin : carvedBasin;
        BathLayout.slabPieces(data).forEach(p => box(p.u0, p.u1, top - slab, top, p.v0, p.v1, paint.counter));
        BathLayout.basins(data).forEach(hole => {
            const floor = basin(hole);
            cylinder((hole.u0 + hole.u1) / 2, (hole.v0 + hole.v1) / 2, floor, 0.022, 0.003, paint.faucet);
        });
        box(0, length, top, top + backsplash, 0, splashThickness, paint.counter);
    }

    function faucet(u) {
        const { v, height, reach, handle } = data.faucet;
        const bend = reach / 2;
        const y = counter.top;
        cylinder(u, v, y, 0.026, 0.012, paint.faucet);
        cylinder(u, v, y, 0.014, height - bend, paint.faucet);
        const at = BathLayout.onWall(data, u, v + bend);
        const arc = add(new THREE.Mesh(new THREE.TorusGeometry(bend, 0.012, 12, 32, Math.PI), paint.faucet));
        arc.position.set(at.x, y + height - bend, at.z);
        if (north) arc.rotation.y = -Math.PI / 2;
        cylinder(u, v + reach, y + height - bend - 0.045, 0.013, 0.045, paint.faucet);
        // Sem "handle": monocomando, com a alavanca no proprio corpo, acima da cuba de apoio.
        if (!handle) {
            const lever = y + height - bend - 0.035;
            box(u + 0.01, u + 0.08, lever, lever + 0.012, v - 0.007, v + 0.007, paint.faucet);
            return;
        }
        // Comandos em cruz.
        [-handle, handle].forEach(offset => {
            cylinder(u + offset, v, y, 0.022, 0.012, paint.faucet);
            cylinder(u + offset, v, y, 0.011, 0.055, paint.faucet);
            box(u + offset - 0.032, u + offset + 0.032, y + 0.048, y + 0.060, v - 0.006, v + 0.006, paint.faucet);
            box(u + offset - 0.006, u + offset + 0.006, y + 0.048, y + 0.060, v - 0.032, v + 0.032, paint.faucet);
        });
    }

    function mirrorCabinet() {
        const doors = BathLayout.mirrorDoors(data);
        const { y0, y1 } = doors[0];
        const back = mirror.depth - FRONT;
        const length = counter.length;
        box(0, length, y0, y0 + 0.018, 0, back, paint.carcass);
        box(0, length, y1 - 0.018, y1, 0, back, paint.carcass);
        box(0, length, (y0 + y1) / 2 - 0.009, (y0 + y1) / 2 + 0.009, 0, back, paint.carcass);
        box(0, length, y0, y1, 0, 0.006, paint.carcass);
        [0].concat(doors.map(d => d.u1)).forEach(u => {
            box(Math.max(0, u - 0.009), Math.min(length, u + 0.009), y0, y1, 0, back, paint.carcass);
        });
        doors.forEach((d, i) => door(d.u0, d.u1, y0, y1, mirror.depth, i === 0 ? "left" : "right", paint.mirror));
    }

    function plainMirror() {
        const { u0, u1, y0, y1 } = BathLayout.plainMirror(data);
        const { frame, depth } = mirror;
        box(u0, u1, y0, y1, 0, depth, std(colors.frame, { roughness: 0.4 }));
        box(u0 + frame, u1 - frame, y0 + frame, y1 - frame, depth, depth + 0.002, paint.mirror);
    }

    function tray() {
        const { u, v, width, depth } = data.tray;
        box(u - width / 2, u + width / 2, counter.top, counter.top + 0.02, v - depth / 2, v + depth / 2, paint.tray);
        [-0.07, 0.01].forEach(offset => {
            cylinder(u + offset, v, counter.top + 0.02, 0.031, 0.14, paint.amber);
            cylinder(u + offset, v, counter.top + 0.055, 0.0315, 0.055, paint.label);
            cylinder(u + offset, v, counter.top + 0.16, 0.009, 0.04, paint.faucet);
        });
    }

    vanity();
    countertop();
    data.basins.u.forEach(faucet);
    (mirror.type === "plain" ? plainMirror : mirrorCabinet)();
    tray();
    fitWoodGrain(group);

    return { group, movable };
}
