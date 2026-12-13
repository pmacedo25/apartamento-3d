// Lavabo: medidas em metros, nas coordenadas da planta do tour (x para leste, z para o sul).
// A bancada fica na parede leste; "u" mede ao longo dela a partir da parede do fundo (norte)
// e "v" e a distancia ate a parede.
const WASHROOM_DATA = {
    // Faces internas das paredes (data/walls.js); no fundo vale a face do shaft (data/structure.js).
    bounds: { x0: 9.235, x1: 10.415, z0: 0.47, z1: 2.01, height: 2.70 },
    // Porta na parede sul, abrindo para dentro, dobradica do lado oeste.
    door: { hinge: { x: 9.34, z: 2.09 }, leaf: 0.58, x0: 9.30, x1: 9.96, height: 2.10 },
    // Bancada suspensa de parede a parede, com a prateleira embaixo.
    counter: { depth: 0.40, top: 0.78, front: 0.18 },
    shelf: { depth: 0.40, top: 0.40, thickness: 0.05 },
    // Cuba Sensea Roma de 35 x 12 cm (docs/inventario.md).
    basin: { u: 0.92, v: 0.20, radius: 0.175, height: 0.12 },
    // Torneira de bancada ao lado da cuba, com a bica voltada para o fundo.
    faucet: { u: 1.23, v: 0.09, height: 0.34, reach: 0.18 },
    mirror: { u: 0.92, width: 0.80, bottom: 1.06, height: 0.90, radius: 0.14, frame: 0.025 },
    decor: {
        vase: { u: 0.16, v: 0.16, height: 0.32, radius: 0.055 },
        tray: { u: 0.45, v: 0.17, width: 0.26, depth: 0.14 },
        baskets: { u: [0.22, 0.48], v: 0.20, radius: 0.105, height: 0.11 }
    },
    toilet: { x: 9.62, width: 0.37, depth: 0.62, tank: 0.18 },
    paperHolder: { x: 9.93, y: 0.55, width: 0.14 },
    floorTile: 0.60,
    // Parede do espelho: Coral "Mergulho Sereno" (87BG 27/077), tom aproximado; featureGlow devolve
    // o que a luz quente do prototipo tira do azul.
    colors: { feature: 0x708891, featureGlow: 0x0c1a20, basin: 0xf4f4f2, faucet: 0x1c1c1e, chrome: 0xcfd3d6, mirror: 0xdfe6e8, ceramic: 0xf6f6f4, leaf: 0x7f8b6c, cork: 0xb58a5c, amber: 0x5a3414, bottle: 0x1d1a18, basket: 0xe3dac8, paper: 0xf4f2ee, joint: 0x979da3 }
};

if (typeof module !== "undefined") module.exports = WASHROOM_DATA;
