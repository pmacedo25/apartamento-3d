// Paredes: eixo (x1,z1)-(x2,z2), medido nos vetores de docs/planta_original.pdf.
// openings.start = distancia a partir de (x1,z1).
// Portas de giro: hinge = ponta da dobradica ("start" ou "end"); opens = lado para onde abre (n, s, e, w).
window.APARTMENT_GEOMETRY.walls = [
    // Fachada norte
    { id: "north_service", x1: 0.8, z1: 0.07, x2: 3.85, z2: 0.07, thick: 0.22, height: 2.7, type: "exterior", openings: [] },
    { id: "north_kitchen", x1: 3.85, z1: 0.07, x2: 10.52, z2: 0.07, thick: 0.22, height: 2.7, type: "exterior", openings: [] },
    { id: "north_hall", x1: 10.62, z1: 0.925, x2: 12.23, z2: 0.925, thick: 0.21, height: 2.7, type: "exterior",
      openings: [
        { type: "door", start: 0.72, width: 0.84, height: 2.1, hinge: "end", opens: "s", label: "Porta Entrada Social" }
      ] },

    // Fachada oeste: guarda-corpo continuo (lavanderia e terraco) e pilaretes da lavanderia
    { id: "rail_west", x1: 0.63, z1: 0.07, x2: 0.63, z2: 6.56, thick: 0.12, height: 1.2, type: "railing", openings: [] },
    { id: "rail_west_north_end", x1: 0.63, z1: 0.07, x2: 0.8, z2: 0.07, thick: 0.12, height: 1.2, type: "railing", openings: [] },
    { id: "service_pier_north", x1: 0.925, z1: 0.18, x2: 0.925, z2: 0.73, thick: 0.25, height: 2.7, type: "exterior", openings: [] },
    { id: "service_pier_south", x1: 0.925, z1: 1.4, x2: 0.925, z2: 2.78, thick: 0.25, height: 2.7, type: "exterior", openings: [] },

    // Servico, cozinha, lavabo, hall
    { id: "service_kitchen", x1: 3.85, z1: 0.07, x2: 3.85, z2: 2.07, thick: 0.22, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.91, width: 0.86, height: 2.1, hinge: "end", opens: "w", label: "Porta Serviço" }
      ] },
    { id: "service_terrace", x1: 1.05, z1: 2.07, x2: 3.65, z2: 2.07, thick: 0.19, height: 2.7, type: "interior", openings: [] },
    { id: "kitchen_terrace", x1: 3.85, z1: 2.7, x2: 5.12, z2: 2.7, thick: 0.17, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.19, width: 0.91, height: 2.1, hinge: "start", opens: "n", label: "Porta Cozinha / Terraço" }
      ] },
    { id: "kitchen_living_return", x1: 5.12, z1: 2.09, x2: 5.12, z2: 2.7, thick: 0.2, height: 2.7, type: "interior", openings: [] },
    { id: "kitchen_living", x1: 5.12, z1: 2.09, x2: 9.16, z2: 2.09, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 2.99, width: 0.85, height: 2.1, hinge: "end", opens: "n", label: "Porta Cozinha / Sala" }
      ] },
    { id: "lavabo_west", x1: 9.16, z1: 0.07, x2: 9.16, z2: 2.09, thick: 0.15, height: 2.7, type: "interior", openings: [] },
    { id: "lavabo_south", x1: 9.16, z1: 2.09, x2: 10.62, z2: 2.09, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.14, width: 0.66, height: 2.1, hinge: "start", opens: "n", label: "Porta Lavabo" }
      ] },
    { id: "lavabo_hall", x1: 10.52, z1: 1.03, x2: 10.52, z2: 2.17, thick: 0.21, height: 2.7, type: "interior", openings: [] },
    { id: "hall_bath1", x1: 10.42, z1: 3.28, x2: 12.23, z2: 3.28, thick: 0.16, height: 2.7, type: "interior", openings: [] },

    // Fachada leste
    { id: "bath1_north_facade", x1: 12.23, z1: 3.26, x2: 13.34, z2: 3.26, thick: 0.2, height: 2.7, type: "exterior", openings: [] },
    { id: "east_acoustic", x1: 13.23, z1: 3.26, x2: 13.23, z2: 7.3, thick: 0.21, height: 2.7, type: "exterior", openings: [] },

    // Suite 1, banho 1, terraco tecnico
    { id: "suite1_west", x1: 10.52, z1: 3.28, x2: 10.52, z2: 9.45, thick: 0.2, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 3.58, width: 0.74, height: 2.1, hinge: "end", opens: "e", label: "Porta Suíte 1" }
      ] },
    { id: "bath1_suite1", x1: 10.52, z1: 4.77, x2: 13.12, z2: 4.77, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.14, width: 0.71, height: 2.1, hinge: "start", opens: "n", label: "Porta Banho 1" }
      ] },
    { id: "suite1_tech_terrace", x1: 10.52, z1: 7.8, x2: 13.12, z2: 7.8, thick: 0.22, height: 2.7, type: "exterior",
      openings: [
        { type: "sliding_door_2f", start: 0.54, width: 1.8, height: 2.45, sill: 0.05, label: "Porta de Correr Suíte 1 / Varanda Técnica" }
      ] },
    { id: "rail_tech_terrace", x1: 10.62, z1: 9.05, x2: 13.12, z2: 9.05, thick: 0.1, height: 1.2, type: "railing", openings: [] },

    // Terraco gourmet e sala
    { id: "living_terrace_north", x1: 5.12, z1: 2.7, x2: 5.12, z2: 2.88, thick: 0.2, height: 2.7, type: "interior", openings: [] },
    { id: "esquadria_living_terraco", x1: 5.17, z1: 2.88, x2: 5.17, z2: 6.4, thick: 0.1, height: 2.7, type: "sliding_glass_wall", openings: [] },
    { id: "living_terrace_south", x1: 5.12, z1: 6.4, x2: 5.12, z2: 6.7, thick: 0.2, height: 2.7, type: "interior", openings: [] },
    { id: "terrace_master", x1: 0.43, z1: 6.67, x2: 5.22, z2: 6.67, thick: 0.22, height: 2.7, type: "exterior", openings: [] },

    // Circulacao e suite master
    { id: "living_bedrooms", x1: 5.12, z1: 6.7, x2: 10.52, z2: 6.7, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "opening", start: 3.79, width: 1.0, height: 2.1, label: "Passagem para os quartos" }
      ] },
    { id: "master_corridor", x1: 7.84, z1: 6.7, x2: 7.84, z2: 8.36, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.71, width: 0.76, height: 2.1, hinge: "end", opens: "w", label: "Porta Suíte Master" }
      ] },
    { id: "master_west", x1: 1.46, z1: 6.7, x2: 1.46, z2: 11.0, thick: 0.22, height: 2.7, type: "exterior",
      openings: [
        { type: "window", start: 1.72, width: 2.1, sill: 0.9, height: 1.3, label: "Janela Suíte Master" }
      ] },

    // Banhos, suite 2 e nicho do roupeiro
    { id: "baths_north", x1: 4.38, z1: 8.36, x2: 7.92, z2: 8.36, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.87, width: 0.65, height: 2.1, hinge: "end", opens: "s", label: "Porta Banho Master" }
      ] },
    { id: "bath_master_west", x1: 4.45, z1: 8.36, x2: 4.45, z2: 11.0, thick: 0.14, height: 2.7, type: "interior", openings: [] },
    { id: "bath_master_bath2", x1: 6.345, z1: 8.36, x2: 6.345, z2: 11.0, thick: 0.15, height: 2.7, type: "interior", openings: [] },
    { id: "bath2_suite2", x1: 7.84, z1: 8.31, x2: 7.84, z2: 11.0, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.19, width: 0.67, height: 2.1, hinge: "start", opens: "w", label: "Porta Banho 2" }
      ] },
    { id: "suite2_entry", x1: 7.84, z1: 8.31, x2: 8.84, z2: 8.31, thick: 0.16, height: 2.7, type: "interior",
      openings: [
        { type: "door", start: 0.15, width: 0.75, height: 2.1, hinge: "start", opens: "s", label: "Porta Suíte 2" }
      ] },
    { id: "niche_return", x1: 8.84, z1: 7.69, x2: 8.84, z2: 8.39, thick: 0.14, height: 2.7, type: "interior", openings: [] },
    { id: "niche_back", x1: 8.77, z1: 7.765, x2: 10.52, z2: 7.765, thick: 0.15, height: 2.7, type: "interior", openings: [] },

    // Fachada sul
    { id: "south_master", x1: 0.97, z1: 11.0, x2: 4.45, z2: 11.0, thick: 0.23, height: 2.7, type: "exterior", openings: [] },
    { id: "south_bath_master", x1: 4.45, z1: 11.0, x2: 6.345, z2: 11.0, thick: 0.23, height: 2.7, type: "exterior",
      openings: [
        { type: "window", start: 0.83, width: 0.8, sill: 1.7, height: 0.6, label: "Janela Banho Master" }
      ] },
    { id: "south_bath2", x1: 6.345, z1: 11.0, x2: 7.84, z2: 11.0, thick: 0.23, height: 2.7, type: "exterior",
      openings: [
        { type: "window", start: 0.52, width: 0.81, sill: 1.7, height: 0.6, label: "Janela Banho 2" }
      ] },
    { id: "south_suite2", x1: 7.84, z1: 11.0, x2: 10.52, z2: 11.0, thick: 0.23, height: 2.7, type: "exterior",
      openings: [
        { type: "window", start: 0.38, width: 1.9, sill: 0.9, height: 1.3, label: "Janela Suíte 2" }
      ] }
];
