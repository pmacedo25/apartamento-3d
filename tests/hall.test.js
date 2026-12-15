const test = require("node:test");
const assert = require("node:assert");
const data = require("../data/hall.js");
const layout = require("../src/scene/hall-layout.js");

test("o espelho cabe na parede do hall, centralizado", () => {
    const at = layout.mirror(data);
    assert.ok(at.x0 > data.wall.x0 && at.x1 < data.wall.x1);
    assert.ok(at.y0 > 0 && at.y1 < data.wall.height);
    assert.ok(Math.abs((at.x0 - data.wall.x0) - (data.wall.x1 - at.x1)) < 1e-9);
    assert.ok(Math.abs(at.y0 - (data.wall.height - at.y1)) < 1e-9);
});

test("a sapateira fica no canto e deixa a porta de entrada abrir", () => {
    global.window = { APARTMENT_GEOMETRY: {} };
    require("../data/walls.js");
    const wall = id => global.window.APARTMENT_GEOMETRY.walls.find(w => w.id === id);
    const [north, west] = [wall("north_hall"), wall("lavabo_hall")];
    delete global.window;
    const at = layout.bench(data);
    assert.ok(Math.abs(at.x0 - (west.x1 + west.thick / 2)) < 1e-9);
    assert.ok(Math.abs(at.z0 - (north.z1 + north.thick / 2)) < 0.01);
    assert.ok(at.z1 <= west.z2);
    // Dobradica no fim do vao; o giro tem o raio da largura da porta.
    const door = north.openings[0];
    const hinge = north.x1 + door.start + door.width;
    assert.ok(hinge - at.x1 > door.width);
    assert.ok(data.wall.x1 - at.x1 >= 0.90);
});

test("os ganchos e o casaco ficam acima da sapateira", () => {
    const at = layout.bench(data);
    const widest = rings => Math.max(...rings.map(r => (r.x || 0) + r.w));
    const half = Math.max(widest(data.coat.body), widest(data.coat.sleeve));
    assert.strictEqual(data.hooks.x, at.x0);
    data.hooks.z.forEach(z => assert.ok(z > at.z0 && z < at.z1));
    const coat = data.hooks.z[data.coat.hook];
    assert.ok(coat - half > at.z0 && coat + half < at.z1);
    const hem = data.hooks.height + data.coat.body[data.coat.body.length - 1].y;
    assert.ok(hem > at.height);
});

test("o tecido do casaco nao atravessa a parede, mesmo nas dobras", () => {
    for (let y = 0.02; y >= -0.98; y -= 0.05) {
        const ring = layout.slice(data.coat.body, y);
        for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
            assert.ok(layout.coatPoint(data.coat, ring, angle).z > 0);
        }
    }
});

test("a planta fica no canto sem encostar nas paredes e no espelho", () => {
    const { plant, wall } = data;
    const tips = layout.leaves(plant).map(leaf => ({
        x: leaf.x + Math.cos(leaf.angle) * leaf.lean, z: leaf.z + Math.sin(leaf.angle) * leaf.lean
    }));
    const half = leaf => leaf.width / 2;
    layout.leaves(plant).forEach((leaf, i) => {
        assert.ok(tips[i].x + half(leaf) * 0.5 < wall.x1 && tips[i].z < wall.z);
    });
    assert.ok(plant.x - plant.pot.radius > layout.mirror(data).x1);
});

test("as folhas sao deterministicas", () => {
    assert.deepStrictEqual(layout.leaves(data.plant), layout.leaves(data.plant));
});

