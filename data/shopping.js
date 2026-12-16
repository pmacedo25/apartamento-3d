// Itens do modelo que tem link de compra (docs/inventario.md).
// boxes = [x0, x1, y0, y1, z0, z1] em metros, nas coordenadas da planta: onde o mouse encontra o item.
// Itens pequenos usam "boxes" e o icone aparece junto do mouse. Pisos e paredes usam "places", um por
// ambiente: o icone aparece sempre no ponto "anchor" [x, y, z] daquele ambiente.
const SHOPPING_ITEMS = [
    { id: "cuba", name: "Cuba Roma 35 cm, Sensea", detail: "R$ 499,90",
      url: "https://www.leroymerlin.com.br/cuba-para-banheiro-de-apoio-35cm-redondo-louca-roma-branco-sensea_92349082",
      boxes: [[10.04, 10.39, 0.78, 0.90, 1.215, 1.565]] },
    { id: "tinta_lavabo", name: "Tinta Mergulho Sereno, Coral", detail: "87BG 27/077",
      url: "https://www.coral.com.br/pt/paletas-de-cor#tabId=paletas-de-cores",
      places: [{ anchor: [10.40, 2.25, 0.75], boxes: [[10.40, 10.415, 0.05, 2.70, 0.47, 2.01]] }] },
    // Parede da TV e parede do espelho do hall.
    { id: "tinta_madeira", name: "Tinta Madeira Esfumaçada", detail: "código a confirmar",
      url: "https://www.coral.com.br/pt/paletas-de-cor#tabId=paletas-de-cores",
      places: [
          { anchor: [10.40, 2.40, 4.90], boxes: [[10.40, 10.42, 0.05, 2.70, 3.20, 6.62]] },  // sala
          { anchor: [12.05, 2.45, 3.19], boxes: [[10.42, 12.22, 0.05, 2.70, 3.19, 3.20]] }   // hall
      ] },
    // Parede dos quadros, de um lado e do outro da passagem.
    { id: "tinta_sala", name: "Tinta Cielo Blanco, Coral", detail: "43YY 81/051",
      url: "https://www.coral.com.br/pt/paletas-de-cor/cielo-blanco-2227102",
      places: [{ anchor: [8.35, 2.20, 6.60],
          boxes: [[5.22, 8.91, 0.05, 2.70, 6.60, 6.62], [9.91, 10.42, 0.05, 2.70, 6.60, 6.62]] }] },
    // Sala, hall, corredor, closet e as tres suites.
    { id: "piso", name: "Piso laminado Nogueira Natural, Eucafloor", detail: "R$ 69,90/m²",
      url: "https://www.telhanorte.com.br/piso-laminado-prime-click-nogueira-natural-21x1-36-caixa-8-pecas-eucafloor-1461460/p",
      places: [
          { anchor: [9.40, 0.02, 2.80], boxes: [[5.22, 10.42, 0, 0.01, 2.09, 6.62]] },    // sala
          { anchor: [11.43, 0.02, 2.10], boxes: [[10.52, 12.34, 0, 0.01, 0.93, 3.28]] },  // hall
          { anchor: [9.20, 0.02, 7.23], boxes: [[7.84, 10.52, 0, 0.01, 6.70, 7.77]] },    // corredor
          { anchor: [2.95, 0.02, 8.85], boxes: [[1.46, 4.45, 0, 0.01, 6.70, 11.0]] },     // suite master
          { anchor: [6.15, 0.02, 7.53], boxes: [[4.45, 7.84, 0, 0.01, 6.70, 8.36]] },     // closet
          { anchor: [9.18, 0.02, 9.65], boxes: [[7.84, 10.52, 0, 0.01, 8.31, 11.0]] },    // suite 2
          { anchor: [11.87, 0.02, 6.28], boxes: [[10.52, 13.23, 0, 0.01, 4.77, 7.80]] }   // suite 1
      ] }
];

if (typeof module !== "undefined") module.exports = SHOPPING_ITEMS;
