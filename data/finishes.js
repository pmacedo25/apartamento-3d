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

// Piso vinilico da area seca (tour e prototipo): Artens Medio Narita, regua click de
// 93,5 x 15 cm (docs/inventario.md). Cor da foto enviada (mediana #bca992), compensando a
// luz quente do prototipo.
const VINYL_FLOOR = {
    base: "#a09889",
    tones: ["rgba(255,248,232,0.12)", "rgba(110,94,70,0.07)", "rgba(255,255,255,0.04)"],
    grain: "rgba(122,104,76,0.20)",
    joint: "rgba(104,90,68,0.30)",
    plank: { length: 0.935, width: 0.15 } // reguas correm da varanda para a TV
};

// Tapete geometrico da sala, tracado sobre a foto enviada.
// view = recorte da foto em pixels [x, y, largura, altura]; formas desenhadas em ordem.
// Multiplica a cor do tapete, para compensar a luz de cada cena (branco = sem ajuste).
let RUG_TINT = 0xffffff;

const RUG_PATTERN = {
    view: [44, 58, 826, 1084],
    base: "#dcd8cc", // creme
    shapes: [
        { color: "#a8a6a4", path: "M44,58 L216,58 C216,160 245,250 292,333 L168,333 L168,418 L44,418 Z" },
        { color: "#666d76", path: "M216,58 L540,58 C545,230 690,350 866,353 L866,640 L722,640 L722,333 L292,333 C245,250 216,160 216,58 Z" },
        { color: "#a8a6a4", path: "M298,333 L722,333 L722,637 C500,620 320,500 298,333 Z" },
        { color: "#7d848d", path: "M168,333 L298,333 C320,500 500,620 722,637 L722,1014 L475,1014 L475,800 C475,725 425,672 360,670 L168,668 Z" },
        { color: "#a8a6a4", path: "M275,670 L360,670 C425,672 475,725 475,800 L475,1142 L275,1142 Z" },
        { color: "#72584b", path: "M722,637 L866,637 L866,1142 L566,1142 L566,1014 L722,1014 Z" }
    ]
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
