// Armarios da suite master e da suite 2.
const layout = require("../../../src/scene/closet-layout.js");
const { rect, text, cm, clearSpace, stack, chain } = require("../model.js");

const GAP = 0.004;
const FRONT = 0.018;
const BACK = 0.006;  // fundo (closet-build.js)

function closetSheet(data, info) {
    const { run, board, plinth, top, handle, bench } = data;
    const sections = layout.sections(data);
    const width = layout.length(data);
    const inner = run.depth - FRONT - 0.004;

    function drawerFronts(x0, x1, y0, y1, count) {
        const height = (y1 - y0) / count;
        return Array.from({ length: count }, (_, i) => [
            rect(x0 + GAP / 2, x1 - GAP / 2, y0 + i * height + GAP / 2, y0 + (i + 1) * height - GAP / 2, "wood"),
            text((x0 + x1) / 2, y0 + (i + 0.5) * height, ["gaveta", cm(x1 - x0 - GAP) + " x " + cm(height - GAP)])
        ]).flat();
    }

    // A penteadeira nao tem porta: aparece igual nas duas vistas.
    function benchItems({ u0, u1 }) {
        const { height, thickness, desk, mirror } = bench;
        const under = height - thickness;
        const split = u0 + desk.width;
        const column = desk.width / desk.columns;
        const items = [rect(u0, u1, under, height, "wood"), rect(split, split + board, 0, under, "wood"),
            rect(split + board, u1, 0, plinth, "wood")];
        for (let i = 0; i < desk.columns; i++) {
            items.push(...drawerFronts(u0 + i * column, u0 + (i + 1) * column, under - desk.drawer, under, 1));
        }
        items.push(...drawerFronts(split + board, u1, plinth, under, bench.drawers));
        const left = u0 + (desk.width - mirror.width) / 2;
        items.push(rect(left, left + mirror.width, mirror.bottom, mirror.bottom + mirror.height, "mirror"),
            text(left + mirror.width / 2, mirror.bottom + mirror.height / 2, ["espelho", cm(mirror.width) + " x " + cm(mirror.height)]),
            text((u0 + split) / 2, under / 2, ["vão das pernas", "L " + cm(desk.width), "A " + cm(under - desk.drawer)]));
        return items;
    }

    function insideItems({ u0, u1, parts }) {
        const size = u1 - u0;
        const items = [rect(u0, u1, 0, run.height, "cream")];
        parts.forEach(part => {
            const a = u0 + part.from * size + board;
            const b = u0 + part.to * size - (part.to === 1 ? board : 0);
            const floor = part.bottom === plinth ? plinth + board : part.bottom;
            const ceiling = part.top - board;
            if (part.drawers) {
                const height = (ceiling - floor) / part.drawers;
                for (let i = 0; i < part.drawers; i++) {
                    const from = floor + i * height;
                    // Vao que a gaveta ocupa; a caixa interna depende da corredica.
                    items.push(rect(a, b, from, from + height, "wood"), ...clearSpace(a, b, from + 0.003, from + height - 0.003, "gaveta"));
                }
                return;
            }
            stack(floor, ceiling, part.shelves || [], board).forEach(space => items.push(...clearSpace(a, b, space.y0, space.y1)));
            (part.rods || []).forEach(y => items.push(rect(a, b, y - 0.012, y + 0.012, "dark"),
                text((a + b) / 2, y - 0.07, ["varão a " + cm(y)])));
        });
        return items;
    }

    function doorItems(section) {
        const leaves = layout.leaves(data).filter(l => l.u0 >= section.u0 - 0.001 && l.u1 <= section.u1 + 0.001);
        return [rect(section.u0, section.u1, 0, plinth, "cream"), rect(section.u0, section.u1, top, run.height, "cream")]
            .concat(leaves.flatMap(leaf => {
                const x0 = leaf.u0 + GAP / 2;
                const x1 = leaf.u1 - GAP / 2;
                const grip = leaf.hinge === "left" ? [x1 - handle.width, x1] : [x0, x0 + handle.width];
                return [rect(x0, x1, plinth, top, "cream"), rect(...grip, plinth, handle.top, "wood"),
                    text((x0 + x1) / 2, (top + handle.top) / 2, ["porta", cm(leaf.u1 - leaf.u0 - GAP), "x " + cm(top - plinth)])];
            }));
    }

    function view(open) {
        const items = sections.flatMap(section => section.type === "bench" ? benchItems(section)
            : open ? insideItems(section) : doorItems(section));
        const edges = chain(sections.flatMap(s => [s.u0, s.u1]));
        const leafEdges = chain(layout.leaves(data).flatMap(l => [l.u0, l.u1]).concat(edges));
        const wardrobes = sections.filter(s => s.parts);
        const levels = section => chain([0, plinth, run.height, top].concat(section.parts.flatMap(p => [p.bottom, p.top].concat(p.shelves || []))));
        return {
            items,
            chainsX: open ? [edges, chain([0, width])] : [leafEdges, edges, chain([0, width])],
            chainsY: {
                left: [open ? levels(wardrobes[0]) : chain([0, plinth, handle.top, top, run.height]), [0, run.height]],
                right: [open ? levels(wardrobes[wardrobes.length - 1]) : chain([0, plinth, top, run.height])]
            }
        };
    }

    return Object.assign({
        wall: width,
        depths: [["Armário até a face das portas", run.depth], ["Com os puxadores", run.depth + handle.depth], ["Vão interno", inner - BACK]],
        views: [{ name: "Fechado (vista de frente)", ...view(false) }, { name: "Aberto (medidas internas)", ...view(true) }]
    }, info);
}

const master = require("../../../data/master-closet.js");
const kids = require("../../../data/kids-closet.js");

module.exports = [
    closetSheet(master, {
        file: "08-suite-master-armario", title: "Suíte master — penteadeira, guarda-roupas, roupeiro e nichos", room: "Suíte master e closet",
        plan: {
            walls: [[master.run.x0, master.run.back], [master.run.x1, master.run.back], [master.run.x1, master.room.bathZ],
                [master.room.bathX, master.room.bathZ], [master.room.bathX, master.room.south], [master.run.x0, master.room.south]],
            furniture: [{ x0: master.run.x0, x1: master.run.x1, z0: master.run.back, z1: master.run.back + master.run.depth }]
        },
        notes: [
            "Caixas em chapa de " + cm(master.board) + " cm, off-white por dentro e por fora; puxadores de " + cm(master.handle.width) + " cm em nogueira.",
            "Passagem no closet, da frente dos puxadores até a parede do banheiro: " + cm(layout.passage(master)) + " cm.",
            "Penteadeira em nogueira, na mesma profundidade do armário, com rasgo de " + cm(master.bench.grip.height) + " cm nas gavetas.",
            "Nas gavetas internas a medida é o vão disponível; a caixa da gaveta depende da corrediça."
        ]
    }),
    closetSheet(kids, {
        file: "09-suite-2-guarda-roupa-infantil", title: "Suíte 2 — guarda-roupa infantil (nicho)", room: "Suíte 2",
        plan: {
            walls: [[kids.run.x0, kids.run.back], [kids.run.x1, kids.run.back], [kids.run.x1, kids.room.south],
                [kids.room.x0, kids.room.south], [kids.room.x0, kids.room.north], [kids.run.x0, kids.room.north]],
            furniture: [{ x0: kids.run.x0, x1: kids.run.x1, z0: kids.run.back, z1: kids.run.back + kids.run.depth }],
            door: { x0: kids.door.x0, x1: kids.door.x1, z: kids.room.north }
        },
        notes: [
            "Caixas em chapa de " + cm(kids.board) + " cm; puxadores em nogueira até " + cm(kids.handle.top) + " cm do chão.",
            "Pensado para criança de 0 a 5 anos (alcance de " + cm(kids.childReach) + " cm). Fixar o armário na parede.",
            "O varão de cima fica a " + cm(kids.sections[1].parts[1].rods[0]) + " cm do chão: uso de adulto.",
            "Nas gavetas a medida é o vão disponível; a caixa da gaveta depende da corrediça."
        ]
    })
];
