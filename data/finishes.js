// Acabamentos da cozinha e da sala (aproximacao em tela; confirmar com amostra).
// Usado pelo tour e pelos prototipos.

// Moveis de madeira: a textura e a propria foto enviada (assets/wood_sample_b64.js). tile =
// area real (m) que a foto cobre, com os veios ao longo de "length". tint multiplica a cor,
// para compensar a luz de cada cena (branco = a cor da foto).
const WOOD_FINISH = {
    tile: { width: 0.60, length: 1.20 },
    tint: 0xffffff
};

// Portas do armario superior da cozinha na cor Alpes (branco).
let UPPER_COLOR = 0xf7fafd;

// Piso da cozinha e azulejo da parede da pia: cinza claro (#c9c8c7 na amostra).
// Os valores diferem para compensar a luz quente, que clareia o piso e escurece a parede.
let FLOOR_COLOR = 0xb0b3b8;
let SPLASH_COLOR = 0xcdd4e0;

// Piso laminado da area seca (tour e prototipo): reguas click de 135,7 x 21,7 cm (docs/inventario.md).
// A textura e a amostra de cor enviada (assets/floor_sample_b64.js), que cobre "tile" metros de lado.
// Cada regua do desenho tem o tamanho de uma regua do produto. "tint" multiplica a amostra para
// compensar a luz de cada cena (branco = a cor da amostra); "base" so aparece enquanto ela carrega.
const PLANK_FLOOR = {
    base: "#7a5538",
    tint: "#dfdac6",
    sample: { tile: 0.30 },
    // Cada regua monta a amostra em pedacos, espelhados ou nao e de alturas diferentes, com
    // variacao leve de claridade, para o piso nao parecer carimbado.
    flips: [1, -1],
    shades: [0, 0.05, -0.05, 0.03, -0.03],
    joint: "rgba(50,32,20,0.45)",
    plank: { length: 1.357, width: 0.217 } // reguas correm da varanda para a TV
};

// Tapete liso da sala, na cor creme. view = area da textura em pixels [x, y, largura, altura];
// shapes = formas desenhadas por cima da cor base (nenhuma: tapete liso).
// RUG_TINT multiplica a cor do tapete, para compensar a luz de cada cena (branco = sem ajuste).
let RUG_TINT = 0xffffff;

const RUG_PATTERN = {
    view: [0, 0, 256, 256],
    base: "#d6ccb6", // creme
    shapes: []
};

// Tintas de destaque: sao a cor que aparece na tela, igual em qualquer luz. Confirmar com amostra.
// Lavabo: Coral "Mergulho Sereno" (87BG 27/077). O catalogo digital da #7c8d95; o morador achou
// claro e pediu um tom mais fechado e acinzentado.
const SERENE_PAINT = { color: 0x535e64 };
// Parede da TV e parede do espelho do hall: "Madeira Esfumacada", a partir da amostra (#b0aaa0), escurecida a pedido.
const SMOKED_WOOD_PAINT = { color: 0x8b847a };

// Tinta das paredes: Coral "Algodao Egipcio", tom aproximado (referencia de terceiros).
let WALL_COLOR = 0xe6dfce;
// A luz quente do prototipo escurece a parede e puxa para bege; este brilho devolve o tom.
let WALL_GLOW = 0x101a24;

// Porcelanato: placa quadrada (m) e rejunte fino, num tom perto do da placa.
const PORCELAIN = { size: 0.60, jointWidth: 0.004, base: "#adb3b9", joint: "#979da3" };

// Rodape, batentes e folhas das portas: brancos. Altura do rodape em metros.
const BASEBOARD_HEIGHT = 0.05;
const TRIM_COLOR = 0xffffff;
const TRIM_GLOW = 0x141414;
