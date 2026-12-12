const test = require("node:test");
const assert = require("node:assert");
const living = require("../data/living.js");
const room = require("../data/living-room.js");
const layout = require("../src/scene/living-room-layout.js");

const overlaps = (a, b) => a.x0 < b.x1 - 1e-9 && b.x0 < a.x1 - 1e-9 && a.z0 < b.z1 - 1e-9 && b.z0 < a.z1 - 1e-9;
const table = layout.table(room);
const sofa = layout.sofa(room, living);
const chairs = layout.chairs(room);
const close = (a, b) => Math.abs(a - b) < 1e-9;

test("sofa e mesa tem as medidas do morador, com 6 cadeiras", () => {
    assert.ok(close(sofa.z1 - sofa.z0, 2.35) && close(sofa.x1 - sofa.x0, 1.14));
    assert.ok(close(table.z1 - table.z0, 2.00) && close(table.x1 - table.x0, 0.90));
    assert.strictEqual(chairs.length, 6);
});

test("a largura da sala fecha do vidro a parede da TV", () => {
    const xs = layout.widthChain(room, living);
    assert.ok(xs.every((x, i) => i === 0 || x > xs[i - 1]));
    assert.ok(close(xs.at(-1) - xs[0], room.bounds.x1 - room.bounds.x0));
});

test("cadeiras nao batem na cortina, no sofa nem entre si", () => {
    chairs.forEach((chair, i) => {
        assert.ok(chair.x0 >= room.bounds.x0 + room.curtain.depth);
        assert.ok(!overlaps(chair, sofa));
        chairs.slice(i + 1).forEach(other => assert.ok(!overlaps(chair, other)));
    });
});

test("o sofa aberto ainda deixa passagem ate o movel da TV", () => {
    assert.ok(layout.tvFront(living) - (sofa.x1 + room.sofa.extend) >= 0.70);
});

test("a distancia ate a TV serve para 65 polegadas", () => {
    const distance = layout.viewingDistance(room, living);
    assert.ok(distance >= 2.0 && distance <= 3.0, String(distance));
});

test("moveis dentro da sala", () => {
    for (const item of [table, sofa, ...chairs]) {
        assert.ok(item.x0 >= room.bounds.x0 && item.x1 <= room.bounds.x1);
        assert.ok(item.z0 >= room.bounds.z0 && item.z1 <= room.bounds.z1);
    }
});

test("a mesinha fica na ponta sul do sofa, sem bater nele nem na parede", () => {
    const { x, z, radius } = room.sideTable;
    assert.ok(z - radius >= sofa.z1);
    assert.ok(z + radius <= room.bounds.z1);
    assert.ok(x - radius >= sofa.x0 - 1e-9 && x + radius <= sofa.x1);
    // A frente do abajur (lado da TV), sem invadir a passagem dos quartos.
    assert.ok(x - radius > room.wallDecor.lamp.x + 0.14);
    assert.ok(x + radius <= room.passage.x0);
});

test("mesa e pendentes centralizados com o sofa", () => {
    const center = (sofa.z0 + sofa.z1) / 2;
    assert.ok(close((table.z0 + table.z1) / 2, center));
    assert.ok(close((room.pendants.z[0] + room.pendants.z[1]) / 2, center));
});

test("uma cadeira em cada ponta e duas em cada lado", () => {
    const ends = chairs.filter(chair => chair.axis === "z");
    assert.deepStrictEqual(ends.map(chair => chair.side), [-1, 1]);
    assert.strictEqual(chairs.filter(chair => chair.axis === "x").length, 4);
    assert.ok(ends[0].z0 < table.z0 && ends[1].z1 > table.z1);
});

test("os pontos de partida a pe nao caem dentro de um movel", () => {
    global.window = {};
    require("../data/apartment.js");
    require("../data/rooms.js");
    const { rooms, layout: { start } } = window.APARTMENT_GEOMETRY;
    const spawn = rooms.find(r => r.id === "sala").spawn;
    for (const [x, z] of [[start.x, start.z], [spawn[0], spawn[2]]]) {
        const feet = { x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2 };
        assert.ok([table, sofa, ...chairs].every(item => !overlaps(feet, item)), x + ", " + z);
    }
});
