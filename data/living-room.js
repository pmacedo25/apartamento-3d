// Disposicao dos moveis soltos da sala, usada pelo tour e pelo prototipo. Metros, nas coordenadas da planta do tour:
// x cresce para leste (parede da TV), z cresce para sul (parede dos quartos).
const ROOM_DATA = {
    // Vidro da varanda a oeste, parede da TV a leste, bancada a norte.
    bounds: { x0: 5.22, x1: 10.42, z0: 2.09, z1: 6.62, height: 2.70 },
    glass: { z0: 2.88, z1: 6.40 },
    // Passagem para os quartos, na parede sul.
    passage: { x0: 8.91, x1: 9.91, height: 2.10 },
    curtain: { depth: 0.15 },
    // Faixa livre entre a cortina e a mesa, para a cadeira.
    chairZone: 0.60,
    // Mesa correndo de norte a sul, com metade das cadeiras de cada lado.
    table: { length: 2.00, width: 0.90, height: 0.76, thickness: 0.04, centerZ: 4.91 }, // mesmo eixo do sofa e da TV
    chair: { count: 6, atEachEnd: 1, width: 0.45, depth: 0.48, seat: 0.46, back: 0.85, tuck: 0.26 },
    // Sofa do morador (retratil), de costas para a mesa e de frente para a TV.
    sofa: { width: 2.35, depth: 1.14, gapFromTable: 0.60, extend: 0.60, seat: 0.44, arm: 0.62, back: 0.92, armWidth: 0.22 },
    sideTable: { x: 8.38, z: 6.33, radius: 0.20, height: 0.60 },
    rug: { x0: 7.55, x1: 9.75, z0: 3.45, z1: 6.35 },
    pendants: { z: [4.51, 5.31], bottom: 1.55, radius: 0.19 },
    wallDecor: {
        frames: [{ x: 6.75, y: 1.45, width: 0.48, height: 0.60 }, { x: 7.45, y: 1.50, width: 0.56, height: 0.74 }],
        lamp: { x: 7.75, z: 6.42, height: 1.60 }
    }
};

if (typeof module !== "undefined") module.exports = ROOM_DATA;
