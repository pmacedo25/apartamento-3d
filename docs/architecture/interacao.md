# Guia da área: interação e interface

## Leitura rápida

- Responsabilidade: modos de visão, entrada do usuário, portas, medição e HUD.
- Loop e funções expostas ao HTML: `src/core/main.js :: animate` e bloco `window.*`.

## Rotas de mudança

| Intenção | Arquivo | Símbolos |
| --- | --- | --- |
| Modos, teleporte, altura de corte, FOV | `src/interaction/view-modes.js` | `setMode`, `teleportTo`, `setWallsHeight` |
| Teclado, mouse, toque, joystick | `src/interaction/input.js` | `setupEvents`, `setupTouchControls` |
| Caminhar e cômodo atual | `src/interaction/movement.js` | `updateFPSMovement`, `updateCurrentRoomDisplay` |
| Abrir e fechar portas | `src/interaction/doors.js` | `toggleDoor`, `updateNearestDoorHUD` |
| Trena | `src/interaction/measure.js` | `toggleMeasure`, `handleMeasureClick` |
| Minimapa | `src/ui/minimap.js` | `initMinimap`, `renderMinimap` |
| Avisos e menu lateral | `src/ui/hud.js` | `showDoorToast`, `toggleSidebar` |

## Interface

- Estrutura: `index.html`. Estilo: `css/style.css`.
- Handlers `onclick` do HTML chamam funções publicadas em `window` por `src/core/main.js`.
- Arquivo JS novo precisa de tag em `index.html` antes de `src/core/main.js`.

## Ferramentas

- `tools/bundle_single_file.py`: embute CSS e JS em `apartamento-3d-compartilhavel.html`.
- `tools/encode_image.py`: gera `assets/plan_image_b64.js` a partir do PNG da planta.
- `tools/download_libs.py`: baixa o Three.js para `lib/` se faltar.
- `tools/smoke_test_browser.py`: teste de fumaça no Edge (requer `playwright`).
