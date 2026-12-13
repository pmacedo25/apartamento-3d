const test = require("node:test");
const assert = require("node:assert");

global.window = {};
require("../data/apartment.js");
require("../data/rooms.js");
require("../data/walls.js");
require("../data/structure.js");
const route = require("../src/interaction/walk-route.js");

const data = global.window.APARTMENT_GEOMETRY;
const plan = {
    walls: data.walls, blocks: data.pillars.concat(data.shafts), bounds: data.layout.walkBounds,
    cell: data.layout.walk.cell, radius: data.layout.walk.radius
};
const spot = id => {
    const [x, , z] = data.rooms.find(room => room.id === id).spawn;
    return { x, z };
};
const open = route.buildGrid(plan, () => true);
const closed = route.buildGrid(plan, () => false);

test("com as portas abertas da para ir da sala a todos os comodos", () => {
    data.rooms.forEach(room => assert.ok(route.find(open, spot("sala"), spot(room.id)), room.id));
});

test("porta fechada barra o caminho", () => {
    ["lavabo", "servico", "suite_master", "suite1", "suite2", "banho1", "banho2", "banho_master", "terraco_tecnico"]
        .forEach(id => assert.strictEqual(route.find(closed, spot("sala"), spot(id)), null, id));
});

test("passagens sem porta continuam livres", () => {
    ["cozinha", "hall", "circulacao"].forEach(id => assert.ok(route.find(closed, spot("sala"), spot(id)), id));
});

test("abrir so a porta do lavabo libera o lavabo, passando pelo vao", () => {
    const grid = route.buildGrid(plan, id => id === "Porta Lavabo");
    const path = route.find(grid, spot("sala"), spot("lavabo"));
    assert.ok(path);
    // Cruza a parede sul do lavabo (z = 2,09) dentro do vao da porta.
    let from = spot("sala");
    path.forEach(to => {
        if ((from.z - 2.09) * (to.z - 2.09) < 0) {
            const x = from.x + (to.x - from.x) * (2.09 - from.z) / (to.z - from.z);
            assert.ok(x > 9.30 && x < 9.96, String(x));
        }
        from = to;
    });
});
