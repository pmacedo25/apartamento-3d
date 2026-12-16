// Gabinetes dos tres banheiros, vistos de frente.
const layout = require("../../../src/scene/bath-layout.js");
const { rect, text, cm, clearSpace, chain } = require("../model.js");

const GAP = 0.004;
const FRONT = 0.018;  // espessura das frentes e das caixas (bath-build.js)

// "u" corre ao longo da parede da bancada. Na parede oeste ele cresce da direita para a esquerda
// de quem olha, entao o desenho e espelhado para ficar como se ve no local.
function bathSheet(data, info) {
    const { counter, cabinet, mirror, bounds } = data;
    const length = counter.length;
    const flipped = data.wall !== "north";
    const X = u => flipped ? length - u : u;
    const span = (u0, u1) => flipped ? [length - u1, length - u0] : [u0, u1];
    const box = (u0, u1, y0, y1, fill) => rect(...span(u0, u1), y0, y1, fill);
    const under = counter.top - counter.slab;
    const y1 = under - cabinet.rail;
    const lip = cabinet.gripAll ? y1 - cabinet.grip : y1 - GAP;
    const modules = layout.modules(data);
    const plain = mirror.type === "plain";

    function top() {
        const items = [box(0, length, under, counter.top, "stone"),
            box(0, length, counter.top, counter.top + counter.backsplash, "white")];
        if (data.basins.type === "vessel") {
            layout.basins(data).forEach(b => items.push(box(b.u0, b.u1, counter.top, counter.top + data.basins.height, "white"),
                text(X(b.u0 + data.basins.width / 4), counter.top + data.basins.height / 2,
                    ["cuba", cm(data.basins.width) + " x " + cm(data.basins.depth)])));
        }
        data.basins.u.forEach(u => items.push(box(u - 0.014, u + 0.014, counter.top, counter.top + data.faucet.height, "dark")));
        return items;
    }

    function mirrorItems(open) {
        if (plain) {
            const m = layout.plainMirror(data);
            return [box(m.u0, m.u1, m.y0, m.y1, "mirror"),
                text(X((m.u0 + m.u1) / 2), (m.y0 + m.y1) / 2, ["espelho", cm(mirror.width) + " x " + cm(mirror.height)])];
        }
        return layout.mirrorDoors(data).flatMap((d, i, all) => {
            if (!open) return [box(d.u0 + GAP / 2, d.u1 - GAP / 2, d.y0, d.y1, "mirror"),
                text(X((d.u0 + d.u1) / 2), (d.y0 + d.y1) / 2, ["porta espelhada", cm(d.u1 - d.u0 - GAP) + " x " + cm(d.y1 - d.y0)])];
            const a = d.u0 + (i === 0 ? FRONT : FRONT / 2);
            const b = d.u1 - (i === all.length - 1 ? FRONT : FRONT / 2);
            const middle = (d.y0 + d.y1) / 2;
            return [box(d.u0, d.u1, d.y0, d.y1, "cream"),
                ...clearSpace(...span(a, b), d.y0 + FRONT, middle - FRONT / 2),
                ...clearSpace(...span(a, b), middle + FRONT / 2, d.y1 - FRONT)];
        });
    }

    function closedCabinet() {
        const items = [box(0, length, cabinet.bottom, under, "wood")];
        if (cabinet.gripAll) items.push(box(0, length, lip, y1, "gap"));
        modules.forEach(m => {
            const middle = X((m.u0 + m.u1) / 2);
            if (m.type !== "drawers") {
                items.push(box(m.u0 + GAP / 2, m.u1 - GAP / 2, cabinet.bottom, lip, "wood"),
                    text(middle, (cabinet.bottom + lip) / 2, ["porta", cm(m.width - GAP) + " x " + cm(lip - cabinet.bottom)]));
                return;
            }
            const height = (y1 - cabinet.bottom) / m.count;
            for (let i = 0; i < m.count; i++) {
                const from = cabinet.bottom + i * height;
                const to = cabinet.gripAll || i < m.count - 1 ? from + height - cabinet.grip : from + height - GAP;
                items.push(box(m.u0 + GAP / 2, m.u1 - GAP / 2, from, to, "wood"),
                    text(middle, (from + to) / 2, ["gaveta", cm(m.width - GAP) + " x " + cm(to - from)]));
                if (i < m.count - 1) items.push(box(m.u0 + GAP / 2, m.u1 - GAP / 2, to, from + height, "gap"));
            }
        });
        return items;
    }

    // Trechos vizinhos de portas e de gavetas. A divisoria entre eles e proposta: o modelo 3D nao tem.
    function compartments() {
        return modules.reduce((groups, m) => {
            const last = groups[groups.length - 1];
            const kind = m.type === "drawers" ? "drawers" : "doors";
            if (last && last.kind === kind) last.u1 = m.u1;
            else groups.push({ kind, u0: m.u0, u1: m.u1, count: m.count });
            return groups;
        }, []);
    }

    function openCabinet() {
        const items = [box(0, length, cabinet.bottom, under, "wood")];
        compartments().forEach((g, i, all) => {
            const a = g.u0 + (i === 0 ? FRONT : FRONT / 2);
            const b = g.u1 - (i === all.length - 1 ? FRONT : FRONT / 2);
            if (g.kind === "doors") return items.push(...clearSpace(...span(a, b), cabinet.bottom + FRONT, y1, "atrás das portas"));
            const height = (y1 - cabinet.bottom) / g.count;
            for (let n = 0; n < g.count; n++) {
                const from = cabinet.bottom + n * height;
                items.push(...clearSpace(...span(a, b), from + (n ? FRONT / 2 : FRONT),
                    from + height - (n < g.count - 1 ? FRONT / 2 : 0), "gaveta"));
            }
        });
        return items;
    }

    const mirrorBottom = plain ? mirror.bottom : counter.top + counter.backsplash;
    const mirrorTop = mirrorBottom + mirror.height;
    const heights = chain([0, cabinet.bottom, under, counter.top, counter.top + counter.backsplash, mirrorBottom, mirrorTop, bounds.height]);
    const edges = chain([0, length].concat(modules.flatMap(m => [X(m.u0), X(m.u1)])));
    const openEdges = chain([0, length].concat(compartments().flatMap(g => [X(g.u0), X(g.u1)])));

    return Object.assign({
        wall: data.wall === "north" ? bounds.x1 - bounds.x0 : bounds.z1 - bounds.z0,
        depths: [["Bancada", counter.depth], ["Gabinete (externa)", cabinet.depth], ["Vão interno do gabinete", cabinet.depth - 2 * FRONT]]
            .concat(plain ? [] : [["Armário espelhado (externa)", mirror.depth], ["Vão interno do espelho", mirror.depth - FRONT - 0.006]]),
        notes: [
            "Gabinete suspenso, base a " + cm(cabinet.bottom) + " cm do chão. Frentes e caixas em chapa de " + cm(FRONT) + " cm (MDF resistente à umidade).",
            "Puxador embutido: rasgo de " + cm(cabinet.grip) + " cm" + (cabinet.gripAll ? " no alto de todas as frentes." : " entre as gavetas."),
            "A divisória entre portas e gavetas é proposta deste desenho. O sifão pede recorte nas gavetas ou no fundo.",
            "Tampo a " + cm(counter.top) + " cm do chão, " + cm(counter.slab) + " cm de espessura, frontão de " + cm(counter.backsplash) + " cm."
        ].concat(info.extraNotes || []),
        views: [
            {
                name: "Fechado (vista de frente)", items: [...top(), ...closedCabinet(), ...mirrorItems(false)],
                chainsX: [edges, chain([0, length])],
                chainsY: { left: [heights, [0, bounds.height]], right: [chain([0, cabinet.bottom, under])] }
            },
            {
                name: "Aberto (medidas internas)", items: [...top(), ...openCabinet(), ...(plain ? [] : mirrorItems(true))],
                chainsX: [openEdges, chain([0, length])],
                chainsY: {
                    left: [chain([cabinet.bottom, cabinet.bottom + FRONT, y1, under, counter.top])],
                    right: plain ? [] : [chain([mirrorBottom, mirrorTop])]
                }
            }
        ]
    }, info);
}

const corners = b => [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
const westCounter = data => ({ x0: data.bounds.x0, x1: data.bounds.x0 + data.counter.depth, z0: data.bounds.z0, z1: data.bounds.z0 + data.counter.length });
const northCounter = data => ({ x0: data.bounds.x0, x1: data.bounds.x0 + data.counter.length, z0: data.bounds.z0, z1: data.bounds.z0 + data.counter.depth });

const master = require("../../../data/master-bath.js");
const bath1 = require("../../../data/bath1.js");
const bath2 = require("../../../data/bath2.js");

module.exports = [
    bathSheet(master, {
        file: "05-banho-master-gabinete", title: "Banho master — bancada, gabinete e armário espelhado", room: "Banho master",
        plan: { walls: corners(master.bounds), furniture: [westCounter(master)], door: { x0: master.door.x0, x1: master.door.x1, z: master.bounds.z0 } }
    }),
    bathSheet(bath1, {
        file: "06-banho-1-gabinete", title: "Banho 1 — bancada, gabinete e espelho", room: "Banho 1",
        extraNotes: ["ATENÇÃO: peça espelhada em relação ao banho 2 (aqui a cuba fica à esquerda e as gavetas à direita)."],
        plan: { walls: corners(bath1.bounds), furniture: [northCounter(bath1)] }
    }),
    bathSheet(bath2, {
        file: "07-banho-2-gabinete", title: "Banho 2 — bancada, gabinete e espelho", room: "Banho 2",
        extraNotes: ["ATENÇÃO: peça espelhada em relação ao banho 1 (aqui a cuba fica à direita e as gavetas à esquerda)."],
        plan: { walls: corners(bath2.bounds), furniture: [westCounter(bath2)] }
    })
];
