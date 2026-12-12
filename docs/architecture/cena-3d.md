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
| Móvel da sala no tour | `src/scene/living.js` | `buildLiving` |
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

`prototipos/sala/`: móvel da TV na parede leste da sala. Usa os mesmos dados e a mesma geometria do tour; `cena.js` cuida só do cenário, das vistas e das cotas.

`prototipos/index.html` (`ambientes.js`, `navegacao.js`) reúne os protótipos com um botão por cômodo. O arquivo único é `prototipos/prototipo-apartamento.html`.
