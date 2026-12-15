const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/bath1.js");
const bath2 = require("../data/bath2.js");
const layout = require("../src/scene/bath-layout.js");

test("o banho 1 usa o mesmo gabinete do banho 2", () => {
    ["counter", "basins", "faucet", "cabinet", "mirror"].forEach(part => assert.strictEqual(data[part], bath2[part]));
});

test("a bancada fica na parede norte, a partir do canto oeste", () => {
    assert.deepStrictEqual(layout.onWall(data, 0.3, 0.1), { x: data.bounds.x0 + 0.3, z: data.bounds.z0 + 0.1 });
});

test("a bancada termina antes do vaso e nao encontra a porta aberta", () => {
    assert.ok(data.bounds.x0 + data.counter.length < data.toilet.x0 - 0.10);
    assert.ok(data.bounds.z0 + data.counter.depth < data.door.hinge.z - data.door.leaf);
});
