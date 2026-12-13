// Desenho 3D do prototipo da sala (Three.js r128) e cotas sobrepostas em SVG.
(function () {
    const data = LIVING_DATA;
    const W = data.wall.width;
    const H = data.wall.height;

    const state = { view: "room", open: false, sofa: false, dims: true, detail: false };

    const canvas = document.getElementById("cena");
    const overlay = document.getElementById("cotas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8d857c);

    const frontCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
    const orbitCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    orbitCamera.position.set(W * 0.05, 1.9, 4.8);
    const controls = new THREE.OrbitControls(orbitCamera, canvas);
    controls.target.set(W / 2, 1.3, 0.1);
    controls.update();

    scene.add(new THREE.HemisphereLight(0xfff6ec, 0x8f8277, 0.98));
    const sun = new THREE.DirectionalLight(0xffffff, 0.28);
    sun.position.set(2, 4, 5);
    scene.add(sun);

    const std = color => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    const paint = { floor: std(0xb59c7d), side: new THREE.MeshStandardMaterial({ color: WALL_COLOR, emissive: WALL_GLOW, roughness: 0.7 }) };
    const unit = buildLivingUnit(data, createLivingMaterials(createKitchenMaterials().wood));
    scene.add(unit.group);

    function add(mesh, parent) { (parent || scene).add(mesh); return mesh; }

    function box(x0, x1, y0, y1, z0, z1, material, parent) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        return add(mesh, parent);
    }

    // Cenario das vistas da TV (piso, parede e quinas).
    const stage = new THREE.Group();

    function build() {
        scene.add(stage);
        box(-1, W + 1, -0.05, 0, 0, 2.5, paint.floor, stage);
        box(-1, W + 1, 0, H, -0.1, 0,
            new THREE.MeshStandardMaterial({ roughness: 0.75, map: createLinenTexture(WALLPAPER, W + 2, H) }), stage);
        box(-0.16, 0, 0, H, -0.1, 0.02, paint.side, stage);
        box(W, W + 0.16, 0, H, -0.1, 0.6, paint.side, stage);
    }

    // --- Sala inteira ---
    // A sala e desenhada em coordenadas da planta e girada para as do movel da TV.
    const living = buildRoom(ROOM_DATA, data, KITCHEN_DATA);
    living.group.rotation.y = Math.PI / 2;
    living.group.position.set(-data.placement.z, 0, data.placement.x);
    scene.add(living.group);

    const fromPlan = (x, y, z) => new THREE.Vector3(z - data.placement.z, y, data.placement.x - x);
    const isRoomView = () => state.view === "room" || state.view === "plan";

    // Vista a partir da cozinha, olhando para a parede dos quartos.
    const roomCamera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    roomCamera.position.copy(fromPlan(7.3, 3.1, -0.2));
    const roomControls = new THREE.OrbitControls(roomCamera, canvas);
    roomControls.target.copy(fromPlan(7.8, 0.6, 4.5));
    roomControls.update();

    // Planta: norte no alto, parede da TV a direita.
    const planCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);

    function planFrame(w, h) {
        const { x0, x1, z0, z1 } = ROOM_DATA.bounds;
        const center = fromPlan((x0 + x1) / 2, 0, (z0 + z1) / 2);
        const halfW = Math.max((x1 - x0 + 0.9) / 2, (z1 - z0 + 1.1) / 2 * w / h);
        const halfH = halfW * h / w;
        Object.assign(planCamera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
        planCamera.position.set(center.x, 10, center.z);
        planCamera.up.set(-1, 0, 0);
        planCamera.lookAt(center.x, 0, center.z);
        planCamera.updateProjectionMatrix();
        planCamera.updateMatrixWorld();
    }

    function planDimensions() {
        const at = (x, z) => {
            const p = fromPlan(x, 0, z).project(planCamera);
            return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight];
        };
        const { bounds } = ROOM_DATA;
        const xs = RoomLayout.widthChain(ROOM_DATA, data);
        const row = bounds.z1 + 0.28;
        let svg = line(at(xs[0], row), at(xs[xs.length - 1], row));
        xs.forEach(x => { svg += line(at(x, row - 0.06), at(x, row + 0.06)); });
        for (let i = 1; i < xs.length; i++) svg += text(at((xs[i - 1] + xs[i]) / 2, row), cm(xs[i] - xs[i - 1]), 18);

        const table = RoomLayout.table(ROOM_DATA);
        const sofa = RoomLayout.sofa(ROOM_DATA, data);
        const stools = KITCHEN_DATA.island.placement.z + KITCHEN_DATA.island.width + 0.06;
        const gap = (x, from, to) => {
            svg += line(at(x, from), at(x, to)) + text(at(x, (from + to) / 2), cm(to - from), 4);
        };
        const middle = (table.x0 + table.x1) / 2;
        gap(middle, stools, table.z0);
        gap(middle, table.z1, bounds.z1);
        gap((sofa.x0 + sofa.x1) / 2, sofa.z1, bounds.z1);

        const size = (box, name, dy) => {
            const p = at((box.x0 + box.x1) / 2, (box.z0 + box.z1) / 2);
            svg += text(p, name, dy - 8) + text(p, cm(box.z1 - box.z0) + " × " + cm(box.x1 - box.x0), dy + 8);
        };
        size(table, "mesa", -34);
        size(sofa, "sofá", 0);
        return svg;
    }

    function applyDoors() {
        unit.movable.forEach(part => {
            const { property, axis, openValue } = part.userData;
            part[property][axis] = state.open ? openValue : 0;
        });
    }

    // --- Cotas (vista frontal) ---
    function toScreen(x, y) {
        const p = new THREE.Vector3(x, y, data.cabinet.depth).project(frontCamera);
        return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight];
    }

    const line = (a, b) => `<line class="cota" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    const text = (p, value, dy) => `<text x="${p[0]}" y="${p[1] + (dy || 0)}">${value}</text>`;
    const meters = value => value.toFixed(2).replace(".", ",") + " m";
    const cm = value => (Math.round(value * 1000) / 10).toString().replace(".", ",");

    // Corrente de cotas passando pelos pontos informados, deitada (axis "x") ou em pe ("y").
    function chain(axis, fixed, values) {
        const at = (v, off) => axis === "x" ? toScreen(v, fixed + off) : toScreen(fixed + off, v);
        let svg = line(at(values[0], 0), at(values[values.length - 1], 0));
        values.forEach(v => { svg += line(at(v, -0.04), at(v, 0.04)); });
        for (let i = 1; i < values.length; i++) {
            const mid = at((values[i - 1] + values[i]) / 2, 0);
            svg += text(mid, cm(values[i] - values[i - 1]), axis === "x" ? 16 : 4);
        }
        return svg;
    }

    function drawDimensions() {
        if (state.dims && state.view === "plan") { overlay.innerHTML = planDimensions(); return; }
        if (!state.dims || state.view !== "front") { overlay.innerHTML = ""; return; }
        const { cabinet, tv } = data;
        let svg = chain("x", -0.14, LivingLayout.widthChain(data)) +
            chain("x", H + 0.12, [0, W]) +
            chain("y", -0.18, [0, cabinet.y0, cabinet.y1, data.shelves[0].y, H]) +
            chain("y", W + 0.3, [0, tv.bottom, tv.bottom + tv.height, H]);
        const box = LivingLayout.tvBox(data);
        svg += text(toScreen(tv.centerX, (box.y0 + box.y1) / 2), `TV ${tv.inches}" (${cm(tv.width)} × ${cm(tv.height)})`);
        if (!state.open) {
            LivingLayout.doors(data).forEach(leaf => {
                svg += text(toScreen((leaf.x0 + leaf.x1) / 2, (leaf.y0 + leaf.y1) / 2), cm(leaf.x1 - leaf.x0), 4);
            });
            LivingLayout.drawers(data).concat(LivingLayout.openNiches(data)).forEach(part => {
                const size = cm(part.x1 - part.x0) + " × " + cm(part.y1 - part.y0);
                svg += text(toScreen((part.x0 + part.x1) / 2, (part.y0 + part.y1) / 2), size, 4);
            });
        }
        const open = LivingLayout.niche(data);
        const { speaker } = cabinet.niche;
        const middle = (open.x0 + open.x1) / 2;
        svg += text(toScreen(middle, open.y1), `nicho ${cm(open.x1 - open.x0)} × ${cm(open.clear.height)}`, -6);
        svg += text(toScreen(middle, open.y0), `caixa ${cm(speaker.width)} × ${cm(speaker.height)}`, -6);
        overlay.innerHTML = svg;
    }

    function fillTable() {
        document.getElementById("linhas").innerHTML = LivingLayout.summary(data).map(row =>
            `<tr><td>${row.name}</td><td>${row.count}</td><td>${cm(row.width)}</td><td>${cm(row.height)}</td><td>${cm(row.depth)}</td></tr>`
        ).join("");
    }

    function resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        orbitCamera.aspect = w / h;
        orbitCamera.updateProjectionMatrix();
        const halfW = Math.max((W + 1.0) / 2, (H + 0.6) / 2 * w / h);
        const halfH = halfW * h / w;
        Object.assign(frontCamera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
        frontCamera.position.set(W / 2 + 0.05, H / 2, 10);
        frontCamera.updateProjectionMatrix();
        frontCamera.updateMatrixWorld();
        roomCamera.aspect = w / h;
        roomCamera.updateProjectionMatrix();
        planFrame(w, h);
    }

    function frame() {
        controls.enabled = state.view === "orbit";
        roomControls.enabled = state.view === "room";
        renderer.render(scene, { front: frontCamera, orbit: orbitCamera, room: roomCamera, plan: planCamera }[state.view]);
        requestAnimationFrame(frame);
    }

    function refresh() {
        document.getElementById("medidas").hidden = !state.detail;
        stage.visible = !isRoomView();
        living.group.visible = isRoomView();
        living.hanging.visible = state.view !== "plan";
        living.seats.forEach(seat => { seat.position.x = state.sofa ? living.extend : 0; });
        document.getElementById("btn-sofa").hidden = !isRoomView();
        document.getElementById("btn-sofa").classList.toggle("active", state.sofa);
        resize();
        applyDoors();
        drawDimensions();
        document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === state.view));
        ["doors:open", "dims:dims", "detail:detail"].forEach(pair => {
            const [id, key] = pair.split(":");
            document.getElementById("btn-" + id).classList.toggle("active", state[key]);
        });
    }

    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { state.view = b.dataset.view; refresh(); }));
    document.getElementById("btn-doors").addEventListener("click", () => { state.open = !state.open; refresh(); });
    document.getElementById("btn-sofa").addEventListener("click", () => { state.sofa = !state.sofa; refresh(); });
    document.getElementById("btn-dims").addEventListener("click", () => { state.dims = !state.dims; refresh(); });
    document.getElementById("btn-detail").addEventListener("click", () => { state.detail = !state.detail; refresh(); });
    window.addEventListener("resize", refresh);

    build();
    createShopLinks({
        canvas,
        camera: () => ({ front: frontCamera, orbit: orbitCamera, room: roomCamera, plan: planCamera })[state.view],
        // O inverso de fromPlan; vale tambem para as vistas da TV, desenhadas nas coordenadas do movel.
        toPlan: p => p.set(data.placement.x - p.z, p.y, p.x + data.placement.z),
        fromPlan: p => fromPlan(p.x, p.y, p.z)
    });
    fillTable();
    refresh();
    frame();
})();
