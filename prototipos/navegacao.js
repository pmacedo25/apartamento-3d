// Troca de ambiente: cada prototipo abre em um quadro proprio, criado na primeira visita
// e mantido depois, para nao perder a vista escolhida.
(function () {
    const nav = document.getElementById("ambientes");
    const stage = document.getElementById("palco");
    const notice = document.getElementById("aviso");
    const frames = {};
    // Preenchido so no arquivo unico, onde nao da para abrir outra pagina.
    const embedded = window.PROTOTYPE_HTML || {};
    const shared = window.PROTOTYPE_SHARED || [];

    // Recoloca os scripts comuns que o arquivo unico guarda uma vez so.
    const expand = html => html.replace(/@@script:(\d+)@@/g, (_, i) => `<script>\n${shared[i]}\n<\/script>`);

    function frameFor(id) {
        if (!frames[id]) {
            const frame = document.createElement("iframe");
            frame.title = id;
            if (embedded[id]) frame.srcdoc = expand(embedded[id]);
            else frame.src = PROTOTYPE_PAGES[id];
            stage.appendChild(frame);
            frames[id] = frame;
        }
        return frames[id];
    }

    function show(room) {
        const ready = Boolean(PROTOTYPE_PAGES[room.id]);
        if (ready) frameFor(room.id);
        Object.keys(frames).forEach(id => { frames[id].style.visibility = id === room.id ? "visible" : "hidden"; });
        notice.hidden = ready;
        notice.textContent = ready ? "" : `${room.name}: ainda não há móveis projetados.`;
        nav.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.room === room.id));
    }

    const rooms = listEnvironments(window.APARTMENT_GEOMETRY.rooms, PROTOTYPE_PAGES);
    rooms.forEach(room => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.room = room.id;
        button.textContent = room.short;
        button.classList.toggle("empty", !PROTOTYPE_PAGES[room.id]);
        button.addEventListener("click", () => show(room));
        nav.appendChild(button);
    });
    show(rooms.find(room => room.id === START_ENVIRONMENT));
})();
