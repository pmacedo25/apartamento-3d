// Armario da suite master: parede norte inteira (quarto e closet), em metros, nas coordenadas
// da planta do tour (x para leste, z para o sul). Divisao conforme o desenho de referencia.
// Medidas a confirmar no local.
// Divisao interna dos dois guarda-roupas: cabideiro duplo de um lado, gavetas e prateleiras do outro.
const GUARDA_ROUPA = [
    { from: 0, to: 0.5, bottom: 0.15, top: 2.15, rods: [1.02, 2.07] },
    { from: 0.5, to: 1, bottom: 0.15, top: 1.10, drawers: 5 },
    { from: 0.5, to: 1, bottom: 1.10, top: 2.15, shelves: [1.46, 1.81] },
    { from: 0, to: 1, bottom: 2.15, top: 2.68 }
];

const MASTER_CLOSET_DATA = {
    // Faces internas: da parede da janela (oeste) a parede da porta da suite (leste).
    run: { x0: 1.57, x1: 7.76, back: 6.81, depth: 0.57, height: 2.70 },
    // Contorno do quarto e do closet; o banheiro ocupa o canto sudeste.
    room: { south: 10.885, bathX: 4.38, bathZ: 8.28, north: 6.78 },
    entryDoor: { x: 7.76, z0: 7.41, z1: 8.17, height: 2.10 },
    bathDoor: { x0: 5.25, x1: 5.90, height: 2.10 },
    window: { z0: 8.42, z1: 10.52, sill: 0.90, height: 1.30 },
    // Rodape recuado, portas inteiricas ate "top" na cor Alpes e fechamento ate o teto.
    plinth: 0.15, top: 2.68, board: 0.018,
    // Puxador de regua saliente em nogueira, do pe da porta ate "top", na borda em que as duas
    // portas se encontram.
    handle: { width: 0.035, depth: 0.022, top: 1.33 },
    // Filete de sombra entre as frentes de gaveta da mesma cor.
    lineShade: 0.70,
    // Tudo em off-white (colors.body), por dentro e por fora. O fundo leva uma leve sombra para as
    // prateleiras aparecerem.
    backShade: 0.87,
    // Cava no alto das gavetas, que serve de puxador.
    notch: { width: 0.14, height: 0.028, shade: 0.62 },
    // Trechos do quarto (oeste) para a porta da suite (leste). "doors" lista o lado da dobradica
    // de cada folha. Cada parte ocupa uma fracao "from".."to" da largura e a altura "bottom".."top".
    sections: [
        { type: "bench", name: "Penteadeira", width: 1.39 },
        { type: "wardrobe", name: "Guarda-roupa", width: 1.20, doors: ["left", "right"], parts: GUARDA_ROUPA },
        { type: "wardrobe", name: "Guarda-roupa", width: 1.20, doors: ["left", "right"], parts: GUARDA_ROUPA },
        // Roupeiro: seis nichos de 35 cm (o de baixo com gavetas) e a sobra no alto.
        { type: "wardrobe", name: "Roupeiro", width: 1.20, doors: ["left", "right"], parts: [
            { from: 0, to: 0.5, bottom: 0.15, top: 0.50, drawers: 2 },
            { from: 0.5, to: 1, bottom: 0.15, top: 0.50, drawers: 2 },
            { from: 0, to: 0.5, bottom: 0.50, top: 2.25, shelves: [0.85, 1.20, 1.55, 1.90] },
            { from: 0.5, to: 1, bottom: 0.50, top: 2.25, shelves: [0.85, 1.20, 1.55, 1.90] },
            { from: 0, to: 1, bottom: 2.25, top: 2.68 }
        ] },
        { type: "wardrobe", name: "Cabideiro", width: 0.60, doors: ["left"], parts: [
            { from: 0, to: 1, bottom: 0.15, top: 2.15, rods: [2.06] },
            { from: 0, to: 1, bottom: 2.15, top: 2.68 }
        ] },
        // Nichos de 20 cm.
        { type: "wardrobe", name: "Nichos", width: 0.60, doors: ["right"], parts: [
            { from: 0, to: 1, bottom: 0.15, top: 2.15, shelves: [0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, 1.75, 1.95] },
            { from: 0, to: 1, bottom: 2.15, top: 2.68 }
        ] }
    ],
    // Penteadeira em nogueira, na mesma profundidade do guarda-roupa (run.depth): duas gavetas sobre o vao das pernas e gaveteiro ao lado.
    bench: {
        // Rasgo no alto de cada gaveta, fechado ao fundo pela propria madeira.
        grip: { height: 0.025, shade: 0.55 },
        height: 0.85, thickness: 0.04,
        desk: { width: 0.79, drawer: 0.15, columns: 2 }, drawers: 4,
        // Espelho de parede, centrado no vao das pernas.
        mirror: { width: 0.60, height: 0.80, bottom: 1.05, frame: 0.015, depth: 0.02 }
    },
    // "tourBody" compensa a luz mais fria do tour.
    colors: { body: 0xf4f5ee, tourBody: 0xfff6e6, rod: 0x8d8f93, joint: 0x979da3, floor: 0xb9aa98, glass: 0xbcd3da, frame: 0x1c1c1e, door: 0xf2f0ec,
        mirror: 0xdfe6e8 }
};

if (typeof module !== "undefined") module.exports = MASTER_CLOSET_DATA;
