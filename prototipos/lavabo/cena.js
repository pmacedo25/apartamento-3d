// Cenario do lavabo no prototipo (piso, paredes e porta), vistas e cotas em SVG.
(function () {
    const data = WASHROOM_DATA;
    const { bounds, door, colors } = data;
    const state = { view: "door", dims: true };

    const canvas = document.getElementById("cena");
    const overlay = document.getElementById("cotas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8d857c);

    scene.add(new THREE.HemisphereLight(0xfff6ec, 0x8f8277, 0.98));
    const sun = new THREE.DirectionalLight(0xffffff, 0.28);
    sun.position.set(-2, 4, 5);
    scene.add(sun);

    const centerX = (bounds.x0 + bounds.x1) / 2;
    const centerZ = (bounds.z0 + bounds.z1) / 2;

    const doorCamera = new THREE.PerspectiveCamera(52, 1, 0.05, 20);
    doorCamera.position.set(9.30, 1.62, 2.75);
    const controls = new THREE.OrbitControls(doorCamera, canvas);
    controls.target.set(10.10, 0.85, 0.95);
    controls.update();
    const frontCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 20);
    const planCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 20);

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    const paint = { wall: std(WALL_COLOR, { emissive: WALL_GLOW }), floor: std(FLOOR_COLOR), joint: std(colors.joint), trim: std(0xffffff, { emissive: 0x141414 }),
        feature: std(colors.feature, { emissive: colors.featureGlow }) };
    scene.add(buildWashroomFurniture(data, createKitchenMaterials().wood));

    // Plano visto so de dentro do comodo: de fora nao tapa a vista.
    function panel(width, height, position, turn, material) {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
        mesh.position.set(...position);
        mesh.rotation.set(...turn);
        scene.add(mesh);
    }

    function shell() {
        const width = bounds.x1 - bounds.x0;
        const length = bounds.z1 - bounds.z0;
        const flat = [-Math.PI / 2, 0, 0];
        panel(width, length, [centerX, 0, centerZ], flat, paint.floor);
        for (let z = bounds.z1 - data.floorTile; z > bounds.z0; z -= data.floorTile) {
            panel(width, 0.004, [centerX, 0.001, z], flat, paint.joint);
        }
        panel(0.004, length, [bounds.x0 + data.floorTile, 0.001, centerZ], flat, paint.joint);

        const H = bounds.height;
        const baseboard = BASEBOARD_HEIGHT;
        const sides = [
            { size: width, position: [centerX, 0, bounds.z0], turn: 0, inward: [0, 0, 1] },
            // Parede da bancada e do espelho, na cor de destaque.
            { size: length, position: [bounds.x1, 0, centerZ], turn: -Math.PI / 2, inward: [-1, 0, 0], material: paint.feature },
            { size: length, position: [bounds.x0, 0, centerZ], turn: Math.PI / 2, inward: [1, 0, 0] }
        ];
        sides.forEach(({ size, position, turn, inward, material }) => {
            const at = (y, offset) => [position[0] + inward[0] * offset, y, position[2] + inward[2] * offset];
            panel(size, H, at(H / 2, 0), [0, turn, 0], material || paint.wall);
            panel(size, baseboard, at(baseboard / 2, 0.006), [0, turn, 0], paint.trim);
        });
        // Parede da porta, em volta do vao.
        const south = (x0, x1, y0, y1) => panel(x1 - x0, y1 - y0, [(x0 + x1) / 2, (y0 + y1) / 2, bounds.z1], [0, Math.PI, 0], paint.wall);
        south(bounds.x0, door.x0, 0, H);
        south(door.x1, bounds.x1, 0, H);
        south(door.x0, door.x1, door.height, H);
    }

    // --- Cotas ---
    function toScreen(x, y, z, camera) {
        const p = new THREE.Vector3(x, y, z).project(camera);
        return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight];
    }

    const cm = value => Math.round(value * 100) + " cm";

    // Cota entre dois pontos da tela, com o valor no meio.
    function measure(a, b, value, dx, dy) {
        return `<line class="cota" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` +
            `<text x="${(a[0] + b[0]) / 2 + (dx || 0)}" y="${(a[1] + b[1]) / 2 + (dy || 0)}">${value}</text>`;
    }

    function frontDimensions() {
        const { counter, shelf, mirror } = data;
        const at = (z, y) => toScreen(bounds.x1, y, z, frontCamera);
        const left = bounds.z0;
        const right = bounds.z1;
        const mirrorLeft = bounds.z0 + mirror.u - mirror.width / 2;
        const top = mirror.bottom + mirror.height;
        return measure(at(left, -0.08), at(right, -0.08), cm(right - left), 0, 18) +
            measure(at(mirrorLeft, top + 0.07), at(mirrorLeft + mirror.width, top + 0.07), cm(mirror.width), 0, -6) +
            measure(at(right + 0.07, 0), at(right + 0.07, shelf.top), cm(shelf.top), 24, 4) +
            measure(at(right + 0.07, shelf.top), at(right + 0.07, counter.top), cm(counter.top - shelf.top), 24, 4) +
            measure(at(right + 0.07, counter.top), at(right + 0.07, mirror.bottom), cm(mirror.bottom - counter.top), 24, 4) +
            measure(at(right + 0.07, mirror.bottom), at(right + 0.07, top), cm(mirror.height), 24, 4) +
            measure(at(left - 0.07, counter.top - counter.front), at(left - 0.07, counter.top), cm(counter.front), -24, 4);
    }

    function planDimensions() {
        const at = (x, z) => toScreen(x, 0, z, planCamera);
        const counter = WashroomLayout.counter(data);
        const { hinge, leaf } = door;
        let arc = "";
        for (let i = 0; i <= 16; i++) {
            const angle = i / 16 * Math.PI / 2;
            arc += at(hinge.x + Math.cos(angle) * leaf, hinge.z - Math.sin(angle) * leaf).join(",") + " ";
        }
        return `<polyline class="giro" points="${at(hinge.x, hinge.z).join(",")} ${arc}${at(hinge.x, hinge.z).join(",")}"/>` +
            measure(at(bounds.x0, bounds.z0 - 0.08), at(bounds.x1, bounds.z0 - 0.08), cm(bounds.x1 - bounds.x0), 0, -6) +
            measure(at(bounds.x1 + 0.08, bounds.z0), at(bounds.x1 + 0.08, bounds.z1), cm(bounds.z1 - bounds.z0), 28, 4) +
            measure(at(bounds.x0, 1.25), at(counter.x0, 1.25), cm(WashroomLayout.walkway(data)), 0, -6) +
            measure(at(counter.x0, 1.92), at(counter.x1, 1.92), cm(data.counter.depth), 0, -6);
    }

    function drawDimensions() {
        const draw = { front: frontDimensions, plan: planDimensions }[state.view];
        overlay.innerHTML = state.dims && draw ? draw() : "";
    }

    function frameOrtho(camera, halfWidth, halfHeight) {
        const aspect = canvas.clientWidth / canvas.clientHeight;
        const halfW = Math.max(halfWidth, halfHeight * aspect);
        Object.assign(camera, { left: -halfW, right: halfW, top: halfW / aspect, bottom: -halfW / aspect });
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
    }

    function resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        doorCamera.aspect = w / h;
        doorCamera.updateProjectionMatrix();
        // De frente, a camera fica dentro do comodo, na parede oposta a bancada.
        frontCamera.position.set(bounds.x0 + 0.02, 1.08, centerZ);
        frontCamera.lookAt(bounds.x1, 1.08, centerZ);
        frameOrtho(frontCamera, 1.25, 1.30);
        planCamera.position.set(centerX, 5, centerZ);
        planCamera.up.set(0, 0, -1);
        planCamera.lookAt(centerX, 0, centerZ);
        frameOrtho(planCamera, 0.95, 1.25);
    }

    function frame() {
        controls.enabled = state.view === "door";
        renderer.render(scene, { door: doorCamera, front: frontCamera, plan: planCamera }[state.view]);
        requestAnimationFrame(frame);
    }

    function refresh() {
        resize();
        drawDimensions();
        document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === state.view));
        document.getElementById("btn-dims").classList.toggle("active", state.dims);
    }

    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { state.view = b.dataset.view; refresh(); }));
    document.getElementById("btn-dims").addEventListener("click", () => { state.dims = !state.dims; refresh(); });
    window.addEventListener("resize", refresh);

    shell();
    createShopLinks({
        canvas,
        camera: () => ({ door: doorCamera, front: frontCamera, plan: planCamera })[state.view],
        toPlan: point => point,
        fromPlan: point => point
    });
    refresh();
    frame();
})();
