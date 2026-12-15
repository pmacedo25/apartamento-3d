// Hall no tour: espelho, banco sapateira, ganchos com casaco e vaso de planta.

function buildHall() {
    buildHallAccentWall();
    buildHallMirror();
    buildShoeBench();
    buildCoatHooks();
    buildHallPlant();
}

// Pintura de destaque na parede do espelho, acima do rodape.
function buildHallAccentWall() {
    const { wall } = HALL_DATA;
    const height = wall.height - BASEBOARD_HEIGHT;
    const paint = createAccentPaint(SMOKED_WOOD_PAINT, { clippingPlanes: [cutPlane] });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(wall.x1 - wall.x0, height), paint);
    face.rotation.y = Math.PI;
    face.position.set((wall.x0 + wall.x1) / 2, BASEBOARD_HEIGHT + height / 2, wall.z - 0.003);
    fixturesGroup.add(face);
}

function buildHallMirror() {
    const { wall, colors } = HALL_DATA;
    const { frame, depth } = HALL_DATA.mirror;
    const at = HallLayout.mirror(HALL_DATA);
    const material = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, clippingPlanes: [cutPlane] }, extra));
    const border = material(colors.frame, { roughness: 0.5 });
    const glass = material(colors.mirror, { emissive: colors.shine, metalness: 0.3, roughness: 0.15 });

    // Peca saliente da parede, que olha para o norte.
    function slab(x0, x1, y0, y1, thick, paint) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, thick), paint);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, wall.z - thick / 2);
        fixturesGroup.add(mesh);
    }

    slab(at.x0, at.x1, at.y0, at.y0 + frame, depth, border);
    slab(at.x0, at.x1, at.y1 - frame, at.y1, depth, border);
    slab(at.x0, at.x0 + frame, at.y0 + frame, at.y1 - frame, depth, border);
    slab(at.x1 - frame, at.x1, at.y0 + frame, at.y1 - frame, depth, border);
    slab(at.x0 + frame, at.x1 - frame, at.y0 + frame, at.y1 - frame, depth / 2, glass);
}

// Tampo de madeira, estrutura preta e duas prateleiras de tela.
function buildShoeBench() {
    const { top, tube, shelves, mesh, wire } = HALL_DATA.bench;
    const at = HallLayout.bench(HALL_DATA);
    const black = new THREE.MeshStandardMaterial({ color: HALL_DATA.colors.frame, roughness: 0.5 });
    const wood = createKitchenMaterials().wood;
    [black, wood].forEach(material => { material.clippingPlanes = [cutPlane]; });

    function box(x0, x1, y0, y1, z0, z1, material) {
        const part = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        part.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        fixturesGroup.add(part);
    }

    // Quadro horizontal de tubo com o topo na altura "y".
    function ring(y) {
        box(at.x0, at.x0 + tube, y - tube, y, at.z0, at.z1, black);
        box(at.x1 - tube, at.x1, y - tube, y, at.z0, at.z1, black);
        box(at.x0, at.x1, y - tube, y, at.z0, at.z0 + tube, black);
        box(at.x0, at.x1, y - tube, y, at.z1 - tube, at.z1, black);
    }

    box(at.x0, at.x1, at.height - top, at.height, at.z0, at.z1, wood);
    ring(at.height - top);
    [at.x0, at.x1 - tube].forEach(x => [at.z0, at.z1 - tube].forEach(z => {
        box(x, x + tube, 0, at.height - top, z, z + tube, black);
    }));
    shelves.forEach(y => {
        ring(y);
        for (let x = at.x0 + mesh; x < at.x1 - tube; x += mesh) box(x, x + wire, y - wire, y, at.z0, at.z1, black);
        for (let z = at.z0 + mesh; z < at.z1 - tube; z += mesh) box(at.x0, at.x1, y - wire, y, z, z + wire, black);
    });
    fitWoodGrain(fixturesGroup);
}

// Tres ganchos pretos e um casaco pendurado num deles.
function buildCoatHooks() {
    const { hooks, coat, colors } = HALL_DATA;
    const material = color => new THREE.MeshStandardMaterial({
        color, roughness: 0.95, side: THREE.DoubleSide, clippingPlanes: [cutPlane]
    });
    const black = material(colors.frame);
    const cloth = material(colors.coat);
    const detail = material(colors.coatDetail);

    // Grupo encostado na parede: x local corre ao longo dela, z local sai da parede.
    function onWall(z) {
        const group = new THREE.Group();
        group.position.set(hooks.x, hooks.height, z);
        group.rotation.y = hooks.facing * Math.PI / 2;
        fixturesGroup.add(group);
        return group;
    }

    function add(group, geometry, paint, x, y, z) {
        const mesh = new THREE.Mesh(geometry, paint);
        mesh.position.set(x, y, z);
        group.add(mesh);
        return mesh;
    }

    hooks.z.forEach(z => {
        const group = onWall(z);
        add(group, new THREE.CylinderGeometry(0.028, 0.028, 0.012, 24), black, 0, 0, 0.006).rotation.x = Math.PI / 2;
        add(group, new THREE.BoxGeometry(0.016, 0.016, hooks.reach), black, 0, 0, hooks.reach / 2);
        add(group, new THREE.BoxGeometry(0.016, 0.045, 0.016), black, 0, 0.018, hooks.reach);
        add(group, new THREE.SphereGeometry(0.013, 12, 8), black, 0, 0.042, hooks.reach);
    });

    const group = onWall(hooks.z[coat.hook]);
    const sides = 48;

    // Malha que liga "count" cortes, cada um fechado em volta do cabide.
    function loft(count, pointAt, paint) {
        const positions = [], indices = [];
        for (let row = 0; row < count; row++) {
            for (let i = 0; i < sides; i++) {
                const p = pointAt(row, i / sides * Math.PI * 2);
                positions.push(p.x, p.y, p.z);
            }
        }
        for (let row = 0; row < count - 1; row++) {
            for (let i = 0; i < sides; i++) {
                const a = row * sides + i, b = row * sides + (i + 1) % sides;
                indices.push(a, b, a + sides, b, b + sides, a + sides);
            }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();
        add(group, geometry, paint, 0, 0, 0);
    }

    const top = coat.body[0].y;
    const hem = coat.body[coat.body.length - 1].y;
    const rows = 40;
    loft(rows + 1, (row, angle) => HallLayout.coatPoint(
        coat, HallLayout.slice(coat.body, top + (hem - top) * row / rows), angle), cloth);

    [-1, 1].forEach(side => {
        loft(coat.sleeve.length, (row, angle) => {
            const ring = coat.sleeve[row];
            const body = HallLayout.slice(coat.body, ring.y);
            const middle = coat.gap + body.d * (1 + body.fold) + 0.012;
            return {
                x: side * ring.x + ring.w * Math.cos(angle),
                y: ring.y,
                z: middle + ring.d * Math.sin(angle)
            };
        }, cloth);
    });

    // Ponto sobre a frente do casaco, um pouco acima do tecido.
    function onFront(x, y) {
        const ring = HallLayout.slice(coat.body, y);
        const angle = Math.acos(Math.max(-1, Math.min(1, x / ring.w)));
        const p = HallLayout.coatPoint(coat, ring, angle);
        return new THREE.Vector3(x, y, p.z + 0.006);
    }

    function seam(points, radius) {
        const path = new THREE.CatmullRomCurve3(points.map(([x, y]) => onFront(x, y)));
        add(group, new THREE.TubeGeometry(path, 24, radius, 8), detail, 0, 0, 0);
    }

    // Gola em V, abertura da frente e bolsos.
    [-1, 1].forEach(side => {
        seam([[0.045 * side, -0.02], [0.07 * side, -0.10], [0.045 * side, -0.20], [0.004 * side, -0.34]], 0.012);
        seam([[0.055 * side, -0.66], [0.09 * side, -0.655], [0.13 * side, -0.65]], 0.006);
    });
    seam([[0, -0.34], [0, -0.55], [0, -0.75], [0, -0.96]], 0.004);
    [-0.40, -0.52, -0.64].forEach(y => {
        const at = onFront(0.022, y);
        add(group, new THREE.SphereGeometry(0.012, 12, 8), black, at.x, at.y, at.z);
    });
}

// Vaso alto com folhas compridas de borda clara.
function buildHallPlant() {
    const { plant, colors } = HALL_DATA;
    const { radius, base, height } = plant.pot;
    const material = color => new THREE.MeshStandardMaterial({
        color, roughness: 0.7, side: THREE.DoubleSide, clippingPlanes: [cutPlane]
    });
    const pot = material(colors.pot);
    const soil = material(colors.soil);
    const green = material(colors.leaf);
    const edge = material(colors.leafEdge);

    function add(geometry, paint, x, y, z) {
        const mesh = new THREE.Mesh(geometry, paint);
        mesh.position.set(x, y, z);
        fixturesGroup.add(mesh);
        return mesh;
    }

    add(new THREE.CylinderGeometry(radius, base, height, 32, 1, true), pot, plant.x, height / 2, plant.z);
    add(new THREE.CircleGeometry(radius - 0.008, 32), soil, plant.x, height - 0.03, plant.z).rotation.x = -Math.PI / 2;

    // Contorno da folha, da base a ponta.
    function blade(width, length) {
        const half = width / 2;
        const shape = new THREE.Shape();
        shape.moveTo(-half * 0.55, 0);
        shape.quadraticCurveTo(-half * 1.15, length * 0.55, 0, length);
        shape.quadraticCurveTo(half * 1.15, length * 0.55, half * 0.55, 0);
        return new THREE.ShapeGeometry(shape, 12);
    }

    HallLayout.leaves(plant).forEach(leaf => {
        const tilt = Math.atan2(leaf.lean, leaf.height);
        [[edge, 1, 0], [green, 0.68, 0.001]].forEach(([paint, scale, lift]) => {
            const out = new THREE.Vector3(Math.cos(leaf.angle), 0, Math.sin(leaf.angle));
            const mesh = add(blade(leaf.width * scale, leaf.height * (scale < 1 ? 0.96 : 1)), paint,
                leaf.x + out.x * lift, height - 0.04, leaf.z + out.z * lift);
            // Face virada para fora do vaso, inclinada para longe do centro.
            mesh.rotation.order = "YXZ";
            mesh.rotation.set(tilt, Math.PI / 2 - leaf.angle, 0);
        });
    });
}
