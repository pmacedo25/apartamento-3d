const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/master-closet.js");
const layout = require("../src/scene/closet-layout.js");

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
const wardrobes = data.sections.filter(section => section.type === "wardrobe");

test("os trechos fecham a parede inteira", () => {
    const list = layout.sections(data);
    close(list[list.length - 1].u1, layout.length(data));
});

test("as folhas tem 60 cm e cobrem os trechos com porta", () => {
    const leaves = layout.leaves(data);
    assert.strictEqual(leaves.length, 8);
    leaves.forEach(leaf => close(leaf.u1 - leaf.u0, 0.60));
});

test("o interior vai do rodape ao alto sem partes fora do lugar", () => {
    wardrobes.forEach(({ name, parts }) => {
        const covered = parts.reduce((sum, p) => sum + (p.to - p.from) * (p.top - p.bottom), 0);
        close(covered, data.top - data.plinth);
        parts.forEach(p => (p.shelves || []).concat(p.rods || [])
            .forEach(y => assert.ok(y > p.bottom && y < p.top, `${name} ${y}`)));
    });
});

test("o armario nao pega na porta da suite e deixa passagem no closet", () => {
    assert.ok(layout.entryClearance(data) > 0);
    assert.ok(layout.passage(data) >= 0.80);
});

test("espelho e puxador cabem onde estao", () => {
    const { bench, handle } = data;
    assert.ok(bench.mirror.width < bench.desk.width);
    assert.ok(bench.mirror.bottom > bench.height);
    assert.ok(bench.desk.width < data.sections[0].width);
    assert.ok(handle.top > data.plinth && handle.top < data.top);
});
