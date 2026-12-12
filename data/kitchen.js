// Marcenaria da parede da cozinha. Medidas em metros.
// x: da esquerda para a direita (olhando a parede); y: do piso para cima.
// Portas: hinge "left" ou "right" abre para o lado; "top" e basculante.
// Cada coluna empilha zonas; "dx" e "width" posicionam uma zona dentro da coluna.
const KITCHEN_DATA = {
    // Canto na planta: x = face da parede do servico, z = face da parede norte.
    placement: { x: 3.96, z: 0.19 },
    wall: { width: 5.09, height: 2.60 },
    ceilingHeight: 2.70,
    toeKick: 0.10,
    board: 0.018,   // espessura das chapas das caixas
    back: 0.012,    // espessura do fundo
    counter: { height: 0.90, thickness: 0.04, depth: 0.60 },
    upper: { depth: 0.35 },

    // Trecho da bancada, na ordem em que aparece.
    run: [
        { id: "cooktop", label: "fogão + forno", width: 0.86, zones: [
            { type: "panel", dx: 0.00, width: 0.13, y0: 0.10, y1: 0.86, depth: 0.60 },
            { type: "oven", dx: 0.13, width: 0.60, y0: 0.20, y1: 0.80, depth: 0.60 },
            { type: "panel", dx: 0.73, width: 0.13, y0: 0.10, y1: 0.86, depth: 0.60 },
            { type: "cooktop", dx: 0.055, width: 0.75 },
            { type: "hood", dx: 0.00, width: 0.86, y0: 1.56, y1: 2.60 }
        ] },
        { id: "dishwasher", label: "gavetas + lava-louças", width: 0.90, zones: [
            { type: "drawers", dx: 0.00, width: 0.45, y0: 0.10, y1: 0.86, depth: 0.60, count: 4 },
            { type: "dishwasher", dx: 0.45, width: 0.45, y0: 0.10, y1: 0.86, depth: 0.60 },
            { type: "niche", dx: 0.00, width: 0.90, y0: 1.45, y1: 1.70, depth: 0.35 },
            { type: "doors", dx: 0.00, width: 0.90, y0: 1.70, y1: 2.60, depth: 0.35, leaves: 2 }
        ] },
        { id: "sink", label: "pia", width: 0.90, zones: [
            { type: "doors", dx: 0.00, width: 0.90, y0: 0.10, y1: 0.86, depth: 0.60, leaves: 2 },
            { type: "sink", dx: 0.17, width: 0.56 },
            { type: "niche", dx: 0.00, width: 0.90, y0: 1.45, y1: 1.70, depth: 0.35 },
            { type: "doors", dx: 0.00, width: 0.90, y0: 1.70, y1: 2.60, depth: 0.35, leaves: 2 }
        ] },
        { id: "base", label: "portas", width: 0.90, zones: [
            { type: "doors", dx: 0.00, width: 0.90, y0: 0.10, y1: 0.86, depth: 0.60, leaves: 2 },
            { type: "niche", dx: 0.00, width: 0.90, y0: 1.45, y1: 1.70, depth: 0.35 },
            { type: "doors", dx: 0.00, width: 0.90, y0: 1.70, y1: 2.60, depth: 0.35, leaves: 2 }
        ] },
        // 64 cm de modulo deixam 60 cm livres para o micro-ondas. Embaixo, gavetas.
        { id: "microwave", label: "micro-ondas", width: 0.64, zones: [
            { type: "drawers", dx: 0.00, width: 0.64, y0: 0.10, y1: 0.86, depth: 0.60, count: 4 },
            { type: "microwave", dx: 0.00, width: 0.64, y0: 1.45, y1: 1.95, depth: 0.40 },
            { type: "doors", dx: 0.00, width: 0.64, y0: 1.95, y1: 2.60, depth: 0.40, leaves: 1, hinge: "top" }
        ] }
    ],

    fridge: { id: "fridge", label: "geladeira", width: 0.89, zones: [
        { type: "fridge", dx: 0.02, width: 0.85, y0: 0.00, y1: 1.95, depth: 0.70 },
        { type: "wine", dx: 0.00, width: 0.89, y0: 1.95, y1: 2.25, depth: 0.35, cols: 6, rows: 2,
            board: 0.012, bottleRadius: 0.038 },
        { type: "plants", dx: 0.00, width: 0.89, y0: 2.25, y1: 2.60, depth: 0.35, pots: 2,
            books: [0.23, 0.21, 0.24, 0.22, 0.20] }
    ] }
};

if (typeof module !== "undefined") module.exports = KITCHEN_DATA;
