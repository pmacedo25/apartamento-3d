// Hall: espelho na parede sul, em frente a porta de entrada, e sapateira no canto ao lado dela. Metros, nas coordenadas da planta.
const HALL_DATA = {
    // Face da parede (data/walls.js, hall_bath1) entre o canto oeste e o pilar leste.
    wall: { x0: 10.42, x1: 12.22, z: 3.20, height: 2.70 },
    mirror: { width: 1.00, height: 2.00, frame: 0.03, depth: 0.035 },
    // Banco sapateira no canto a direita de quem entra: x = face da parede do lavabo,
    // z = face da parede da porta. O comprimento corre para o sul. Medidas estimadas pela foto.
    bench: { x: 10.625, z: 1.03, length: 0.90, depth: 0.35, height: 0.47,
        top: 0.03, tube: 0.025, shelves: [0.27, 0.09], mesh: 0.035, wire: 0.004 },
    // Ganchos na parede oeste, acima da sapateira: x = face da parede do lavabo; z = cada
    // gancho. facing: para que lado a parede olha em x (1 = leste).
    hooks: { x: 10.625, facing: 1, height: 1.70, z: [1.13, 1.48, 1.83], reach: 0.07 },
    // Casaco: cortes horizontais do gancho (y = 0) ate a barra. y: altura; w: meia largura;
    // d: meia espessura; fold: quanto as dobras ondulam o tecido.
    coat: {
        hook: 1, folds: 7, gap: 0.012,
        body: [
            { y: 0.02, w: 0.025, d: 0.012, fold: 0 },
            { y: -0.05, w: 0.085, d: 0.030, fold: 0.05 },
            { y: -0.13, w: 0.170, d: 0.045, fold: 0.08 },
            { y: -0.24, w: 0.180, d: 0.052, fold: 0.14 },
            { y: -0.50, w: 0.165, d: 0.050, fold: 0.22 },
            { y: -0.75, w: 0.190, d: 0.052, fold: 0.28 },
            { y: -0.98, w: 0.215, d: 0.050, fold: 0.34 }
        ],
        // x: centro da manga direita (a esquerda espelha).
        sleeve: [
            { x: 0.100, y: -0.09, w: 0.035, d: 0.025 },
            { x: 0.180, y: -0.18, w: 0.055, d: 0.034 },
            { x: 0.205, y: -0.42, w: 0.048, d: 0.032 },
            { x: 0.200, y: -0.62, w: 0.043, d: 0.028 },
            { x: 0.185, y: -0.73, w: 0.036, d: 0.022 }
        ]
    },
    // Vaso alto com espada-de-sao-jorge, no canto a esquerda do espelho (leste).
    plant: {
        x: 12.04, z: 3.02,
        pot: { radius: 0.14, base: 0.10, height: 0.45 },
        leaves: { count: 16, min: 0.45, max: 0.95, width: 0.065, spread: 0.075, lean: 0.07 }
    },
    colors: { pot: 0x2b2b2d, soil: 0x3b2a1e, leaf: 0x3d6b39, leafEdge: 0xb9b36a, frame: 0x151517, mirror: 0xdfe6e8, shine: 0x50575a, coat: 0x9c5a3c, coatDetail: 0x6f3c27 }
};

if (typeof module !== "undefined") module.exports = HALL_DATA;
