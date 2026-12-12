// Movel da parede leste da sala. Medidas em metros.
// x: da esquerda (lado do hall) para a direita (lado da passagem); y: do piso para cima.
// Usado pelo tour e pelo prototipo da sala.
const LIVING_DATA = {
    wall: { width: 3.42, height: 2.70 },
    // Canto do movel na planta do tour: face da parede (x) e quina do lado do hall (z).
    placement: { x: 10.42, z: 3.20 },
    board: 0.03,         // espessura unica das prateleiras, paineis e laterais

    // Chapas verticais sobre a parede: x = face esquerda.
    uprights: [
        { x: 0.36, y0: 2.25, y1: 2.70, depth: 0.25 },
        { x: 2.85, y0: 0.63, y1: 2.70, depth: 0.28 }
    ],
    // Prateleiras: y = face de cima.
    shelves: [
        // Prateleira principal, de lateral a lateral, com fita de LED embaixo.
        { x0: 0.03, x1: 3.39, y: 2.25, depth: 0.28, led: true },
        // Nicho estreito entre o painel direito e a lateral.
        { x0: 2.88, x1: 3.39, y: 1.60, depth: 0.25 },
        { x0: 2.88, x1: 3.39, y: 1.12, depth: 0.25 }
    ],
    // Laterais do piso ao teto, encostadas nos dois cantos.
    sidePanels: { depth: 0.40 },
    // Armario suspenso, portas em madeira lisa.
    cabinet: {
        x0: 0.03, x1: 3.39, y0: 0.20, y1: 0.63, depth: 0.40,
        // Da esquerda para a direita: o modulo do receiver (nicho em cima, gaveta embaixo),
        // as portas e o modulo da caixa de som. Os dois nichos tem moduleWidth; as portas
        // dividem por igual o que sobra.
        moduleWidth: 0.63, doorCount: 6, drawerSlots: 1,
        // Medidas tipicas de um receiver Pioneer; conferir com o modelo.
        receiver: { width: 0.435, height: 0.173, depth: 0.37, margin: 0.025, nicheHeight: 0.20 },
        board: 0.018,
        // Nicho aberto na ponta direita. margin = folga minima nas laterais e acima da caixa.
        niche: { margin: 0.05, speaker: { width: 0.32, height: 0.34, depth: 0.28 } }
    },
    tv: { inches: 65, width: 1.45, height: 0.83, depth: 0.05, centerX: 1.71, bottom: 0.66 },
    // Altura maxima do centro da TV para quem assiste sentado.
    seatedViewHeight: 1.20,

    // Objetos de decoracao, so para compor a cena. y = base do objeto.
    decor: [
        { type: "plant", x: 0.14, y: 2.25 },
        { type: "books", x: 0.56, y: 2.25, count: 5 },
        { type: "vase", x: 0.86, y: 2.25, radius: 0.055, height: 0.22, color: 0xc9ab85 },
        { type: "vase", x: 1.45, y: 2.25, radius: 0.11, height: 0.24, color: 0x2b2723 },
        { type: "vase", x: 1.75, y: 2.25, radius: 0.10, height: 0.21, color: 0xe9e1d3 },
        { type: "books", x: 1.99, y: 2.25, count: 3, lying: true },
        { type: "books", x: 2.20, y: 2.25, count: 6 },
        { type: "plant", x: 3.14, y: 2.25 },
        { type: "vase", x: 3.10, y: 1.60, radius: 0.05, height: 0.14, color: 0x3c4044 },
        { type: "books", x: 2.98, y: 1.12, count: 5 },
        { type: "frame", x: 0.20, y: 0.63, width: 0.22, height: 0.28 },
        { type: "lamp", x: 0.56, y: 0.63, height: 0.55 },
        { type: "books", x: 0.90, y: 0.63, count: 3, lying: true },
        { type: "vase", x: 2.54, y: 0.63, radius: 0.09, height: 0.17, color: 0x2b2723 },
        { type: "bush", x: 2.54, y: 0.80 }
    ]
};

if (typeof module !== "undefined") module.exports = LIVING_DATA;
