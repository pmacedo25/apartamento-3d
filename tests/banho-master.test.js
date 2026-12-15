const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/master-bath.js");
const layout = require("../src/scene/bath-layout.js");

const area = r => (r.u1 - r.u0) * (r.v1 - r.v0);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("o gabinete fecha o comprimento da bancada", () => {
    const list = layout.modules(data);
    close(list[list.length - 1].u1, data.counter.length);
});

test("o tampo cobre tudo menos as duas cubas", () => {
    const holes = layout.basins(data);
    assert.strictEqual(holes.length, 2);
    const total = layout.slabPieces(data).reduce((sum, piece) => sum + area(piece), 0);
    close(total + holes.reduce((sum, hole) => sum + area(hole), 0), data.counter.length * data.counter.depth);
    holes.forEach(hole => {
        assert.ok(hole.u0 > 0 && hole.u1 < data.counter.length && hole.v0 > data.faucet.v && hole.v1 < data.counter.depth);
    });
    assert.ok(holes[0].u1 < holes[1].u0);
});

test("a porta abre sem bater e sobra passagem ate o vaso", () => {
    assert.ok(layout.doorClearance(data) > 0.10);
    assert.ok(layout.walkway(data) >= 0.55);
});

test("o armario espelhado comeca no frontao e cabe abaixo do teto", () => {
    const doors = layout.mirrorDoors(data);
    assert.strictEqual(doors.length, 3);
    close(doors[0].y0, data.counter.top + data.counter.backsplash);
    assert.ok(doors[0].y1 < data.bounds.height);
    close(doors[2].u1, data.counter.length);
});

test("o espelho fica acima das torneiras, sem a porta bater nelas", () => {
    const bottom = layout.mirrorDoors(data)[0].y0;
    assert.ok(bottom >= data.counter.top + data.faucet.height + 0.08);
});
