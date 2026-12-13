// Icone de compra que aparece ao passar o mouse (ou tocar) num item com link.
// camera: () => camera em uso; toPlan: converte um Vector3 da cena para a planta (pode alterar o recebido);
// fromPlan: o caminho de volta, para os pontos fixos de pisos e paredes;
// hidden(raycaster, distancia): diz se algo da cena tapa o item.
function createShopLinks({ canvas, camera, toPlan, fromPlan, hidden }) {
    const style = document.createElement("style");
    style.textContent = `
        .shop-link { position: fixed; z-index: 5; display: none; align-items: center; gap: 8px; padding: 7px;
            border-radius: 20px; background: #c9a878; color: #221f1c; text-decoration: none;
            font: 600 12px system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45); white-space: nowrap; }
        .shop-link svg { position: static; width: 20px; height: 20px; flex: none; }
        .shop-link span { display: none; padding-right: 6px; }
        .shop-link:hover span, .shop-link:focus span, .shop-link.open span { display: block; }
        .shop-link small { display: block; font-weight: 400; }`;
    document.head.appendChild(style);

    const link = document.createElement("a");
    link.className = "shop-link";
    link.target = "_blank";
    link.rel = "noopener";
    link.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
        '<path d="M6 7h13l-1.5 9h-10zM6 7 5 3H2"/><circle cx="9" cy="20" r="1.3"/><circle cx="16" cy="20" r="1.3"/></svg>' +
        "<span><b></b><small></small></span>";
    document.body.appendChild(link);

    const raycaster = new THREE.Raycaster();
    const REACH = 160; // px: longe disso o icone acompanha o mouse dentro do mesmo item
    const LINGER = 250; // ms: some ao sair do item, com o minimo para o mouse chegar no icone
    let current = null;
    let at = null;
    let timer = null;
    let pressed = null;

    function itemAt(x, y) {
        const rect = canvas.getBoundingClientRect();
        const view = camera();
        raycaster.setFromCamera({ x: (x - rect.left) / rect.width * 2 - 1, y: 1 - (y - rect.top) / rect.height * 2 }, view);
        raycaster.camera = view;
        const origin = toPlan(raycaster.ray.origin.clone());
        const direction = toPlan(raycaster.ray.origin.clone().add(raycaster.ray.direction)).sub(origin);
        const found = ShoppingLayout.pick(SHOPPING_ITEMS.filter(item => item.url), origin, direction);
        if (!found || (hidden && hidden(raycaster, found.distance))) return null;
        return found;
    }

    // Ponto da planta na tela, mantido dentro do desenho quando cai fora dele.
    function onScreen(anchor) {
        const rect = canvas.getBoundingClientRect();
        const point = fromPlan(new THREE.Vector3(...anchor)).project(camera());
        const inside = (value, from, size) => Math.min(Math.max(value, from + 20), from + size - 20);
        return { x: inside(rect.left + (point.x + 1) / 2 * rect.width, rect.left, rect.width),
            y: inside(rect.top + (1 - point.y) / 2 * rect.height, rect.top, rect.height) };
    }

    function show({ item, anchor }, x, y) {
        clearTimeout(timer);
        timer = null;
        const spot = anchor || item;
        if (spot === current && (anchor || Math.hypot(x - at.x, y - at.y) < REACH)) return;
        current = spot;
        if (anchor) {
            const fixed = onScreen(anchor);
            at = { x: fixed.x - 17, y: fixed.y - 17 };
        } else {
            at = { x: Math.min(x + 6, window.innerWidth - 44), y: Math.max(y - 36, 4) };
        }
        link.href = item.url;
        link.title = item.name;
        link.querySelector("b").textContent = item.name;
        link.querySelector("small").textContent = item.detail;
        link.style.display = "flex";
        // Perto da borda direita, o texto abre para a esquerda do mouse.
        const left = at.x > window.innerWidth - 260;
        link.style.flexDirection = left ? "row-reverse" : "row";
        link.style.left = left ? "auto" : at.x + "px";
        link.style.right = left ? window.innerWidth - at.x - 34 + "px" : "auto";
        link.style.top = at.y + "px";
    }

    function hide() {
        clearTimeout(timer);
        timer = null;
        current = null;
        link.style.display = "none";
        link.classList.remove("open");
    }

    // No toque o ponteiro "sai" assim que o dedo levanta; ali o icone fica ate o proximo toque.
    function leave(event) {
        if (event && event.pointerType === "touch") return;
        if (current && !timer) timer = setTimeout(hide, LINGER);
    }

    canvas.addEventListener("pointermove", event => {
        if (event.pointerType === "touch" || event.buttons) return;
        const found = itemAt(event.clientX, event.clientY);
        if (found) show(found, event.clientX, event.clientY);
        else leave();
    });
    canvas.addEventListener("pointerleave", leave);
    link.addEventListener("pointerenter", () => { clearTimeout(timer); timer = null; });
    link.addEventListener("pointerleave", leave);
    canvas.addEventListener("wheel", hide, { passive: true });
    canvas.addEventListener("pointerdown", event => { pressed = { x: event.clientX, y: event.clientY }; hide(); });
    // No toque nao ha mouse por cima: um toque parado mostra o icone ja com o nome.
    canvas.addEventListener("pointerup", event => {
        if (event.pointerType !== "touch" || !pressed) return;
        if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 8) return;
        const found = itemAt(event.clientX, event.clientY);
        if (!found) return;
        show(found, event.clientX, event.clientY);
        link.classList.add("open");
    });

    return { hide };
}
