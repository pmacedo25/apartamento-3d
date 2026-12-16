// Primitivas de um desenho frontal (metros; x da esquerda para a direita, y do piso para cima).
const rect = (x0, x1, y0, y1, fill) => ({ type: "rect", x0, x1, y0, y1, fill });
const text = (x, y, lines, extra) => Object.assign({ type: "text", x, y, lines }, extra);

// Centimetros com virgula, sem casa decimal sobrando.
const cm = meters => String(Math.round(meters * 1000) / 10).replace(".", ",");

// Vao livre: fundo claro com largura e altura escritas no meio.
function clearSpace(x0, x1, y0, y1, label) {
    const lines = (label ? [label] : []).concat("L " + cm(x1 - x0), "A " + cm(y1 - y0));
    return [rect(x0, x1, y0, y1, "inside"),
        text((x0 + x1) / 2, (y0 + y1) / 2, lines, { clear: { width: x1 - x0, height: y1 - y0 } })];
}

// Vaos de baixo para cima entre prateleiras (cada valor de "shelves" e a face de baixo de uma).
function stack(y0, y1, shelves, board) {
    const floors = [y0].concat(shelves.map(y => y + board));
    const ceilings = shelves.concat(y1);
    return floors.map((from, i) => ({ y0: from, y1: ceilings[i] }));
}

// Pontos de uma cadeia de cotas: em ordem e sem repeticao.
const chain = points => Array.from(new Set(points.map(p => Math.round(p * 1000) / 1000))).sort((a, b) => a - b);

module.exports = { rect, text, cm, clearSpace, stack, chain };
