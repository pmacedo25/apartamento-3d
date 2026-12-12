# Guia da área: planta (dados)

## Leitura rápida

- Responsabilidade: descrever o apartamento em dados, sem lógica de desenho.
- Entrada: `window.APARTMENT_GEOMETRY`, criado em `data/apartment.js` e completado pelos demais `data/*.js`.
- Unidades: metros. `x` cresce para leste, `z` para sul, `y` para cima.
- Depois de editar: recarregue `index.html`; gere o bundle se for compartilhar.

## Paredes e vãos

Arquivo `data/walls.js`, uma entrada por parede; localize pelo `id` ou pelo `label` do vão.

- `x1,z1` a `x2,z2`: eixo da parede. `thick`: espessura. `height`: altura.
- `type`: `exterior`, `interior`, `railing` (guarda-corpo), `sliding_glass_wall` (3 folhas).
  O código também trata `beam` e `countertop`.
- Portas de giro: `hinge` (`start` ou `end`, ponta da dobradiça) e `opens` (`n`, `s`, `e`, `w`).
- Origem dos dados: o canto `(0,0)` coincide com o de `assets/apartment_floor_plan.png` (157,48 px por metro),
  então qualquer medida pode ser conferida com a opção "Planta Original no Chão".
- `openings[]`: `type` (`door`, `window`, `ventilation`, `opening`, `sliding_door`, `sliding_door_2f`),
  `start` (distância a partir de `x1,z1`), `width`, `height`, `sill` (peitoril), `label`.
- `start + width` não deve passar do comprimento da parede.
- Desenho: `src/scene/walls.js :: buildWalls`.

## Cômodos

Arquivo `data/rooms.js`.

- `extraBoxes`: retângulos adicionais para cômodos em L.
- `box`: `[x1, z1, x2, z2]`; define piso, forro, rótulo, minimapa e detecção do cômodo.
- `floor`: `wood` (laminado madeira média) ou `tile_gray` (piso frio 60x60 cinza claro).
- `short`: rótulo usado na barra de cômodos.
- `spawn`: `[x, y, z, rotaçãoY]` do teleporte; `y` é substituído pela altura do observador.
- `area`: valor informado, não é calculado a partir de `box`.
- Cômodo novo também precisa de um botão em `index.html` (`onclick="goToRoom('<id>')"`).
  A área do botão é atualizada por `src/core/state.js :: syncSidebarAreas`.

## Pilares, shafts e equipamentos

- `data/structure.js`: `pillars` e `shafts`, caixas com canto `x,z`, `w`, `d`, `h`.
- `data/fixtures.js`: `type` em `counter_sink`, `laundry_tub`, `gourmet_counter`, `barbecue`,
  `double_vanity`, `vanity`, `toilet`, `shower_box`. Desenho em `src/scene/fixtures.js :: buildFixtures`.
- Vaso: `x,z,w,d` é o retângulo ocupado; `rotY` indica para onde a bacia olha.
- Box: um retângulo fino por vidro; `shower_pos` e `shower_rot` posicionam o chuveiro.
- `type` sem tratamento não desenha nada (`ac_condenser` está nesse caso).

## Contorno externo

`data/apartment.js :: layout` concentra o que depende do tamanho da planta:

- `center`: centro usado para posicionar a cena.
- `slab`: laje sob o apartamento.
- `walkBounds`: limites do caminhar em 1ª pessoa.
- `minimap`: extensão representada no minimapa.
- `planImage`: tamanho em metros da planta desenhada no piso.
- `start`: posição inicial do observador.
- `lowWallHeight` e `planWallHeight`: altura do modo paredes baixas e da planta 2D.

Enquadramento da câmera da maquete e da planta 2D: `src/interaction/navigation.js :: frameApartment`.

## Lacunas conhecidas

- A colisão é só o retângulo `walkBounds`; não há colisão com paredes.
