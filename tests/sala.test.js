const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/living.js");
const layout = require("../src/scene/living-layout.js");

const overlaps = (a, b) => a.x0 < b.x1 - 1e-9 && b.x0 < a.x1 - 1e-9 && a.y0 < b.y1 - 1e-9 && b.y0 < a.y1 - 1e-9;

test("todas as pecas cabem na parede", () => {
    for (const part of layout.parts(data)) {
        assert.ok(part.x0 >= -1e-9 && part.x1 <= data.wall.width + 1e-9, part.name);
        assert.ok(part.y0 >= 0 && part.y1 <= data.wall.height + 1e-9, part.name);
    }
});

test("o armario tem portas iguais, entre 35 e 45 cm", () => {
    const widths = layout.doors(data).map(leaf => leaf.x1 - leaf.x0);
    assert.strictEqual(widths.length, data.cabinet.doorCount);
    assert.ok(widths.every(w => w >= 0.35 - 1e-9 && w <= 0.45 && Math.abs(w - widths[0]) < 1e-9));
});

test("a TV nao encosta em montante, prateleira ou armario", () => {
    const tv = layout.tvBox(data);
    for (const part of layout.parts(data)) assert.ok(!overlaps(tv, part), part.name);
});

test("o armario vai de uma lateral a outra", () => {
    const [left, right] = layout.sides(data);
    assert.ok(Math.abs(data.cabinet.x0 - left.x1) < 1e-9);
    assert.ok(Math.abs(data.cabinet.x1 - right.x0) < 1e-9);
});

test("a TV fica na altura de quem assiste sentado, acima do armario", () => {
    const tv = layout.tvBox(data);
    assert.ok((tv.y0 + tv.y1) / 2 <= data.seatedViewHeight);
    assert.ok(tv.y0 > data.cabinet.y1);
});

test("a TV fica centralizada na largura da parede", () => {
    const tv = layout.tvBox(data);
    assert.ok(Math.abs((tv.x0 + tv.x1) / 2 - data.wall.width / 2) < 1e-9);
});

test("a caixa de som cabe no nicho com a folga de seguranca", () => {
    const { clear } = layout.niche(data);
    const { speaker, margin } = data.cabinet.niche;
    assert.ok(clear.width >= speaker.width + 2 * margin);
    assert.ok(clear.height >= speaker.height + margin);
    assert.ok(speaker.depth <= data.cabinet.depth);
});

test("as portas terminam onde o nicho comeca", () => {
    assert.ok(Math.abs(layout.doors(data).at(-1).x1 - layout.niche(data).x0) < 1e-9);
});

test("prateleiras, paineis e laterais tem 3 cm de espessura", () => {
    for (const part of layout.parts(data)) {
        if (part.name === "prateleira") assert.ok(Math.abs(part.y1 - part.y0 - 0.03) < 1e-9);
        if (part.name === "lateral" || part.name === "painel vertical") assert.ok(Math.abs(part.x1 - part.x0 - 0.03) < 1e-9);
    }
});

test("um unico vao tem nicho em cima e gaveta embaixo, na largura do modulo", () => {
    const doors = layout.doors(data);
    const drawers = layout.drawers(data);
    const niches = layout.openNiches(data);
    assert.deepStrictEqual([drawers.length, niches.length, doors.length], [1, 1, 6]);
    assert.ok(Math.abs((drawers[0].x1 - drawers[0].x0) - data.cabinet.moduleWidth) < 1e-9);
    assert.ok(drawers[0].y1 < niches[0].y0);
    assert.ok(drawers[0].y1 - drawers[0].y0 >= 0.10);
});

test("o receiver cabe no nicho com a folga de ventilacao", () => {
    const [open] = layout.openNiches(data);
    const { width, height, depth, margin } = data.cabinet.receiver;
    const { board } = data.cabinet;
    assert.ok(open.clear.width >= width + 2 * margin);
    assert.ok(open.y1 - open.y0 >= height + margin);
    assert.ok(depth <= data.cabinet.depth - 0.012);
});

test("as portas abrem em pares com as dobradicas nas bordas externas", () => {
    assert.deepStrictEqual(layout.doors(data).map(leaf => leaf.hinge), ["left", "right", "left", "right", "left", "right"]);
});

test("o vao do receiver fecha as contas: gaveta, chapa de 18 mm e nicho de 20 cm", () => {
    const [drawer] = layout.drawers(data);
    const [open] = layout.openNiches(data);
    const { y0, y1, board } = data.cabinet;
    assert.ok(Math.abs(board - 0.018) < 1e-9);
    assert.ok(Math.abs(open.y0 - drawer.y1 - board) < 1e-9);
    assert.ok(Math.abs(open.y1 - open.y0 - 0.20) < 1e-9);
    assert.ok(Math.abs(board + (drawer.y1 - drawer.y0) + board + (open.y1 - open.y0) + board - (y1 - y0)) < 1e-9);
});

test("os modulos do receiver e da caixa de som tem a mesma largura e vaos quase iguais", () => {
    const speaker = layout.niche(data);
    const [receiver] = layout.drawers(data);
    assert.ok(Math.abs((speaker.x1 - speaker.x0) - (receiver.x1 - receiver.x0)) < 1e-9);
    // No meio o vao do receiver divide as duas chapas; na ponta, a lateral entra inteira: 9 mm.
    const difference = layout.openNiches(data)[0].clear.width - speaker.clear.width;
    assert.ok(Math.abs(difference - data.cabinet.board / 2) < 1e-9);
});

test("a cota de baixo soma a largura da parede: 3 + 4 x 35 + 63 + 2 x 35 + 63 + 3", () => {
    const xs = layout.widthChain(data);
    const sizes = xs.slice(1).map((x, i) => Math.round((x - xs[i]) * 1000) / 10);
    assert.deepStrictEqual(sizes, [3, 35, 35, 35, 35, 63, 35, 35, 63, 3]);
    assert.strictEqual(xs.at(-1), data.wall.width);
});

test("o receiver fica no meio, abaixo da TV", () => {
    const [receiver] = layout.drawers(data);
    assert.ok(Math.abs((receiver.x0 + receiver.x1) / 2 - data.tv.centerX) <= 0.05);
    assert.strictEqual(layout.dividers(data).length, 6);
});

test("as divisorias de cima vao ate o teto", () => {
    assert.ok(data.uprights.every(upright => upright.y1 === data.wall.height));
});

test("a prateleira comprida fica a 45 cm do teto", () => {
    assert.ok(Math.abs(data.wall.height - data.shelves[0].y - 0.45) < 1e-9);
});

test("no tour o movel encosta na parede leste e ocupa ela toda", () => {
    global.window = { APARTMENT_GEOMETRY: {} };
    require("../data/walls.js");
    const walls = window.APARTMENT_GEOMETRY.walls;
    const wall = id => walls.find(w => w.id === id);
    const east = wall("suite1_west");
    const north = wall("hall_bath1");
    const south = wall("living_bedrooms");
    assert.ok(Math.abs(data.placement.x - (east.x1 - east.thick / 2)) < 0.006);
    assert.ok(Math.abs(data.placement.z - (north.z1 - north.thick / 2)) < 0.006);
    assert.ok(Math.abs(data.placement.z + data.wall.width - (south.z1 - south.thick / 2)) < 0.006);
    assert.strictEqual(data.wall.height, east.height);
});
