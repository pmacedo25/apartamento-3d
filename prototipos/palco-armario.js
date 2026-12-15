// Palco comum dos prototipos de armario: renderizacao, vistas, botoes e abertura das portas.
// Cada cena informa o movel, as cameras, o comodo (buildShell) e as cotas.
function createClosetStage({ data, room, front, plan, buildShell, dimensions }) {
    const state = { view: "front", dims: true, open: false, doors: true };
    const { colors, run } = data;

    const canvas = document.getElementById("cena");
    const overlay = document.getElementById("cotas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8d857c);
    const tools = createViewTools(canvas);

    scene.add(new THREE.HemisphereLight(0xfff6ec, 0x8f8277, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.28);
    sun.position.set(2, 4, 5);
    scene.add(sun);

    const roomCamera = new THREE.PerspectiveCamera(60, 1, 0.05, 30);
    roomCamera.position.set(...room.position);
    const controls = new THREE.OrbitControls(roomCamera, canvas);
    controls.target.set(...room.target);
    controls.update();
    const frontCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 20);
    const planCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 20);
    const cameras = { room: roomCamera, front: frontCamera, plan: planCamera };

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    const paint = {
        wall: std(WALL_COLOR, { emissive: WALL_GLOW }), floor: std(colors.floor), door: std(colors.door),
        glass: std(colors.glass, { transparent: true, opacity: 0.35 }), frame: std(colors.frame)
    };
    const furniture = buildClosetFurniture(data, createKitchenMaterials());
    scene.add(furniture.group);

    // Plano visto so de dentro do comodo: de fora nao tapa a vista.
    function panel(width, height, position, turn, material) {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
        mesh.position.set(...position);
        mesh.rotation.set(...turn);
        scene.add(mesh);
    }

    const floor = (x0, x1, z0, z1) =>
        panel(x1 - x0, z1 - z0, [(x0 + x1) / 2, 0, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], paint.floor);

    // Parede entre dois pontos da planta, virada para "turn".
    function wall(x0, z0, x1, z1, turn, y0, y1, material) {
        const width = Math.hypot(x1 - x0, z1 - z0);
        panel(width, y1 - y0, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [0, turn, 0], material || paint.wall);
    }

    function drawDimensions() {
        const draw = dimensions[state.view];
        overlay.innerHTML = state.dims && draw
            ? draw(Object.assign({ camera: cameras[state.view] }, tools))
            : "";
    }

    function resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        roomCamera.aspect = w / h;
        roomCamera.updateProjectionMatrix();
        const centerX = (run.x0 + run.x1) / 2;
        frontCamera.position.set(centerX, front.y, front.z);
        frontCamera.lookAt(centerX, front.y, run.back);
        tools.frameOrtho(frontCamera, front.halfWidth, front.halfHeight);
        planCamera.position.set(plan.x, 6, plan.z);
        planCamera.up.set(0, 0, -1);
        planCamera.lookAt(plan.x, 0, plan.z);
        tools.frameOrtho(planCamera, plan.halfWidth, plan.halfHeight);
    }

    // Portas e gavetas vao ate o alvo aos poucos.
    function animate() {
        furniture.doors.forEach(door => { door.visible = state.doors; });
        furniture.movable.forEach(part => {
            const { property, axis, openValue } = part.userData;
            if (part.userData.closedValue === undefined) part.userData.closedValue = part[property][axis];
            const target = part.userData.closedValue + (state.open ? openValue : 0);
            part[property][axis] += (target - part[property][axis]) * 0.15;
        });
    }

    function frame() {
        controls.enabled = state.view === "room";
        animate();
        renderer.render(scene, cameras[state.view]);
        requestAnimationFrame(frame);
    }

    function refresh() {
        resize();
        drawDimensions();
        document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === state.view));
        document.getElementById("btn-dims").classList.toggle("active", state.dims);
        document.getElementById("btn-open").classList.toggle("active", state.open);
        document.getElementById("btn-doors").classList.toggle("active", !state.doors);
    }

    const toggle = (id, key) => document.getElementById(id).addEventListener("click", () => { state[key] = !state[key]; refresh(); });
    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { state.view = b.dataset.view; refresh(); }));
    toggle("btn-dims", "dims");
    toggle("btn-open", "open");
    toggle("btn-doors", "doors");
    window.addEventListener("resize", refresh);

    buildShell({ floor, wall, paint });
    refresh();
    frame();
}

// Cotas de frente comuns: largura e nome de cada trecho, largura total e altura.
function closetFrontDimensions(data, { camera, toScreen, cm, measure }) {
    const { run } = data;
    const z = ClosetLayout.front(data);
    const at = (x, y) => toScreen(x, y, z, camera);
    const sections = ClosetLayout.sections(data).map(({ u0, u1, name }) =>
        measure(at(run.x0 + u0, -0.12), at(run.x0 + u1, -0.12), cm(u1 - u0), 0, 18) +
        `<text x="${at(run.x0 + (u0 + u1) / 2, -0.55)[0]}" y="${at(run.x0, -0.55)[1]}">${name}</text>`);
    return sections.join("") +
        measure(at(run.x0, run.height + 0.08), at(run.x1, run.height + 0.08), cm(ClosetLayout.length(data)), 0, -6) +
        measure(at(run.x1 + 0.08, 0), at(run.x1 + 0.08, run.height), cm(run.height), 28, 4);
}
