// Bancada, cuba, torneira, espelho, objetos e loucas do lavabo (Three.js r128).
// Recebe o material de madeira do apartamento; posicoes vem de WashroomLayout.
function buildWashroomFurniture(data, wood) {
    const group = new THREE.Group();
    const { colors, counter, shelf, bounds } = data;
    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    const paint = {
        basin: std(colors.basin, { side: THREE.DoubleSide, roughness: 0.2, emissive: 0x161616 }),
        faucet: std(colors.faucet, { metalness: 0.3, roughness: 0.35 }),
        chrome: std(colors.chrome, { metalness: 0.2, roughness: 0.2, emissive: 0x2a2c2e }),
        mirror: std(colors.mirror, { emissive: 0x50575a, metalness: 0.3, roughness: 0.15 }),
        ceramic: std(colors.ceramic, { roughness: 0.2, emissive: 0x161616 }),
        glass: std(0xdfeaea, { transparent: true, opacity: 0.35 }),
        leaf: std(colors.leaf), cork: std(colors.cork), amber: std(colors.amber, { roughness: 0.3 }),
        bottle: std(colors.bottle, { roughness: 0.3 }), basket: std(colors.basket), paper: std(colors.paper)
    };
    // Na face da frente os veios acompanham o comprimento da bancada.
    const woodLong = wood.clone();
    woodLong.map = wood.map.clone();
    woodLong.map.center.set(0.5, 0.5);
    woodLong.map.rotation = Math.PI / 2;
    woodLong.map.needsUpdate = true;
    const slabMaterials = [wood, woodLong, wood, wood, wood, wood];

    function add(geometry, material, x, y, z) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        group.add(mesh);
        return mesh;
    }

    function box(x0, x1, y0, y1, z0, z1, material) {
        return add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    }

    // Cilindro em pe sobre a altura "y".
    function cylinder(point, y, radius, height, material) {
        return add(new THREE.CylinderGeometry(radius, radius, height, 32), material, point.x, y + height / 2, point.z);
    }

    function slabs() {
        const top = WashroomLayout.counter(data);
        box(top.x0, top.x1, counter.top - counter.front, counter.top, top.z0, top.z1, slabMaterials);
        box(bounds.x1 - shelf.depth, bounds.x1, shelf.top - shelf.thickness, shelf.top, top.z0, top.z1, slabMaterials);
    }

    function basin() {
        const { u, v, radius, height } = data.basin;
        const at = WashroomLayout.onWall(data, u, v);
        // Perfil girado: parede fina com o fundo arredondado, aberta em cima.
        const profile = [[0, 0.012], [radius - 0.03, 0.012], [radius - 0.012, 0.03], [radius - 0.012, height],
            [radius, height], [radius, 0.025], [radius - 0.025, 0], [0, 0]]
            .map(([r, y]) => new THREE.Vector2(r, y));
        add(new THREE.LatheGeometry(profile, 48), paint.basin, at.x, counter.top, at.z);
        cylinder(at, counter.top + 0.012, 0.025, 0.004, paint.faucet);
    }

    function faucet() {
        const { u, v, height, reach } = data.faucet;
        const at = WashroomLayout.onWall(data, u, v);
        const bend = reach / 2;
        cylinder(at, counter.top, 0.035, 0.012, paint.faucet);
        cylinder(at, counter.top, 0.017, height - bend, paint.faucet);
        const arc = add(new THREE.TorusGeometry(bend, 0.015, 12, 32, Math.PI), paint.faucet,
            at.x, counter.top + height - bend, at.z - bend);
        arc.rotation.y = Math.PI / 2;
        const spout = WashroomLayout.spout(data);
        cylinder(spout, counter.top + height - bend - 0.05, 0.016, 0.05, paint.faucet);
    }

    function roundedRect(width, height, radius) {
        const shape = new THREE.Shape();
        const x = width / 2;
        const y = height / 2;
        shape.moveTo(-x + radius, -y);
        shape.lineTo(x - radius, -y);
        shape.quadraticCurveTo(x, -y, x, -y + radius);
        shape.lineTo(x, y - radius);
        shape.quadraticCurveTo(x, y, x - radius, y);
        shape.lineTo(-x + radius, y);
        shape.quadraticCurveTo(-x, y, -x, y - radius);
        shape.lineTo(-x, -y + radius);
        shape.quadraticCurveTo(-x, -y, -x + radius, -y);
        return shape;
    }

    // Espelho de cantos redondos com moldura de madeira.
    function mirror() {
        const { u, width, height, bottom, radius, frame } = data.mirror;
        const at = WashroomLayout.onWall(data, u, 0);
        const ring = roundedRect(width, height, radius);
        const glass = roundedRect(width - 2 * frame, height - 2 * frame, radius - frame);
        ring.holes.push(glass);
        const wall = (geometry, material, v) => {
            add(geometry, material, at.x - v, bottom + height / 2, at.z).rotation.y = -Math.PI / 2;
        };
        wall(new THREE.ExtrudeGeometry(ring, { depth: 0.035, bevelEnabled: false, curveSegments: 16 }), wood, 0);
        wall(new THREE.ShapeGeometry(glass, 16), paint.mirror, 0.012);
    }

    function decor() {
        const { vase, tray, baskets } = data.decor;
        const jar = WashroomLayout.onWall(data, vase.u, vase.v);
        cylinder(jar, counter.top, vase.radius, vase.height, paint.glass);
        // Galhos de eucalipto, sempre iguais.
        for (let i = 0; i < 150; i++) {
            const angle = i * 2.39996;
            const spread = 0.02 + (i % 13) / 13 * 0.13;
            const rise = vase.height + 0.02 + (i % 29) / 29 * 0.30;
            const x = Math.min(jar.x + Math.cos(angle) * spread, bounds.x1 - 0.03);
            const z = Math.max(jar.z + Math.sin(angle) * spread, bounds.z0 + 0.03);
            const leaf = add(new THREE.CircleGeometry(0.022, 8), paint.leaf, x, counter.top + rise, z);
            leaf.rotation.set(angle, angle * 1.7, 0);
            leaf.material.side = THREE.DoubleSide;
        }
        const plate = WashroomLayout.onWall(data, tray.u, tray.v);
        box(plate.x - tray.depth / 2, plate.x + tray.depth / 2, counter.top, counter.top + 0.014,
            plate.z - tray.width / 2, plate.z + tray.width / 2, paint.cork);
        const tableTop = counter.top + 0.014;
        cylinder({ x: plate.x, z: plate.z - 0.05 }, tableTop, 0.034, 0.08, paint.amber);
        cylinder({ x: plate.x, z: plate.z + 0.05 }, tableTop, 0.032, 0.14, paint.bottle);
        cylinder({ x: plate.x, z: plate.z + 0.05 }, tableTop + 0.14, 0.009, 0.045, paint.bottle);
        baskets.u.forEach(u => {
            const at = WashroomLayout.onWall(data, u, baskets.v);
            cylinder(at, shelf.top, baskets.radius, baskets.height, paint.basket);
            cylinder(at, shelf.top + baskets.height, 0.055, 0.04, paint.paper);
        });
    }

    function toilet() {
        const { x, width, depth, tank } = data.toilet;
        const back = bounds.z0;
        // Caixa acoplada, bacia alongada e assento.
        box(x - width / 2, x + width / 2, 0.42, 0.78, back, back + tank, paint.ceramic);
        cylinder({ x, z: back + tank / 2 }, 0.78, 0.022, 0.012, paint.chrome);
        const oval = (radius, y, height, taper) => {
            const length = depth - tank + 0.02;
            const mesh = add(new THREE.CylinderGeometry(radius, radius * taper, height, 40), paint.ceramic,
                x, y + height / 2, back + tank - 0.02 + length / 2);
            mesh.scale.z = length / (2 * radius);
        };
        oval(width / 2 - 0.03, 0, 0.36, 0.75);
        oval(width / 2, 0.36, 0.05, 0.94);
        oval(width / 2 - 0.005, 0.41, 0.025, 1);
    }

    function paperHolder() {
        const { x, y, width } = data.paperHolder;
        const wall = bounds.z0;
        box(x + width / 2 - 0.03, x + width / 2, y - 0.015, y + 0.015, wall, wall + 0.012, paint.chrome);
        box(x + width / 2 - 0.022, x + width / 2 - 0.008, y - 0.007, y + 0.007, wall, wall + 0.08, paint.chrome);
        box(x - width / 2, x + width / 2 - 0.008, y - 0.007, y + 0.007, wall + 0.066, wall + 0.08, paint.chrome);
    }

    slabs();
    basin();
    faucet();
    mirror();
    decor();
    toilet();
    paperHolder();
    return group;
}
