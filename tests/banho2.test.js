const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/bath2.js");
const layout = require("../src/scene/bath-layout.js");

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("o gabinete fecha o comprimento da bancada", () => {
    const list = layout.modules(data);
    close(list[list.length - 1].u1, data.counter.length);
});

test("a cuba fica sobre as portas, fora da coluna de gavetas", () => {
    const [hole] = layout.basins(data);
    const drawers = layout.modules(data).find(module => module.type === "drawers");
    assert.ok(hole.u0 > 0 && hole.u1 < drawers.u0);
});

test("a cuba de apoio fica sobre o tampo inteiro, com a borda em altura confortavel", () => {
    assert.strictEqual(layout.slabPieces(data).length, 1);
    const rim = data.counter.top + data.basins.height;
    assert.ok(rim >= 0.83 && rim <= 0.95, `${rim}`);
});

test("a torneira fica no MDF, atras da cuba, com a bica acima da borda", () => {
    const [hole] = layout.basins(data);
    const { v, height, reach } = data.faucet;
    assert.ok(v < hole.v0 && v + reach > hole.v0 && v + reach < hole.v1);
    const spout = height - reach / 2 - 0.045;
    assert.ok(spout >= data.basins.height + 0.05, `${spout}`);
});

test("a bancada termina antes do vaso e a porta abre sem bater", () => {
    assert.ok(data.bounds.z0 + data.counter.length < data.toilet.z0 - 0.10);
    assert.ok(layout.doorClearance(data) > 0.10);
});

test("o espelho simples fica acima da torneira, sobre a cuba e dentro da parede", () => {
    const mirror = layout.plainMirror(data);
    assert.ok(mirror.y0 >= data.counter.top + data.faucet.height + 0.08);
    assert.ok(mirror.y1 < data.bounds.height);
    assert.ok(mirror.u0 >= 0 && mirror.u1 <= data.counter.length);
    close((mirror.u0 + mirror.u1) / 2, data.basins.u[0]);
});
