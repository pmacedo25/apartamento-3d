const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const items = require("../data/shopping.js");
const washroom = require("../data/washroom.js");
const layout = require("../src/scene/shopping-layout.js");

const inventory = fs.readFileSync(path.join(__dirname, "../docs/inventario.md"), "utf8");

test("todo link do modelo esta no inventario", () => {
    items.filter(item => item.url).forEach(item => assert.ok(inventory.includes(item.url), item.id));
});

test("a caixa da cuba acompanha a cuba do lavabo", () => {
    const [x0, x1, , , z0, z1] = items.find(item => item.id === "cuba").boxes[0];
    const { bounds, basin } = washroom;
    assert.ok(Math.abs((x0 + x1) / 2 - (bounds.x1 - basin.v)) < 1e-9);
    assert.ok(Math.abs((z0 + z1) / 2 - (bounds.z0 + basin.u)) < 1e-9);
    assert.ok(Math.abs((x1 - x0) - 2 * basin.radius) < 1e-9);
});

test("o raio pega o item mais proximo e ignora o que esta fora", () => {
    const down = { x: 0, y: -1, z: 0 };
    assert.strictEqual(layout.pick(items, { x: 10.2, y: 2, z: 1.39 }, down).item.id, "cuba");
    assert.strictEqual(layout.pick(items, { x: 7, y: 2, z: 4 }, down).item.id, "piso");
    assert.strictEqual(layout.pick(items, { x: 2, y: 2, z: 1 }, down), null);
    assert.strictEqual(layout.pick(items, { x: 7, y: 2, z: 4 }, { x: 0, y: 1, z: 0 }), null);
});

test("pisos e paredes tem um ponto fixo por ambiente, sobre a propria superficie", () => {
    items.filter(item => item.places).forEach(item => item.places.forEach(({ anchor: [x, y, z], boxes }) => {
        const near = (value, from, to) => value >= from - 0.02 && value <= to + 0.02;
        assert.ok(boxes.some(b => near(x, b[0], b[1]) && near(y, b[2], b[3]) && near(z, b[4], b[5])), item.id);
    }));
    assert.strictEqual(items.find(item => item.id === "piso").places.length, 7);
});

test("em qualquer ponto do piso de um ambiente o raio devolve o mesmo ponto fixo", () => {
    const down = { x: 0, y: -1, z: 0 };
    const a = layout.pick(items, { x: 6, y: 2, z: 3 }, down).anchor;
    const b = layout.pick(items, { x: 8, y: 2, z: 6 }, down).anchor;
    assert.strictEqual(a, b);
    assert.strictEqual(layout.pick(items, { x: 10.2, y: 2, z: 1.39 }, down).anchor, undefined);
});
