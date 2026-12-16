// Folhas de desenho para o marceneiro. Medidas do papel em milimetros.
const DRAWINGS_CONFIG = {
    output: "docs/marcenaria",
    ceiling: 2.70,
    paper: { width: 420, height: 297 },
    // Area do desenho; o que sobra embaixo recebe a planta, as profundidades e as observacoes.
    drawing: { x: 8, y: 30, width: 404, height: 188 },
    dimension: { first: 7, step: 7, text: 2.6 },
    scales: [10, 15, 20, 25, 30],
    colors: {
        wood: "#c9a27a", cream: "#f4efe3", white: "#fbfbf8", stone: "#e6e3dd", appliance: "#b9b9b9",
        dark: "#4a4a4a", mirror: "#dbe8ee", inside: "#fffdf8", gap: "#8a6a4c"
    }
};

if (typeof module !== "undefined") module.exports = DRAWINGS_CONFIG;
