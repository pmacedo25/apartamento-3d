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

test("geladeira tem 85 cm de largura e 195 cm de altura", () => {
    const fridge = data.fridge.zones.find(z => z.type === "fridge");
    assert.strictEqual(fridge.width, 0.85);
    assert.strictEqual(fridge.y1 - fridge.y0, 1.95);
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

test("a lista de medidas traz cada peca dentro da parede", () => {
    const parts = layout.parts(data);
    const count = name => parts.filter(p => p.name === name).length;
    assert.strictEqual(count("gaveta"), 4);
    assert.strictEqual(count("porta"), 16);
    for (const part of parts) {
        assert.ok(part.x0 >= -1e-9 && part.x1 <= data.wall.width + 1e-9, part.name);
        assert.ok(part.y1 <= data.wall.height + 1e-9, part.name);
    }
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

test("tudo acima da bancada tem 40 cm de profundidade", () => {
    const upper = allColumns.flatMap(c => c.zones).filter(z => z.depth !== undefined && z.y0 >= data.counter.height && z.type !== "fridge");
    assert.ok(upper.length > 0);
    assert.ok(upper.every(z => z.depth === 0.4));
});

test("a bancada da passagem tem 230 x 70 cm, recuo de 30 cm e armarios de duas portas", () => {
    const { island } = data;
    assert.deepStrictEqual([island.length, island.width, island.overhang], [2.3, 0.7, 0.3]);
    const columns = layout.islandColumns(island);
    for (const column of columns.slice(0, island.doorModules)) {
        const [zone] = column.zones;
        assert.strictEqual(layout.doorLeaves(column, zone).length, 2);
        assert.ok(zone.width / zone.leaves <= 0.6);
    }
    assert.ok(Math.abs(columns.at(-1).x1 + island.thickness - island.length) < 1e-9);
});

test("sobra passagem em volta da bancada", () => {
    const { island, counter, placement } = data;
    const walkway = island.placement.z - (placement.z + counter.depth + 0.02);
    const passage = 9.085 - (island.placement.x + island.length);
    assert.ok(walkway >= 0.9, "entre as bancadas: " + walkway);
    assert.ok(passage >= 0.8, "ate a parede do lavabo: " + passage);
});

test("toda porta abre para o lado e nao passa de 60 cm", () => {
    for (const leaf of leaves) {
        assert.ok(leaf.hinge === "left" || leaf.hinge === "right");
        assert.ok(leaf.x1 - leaf.x0 <= 0.6 + 1e-9);
    }
});

test("sobre a geladeira ha duas portas", () => {
    const zone = data.fridge.zones.find(z => z.type === "doors");
    assert.strictEqual(layout.doorLeaves(data.fridge, Object.assign({ x0: 0 }, zone)).length, 2);
});

test("sob a bancada as portas e gavetas param no tampo", () => {
    const underside = data.counter.height - data.counter.thickness;
    for (const zone of data.run.flatMap(c => c.zones)) {
        if (zone.y0 !== undefined && zone.y0 < data.counter.height) assert.ok(zone.y1 <= underside + 1e-9);
    }
});

test("portas de cima e de baixo seguem a mesma largura e alinhamento", () => {
    const edges = lower => allColumns.filter(c => c.id !== "fridge").flatMap(c => c.zones
        .filter(z => z.type === "doors" && (z.y0 < data.counter.height) === lower)
        .flatMap(z => layout.doorLeaves(c, z))
        .map(l => l.x0.toFixed(4) + "-" + l.x1.toFixed(4)));
    const upper = edges(false);
    const base = edges(true);
    assert.strictEqual(upper.length, 8);
    assert.strictEqual(base.length, 6);
    assert.deepStrictEqual(base, upper.slice(2));
});

test("o micro-ondas fica num nicho de 60 cm livres no armario do canto da parede", () => {
    const { island, board } = data;
    const column = layout.islandColumns(island).at(-1);
    const niche = column.zones.find(z => z.type === "niche");
    const oven = layout.islandMicrowave(data);
    assert.ok(Math.abs(column.x1 + island.thickness - island.length) < 1e-9);
    assert.ok(niche.width - 2 * board >= 0.6 - 1e-9);
    assert.ok(oven.x0 >= column.x0 + board && oven.x1 <= column.x1 - board);
    assert.ok(oven.y0 >= niche.y0 + board - 1e-9 && oven.y1 <= niche.y1 - board);
    assert.ok(oven.z0 >= board - 1e-9 && oven.z1 <= niche.depth + 1e-9);
});

test("embaixo do micro-ondas ha duas gavetas ate o nicho", () => {
    const zones = layout.islandColumns(data.island).at(-1).zones;
    const [drawers, niche] = ["drawers", "niche"].map(type => zones.find(z => z.type === type));
    assert.strictEqual(drawers.count, 2);
    assert.strictEqual(drawers.y0, data.island.toeKick);
    assert.strictEqual(drawers.y1, niche.y0);
    assert.ok(!zones.some(z => z.type === "doors"));
});

test("prateleiras atras das portas, exceto sob a cuba da pia", () => {
    const withDoors = allColumns.flatMap(c => c.zones.filter(z => z.type === "doors").map(z => ({ c, z })));
    withDoors.forEach(({ c, z }) => {
        const underSink = c.id === "sink" && z.y0 < data.counter.height;
        assert.strictEqual(!!z.shelves, !underSink, c.id + " " + z.y0);
    });
});

test("prateleiras dividem o vao em partes iguais e cabem na caixa", () => {
    const zone = data.run[1].zones.find(z => z.type === "doors" && z.y0 > 1.5);
    const { bases, gap } = layout.shelves(zone, data.board);
    assert.strictEqual(bases.length, zone.shelves);
    const total = bases.length * data.board + (bases.length + 1) * gap + 2 * data.board;
    assert.ok(Math.abs(total - (zone.y1 - zone.y0)) < 1e-9);
    assert.ok(gap > 0.2);
});
