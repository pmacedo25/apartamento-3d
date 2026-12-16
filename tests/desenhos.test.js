const test = require("node:test");
const assert = require("node:assert");
const furniture = require("../tools/desenhos/index.js");
const config = require("../data/drawings.js");
const { fit } = require("../tools/desenhos/folha.js");
const { stack } = require("../tools/desenhos/model.js");

const views = furniture.flatMap(item => item.views.map(view => ({ view, name: item.file + " / " + view.name })));

test("um arquivo por movel, sem nome repetido", () => {
    assert.strictEqual(new Set(furniture.map(item => item.file)).size, furniture.length);
});

test("toda peca e todo vao tem tamanho positivo e nada passa do teto", () => {
    views.forEach(({ view, name }) => view.items.forEach(part => {
        if (part.type === "rect") {
            assert.ok(part.x1 > part.x0 && part.y1 > part.y0, name);
            assert.ok(part.y0 >= -0.001 && part.y1 <= config.ceiling + 0.001, name);
        } else if (part.clear) {
            assert.ok(part.clear.width > 0.05 && part.clear.height > 0.05, name);
        }
    }));
});

test("cada vista cabe na folha em uma escala padrao", () => {
    views.forEach(({ view, name }) => {
        const { box, scale } = fit(view);
        assert.ok((box.x1 - box.x0) * 1000 / scale < config.drawing.width, name);
        assert.ok((box.y1 - box.y0) * 1000 / scale < config.drawing.height, name);
    });
});

test("os vaos entre prateleiras descontam a espessura de cada uma", () => {
    const [low, high] = stack(0, 1, [0.4], 0.02);
    assert.deepStrictEqual([low.y0, low.y1, high.y1], [0, 0.4, 1]);
    assert.ok(Math.abs(high.y0 - 0.42) < 1e-9);
});

test("no banho 2 (parede oeste) as gavetas ficam do lado do vaso, a esquerda de quem olha", () => {
    const bath = furniture.find(item => item.file === "07-banho-2-gabinete");
    const drawer = bath.views[0].items.find(part => part.type === "text" && part.lines[0] === "gaveta");
    assert.ok(drawer.x < 0.405);
});

test("os gabinetes dos banhos 1 e 2 sao pecas espelhadas", () => {
    const drawerAt = file => furniture.find(item => item.file === file).views[0].items
        .find(part => part.type === "text" && part.lines[0] === "gaveta").x;
    assert.ok(Math.abs(drawerAt("06-banho-1-gabinete") + drawerAt("07-banho-2-gabinete") - 0.81) < 1e-9);
});
