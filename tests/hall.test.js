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
