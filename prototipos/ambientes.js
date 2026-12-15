// Botoes de ambiente do prototipo. Comodo sem pagina propria mostra um aviso.
// tools/bundle_single_file.py le PROTOTYPE_PAGES para montar o arquivo unico.
const PROTOTYPE_PAGES = {
    cozinha: "cozinha/index.html",
    sala: "sala/index.html",
    lavabo: "lavabo/index.html",
    banho_master: "banho-master/index.html",
    suite_master: "suite-master/index.html",
    suite2: "suite-2/index.html",
    banho2: "banho-2/index.html"
};
const START_ENVIRONMENT = "sala";

// Ambientes com prototipo primeiro; os demais na ordem da planta.
function listEnvironments(rooms, pages) {
    const ready = Object.keys(pages);
    return ready.map(id => rooms.find(room => room.id === id))
        .concat(rooms.filter(room => !ready.includes(room.id)));
}

if (typeof module !== "undefined") module.exports = { PROTOTYPE_PAGES, START_ENVIRONMENT, listEnvironments };
