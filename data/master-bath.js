// Banho master: medidas em metros, nas coordenadas da planta do tour (x para leste, z para o sul).
// A bancada fica na parede oeste; "u" mede ao longo dela a partir da parede da porta (norte)
// e "v" e a distancia ate a parede.
const MASTER_BATH_DATA = {
    // Faces internas das paredes (data/walls.js).
    bounds: { x0: 4.52, x1: 6.27, z0: 8.44, z1: 10.885, height: 2.70 },
    // Porta na parede norte, abrindo para dentro, dobradica do lado leste.
    door: { hinge: { x: 5.90, z: 8.44 }, leaf: 0.65, x0: 5.25, x1: 5.90, height: 2.10 },
    window: { x0: 5.28, x1: 6.08, sill: 1.70, height: 0.60 },
    toilet: { x0: 5.65, x1: 6.27, z0: 9.43, z1: 9.83 },
    shower: { z: 9.97, x0: 5.10, height: 2.10 },

    // Bancada de quartzo branco, com as medidas do modelo: 1,54 x 0,56 m, tampo a 0,85 m.
    counter: { length: 1.54, depth: 0.56, top: 0.85, slab: 0.10, backsplash: 0.35, splashThickness: 0.015, roughness: 0.3 },
    // Cubas retangulares esculpidas no quartzo; u e v sao o centro.
    basins: { u: [0.38, 1.16], v: 0.31, width: 0.44, depth: 0.30, recess: 0.085 },
    // Torneira de bica alta com um comando de cada lado.
    faucet: { v: 0.09, height: 0.26, reach: 0.15, handle: 0.11 },
    // Gabinete suspenso, da ponta da porta para o box. A soma das larguras e a da bancada.
    cabinet: {
        depth: 0.52, bottom: 0.32, rail: 0.035,
        // Rasgo entre as gavetas, com fundo de madeira, que serve de puxador.
        grip: 0.028, gripShade: 0.55,
        modules: [
            { type: "door", width: 0.30, hinge: "left" }, { type: "door", width: 0.30, hinge: "right" },
            { type: "drawers", width: 0.34, count: 2 },
            { type: "door", width: 0.30, hinge: "left" }, { type: "door", width: 0.30, hinge: "right" }
        ]
    },
    // Armario espelhado, do frontao para cima.
    mirror: { depth: 0.15, height: 1.10, doors: 3 },
    tray: { u: 0.77, v: 0.14, width: 0.28, depth: 0.14 },
    floorTile: 0.60,
    colors: { counter: 0xdad7d1, basin: 0xcbc7bf, faucet: 0x1c1c1e, mirror: 0xdfe6e8, carcass: 0xece9e4,
        gap: 0x2a1d13, ceramic: 0xf6f6f4, joint: 0x979da3, amber: 0x5a3414, tray: 0x1d1a18, label: 0xf4f2ee }
};

if (typeof module !== "undefined") module.exports = MASTER_BATH_DATA;
