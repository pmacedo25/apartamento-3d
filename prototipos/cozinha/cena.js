// Desenho 3D do prototipo (Three.js r128) e cotas sobrepostas em SVG.
(function () {
    const data = KITCHEN_DATA;
    const W = data.wall.width;
    const H = data.wall.height;

    const state = { view: "front", open: false, dims: true, detail: false };

    const canvas = document.getElementById("cena");
    const overlay = document.getElementById("cotas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x8d857c);

    const frontCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
    // Bancada vista da cozinha: camera entre a parede da pia e a bancada.
    const benchCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
    const orbitCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    orbitCamera.position.set(W * 0.85, 2.3, 7.4);
    const controls = new THREE.OrbitControls(orbitCamera, canvas);
    controls.target.set(W / 2, 1.2, 0.2);
    controls.update();

    scene.add(new THREE.HemisphereLight(0xfff6ec, 0x8f8277, 0.98));
    const sun = new THREE.DirectionalLight(0xffffff, 0.28);
    sun.position.set(2, 4, 5);
    scene.add(sun);

    const std = color => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    const mat = createKitchenMaterials();
    const room = { wall: new THREE.MeshStandardMaterial({ color: WALL_COLOR, emissive: WALL_GLOW, roughness: 0.7 }), floor: std(FLOOR_COLOR) };

    let kitchen = null;
    let island = null;
    let doors = [];

    function box(x0, x1, y0, y1, z0, z1, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        kitchen.add(mesh);
    }

    function build() {
        const unit = buildKitchenUnit(data, mat);
        kitchen = unit.group;
        const bench = buildIslandUnit(data, mat);
        island = bench.group;
        placeIslandUnit(island, data.island, data.placement);
        doors = unit.movable.concat(bench.movable);
        scene.add(kitchen, island);
        box(-1.2, W + 1.2, -0.05, 0, 0, 3.0, room.floor);
        box(-1.2, W + 1.2, 0, data.ceilingHeight, -0.1, 0, room.wall);
        applyDoors();
    }

    function applyDoors() {
        doors.forEach(part => {
            const { property, axis, openValue } = part.userData;
            part[property][axis] = state.open ? openValue : 0;
        });
    }

    // --- Cotas e sentido de abertura (vista frontal) ---
    function toScreen(x, y, z, camera) {
        const p = new THREE.Vector3(x, y, z || 0.72).project(camera || frontCamera);
        return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight];
    }

    function line(a, b, cls) {
        return `<line class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    }

    function text(p, value, dy) {
        return `<text x="${p[0]}" y="${p[1] + (dy || 0)}">${value}</text>`;
    }

    const meters = value => value.toFixed(3).replace(/0$/, "").replace(".", ",") + " m";

    const cm = value => (Math.round(value * 10000) / 100).toString().replace(".", ",");

    // Corrente de cotas vertical passando pelas alturas informadas.
    function heightChain(x, levels) {
        let svg = line(toScreen(x, levels[0]), toScreen(x, levels[levels.length - 1]), "cota");
        levels.forEach(y => { svg += line(toScreen(x - 0.04, y), toScreen(x + 0.04, y), "cota"); });
        for (let i = 1; i < levels.length; i++) {
            const mid = toScreen(x, (levels[i - 1] + levels[i]) / 2);
            svg += `<text class="peca" x="${mid[0]}" y="${mid[1] + 4}">${cm(levels[i] - levels[i - 1])}</text>`;
        }
        return svg;
    }

    function pieceLabels() {
        let svg = "";
        KitchenLayout.parts(data).forEach(part => {
            if (part.label === false) return;
            const a = toScreen(part.x0, part.y1);
            const b = toScreen(part.x1, part.y0);
            const size = part.clear || part;
            const x = (a[0] + b[0]) / 2;
            const y = (a[1] + b[1]) / 2;
            const value = cm(size.width) + " × " + cm(size.height);
            // Peca estreita ganha o texto em pe.
            const turn = b[0] - a[0] < value.length * 5.5 ? ` transform="rotate(-90 ${x} ${y})"` : "";
            svg += `<text class="peca" x="${x}" y="${y + 4}"${turn}>${value}</text>`;
        });
        return svg;
    }

    // Linhas da bancada da passagem, que fica fora da parede da pia.
    function islandRows() {
        const { island: bench, toeKick } = data;
        const columns = KitchenLayout.islandColumns(bench);
        const leaves = columns.flatMap(column => column.zones.filter(zone => zone.type === "doors")
            .flatMap(zone => KitchenLayout.doorLeaves(column, zone)));
        const sizes = new Map();
        leaves.forEach(leaf => {
            const key = cm(leaf.x1 - leaf.x0) + "x" + cm(leaf.y1 - leaf.y0);
            sizes.set(key, Object.assign(sizes.get(key) || { count: 0 }, leaf, { count: (sizes.get(key)?.count || 0) + 1 }));
        });
        const corner = columns[columns.length - 1].zones;
        const niche = corner.find(zone => zone.type === "niche");
        const drawers = corner.find(zone => zone.type === "drawers");
        const inner = bench.length - bench.thickness;
        const row = (name, count, width, height, depth, note) =>
            `<tr><td>bancada da passagem</td><td>${name}</td><td>${count}</td><td>${cm(width)}</td><td>${cm(height)}</td>` +
            `<td>${cm(depth)}</td><td>${note || ""}</td></tr>`;
        return row("tampo em quartzo branco", 1, bench.length, bench.thickness, bench.width,
                "recuo de " + cm(bench.overhang) + " para banquetas") +
            row("lateral em quartzo até o piso", 1, bench.thickness, bench.height - bench.thickness, bench.width) +
            row("rodapé em quartzo branco", 1, inner, toeKick, bench.width - bench.overhang - 0.07) +
            Array.from(sizes.values(), door =>
                row("porta", door.count, door.x1 - door.x0, door.y1 - door.y0, door.depth)).join("") +
            row("gaveta", drawers.count, drawers.width, (drawers.y1 - drawers.y0) / drawers.count, drawers.depth) +
            row("nicho do micro-ondas", 1, niche.width, niche.y1 - niche.y0, niche.depth,
                "vão livre " + cm(niche.width - 2 * data.board) + " × " + cm(niche.y1 - niche.y0 - 2 * data.board)) +
            row("banqueta", bench.stools.count, bench.stools.seat.width, bench.stools.seat.height, bench.stools.seat.depth,
                "uma a cada " + cm(KitchenLayout.stools(data)[0].spacing) + ", assento a " + cm(bench.stools.seat.height) + " do piso");
    }

    function fillTable() {
        const rows = KitchenLayout.summary(data).map(part => {
            let clear = part.clear ? cm(part.clear.width) + " × " + cm(part.clear.height) : "";
            if (part.diameter) clear = "diâmetro " + cm(part.diameter);
            return `<tr><td>${part.module}</td><td>${part.name}</td><td>${part.count}</td><td>${cm(part.width)}</td>` +
                `<td>${cm(part.height)}</td><td>${part.depth ? cm(part.depth) : ""}</td><td>${clear}</td></tr>`;
        });
        const counter = data.counter;
        const length = KitchenLayout.columns(data).slice(0, data.run.length).reduce((sum, c) => sum + c.width, 0);
        document.getElementById("linhas").innerHTML = rows.join("") +
            `<tr><td>bancada</td><td>tampo em quartzo branco</td><td>1</td><td>${cm(length)}</td><td>${cm(counter.thickness)}</td><td>${cm(counter.depth + 0.02)}</td><td>topo a ${cm(counter.height)} do piso</td></tr>` +
            `<tr><td>bancada</td><td>rodapé em quartzo branco</td><td>1</td><td>${cm(length)}</td><td>${cm(data.toeKick)}</td><td>${cm(counter.depth - 0.07)}</td><td></td></tr>` +
            islandRows();
    }

    // Posicao da bancada nas coordenadas da cena: x local cresce para a direita na vista.
    function benchFrame() {
        const { placement, length, thickness, width, overhang } = data.island;
        const origin = placement.x - data.placement.x + length - thickness;
        // Face das portas, virada para a parede da pia.
        const front = placement.z - data.placement.z;
        return { x: local => origin - local, front, length, thickness, center: origin - length / 2 + thickness };
    }

    function drawBenchDimensions() {
        const bench = data.island;
        const frame = benchFrame();
        const at = (local, y) => toScreen(frame.x(local), y, frame.front, benchCamera);
        const columns = KitchenLayout.islandColumns(bench);
        let svg = "";
        const size = (x0, x1, y0, y1) => {
            const p = at((x0 + x1) / 2, (y0 + y1) / 2);
            svg += `<text class="peca" x="${p[0]}" y="${p[1] + 4}">${cm(x1 - x0)} × ${cm(y1 - y0)}</text>`;
        };
        columns.forEach(column => column.zones.forEach(zone => {
            if (zone.type === "doors") {
                KitchenLayout.doorLeaves(column, zone).forEach(leaf => { if (!state.open) size(leaf.x0, leaf.x1, leaf.y0, leaf.y1); });
            } else if (zone.type === "drawers") {
                const height = (zone.y1 - zone.y0) / zone.count;
                for (let i = 0; i < zone.count && !state.open; i++) {
                    size(column.x0, column.x1, zone.y0 + i * height, zone.y0 + (i + 1) * height);
                }
            } else if (zone.type === "niche") {
                const p = at((column.x0 + column.x1) / 2, zone.y1);
                svg += `<text class="peca" x="${p[0]}" y="${p[1] - 8}">nicho ${cm(column.width)} × ${cm(zone.y1 - zone.y0)}</text>`;
            }
        }));
        const total = [-bench.thickness, bench.length - bench.thickness];
        svg += line(at(total[0], bench.height + 0.16), at(total[1], bench.height + 0.16), "cota") +
            text(at((total[0] + total[1]) / 2, bench.height + 0.16), meters(bench.length), -7);
        svg += line(at(total[0] - 0.12, 0), at(total[0] - 0.12, bench.height), "cota") +
            text(at(total[0] - 0.12, bench.height / 2), meters(bench.height), -7);
        const stone = [-bench.thickness, 0];
        svg += line(at(stone[0], -0.1), at(stone[1], -0.1), "cota") +
            line(at(stone[0], -0.06), at(stone[0], -0.14), "cota") +
            text(at(-bench.thickness / 2, -0.1), meters(bench.thickness), 18);
        columns.forEach(column => {
            svg += line(at(column.x0, -0.1), at(column.x1, -0.1), "cota");
            [column.x0, column.x1].forEach(x => { svg += line(at(x, -0.06), at(x, -0.14), "cota"); });
            svg += text(at((column.x0 + column.x1) / 2, -0.1), meters(column.width), 18);
        });
        return svg;
    }

    // Nome do modulo em linhas curtas; some quando o modulo fica estreito demais na tela.
    function moduleLabel(column, mid) {
        const width = toScreen(column.x1, 0)[0] - toScreen(column.x0, 0)[0];
        if (width < 60) return "";
        return column.label.split(" + ").map((part, i, all) =>
            text(mid, part + (i < all.length - 1 ? " +" : ""), 34 + i * 15)).join("");
    }

    function drawDimensions() {
        if (state.dims && state.view === "bench") { overlay.innerHTML = drawBenchDimensions(); return; }
        if (!state.dims || state.view !== "front") { overlay.innerHTML = ""; return; }
        let svg = line(toScreen(0, H + 0.16), toScreen(W, H + 0.16), "cota") + text(toScreen(W / 2, H + 0.16), meters(W) + " (parede)", -7);
        if (state.detail) {
            const counter = data.counter;
            svg += heightChain(-0.16, [0, data.toeKick, counter.height - counter.thickness, counter.height, 1.45, 1.70, H]);
            const above = data.fridge.zones.filter(z => z.type !== "fridge").map(z => z.y1);
            svg += heightChain(W + 0.16, [0, data.fridge.zones[0].y1].concat(above));
            svg += pieceLabels();
        } else {
            svg += line(toScreen(-0.12, 0), toScreen(-0.12, H), "cota") + text(toScreen(-0.12, H / 2), meters(H), -7);
        }
        KitchenLayout.columns(data).forEach(column => {
            svg += line(toScreen(column.x0, -0.1), toScreen(column.x1, -0.1), "cota");
            svg += line(toScreen(column.x0, -0.06), toScreen(column.x0, -0.14), "cota");
            svg += line(toScreen(column.x1, -0.06), toScreen(column.x1, -0.14), "cota");
            const mid = toScreen((column.x0 + column.x1) / 2, -0.1);
            svg += text(mid, meters(column.width), 18) + (state.detail ? "" : moduleLabel(column, mid));
            column.zones.filter(z => z.type === "doors").forEach(zone => {
                KitchenLayout.doorLeaves(column, zone).forEach(leaf => {
                    if (state.open || state.detail) return;
                    const hingeX = leaf.hinge === "left" ? leaf.x0 : leaf.x1;
                    const freeX = leaf.hinge === "left" ? leaf.x1 : leaf.x0;
                    const tip = toScreen(hingeX, (leaf.y0 + leaf.y1) / 2);
                    svg += line(toScreen(freeX, leaf.y1), tip, "giro") + line(toScreen(freeX, leaf.y0), tip, "giro");
                });
            });
        });
        overlay.innerHTML = svg;
    }

    function resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        orbitCamera.aspect = w / h;
        orbitCamera.updateProjectionMatrix();
        // Enquadra a parede inteira com folga para as cotas.
        const halfW = Math.max((W + 0.7) / 2, (H + 0.85) / 2 * w / h);
        const halfH = halfW * h / w;
        frontCamera.left = -halfW;
        frontCamera.right = halfW;
        frontCamera.top = halfH;
        frontCamera.bottom = -halfH;
        frontCamera.position.set(W / 2, H / 2 - 0.05, 10);
        frontCamera.updateProjectionMatrix();
        frontCamera.updateMatrixWorld();

        const bench = benchFrame();
        const benchW = Math.max((bench.length + 0.6) / 2, (data.island.height + 0.8) / 2 * w / h);
        const benchH = benchW * h / w;
        Object.assign(benchCamera, { left: -benchW, right: benchW, top: benchH, bottom: -benchH });
        benchCamera.position.set(bench.center, data.island.height / 2, bench.front - 0.7);
        benchCamera.lookAt(bench.center, data.island.height / 2, bench.front);
        benchCamera.updateProjectionMatrix();
        benchCamera.updateMatrixWorld();
    }

    function frame() {
        controls.enabled = state.view === "orbit";
        // De frente a bancada esconderia os armarios de baixo.
        island.visible = state.view !== "front";
        renderer.render(scene, { front: frontCamera, bench: benchCamera, orbit: orbitCamera }[state.view]);
        requestAnimationFrame(frame);
    }

    function refresh() {
        resize();
        drawDimensions();
        document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === state.view));
        document.getElementById("btn-doors").classList.toggle("active", state.open);
        document.getElementById("btn-dims").classList.toggle("active", state.dims);
        document.getElementById("btn-detail").classList.toggle("active", state.detail);
    }

    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { state.view = b.dataset.view; refresh(); }));
    document.getElementById("btn-doors").addEventListener("click", () => { state.open = !state.open; applyDoors(); refresh(); });
    document.getElementById("btn-dims").addEventListener("click", () => { state.dims = !state.dims; refresh(); });
    document.getElementById("btn-detail").addEventListener("click", () => {
        state.detail = !state.detail;
        // As cotas de cada peca so existem na vista frontal, com tudo fechado.
        if (state.detail) Object.assign(state, { view: "front", dims: true, open: false });
        document.getElementById("medidas").hidden = !state.detail;
        applyDoors();
        refresh();
    });
    window.addEventListener("resize", refresh);

    build();
    fillTable();
    refresh();
    frame();
})();
