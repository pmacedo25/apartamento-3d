// Comodos. box = [x1, z1, x2, z2] ate o eixo das paredes; extraBoxes completa comodos em L.
// area = area interna em m2 medida na planta. spawn = [x, y, z, rotacaoY] do teleporte.
window.APARTMENT_GEOMETRY.rooms = [
    { id: "sala", short: "Sala", name: "Living & Estar / Jantar", area: 23.1, box: [5.12, 2.09, 10.52, 6.7], floor: "wood", vinylFloor: true, spawn: [7.2, 1.6, 3.1, 3.14] },
    { id: "terraco", short: "Terraço", name: "Terraço Gourmet", area: 15.0, box: [0.63, 2.7, 5.12, 6.67], extraBoxes: [[0.63, 2.07, 3.85, 2.7]], floor: "tile_gray", finishedFloor: true, spawn: [2.8, 1.6, 4.5, 0.0] },
    { id: "cozinha", short: "Cozinha", name: "Cozinha", area: 10.0, box: [3.85, 0.07, 9.16, 2.09], extraBoxes: [[3.85, 2.09, 5.12, 2.7]], floor: "tile_gray", finishedFloor: true, spawn: [6.4, 1.6, 1.95, 0.0] },
    { id: "servico", short: "Serviço", name: "Área de Serviço", area: 4.4, box: [0.63, 0.07, 3.85, 2.07], floor: "tile_gray", finishedFloor: true, spawn: [2.2, 1.6, 1.3, -1.57] },
    { id: "hall", short: "Hall", name: "Hall Social Privativo", area: 3.7, box: [10.52, 0.93, 12.34, 3.28], floor: "wood", vinylFloor: true, spawn: [11.4, 1.6, 2.3, 1.57] },
    { id: "lavabo", short: "Lavabo", name: "Lavabo Social", area: 1.8, box: [9.16, 0.07, 10.52, 2.09], floor: "tile_gray", finishedFloor: true, spawn: [9.65, 1.6, 1.6, 0.0] },
    { id: "circulacao", short: "Corredor", name: "Circulação Íntima & Roupeiro", area: 2.7, box: [7.84, 6.7, 10.52, 7.77], extraBoxes: [[7.84, 7.77, 8.84, 8.31]], floor: "wood", vinylFloor: true, spawn: [9.2, 1.6, 7.2, 1.57] },
    { id: "suite_master", short: "Suíte Master", name: "Suíte Master", area: 11.6, box: [1.46, 6.7, 4.45, 11.0], floor: "wood", vinylFloor: true, spawn: [3.0, 1.6, 8.8, -1.57] },
    { id: "closet_master", short: "Closet", name: "Closet Master", area: 5.1, box: [4.45, 6.7, 7.84, 8.36], floor: "wood", vinylFloor: true, spawn: [6.0, 1.6, 7.5, 1.57] },
    { id: "banho_master", short: "Banho Master", name: "Banho Master (Cuba Dupla)", area: 3.8, box: [4.45, 8.36, 6.345, 11.0], floor: "tile_gray", finishedFloor: true, spawn: [5.45, 1.6, 9.1, 3.14] },
    { id: "suite2", short: "Suíte 2", name: "Suíte 2", area: 7.1, box: [7.84, 8.31, 10.52, 11.0], extraBoxes: [[8.84, 7.77, 10.52, 8.31]], floor: "wood", vinylFloor: true, spawn: [9.2, 1.6, 9.6, 3.14] },
    { id: "banho2", short: "Banho 2", name: "Banho 2", area: 2.9, box: [6.345, 8.36, 7.84, 11.0], floor: "tile_gray", finishedFloor: true, spawn: [7.3, 1.6, 9.2, 3.14] },
    { id: "suite1", short: "Suíte 1", name: "Suíte 1", area: 7.1, box: [10.52, 4.77, 13.23, 7.8], floor: "wood", vinylFloor: true, spawn: [11.9, 1.6, 6.2, 3.14] },
    { id: "banho1", short: "Banho 1", name: "Banho 1", area: 3.0, box: [10.52, 3.28, 13.23, 4.77], floor: "tile_gray", finishedFloor: true, spawn: [11.3, 1.6, 4.2, -1.57] },
    { id: "terraco_tecnico", short: "Varanda AC", name: "Terraço Técnico (AC)", area: 2.7, box: [10.52, 7.8, 13.23, 9.05], floor: "tile_gray", finishedFloor: true, spawn: [11.6, 1.6, 8.4, 0.0] }
];
