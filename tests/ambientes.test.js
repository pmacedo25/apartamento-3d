const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

global.window = { APARTMENT_GEOMETRY: {} };
require("../data/rooms.js");
const { PROTOTYPE_PAGES, START_ENVIRONMENT, listEnvironments } = require("../prototipos/ambientes.js");
const rooms = window.APARTMENT_GEOMETRY.rooms;

test("cada prototipo corresponde a um comodo e a uma pagina existente", () => {
    for (const [id, page] of Object.entries(PROTOTYPE_PAGES)) {
        assert.ok(rooms.some(room => room.id === id), id);
        assert.ok(fs.existsSync(path.join(__dirname, "..", "prototipos", page)), page);
    }
    assert.ok(PROTOTYPE_PAGES[START_ENVIRONMENT]);
});

test("ha um botao por comodo, com os prototipos primeiro", () => {
    const list = listEnvironments(rooms, PROTOTYPE_PAGES);
    assert.strictEqual(list.length, rooms.length);
    assert.deepStrictEqual(list.slice(0, 2).map(room => room.id), ["cozinha", "sala"]);
    assert.strictEqual(new Set(list.map(room => room.id)).size, rooms.length);
});
