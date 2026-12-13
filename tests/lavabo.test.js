const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/washroom.js");
const layout = require("../src/scene/washroom-layout.js");

const counter = layout.counter(data);
const basinCenter = layout.onWall(data, data.basin.u, data.basin.v);
const fromBasin = point => Math.hypot(point.x - basinCenter.x, point.z - basinCenter.z);

test("a bancada vai de parede a parede na parede leste", () => {
    assert.strictEqual(counter.x1, data.bounds.x1);
    assert.deepStrictEqual([counter.z0, counter.z1], [data.bounds.z0, data.bounds.z1]);
});

test("sobra passagem e a porta abre sem bater na bancada", () => {
    assert.ok(layout.walkway(data) >= 0.60);
    assert.ok(layout.doorClearance(data) > 0);
});

test("o vaso tem 38 cm de cada lado do eixo", () => {
    assert.ok(data.toilet.x - data.bounds.x0 >= 0.38);
    assert.ok(counter.x0 - data.toilet.x >= 0.38);
});

test("a cuba cabe no tampo e a torneira despeja dentro dela", () => {
    const { u, v, radius } = data.basin;
    assert.ok(v - radius >= 0 && v + radius <= data.counter.depth);
    assert.ok(u - radius >= 0 && u + radius <= counter.z1 - counter.z0);
    assert.ok(fromBasin(layout.spout(data)) < radius);
    assert.ok(fromBasin(layout.onWall(data, data.faucet.u, data.faucet.v)) > radius);
});

test("a prateleira fica abaixo do tampo e o espelho acima da cuba", () => {
    assert.ok(data.shelf.top < data.counter.top - data.counter.front);
    assert.ok(data.mirror.bottom > data.counter.top + data.basin.height);
});

test("o fundo do lavabo e a face do shaft", () => {
    global.window = { APARTMENT_GEOMETRY: {} };
    require("../data/structure.js");
    const shaft = global.window.APARTMENT_GEOMETRY.shafts.find(s => s.id === "S3");
    assert.ok(Math.abs(data.bounds.z0 - (shaft.z + shaft.d)) < 1e-9);
    delete global.window;
});
