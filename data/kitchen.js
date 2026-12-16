// Marcenaria da parede da cozinha. Medidas em metros.
// x: da esquerda para a direita (olhando a parede); y: do piso para cima.
// Portas: hinge "left" ou "right"; em par, as dobradicas ficam nas bordas externas.
// Cada coluna empilha zonas; "dx" e "width" posicionam uma zona dentro da coluna.
// Profundidade de tudo o que fica acima da bancada.
const UPPER_DEPTH = 0.40;
// Modulo padrao a direita do fogao: duas folhas em cima e embaixo, alinhadas.
const MODULE = 0.835;
// Prateleiras internas (iguais entre si) atras das portas. Sem prateleira sob a cuba da pia.
const UPPER_SHELVES = 2;
const LOWER_SHELVES = 1;

const KITCHEN_DATA = {
    // Canto na planta: x = face da parede do servico, z = face da parede norte.
    placement: { x: 3.96, z: 0.19 },
    wall: { width: 5.09, height: 2.60 },
    ceilingHeight: 2.70,
    toeKick: 0.10,
    board: 0.018,   // espessura das chapas das caixas
    back: 0.012,    // espessura do fundo
    counter: { height: 0.90, thickness: 0.04, depth: 0.60 },

    // Bancada da passagem entre cozinha e sala, encostada na parede do terraco.
    // x = face dessa parede; z = lado da cozinha. A pedra desce na ponta, ate o piso.
    // O tampo avanca "overhang" para o lado da sala (banquetas); os armarios abrem para a cozinha.
    island: {
        placement: { x: 5.22, z: 2.09 },
        length: 2.30, width: 0.70, overhang: 0.30,
        height: 0.90, thickness: 0.04, toeKick: 0.10, doorModules: 2, doorShelves: LOWER_SHELVES,
        // Modulo junto a parede: nicho do micro-ondas em cima, gavetas embaixo.
        // 64 cm de modulo deixam 60 cm livres no nicho.
        microwaveModule: { width: 0.64, nicheHeight: 0.42, drawers: 2 },
        microwave: { width: 0.58, height: 0.34, depth: 0.36 },
        // Banquetas guardadas no recuo, do lado da sala.
        stools: { count: 3, seat: { width: 0.38, depth: 0.34, height: 0.63, thickness: 0.06 },
            leg: 0.03, footrest: 0.22 }
    },

    // Trecho da bancada, na ordem em que aparece.
    run: [
        { id: "cooktop", label: "fogão + forno", width: 0.86, zones: [
            { type: "panel", dx: 0.00, width: 0.13, y0: 0.10, y1: 0.86, depth: 0.60 },
            { type: "oven", dx: 0.13, width: 0.60, y0: 0.20, y1: 0.80, depth: 0.60 },
            { type: "panel", dx: 0.73, width: 0.13, y0: 0.10, y1: 0.86, depth: 0.60 },
            { type: "cooktop", dx: 0.055, width: 0.75 },
            { type: "hood", dx: 0.00, width: 0.86, y0: 1.56, y1: 2.60 }
        ] },
        { id: "dishwasher", label: "gavetas + lava-louças", width: MODULE, zones: [
            { type: "drawers", dx: 0.00, width: MODULE - 0.45, y0: 0.10, y1: 0.86, depth: 0.60, count: 4 },
            { type: "dishwasher", dx: MODULE - 0.45, width: 0.45, y0: 0.10, y1: 0.86, depth: 0.60 },
            { type: "niche", dx: 0.00, width: MODULE, y0: 1.45, y1: 1.70, depth: UPPER_DEPTH },
            { type: "doors", dx: 0.00, width: MODULE, y0: 1.70, y1: 2.60, depth: UPPER_DEPTH, leaves: 2, shelves: UPPER_SHELVES }
        ] },
        { id: "sink", label: "pia", width: MODULE, zones: [
            { type: "doors", dx: 0.00, width: MODULE, y0: 0.10, y1: 0.86, depth: 0.60, leaves: 2, openTop: true },
            // Cuba de sobrepor 68,5 x 48,5 (bojo 60 x 39,7 x 20,3). Recuo "setback" a partir do fundo da bancada;
            // "drain" = distancia do ralo ate a borda de tras da cuba.
            { type: "sink", dx: 0.075, width: 0.685, depth: 0.485, setback: 0.06, drain: 0.2675,
                bowl: { width: 0.60, depth: 0.397, height: 0.203 }, tapSpacing: 0.09 },
            { type: "niche", dx: 0.00, width: MODULE, y0: 1.45, y1: 1.70, depth: UPPER_DEPTH },
            { type: "doors", dx: 0.00, width: MODULE, y0: 1.70, y1: 2.60, depth: UPPER_DEPTH, leaves: 2, shelves: UPPER_SHELVES }
        ] },
        { id: "base", label: "portas", width: MODULE, zones: [
            { type: "doors", dx: 0.00, width: MODULE, y0: 0.10, y1: 0.86, depth: 0.60, leaves: 2, shelves: LOWER_SHELVES },
            { type: "niche", dx: 0.00, width: MODULE, y0: 1.45, y1: 1.70, depth: UPPER_DEPTH },
            { type: "doors", dx: 0.00, width: MODULE, y0: 1.70, y1: 2.60, depth: UPPER_DEPTH, leaves: 2, shelves: UPPER_SHELVES }
        ] },
        { id: "base_end", label: "portas", width: MODULE, zones: [
            { type: "doors", dx: 0.00, width: MODULE, y0: 0.10, y1: 0.86, depth: 0.60, leaves: 2, shelves: LOWER_SHELVES },
            { type: "niche", dx: 0.00, width: MODULE, y0: 1.45, y1: 1.70, depth: UPPER_DEPTH },
            { type: "doors", dx: 0.00, width: MODULE, y0: 1.70, y1: 2.60, depth: UPPER_DEPTH, leaves: 2, shelves: UPPER_SHELVES }
        ] }
    ],

    fridge: { id: "fridge", label: "geladeira", width: 0.89, zones: [
        { type: "fridge", dx: 0.02, width: 0.85, y0: 0.00, y1: 1.95, depth: 0.70 },
        { type: "doors", dx: 0.00, width: 0.89, y0: 1.95, y1: 2.60, depth: UPPER_DEPTH, leaves: 2, shelves: 1 }
    ] }
};

if (typeof module !== "undefined") module.exports = KITCHEN_DATA;
