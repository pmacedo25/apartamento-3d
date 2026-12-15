// Banho 2: medidas em metros, nas coordenadas da planta do tour (x para leste, z para o sul).
// Mesmo padrao do banho master: bancada na parede oeste; "u" mede ao longo dela a partir da
// parede norte e "v" e a distancia ate a parede.
const BATH2_DATA = {
    // Faces internas das paredes (data/walls.js).
    bounds: { x0: 6.42, x1: 7.76, z0: 8.44, z1: 10.885, height: 2.70 },
    // Porta na parede leste, abrindo para dentro, dobradica do lado norte.
    door: { wall: "east", hinge: { x: 7.76, z: 8.50 }, leaf: 0.67, z0: 8.50, z1: 9.17, height: 2.10 },
    window: { x0: 6.87, x1: 7.68, sill: 1.70, height: 0.60 },
    toilet: { back: "west", x0: 6.42, x1: 7.04, z0: 9.43, z1: 9.83 },
    shower: { z: 9.97, x0: 6.79, height: 2.10 },
    shaft: { x0: 6.42, x1: 6.79, z0: 9.98, z1: 10.885 },

    // Bancada de MDF branco (0,81 x 0,55 m), com o tampo a 0,80 m do chao (borda da cuba a 0,93 m).
    counter: { length: 0.81, depth: 0.55, top: 0.80, slab: 0.05, backsplash: 0.40, splashThickness: 0.015, roughness: 0.7 },
    // Cuba branca de apoio, em cima da bancada; u e v sao o centro.
    basins: { type: "vessel", u: [0.30], v: 0.33, width: 0.42, depth: 0.30, height: 0.13, wall: 0.014 },
    // Torneira monocomando de bica alta fixada no MDF, atras da cuba.
    faucet: { v: 0.09, height: 0.33, reach: 0.15 },
    // Duas portas sob a cuba (sifao) e a coluna de gavetas do lado do vaso.
    cabinet: {
        depth: 0.51, bottom: 0.33, rail: 0.035,
        // Puxador embutido no alto de todas as portas e gavetas.
        grip: 0.028, gripShade: 0.55, gripAll: true,
        modules: [
            { type: "door", width: 0.27, hinge: "left" }, { type: "door", width: 0.27, hinge: "right" },
            { type: "drawers", width: 0.27, count: 2 }
        ]
    },
    // Espelho de parede simples, de moldura preta, centrado na cuba.
    mirror: { type: "plain", width: 0.55, height: 0.80, bottom: 1.25, frame: 0.015, depth: 0.02 },
    tray: { u: 0.66, v: 0.14, width: 0.22, depth: 0.14 },
    floorTile: 0.60,
    colors: { counter: 0xf4f4f0, basin: 0xfcfcfa, tourGlow: 0x2b2a27, faucet: 0x1c1c1e, frame: 0x1c1c1e, mirror: 0xdfe6e8, carcass: 0xece9e4,
        gap: 0x2a1d13, ceramic: 0xf6f6f4, joint: 0x979da3, amber: 0x5a3414, tray: 0x1d1a18, label: 0xf4f2ee }
};

if (typeof module !== "undefined") module.exports = BATH2_DATA;
