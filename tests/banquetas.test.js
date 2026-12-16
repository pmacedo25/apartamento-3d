const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/kitchen.js");
const layout = require("../src/scene/kitchen-layout.js");

const { island, board } = data;
const stools = layout.stools(data);

test("tres banquetas na bancada de 230 cm, com pelo menos 60 cm para cada pessoa", () => {
    assert.strictEqual(stools.length, 3);
    assert.ok(stools.every(s => s.spacing >= 0.60));
});

test("cabem no comprimento da bancada sem se tocar", () => {
    assert.ok(stools[0].x0 > 0);
    assert.ok(stools.at(-1).x1 < island.length - island.thickness);
    stools.slice(1).forEach((s, i) => assert.ok(s.x0 - stools[i].x1 >= 0.20));
});

test("o assento deixa de 20 a 30 cm para as pernas sob o tampo", () => {
    const clearance = island.height - island.thickness - island.stools.seat.height;
    assert.ok(clearance >= 0.20 && clearance <= 0.30);
});

test("guardadas, encostam nos armarios e passam no maximo 8 cm do tampo", () => {
    for (const s of stools) {
        assert.ok(s.z1 <= -board + 1e-9);
        assert.ok(-island.overhang - s.z0 <= 0.08);
    }
});
