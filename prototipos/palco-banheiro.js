// Palco comum dos prototipos de banheiro: comodo (piso, paredes, porta, janela, box, vaso),
// vistas, botoes e abertura das portas. Cada cena informa as cameras e as cotas da planta.
function createBathStage({ data, room, front, plan, planDimensions }) {
    const { bounds, door, colors, counter, cabinet, mirror } = data;
    const state = { view: "room", dims: true, open: false };

    const canvas = document.getElementById("cena");
    const overlay = document.getElementById("cotas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8d857c);
    const { toScreen, cm, measure, frameOrtho } = createViewTools(canvas);

    scene.add(new THREE.HemisphereLight(0xfff6ec, 0x8f8277, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.28);
    sun.position.set(3, 4, 2);
    scene.add(sun);

    const centerX = (bounds.x0 + bounds.x1) / 2;
    const centerZ = (bounds.z0 + bounds.z1) / 2;
    const vanityZ = bounds.z0 + counter.length / 2;

    const roomCamera = new THREE.PerspectiveCamera(55, 1, 0.05, 20);
    roomCamera.position.set(...room.position);
    const controls = new THREE.OrbitControls(roomCamera, canvas);
    controls.target.set(...room.target);
    controls.update();
    const frontCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 20);
    const planCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 20);
    const cameras = { room: roomCamera, front: frontCamera, plan: planCamera };

    const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra));
    const paint = {
        wall: std(WALL_COLOR, { emissive: WALL_GLOW }), floor: std(FLOOR_COLOR), joint: std(colors.joint),
        ceramic: std(colors.ceramic, { roughness: 0.2 }), door: std(0xffffff, { emissive: 0x141414 }),
        glass: std(0xbcd3da, { transparent: true, opacity: 0.22 }), black: std(colors.faucet)
    };
    const furniture = buildBathFurniture(data, createKitchenMaterials().wood);
    scene.add(furniture.group);

    // Plano visto so de dentro do comodo: de fora nao tapa a vista.
    function panel(width, height, position, turn, material) {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
        mesh.position.set(...position);
        mesh.rotation.set(...turn);
        scene.add(mesh);
    }

    function block(x0, x1, y0, y1, z0, z1, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        scene.add(mesh);
    }

    // Paredes oeste, leste, sul e norte; a da porta e desenhada em volta do vao.
    function walls() {
        const width = bounds.x1 - bounds.x0;
        const length = bounds.z1 - bounds.z0;
        const H = bounds.height;
        const onNorth = (x0, x1, y0, y1) => panel(x1 - x0, y1 - y0, [(x0 + x1) / 2, (y0 + y1) / 2, bounds.z0], [0, 0, 0], paint.wall);
        const onEast = (z0, z1, y0, y1) => panel(z1 - z0, y1 - y0, [bounds.x1, (y0 + y1) / 2, (z0 + z1) / 2], [0, -Math.PI / 2, 0], paint.wall);
        panel(length, H, [bounds.x0, H / 2, centerZ], [0, Math.PI / 2, 0], paint.wall);
        panel(width, H, [centerX, H / 2, bounds.z1], [0, Math.PI, 0], paint.wall);
        if (door.wall === "east") {
            onNorth(bounds.x0, bounds.x1, 0, H);
            onEast(bounds.z0, door.z0, 0, H);
            onEast(door.z1, bounds.z1, 0, H);
            onEast(door.z0, door.z1, door.height, H);
        } else {
            onEast(bounds.z0, bounds.z1, 0, H);
            onNorth(bounds.x0, door.x0, 0, H);
            onNorth(door.x1, bounds.x1, 0, H);
            onNorth(door.x0, door.x1, door.height, H);
        }
    }

    function fittings() {
        const { window: frame, shower, toilet, shaft } = data;
        block(frame.x0, frame.x1, frame.sill, frame.sill + frame.height, bounds.z1 - 0.02, bounds.z1 - 0.005, paint.glass);
        [frame.x0, (frame.x0 + frame.x1) / 2, frame.x1].forEach(x => {
            block(x - 0.012, x + 0.012, frame.sill, frame.sill + frame.height, bounds.z1 - 0.03, bounds.z1, paint.black);
        });
        block(shower.x0, bounds.x1, 0, shower.height, shower.z - 0.005, shower.z + 0.005, paint.glass);
        if (shaft) block(shaft.x0, shaft.x1, 0, bounds.height, shaft.z0, shaft.z1, paint.wall);
        // Vaso: "from" e "to" medem a partir da parede em que a caixa encosta.
        const size = toilet.x1 - toilet.x0;
        const part = (from, to, y0, y1, inset) => {
            const x = toilet.back === "east" ? [toilet.x1 - to, toilet.x1 - from] : [toilet.x0 + from, toilet.x0 + to];
            block(x[0], x[1], y0, y1, toilet.z0 + inset, toilet.z1 - inset, paint.ceramic);
        };
        part(0, 0.17, 0, 0.78, 0);
        part(0.17, size - 0.10, 0, 0.40, 0.05);
        part(0.17, size, 0.40, 0.44, 0);
    }

    function shell() {
        const width = bounds.x1 - bounds.x0;
        const length = bounds.z1 - bounds.z0;
        const flat = [-Math.PI / 2, 0, 0];
        panel(width, length, [centerX, 0, centerZ], flat, paint.floor);
        for (let z = bounds.z0 + data.floorTile; z < bounds.z1; z += data.floorTile) {
            panel(width, 0.004, [centerX, 0.001, z], flat, paint.joint);
        }
        for (let x = bounds.x0 + data.floorTile; x < bounds.x1; x += data.floorTile) {
            panel(0.004, length, [x, 0.001, centerZ], flat, paint.joint);
        }
        walls();
        fittings();
    }

    function frontDimensions() {
        const at = (z, y) => toScreen(bounds.x0, y, z, frontCamera);
        const left = bounds.z0 + counter.length;
        const right = bounds.z0;
        const splashTop = counter.top + counter.backsplash;
        const mirrorBottom = mirror.bottom || splashTop;
        const top = mirrorBottom + mirror.height;
        const side = right - 0.09;
        return measure(at(left, 0.16), at(right, 0.16), cm(counter.length), 0, 18) +
            measure(at(side, 0), at(side, cabinet.bottom), cm(cabinet.bottom), 24, 4) +
            measure(at(side, cabinet.bottom), at(side, counter.top), cm(counter.top - cabinet.bottom), 24, 4) +
            measure(at(side, counter.top), at(side, splashTop), cm(counter.backsplash), 24, 4) +
            measure(at(side, mirrorBottom), at(side, top), cm(mirror.height), 24, 4);
    }

    // Arco da porta: um quarto de circulo entre o oeste e o sul da dobradica.
    function swing() {
        const at = (x, z) => toScreen(x, 0, z, planCamera);
        const { hinge, leaf } = door;
        let arc = "";
        for (let i = 0; i <= 16; i++) {
            const angle = i / 16 * Math.PI / 2;
            arc += at(hinge.x - Math.cos(angle) * leaf, hinge.z + Math.sin(angle) * leaf).join(",") + " ";
        }
        return `<polyline class="giro" points="${at(hinge.x, hinge.z).join(",")} ${arc}${at(hinge.x, hinge.z).join(",")}"/>`;
    }

    function drawDimensions() {
        const view = { toScreen, cm, measure, camera: planCamera };
        const draw = { front: frontDimensions, plan: () => swing() + planDimensions(view) }[state.view];
        overlay.innerHTML = state.dims && draw ? draw() : "";
    }

    function resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        roomCamera.aspect = w / h;
        roomCamera.updateProjectionMatrix();
        // De frente, a camera fica dentro do comodo, em "front.x".
        frontCamera.position.set(front.x, 1.20, vanityZ);
        frontCamera.lookAt(bounds.x0, 1.20, vanityZ);
        frameOrtho(frontCamera, front.halfWidth, front.halfHeight);
        planCamera.position.set(centerX, 5, centerZ);
        planCamera.up.set(0, 0, -1);
        planCamera.lookAt(centerX, 0, centerZ);
        frameOrtho(planCamera, plan.halfWidth, plan.halfHeight);
    }

    // Portas e gavetas vao ate o alvo aos poucos.
    function animate() {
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
    }

    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { state.view = b.dataset.view; refresh(); }));
    document.getElementById("btn-dims").addEventListener("click", () => { state.dims = !state.dims; refresh(); });
    document.getElementById("btn-open").addEventListener("click", () => { state.open = !state.open; refresh(); });
    window.addEventListener("resize", refresh);

    shell();
    refresh();
    frame();
}
