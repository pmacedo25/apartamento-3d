// Sala: movel da TV.
const data = require("../../../data/living.js");
const room = require("../../../data/living-room.js");
const layout = require("../../../src/scene/living-layout.js");
const { rect, text, cm, clearSpace, chain } = require("../model.js");

const GAP = 0.004;
const BACK = 0.012;  // fundo do armario (living-build.js)
const cabinet = data.cabinet;
const t = cabinet.board;

// Laterais, paineis e prateleiras sobre a parede.
function frame() {
    const items = layout.uprights(data).concat(layout.sides(data)).map(p => rect(p.x0, p.x1, p.y0, p.y1, "wood"));
    return items.concat(data.shelves.map(s => rect(s.x0, s.x1, s.y - data.board, s.y, "wood")));
}

// Vaos livres entre as prateleiras: faixa de cima, repartida pelos paineis, e o nicho estreito.
function shelfSpaces() {
    const { board, wall, shelves, uprights } = data;
    const [main, ...narrow] = shelves;
    const [left, right] = uprights;
    const top = [[board, left.x], [left.x + board, right.x], [right.x + board, wall.width - board]]
        .flatMap(([x0, x1]) => clearSpace(x0, x1, main.y, wall.height));
    const floors = [cabinet.y1].concat(narrow.map(s => s.y).sort((a, b) => a - b));
    const ceilings = narrow.map(s => s.y - board).sort((a, b) => a - b).concat(main.y - board);
    return top.concat(floors.flatMap((y0, i) => clearSpace(narrow[0].x0, wall.width - board, y0, ceilings[i])));
}

function closed() {
    const tv = layout.tvBox(data);
    const items = frame();
    items.push(rect(tv.x0, tv.x1, tv.y0, tv.y1, "dark"), text((tv.x0 + tv.x1) / 2, (tv.y0 + tv.y1) / 2,
        ["TV " + data.tv.inches + "\"", cm(data.tv.width) + " x " + cm(data.tv.height)], { light: true }));
    items.push(rect(cabinet.x0, cabinet.x1, cabinet.y0, cabinet.y1, "wood"));
    layout.doors(data).forEach(d => items.push(rect(d.x0 + GAP / 2, d.x1 - GAP / 2, d.y0, d.y1, "wood"),
        text((d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2, ["porta", cm(d.x1 - d.x0 - GAP) + " x " + cm(d.y1 - d.y0)])));
    layout.drawers(data).forEach(d => items.push(rect(d.x0 + GAP, d.x1 - GAP, d.y0 + GAP, d.y1 - GAP, "wood"),
        text((d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2, ["gaveta " + cm(d.x1 - d.x0 - 2 * GAP) + " x " + cm(d.y1 - d.y0 - 2 * GAP)])));
    layout.openNiches(data).forEach(n => items.push(...clearSpace(n.clear.x0, n.clear.x1, n.y0, n.y1, "receiver")));
    const speaker = layout.niche(data);
    items.push(...clearSpace(speaker.clear.x0, speaker.clear.x1, speaker.y0 + t, speaker.y1 - t, "caixa de som"));
    return items;
}

function opened() {
    const items = frame().concat(shelfSpaces(), rect(cabinet.x0, cabinet.x1, cabinet.y0, cabinet.y1, "wood"));
    const walls = layout.dividers(data);
    const drawers = layout.drawers(data);
    walls.slice(0, -1).forEach((x, i) => {
        const x0 = x + t;
        const x1 = walls[i + 1];
        const middle = (x0 + x1) / 2;
        if (!drawers.some(d => d.x0 < middle && d.x1 > middle)) {
            return items.push(...clearSpace(x0, x1, cabinet.y0 + t, cabinet.y1 - t));
        }
        const split = layout.split(data);
        items.push(...clearSpace(x0, x1, cabinet.y0 + t, split - t / 2, "gaveta"),
            ...clearSpace(x0, x1, split + t / 2, cabinet.y1 - t, "receiver"));
    });
    return items;
}

const widths = chain(layout.widthChain(data));
const { x, z } = data.placement;
const { bounds } = room;

module.exports = [{
    file: "03-sala-movel-da-tv",
    title: "Sala — móvel da TV",
    room: "Sala de estar",
    wall: data.wall.width,
    plan: {
        walls: [[bounds.x0, bounds.z0], [bounds.x1, bounds.z0], [bounds.x1, bounds.z1], [bounds.x0, bounds.z1]],
        furniture: [{ x0: x - cabinet.depth, x1: x, z0: z, z1: z + data.wall.width }]
    },
    depths: [
        ["Armário suspenso", cabinet.depth], ["Vão interno do armário", cabinet.depth - t - BACK],
        ["Laterais (piso ao teto)", data.sidePanels.depth], ["Prateleira principal", data.shelves[0].depth],
        ["Prateleiras do nicho estreito", data.shelves[1].depth], ["Painel vertical direito", data.uprights[1].depth]
    ],
    notes: [
        "Prateleiras, painéis e laterais em " + cm(data.board) + " cm; armário em chapa de " + cm(t) + " cm, fundo de " + cm(BACK) + " cm.",
        "Armário suspenso, com a base a " + cm(cabinet.y0) + " cm do chão. Fita de LED sob a prateleira principal.",
        "Receiver considerado: " + cm(cabinet.receiver.width) + " x " + cm(cabinet.receiver.height) + " x " + cm(cabinet.receiver.depth)
            + " cm. O fundo livre (" + cm(cabinet.depth - t - BACK) + " cm) não deixa folga para cabos: confirmar o aparelho e recortar o fundo.",
        "Vãos atrás das portas sem prateleira interna."
    ],
    views: [
        {
            name: "Fechado (vista de frente)", items: closed(), chainsX: [widths, [0, data.wall.width]],
            chainsY: {
                left: [chain([0, cabinet.y0, cabinet.y1, data.tv.bottom, 2.25, 2.70]), [0, 2.70]],
                right: [chain([0, cabinet.y1, 1.12, 1.60, 2.25, 2.70])]
            }
        },
        {
            name: "Aberto (medidas internas)", items: opened(),
            chainsX: [chain(layout.dividers(data).concat(cabinet.x1)), chain([cabinet.x0, cabinet.x1])],
            chainsY: {
                left: [chain([0, cabinet.y0, cabinet.y0 + t, cabinet.y1 - t, cabinet.y1, 2.25, 2.70]), [0, 2.70]],
                right: [chain([0, cabinet.y1, 1.12, 1.60, 2.25, 2.70])]
            }
        }
    ]
}];
