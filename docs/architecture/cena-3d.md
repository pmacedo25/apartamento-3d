# Guia da área: cena 3D

## Leitura rápida

- Responsabilidade: transformar os dados de `data/` em objetos Three.js.
- Primeiro símbolo: `src/core/main.js :: init` (ordem de construção).
- Estado compartilhado (grupos, cena, câmera): `src/core/state.js`.

## Rotas de mudança

| Intenção | Arquivo | Símbolos |
| --- | --- | --- |
| Texturas e materiais | `src/scene/materials.js` | `initTextures`, `wallMaterial` e demais constantes |
| Luz dia, ocaso, noite | `src/scene/lighting.js` | `setupLighting` |
| Pisos, forro, laje | `src/scene/floors.js` | `buildFloors` |
| Paredes e recorte dos vãos | `src/scene/walls.js` | `buildWalls` |
| Corte horizontal e tijolo no topo | `src/scene/cut.js` | `enableWallCut`, `addWallCap`, `applyWallCut` |
| Portas, janelas, correr, guarda-corpo | `src/scene/openings.js` | `buildDoorFrameAndLeaf`, `buildSlidingGlassWall`, `buildSlidingDoor2Leaves` |
| Pilares e shafts | `src/scene/structure.js` | `buildPillars`, `buildShafts` |
| Bancadas, louças, boxes | `src/scene/fixtures.js` | `buildFixtures`, `buildFaucet` |
| Móveis planejados da cozinha: medidas e módulos | `data/kitchen.js` | `KITCHEN_DATA` |
| Bancada da passagem para a sala e banquetas | `data/kitchen.js` | `KITCHEN_DATA.island`, `buildIslandUnit` |
| Regras da marcenaria (colunas, portas, adega, medidas) | `src/scene/kitchen-layout.js` | `KitchenLayout` |
| Geometria e materiais da marcenaria | `src/scene/kitchen-build.js` | `buildKitchenUnit`, `createKitchenMaterials` |
| Cozinha no tour | `src/scene/kitchen.js` | `buildKitchen` |
| Portas e gavetas clicáveis da marcenaria | `src/scene/joinery.js` | `addJoineryDoor` |
| Móvel da TV na sala: medidas | `data/living.js` | `LIVING_DATA` |
| Regras do móvel da sala (módulos, nichos, cotas) | `src/scene/living-layout.js` | `LivingLayout` |
| Geometria do móvel da sala | `src/scene/living-build.js` | `buildLivingUnit` |
| Cores de madeira, armário superior, piso e azulejo | `data/finishes.js` (ajuste de tom para a luz do tour em `data/finishes-tour.js`) | `WOOD_FINISH`, `UPPER_COLOR`, `FLOOR_COLOR`, `SPLASH_COLOR` |
| Texturas do piso laminado e do tapete | `src/scene/finish-textures.js` | `createPlankTexture`, `createRugTexture` |
| Veios da madeira em escala real | `src/scene/wood-grain.js` | `WoodGrain`, `fitWoodGrain` |
| Banho master (tour e protótipo) | `data/master-bath.js`, `src/scene/bath-layout.js`, `src/scene/bath-build.js`, `src/scene/baths.js`, `prototipos/banho-master/` | `MASTER_BATH_DATA`, `BathLayout`, `buildBathFurniture`, `buildBath` |
| Gabinete do banho 2 (tour e protótipo; bancada de MDF e cuba de apoio) | `data/bath2.js`, `prototipos/banho-2/`, com a mesma marcenaria de `src/scene/bath-build.js` | `BATH2_DATA` |
| Gabinete do banho 1 (o mesmo do banho 2, na parede norte; só no tour) | `data/bath1.js` | `BATH1_DATA` |
| Palco comum dos protótipos de banheiro | `prototipos/palco-banheiro.js` | `createBathStage` |
| Armário da suíte master (tour e protótipo) | `data/master-closet.js`, `src/scene/closet-layout.js`, `src/scene/closet-build.js`, `src/scene/closets.js`, `prototipos/suite-master/` | `MASTER_CLOSET_DATA`, `ClosetLayout`, `buildClosetFurniture`, `buildCloset` |
| Guarda-roupa infantil da Suíte 2 (tour e protótipo) | `data/kids-closet.js`, `prototipos/suite-2/`, com a mesma marcenaria de `src/scene/closet-build.js` e `src/scene/closets.js` | `KIDS_CLOSET_DATA` |
| Palco comum dos protótipos de armário | `prototipos/palco-armario.js` | `createClosetStage` |
| Cotas e enquadramento dos protótipos | `prototipos/vistas.js` | `createViewTools` |
| Sala no tour (móvel e móveis soltos) | `src/scene/living.js` | `buildLiving` |
| Sofá, mesa, cadeiras e decoração: medidas e posições | `data/living-room.js`, `src/scene/living-room-layout.js` | `ROOM_DATA`, `RoomLayout` |
| Geometria dos móveis soltos da sala | `src/scene/living-room-build.js` | `buildRoomFurniture` |
| Medidas do lavabo | `data/washroom.js` | `WASHROOM_DATA` |
| Posições e folgas do lavabo | `src/scene/washroom-layout.js` | `WashroomLayout` |
| Bancada, louças e objetos do lavabo | `src/scene/washroom-build.js` | `buildWashroomFurniture` |
| Lavabo no tour e parede de destaque | `src/scene/washroom.js` | `buildWashroom` |
| Espelho do hall | `data/hall.js`, `src/scene/hall-layout.js`, `src/scene/hall.js` | `HALL_DATA`, `HallLayout`, `buildHall` |
| Itens com link de compra e onde o mouse os encontra | `data/shopping.js`, `src/scene/shopping-layout.js` | `SHOPPING_ITEMS`, `ShoppingLayout` |
| Ícone de compra no tour e nos protótipos | `src/ui/shop-links.js` | `createShopLinks` |
| Caminho do passeio pelos vãos abertos (clique no piso) | `src/interaction/walk-route.js` | `WalkRoute` |
| Planta no piso e rótulos | `src/scene/annotations.js` | `buildFloorPlanOverlay`, `buildRoomLabels` |
| Renderer WebGL | `src/core/renderer.js` | `createSafeRenderer` |

## Corte das paredes

- O corte é um plano de recorte aplicado aos materiais de alvenaria e esquadrias; nada é escalado.
- Todo bloco novo de alvenaria precisa de `addWallCap`, senão fica oco quando cortado.

## Planta no piso

- `buildFloorPlanOverlay` lê `APARTMENT_PLAN_B64` de `assets/plan_image_b64.js`.
- Tamanho em metros: `data/apartment.js :: layout.planImage`.

## Protótipo da cozinha

`prototipos/cozinha/index.html` mostra a parede sozinha, com cotas por peça. Usa os mesmos dados e módulos do tour.

## Protótipo da sala

`prototipos/sala/`: móvel da TV na parede leste da sala. O móvel e os móveis soltos usam os mesmos dados e a mesma geometria do tour; `ambiente-build.js` monta só o cenário em volta; `cena.js` cuida só do cenário, das vistas e das cotas.

`prototipos/lavabo/`: lavabo (bancada suspensa na parede leste). O tour usa os mesmos dados e a mesma geometria (`src/scene/washroom.js`); `cena.js` monta só o cenário, as vistas e as cotas do protótipo.

`prototipos/index.html` (`ambientes.js`, `navegacao.js`) reúne os protótipos com um botão por cômodo. O arquivo único é `prototipos/prototipo-apartamento.html`.
