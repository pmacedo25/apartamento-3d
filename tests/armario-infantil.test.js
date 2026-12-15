const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/kids-closet.js");
const layout = require("../src/scene/closet-layout.js");

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("o guarda-roupa infantil fecha o nicho", () => {
    const list = layout.sections(data);
    close(list[list.length - 1].u1, layout.length(data));
    assert.strictEqual(layout.leaves(data).length, 4);
});

test("o interior vai do rodape ao alto sem partes fora do lugar", () => {
    data.sections.forEach(({ name, parts }) => {
        close(parts.reduce((sum, p) => sum + (p.to - p.from) * (p.top - p.bottom), 0), data.top - data.plinth);
        parts.forEach(p => (p.shelves || []).concat(p.rods || [])
            .forEach(y => assert.ok(y > p.bottom && y < p.top, `${name} ${y}`)));
    });
});

const [drawersSide, hangingSide] = data.sections.map(section => section.parts);
const height = part => part.top - part.bottom;

test("uma metade tem 4 gavetas e 4 nichos iguais sob o maleiro", () => {
    const [drawers, niches] = drawersSide;
    assert.strictEqual(drawers.drawers, 4);
    const edges = [niches.bottom - data.board, ...niches.shelves, niches.top - data.board];
    const clear = edges.slice(1).map((y, i) => y - edges[i] - data.board);
    assert.strictEqual(clear.length, 4);
    clear.forEach(height => assert.ok(Math.abs(height - clear[0]) < 0.002, `${height}`));
});

test("a outra metade tem 2 cabideiros e fecha na mesma linha do ultimo nicho", () => {
    assert.strictEqual(hangingSide.flatMap(part => part.rods || []).length, 2);
    assert.strictEqual(hangingSide[hangingSide.length - 1].bottom, drawersSide[drawersSide.length - 1].bottom);
});

test("a crianca alcanca as gavetas, o cabideiro baixo e o puxador", () => {
    assert.ok(drawersSide[0].top <= data.childReach);
    assert.ok(hangingSide[0].rods[0] <= data.childReach);
    assert.ok(data.handle.top <= data.childReach);
});
