// Cozinha: armarios da parede e bancada da passagem.
const data = require("../../../data/kitchen.js");
const layout = require("../../../src/scene/kitchen-layout.js");
const { rect, text, cm, clearSpace, stack, chain } = require("../model.js");

const GAP = 0.004;
const GRIP = 0.025;       // cava no alto de cada porta (kitchen-build.js)
const DOOR_FRONT = 0.02;  // espaco da porta a frente da caixa

const clearDepth = depth => depth - DOOR_FRONT - data.back;

function inside(x0, x1, zone, label) {
    const t = data.board;
    const { bases } = layout.shelves(zone, t);
    const spaces = stack(zone.y0 + t, zone.y1 - t, bases, t);
    return [rect(x0, x1, zone.y0, zone.y1, "wood"),
        ...spaces.flatMap(space => clearSpace(x0 + t, x1 - t, space.y0, space.y1, label))];
}

function doorFronts(column, zone, fill) {
    return layout.doorLeaves(column, zone).flatMap(leaf => [
        rect(leaf.x0 + GAP / 2, leaf.x1 - GAP / 2, leaf.y0, leaf.y1, "gap"),
        rect(leaf.x0 + GAP / 2, leaf.x1 - GAP / 2, leaf.y0 + GAP, leaf.y1 - GRIP, fill),
        text((leaf.x0 + leaf.x1) / 2, (leaf.y0 + leaf.y1) / 2,
            ["porta", cm(leaf.x1 - leaf.x0 - GAP) + " x " + cm(leaf.y1 - leaf.y0 - GRIP - GAP)])
    ]);
}

function drawerStack(x0, x1, zone, open) {
    const height = (zone.y1 - zone.y0) / zone.count;
    return Array.from({ length: zone.count }, (_, i) => {
        const y0 = zone.y0 + i * height;
        if (open) return [rect(x0, x1, y0, y0 + height, "wood"),
            ...clearSpace(x0 + data.board, x1 - data.board, y0 + data.board / 2, y0 + height - data.board / 2)];
        return [rect(x0 + GAP, x1 - GAP, y0 + GAP, y0 + height, "gap"), rect(x0 + GAP, x1 - GAP, y0 + GAP, y0 + height - 0.02, "wood"),
            text((x0 + x1) / 2, y0 + height / 2, ["gaveta", cm(x1 - x0 - 2 * GAP) + " x " + cm(height - 0.02 - GAP)])];
    }).flat();
}

function zoneItems(column, zone, open) {
    const x0 = column.x0 + zone.dx;
    const x1 = x0 + zone.width;
    const middle = (x0 + x1) / 2;
    const center = (zone.y0 + zone.y1) / 2;
    const appliance = (name, fill) => [rect(x0, x1, zone.y0, zone.y1, fill),
        text(middle, center, [name, cm(zone.width) + " x " + cm(zone.y1 - zone.y0)], { light: fill === "dark" })];
    const counterMark = name => [rect(x0, x1, data.counter.height, data.counter.height + 0.012, "dark"),
        text(middle, data.counter.height + 0.14, [name + " " + cm(zone.width)])];
    switch (zone.type) {
    case "doors": return open ? inside(x0, x1, zone) : doorFronts(column, zone, zone.y0 >= 1.5 ? "cream" : "wood");
    case "drawers": return drawerStack(x0, x1, zone, open);
    case "niche": return inside(x0, x1, zone, "nicho");
    case "panel": return [rect(x0, x1, zone.y0, zone.y1, "wood"), text(middle, center, [cm(zone.width)])];
    // Fechamentos fixos de madeira abaixo e acima do forno.
    case "oven": return [rect(x0, x1, data.toeKick, zone.y0, "wood"),
        rect(x0, x1, zone.y1, data.counter.height - data.counter.thickness, "wood"), ...appliance("forno", "dark")];
    case "dishwasher": return appliance("lava-louças", "appliance");
    case "fridge": return appliance("geladeira", "dark");
    case "hood": return [rect(x0 + 0.05, x1 - 0.05, zone.y0, zone.y0 + 0.08, "appliance"),
        rect(middle - 0.16, middle + 0.16, zone.y0 + 0.08, zone.y1, "appliance"), text(middle, center, ["coifa"])];
    case "cooktop": return counterMark("cooktop");
    default: return counterMark("cuba");
    }
}

function wallView(open) {
    const columns = layout.columns(data);
    const run = columns.slice(0, data.run.length);
    const end = run[run.length - 1].x1;
    const { height, thickness } = data.counter;
    return {
        items: [
            rect(0, end, height, 1.45, "white"),
            rect(0, end, 0, data.toeKick, "stone"),
            rect(0, end, height - thickness, height, "stone"),
            ...columns.flatMap(column => column.zones.flatMap(zone => zoneItems(column, zone, open)))
        ],
        chainsX: [chain(columns.flatMap(c => [c.x0, c.x1])), [0, data.wall.width]],
        chainsY: {
            left: [chain([0, data.toeKick, height - thickness, height, 1.45, 1.70, 2.60, data.ceilingHeight]), [0, data.ceilingHeight]],
            right: [[0, 1.95, 2.60]]
        }
    };
}

const island = data.island;
const islandDepth = island.width - island.overhang;
const underside = island.height - island.thickness;
const islandLength = island.length - island.thickness;

// Bancada da passagem vista do lado da cozinha: a lateral de pedra fica a esquerda.
function islandView(open) {
    const columns = layout.islandColumns(island);
    const t = data.board;
    const items = [
        rect(0, islandLength, 0, island.toeKick, "stone"),
        rect(-island.thickness, islandLength, underside, island.height, "stone"),
        rect(-island.thickness, 0, 0, island.height, "stone")
    ];
    columns.forEach(column => column.zones.forEach(zone => {
        const x0 = column.x0 + zone.dx;
        const x1 = x0 + zone.width;
        if (zone.type === "doors") items.push(...(open ? inside(x0, x1, zone) : doorFronts(column, zone, "wood")));
        else if (zone.type === "drawers") items.push(...drawerStack(x0, x1, zone, open));
        else items.push(rect(x0, x1, zone.y0, zone.y1, "wood"), ...clearSpace(x0 + t, x1 - t, zone.y0 + t, zone.y1 - t, "nicho micro-ondas"));
    }));
    return {
        items,
        chainsX: [chain([-island.thickness, 0].concat(columns.flatMap(c => [c.x0, c.x1]))), chain([-island.thickness, islandLength])],
        chainsY: {
            left: [chain([0, island.toeKick, underside, island.height])],
            right: [chain([0, island.toeKick, underside - island.microwaveModule.nicheHeight, underside, island.height])]
        }
    };
}

const { x, z } = island.placement;
const sink = data.run.find(c => c.id === "sink").zones.find(z => z.type === "sink");
const upper = data.run[1].zones.find(zone => zone.type === "doors");
const wallPlan = [[3.96, 0.19], [9.05, 0.19], [9.05, 2.09]];
const runEnd = 3.96 + data.run.reduce((sum, c) => sum + c.width, 0);

module.exports = [
    {
        file: "01-cozinha-armarios",
        title: "Cozinha — armários da parede",
        room: "Cozinha",
        wall: data.wall.width,
        plan: {
            walls: wallPlan.concat([[3.96, 2.09]]),
            furniture: [{ x0: 3.96, x1: runEnd, z0: 0.19, z1: 0.19 + data.counter.depth }, { x0: runEnd, x1: 9.05, z0: 0.19, z1: 0.89 }]
        },
        depths: [
            ["Armários de baixo (externa)", data.counter.depth], ["Vão interno embaixo", clearDepth(data.counter.depth)],
            ["Tampo da bancada", data.counter.depth + 0.02], ["Aéreos e nichos (externa)", upper.depth],
            ["Vão interno dos aéreos", clearDepth(upper.depth)], ["Geladeira", 0.70]
        ],
        notes: [
            "Caixas em chapa de " + cm(data.board) + " cm; fundo de " + cm(data.back) + " cm. Portas de baixo em madeira, de cima em off-white.",
            "Portas com cava de " + cm(GRIP) + " cm no alto para puxar. Prateleiras de " + cm(data.board) + " cm atrás das portas: 1 nos armários de baixo, "
                + data.run[1].zones.find(z => z.type === "doors" && z.y0 > 1.5).shelves + " nos aéreos e 1 sobre a geladeira; nenhuma sob a cuba da pia.",
            "Cuba de sobrepor " + cm(sink.width) + " x " + cm(sink.depth) + " cm (bojo " + cm(sink.bowl.width) + " x " + cm(sink.bowl.depth) + " x "
                + cm(sink.bowl.height) + " cm), recuada " + cm(sink.setback) + " cm do fundo. Recorte no tampo; o armário sob a cuba fica sem tampo de caixa, só travessas.",
            "Forno, cooktop, coifa, lava-louças e geladeira: conferir o manual de cada produto antes de cortar.",
            "Passagem entre o tampo e a bancada solta: " + cm(z - 0.19 - data.counter.depth - 0.02) + " cm."
        ],
        views: [{ name: "Fechado (vista de frente)", ...wallView(false) }, { name: "Aberto (medidas internas)", ...wallView(true) }]
    },
    {
        file: "02-cozinha-bancada-da-passagem",
        title: "Cozinha — bancada da passagem (vista do lado da cozinha)",
        room: "Cozinha, divisa com a sala",
        wall: island.length,
        plan: {
            walls: wallPlan.concat([[x + island.length, 2.09], [x + island.length, z + island.width], [x, z + island.width], [x, 2.09], [3.96, 2.09]]),
            furniture: [{ x0: x, x1: x + island.length, z0: z, z1: z + island.width }]
        },
        depths: [
            ["Tampo (com balanço)", island.width], ["Balanço das banquetas (lado da sala)", island.overhang],
            ["Armários (externa)", islandDepth], ["Vão interno", clearDepth(islandDepth)]
        ],
        notes: [
            "Peça solta, do chão ao tampo (" + cm(island.height) + " cm): não encosta no teto.",
            "Tampo e lateral da ponta em pedra de " + cm(island.thickness) + " cm; caixas em chapa de " + cm(data.board) + " cm.",
            "Painel de madeira fecha as costas, no lado da sala. " + island.doorShelves + " prateleira de " + cm(data.board) + " cm atrás de cada par de portas.",
            "Micro-ondas considerado: " + cm(island.microwave.width) + " x " + cm(island.microwave.height) + " x "
                + cm(island.microwave.depth) + " cm (conferir o modelo)."
        ],
        views: [{ name: "Fechado (vista de frente)", ...islandView(false) }, { name: "Aberto (medidas internas)", ...islandView(true) }]
    }
];
