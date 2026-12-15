# Guia da área: interação e interface

## Leitura rápida

- Responsabilidade: modos de visão, entrada do usuário, portas, medição e HUD.
- Loop e funções expostas ao HTML: `src/core/main.js :: animate` e bloco `window.*`.

## Rotas de mudança

| Intenção | Arquivo | Símbolos |
| --- | --- | --- |
| Modos, teleporte, altura de corte, FOV | `src/interaction/view-modes.js` | `setMode`, `teleportTo`, `setWallsHeight`, `toggleLowWalls` |
| Enquadramento, foco em cômodo, toque para ir, zoom, barra de cômodos | `src/interaction/navigation.js` | `frameApartment`, `goToRoom`, `handleTap`, `buildRoomBar` |
| Teclado, mouse, toque, joystick | `src/interaction/input.js` | `setupEvents`, `setupTouchControls` |
| Caminhar e cômodo atual | `src/interaction/movement.js` | `updateFPSMovement`, `updateCurrentRoomDisplay` |
| Abrir e fechar portas | `src/interaction/doors.js` | `toggleDoor`, `updateNearestDoorHUD` |
| Trena | `src/interaction/measure.js` | `toggleMeasure`, `handleMeasureClick` |
| Minimapa | `src/ui/minimap.js` | `initMinimap`, `renderMinimap` |
| Avisos e menu lateral | `src/ui/hud.js` | `showDoorToast`, `toggleSidebar` |

## Navegação

- Maquete e planta: toque ou clique no piso aproxima; duplo toque entra em 1ª pessoa naquele ponto.
- 1ª pessoa: toque no piso caminha até ele; teclado ou joystick cancelam.
- Teclas: `WASD`/setas movem, `P` paredes baixas, `R` ver tudo, `E` porta, `M` trena, `1`/`2`/`3` modos.
- Teclas seguradas ficam em `src/interaction/key-state.js` (`KeyState`): perder o foco da janela solta todas, para o passeio não andar sozinho.
- A altura de corte escolhida vale em todos os modos; a planta 2D limita a `layout.planWallHeight`.
- O rótulo curto da barra de cômodos vem de `short` em `data/rooms.js`.

## Interface

- Estrutura: `index.html`. Estilo: `css/style.css`.
- Handlers `onclick` do HTML chamam funções publicadas em `window` por `src/core/main.js`.
- Arquivo JS novo precisa de tag em `index.html` antes de `src/core/main.js`.

## Ferramentas

- `tools/bundle_single_file.py`: embute CSS e JS em `apartamento-3d-compartilhavel.html` e nos protótipos de arquivo único em `prototipos/` (abrem como arquivo, sem servidor; gerados, fora do Git).
- `tools/encode_image.py`: gera `assets/plan_image_b64.js` a partir do PNG da planta.
- `tools/download_libs.py`: baixa o Three.js para `lib/` se faltar.
- `tools/smoke_test_browser.py`: teste de fumaça no Edge (requer `playwright`).
