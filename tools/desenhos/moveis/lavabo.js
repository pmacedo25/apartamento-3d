// Lavabo: bancada e prateleira suspensas (sem portas, por isso uma vista so).
const data = require("../../../data/washroom.js");
const { rect, text, cm, chain } = require("../model.js");

const { bounds, counter, shelf, mirror, basin } = data;
const width = bounds.z1 - bounds.z0;

const items = [
    rect(0, width, counter.top - counter.front, counter.top, "wood"),
    text(width / 4, counter.top - counter.front / 2, ["saia da bancada " + cm(width) + " x " + cm(counter.front)]),
    rect(0, width, shelf.top - shelf.thickness, shelf.top, "wood"),
    text(width / 2, (counter.top - counter.front + shelf.top) / 2, ["vão livre " + cm(counter.top - counter.front - shelf.top)]),
    rect(basin.u - basin.radius, basin.u + basin.radius, counter.top, counter.top + basin.height, "white"),
    text(basin.u, counter.top + basin.height / 2, ["cuba Ø " + cm(2 * basin.radius)]),
    rect(mirror.u - mirror.width / 2, mirror.u + mirror.width / 2, mirror.bottom, mirror.bottom + mirror.height, "mirror"),
    text(mirror.u, mirror.bottom + mirror.height / 2, ["espelho", cm(mirror.width) + " x " + cm(mirror.height)])
];

module.exports = [{
    file: "04-lavabo-bancada",
    title: "Lavabo — bancada, prateleira e espelho",
    room: "Lavabo",
    wall: width,
    plan: {
        walls: [[bounds.x0, bounds.z0], [bounds.x1, bounds.z0], [bounds.x1, bounds.z1], [bounds.x0, bounds.z1]],
        furniture: [{ x0: bounds.x1 - counter.depth, x1: bounds.x1, z0: bounds.z0, z1: bounds.z1 }],
        door: { x0: data.door.x0, x1: data.door.x1, z: bounds.z1 }
    },
    depths: [["Bancada", counter.depth], ["Prateleira", shelf.depth]],
    notes: [
        "Bancada e prateleira suspensas, de parede a parede. Móvel sem portas: não há vista aberta.",
        "Tampo a " + cm(counter.top) + " cm do chão; prateleira de " + cm(shelf.thickness) + " cm com o topo a " + cm(shelf.top) + " cm.",
        "Espelho de cantos arredondados (raio " + cm(mirror.radius) + " cm) com moldura de madeira de " + cm(mirror.frame) + " cm.",
        "Fundo considerado na face do shaft. Folha da porta: " + cm(data.door.leaf) + " cm."
    ],
    views: [{
        name: "Vista de frente", items,
        chainsX: [chain([0, mirror.u - mirror.width / 2, basin.u, mirror.u + mirror.width / 2, width]), chain([0, width])],
        chainsY: {
            left: [chain([0, shelf.top - shelf.thickness, shelf.top, counter.top - counter.front, counter.top,
                mirror.bottom, mirror.bottom + mirror.height, bounds.height])],
            right: [[0, bounds.height]]
        }
    }]
}];
