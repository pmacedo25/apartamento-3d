const test = require("node:test");
const assert = require("node:assert");
const grain = require("../src/scene/wood-grain.js");

const TILE = { width: 0.6, length: 1.2 };

test("a textura acompanha as medidas reais da peca", () => {
    // Porta em pe: 0,45 m de largura atravessam os veios, 0,70 m seguem ao longo.
    assert.deepStrictEqual(grain.map(1, 1, [0.45, 0.70], TILE), [0.45 / TILE.width, 0.70 / TILE.length]);
    // Peca duas vezes mais larga mostra o dobro de veios, sem esticar.
    assert.strictEqual(grain.map(1, 0, [0.30, 0.70], TILE)[0] * 2, grain.map(1, 0, [0.60, 0.70], TILE)[0]);
});

test("os veios correm no sentido do lado mais comprido", () => {
    // Prateleira deitada: ao andar no comprimento (u), a coordenada que atravessa os veios nao muda.
    const start = grain.map(0, 0.5, [2.4, 0.3], TILE);
    const end = grain.map(1, 0.5, [2.4, 0.3], TILE);
    assert.strictEqual(start[0], end[0]);
    assert.notStrictEqual(start[1], end[1]);
});

test("as faces da caixa usam as medidas certas", () => {
    const [px, , py, , pz] = grain.faceSizes({ width: 3, height: 2, depth: 1 });
    assert.deepStrictEqual([px, py, pz], [[1, 2], [3, 1], [3, 2]]);
});
