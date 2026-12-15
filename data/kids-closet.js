// Guarda-roupa infantil (recem-nascido a 5 anos) embutido no nicho da Suite 2, em metros, nas
// coordenadas da planta do tour (x para leste, z para o sul). Medidas a confirmar no local.
const KIDS_CLOSET_DATA = {
    // Do retorno do nicho (oeste) a parede leste; o fundo e a parede do corredor.
    run: { x0: 8.91, x1: 10.42, back: 7.84, depth: 0.55, height: 2.70 },
    // Contorno da suite, com a porta e a janela.
    room: { x0: 7.92, north: 8.39, south: 10.885 },
    door: { x0: 7.99, x1: 8.74, height: 2.10 },
    window: { x0: 8.22, x1: 10.12, sill: 0.90, height: 1.30 },
    plinth: 0.10, top: 2.68, board: 0.018,
    handle: { width: 0.035, depth: 0.022, top: 1.20 },
    lineShade: 0.70,
    backShade: 0.87,
    notch: { width: 0.14, height: 0.028, shade: 0.62 },
    // Altura que uma crianca de 5 anos alcanca.
    childReach: 1.30,
    // Uma metade com 4 gavetas, 4 nichos iguais e o maleiro; a outra com 2 cabideiros. O maleiro
    // fecha na mesma linha nos dois lados.
    sections: [
        { type: "wardrobe", name: "Gavetas e nichos", width: 0.755, doors: ["left", "right"], parts: [
            { from: 0, to: 1, bottom: 0.10, top: 0.80, drawers: 4 },
            { from: 0, to: 1, bottom: 0.80, top: 2.212, shelves: [1.135, 1.488, 1.841] },
            { from: 0, to: 1, bottom: 2.212, top: 2.68 }
        ] },
        { type: "wardrobe", name: "Cabideiros", width: 0.755, doors: ["left", "right"], parts: [
            { from: 0, to: 1, bottom: 0.10, top: 1.156, rods: [1.058] },
            { from: 0, to: 1, bottom: 1.156, top: 2.212, rods: [2.114] },
            { from: 0, to: 1, bottom: 2.212, top: 2.68 }
        ] }
    ],
    colors: { body: 0xf4f5ee, tourBody: 0xfff6e6, rod: 0x8d8f93, floor: 0xb9aa98, glass: 0xbcd3da, frame: 0x1c1c1e, door: 0xf2f0ec, mirror: 0xdfe6e8 }
};

if (typeof module !== "undefined") module.exports = KIDS_CLOSET_DATA;
