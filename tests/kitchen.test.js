// node --test tests/
const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/kitchen.js");
const layout = require("../src/scene/kitchen-layout.js");

const allColumns = layout.columns(data);
const leaves = allColumns.flatMap(c => c.zones.filter(z => z.type === "doors").flatMap(z => layout.doorLeaves(c, z)));

test("os modulos fecham a largura da parede", () => {
    assert.strictEqual(layout.leftover(data), 0);
    assert.ok(Math.abs(allColumns.at(-1).x1 - data.wall.width) < 1e-9);
});

test("sob a bancada as portas param no tampo e o vao ate o micro-ondas fica livre", () => {
    const underside = data.counter.height - data.counter.thickness;
    for (const column of data.run) {
        for (const zone of column.zones.filter(z => z.y0 !== undefined && z.y0 < data.counter.height)) {
            assert.ok(zone.y1 <= underside + 1e-9, column.id);
        }
    }
    const microwave = data.run.find(c => c.id === "microwave");
    assert.ok(microwave.zones.every(z => z.y1 <= data.counter.height || z.y0 >= 1.45));
});

test("geladeira tem 85 cm de largura e 195 cm de altura", () => {
    const fridge = data.fridge.zones.find(z => z.type === "fridge");
    assert.strictEqual(fridge.width, 0.85);
    assert.strictEqual(fridge.y1 - fridge.y0, 1.95);
});

test("so ha basculante sobre o micro-ondas", () => {
    const top = allColumns.filter(c => c.zones.some(z => z.hinge === "top")).map(c => c.id);
    assert.deepStrictEqual(top, ["microwave"]);
    for (const leaf of leaves.filter(l => l.hinge !== "top")) {
        assert.ok(leaf.hinge === "left" || leaf.hinge === "right");
        assert.ok(leaf.x1 - leaf.x0 <= 0.6 + 1e-9);
    }
});

test("o micro-ondas tem 60 cm livres", () => {
    const panel = 0.018;
    const niche = data.run.find(c => c.id === "microwave").zones.find(z => z.type === "microwave");
    assert.ok(niche.width - 2 * panel >= 0.6);
});

test("as zonas ficam dentro da coluna e da altura da marcenaria", () => {
    for (const column of allColumns) {
        for (const zone of column.zones) {
            assert.ok(zone.dx >= 0 && zone.dx + zone.width <= column.width + 1e-9, column.id);
            if (zone.y1 !== undefined) assert.ok(zone.y1 <= data.wall.height, column.id);
        }
    }
});

test("4 gavetas entre o fogao e a lava-loucas de 45 cm", () => {
    const [cooktop, dishwasher] = data.run;
    assert.strictEqual(cooktop.id, "cooktop");
    const drawers = dishwasher.zones.find(z => z.type === "drawers");
    const machine = dishwasher.zones.find(z => z.type === "dishwasher");
    assert.strictEqual(drawers.count, 4);
    assert.strictEqual(machine.width, 0.45);
    assert.strictEqual(drawers.dx + drawers.width, machine.dx);
});

test("ao lado do forno ha so fechamento fixo, sem portas", () => {
    const zones = data.run.find(c => c.id === "cooktop").zones;
    assert.ok(!zones.some(z => z.type === "doors"));
    assert.strictEqual(zones.filter(z => z.type === "panel").length, 2);
});

test("sob a bancada ha exatamente 4 portas de 45 cm", () => {
    const widths = data.run.flatMap(c => c.zones
        .filter(z => z.type === "doors" && z.y0 < data.counter.height)
        .flatMap(z => layout.doorLeaves(allColumns.find(a => a.id === c.id), z))
        .map(l => +(l.x1 - l.x0).toFixed(3)));
    assert.deepStrictEqual(widths, [0.45, 0.45, 0.45, 0.45]);
});

test("sobre a geladeira cada nicho em X cabe uma garrafa, sem porta", () => {
    assert.ok(!data.fridge.zones.some(z => z.type === "doors"));
    const zone = data.fridge.zones.find(z => z.type === "wine");
    const { slots, clearRadius } = layout.wineLattice(zone);
    assert.strictEqual(slots.length, 16);
    assert.ok(clearRadius >= zone.bottleRadius);
    const center = new Set(slots.map(s => s.x.toFixed(4) + " " + s.y.toFixed(4)));
    assert.strictEqual(center.size, slots.length);
});

test("a prateleira sobre a adega comporta livros em pe", () => {
    const [wine, plants] = ["wine", "plants"].map(type => data.fridge.zones.find(z => z.type === type));
    const boards = 2 * 0.018;
    assert.strictEqual(plants.y0, wine.y1);
    assert.strictEqual(plants.y1, data.wall.height);
    assert.ok(plants.books.every(height => height <= plants.y1 - plants.y0 - boards));
});

test("a lista de medidas traz cada peca dentro da parede", () => {
    const parts = layout.parts(data);
    const count = name => parts.filter(p => p.name === name).length;
    assert.strictEqual(count("gaveta"), 8);
    assert.strictEqual(count("porta") + count("porta basculante"), 11);
    for (const part of parts) {
        assert.ok(part.x0 >= -1e-9 && part.x1 <= data.wall.width + 1e-9, part.name);
        assert.ok(part.y1 <= data.wall.height + 1e-9, part.name);
    }
    const microwave = parts.find(p => p.name === "nicho do micro-ondas");
    assert.ok(microwave.clear.width >= 0.6);
    const total = layout.summary(data).reduce((sum, row) => sum + (row.name === "gaveta" ? row.count : 0), 0);
    assert.strictEqual(total, 8);
});

test("a marcenaria cabe na parede da cozinha da planta", () => {
    global.window = { APARTMENT_GEOMETRY: {} };
    require("../data/walls.js");
    const walls = global.window.APARTMENT_GEOMETRY.walls;
    const face = (id, sign) => { const w = walls.find(x => x.id === id); return w.x1 + sign * w.thick / 2; };
    const { x } = data.placement;
    assert.ok(x >= face("service_kitchen", 1) - 0.001);
    assert.ok(x + data.wall.width <= face("lavabo_west", -1) + 0.001);
});
