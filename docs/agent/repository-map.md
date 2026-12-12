# Repository map

Tour 3D do apartamento (HI VIEW, finais 1 e 6). HTML, CSS e JavaScript sem build, com Three.js r128 local.
Scripts clássicos (sem módulos ES) para funcionar por duplo clique: os arquivos compartilham o escopo global
e a ordem das tags em `index.html` importa.

## Como usar

Escolha uma rota, leia a seção indicada do guia e abra só o arquivo e símbolo apontados.

## Rotas por intenção

| Intenção | Guia | Fonte de verdade |
| --- | --- | --- |
| Mover, criar ou remover parede, porta, janela | [planta.md](../architecture/planta.md#paredes-e-vãos) | `data/walls.js` |
| Ajustar cômodo: área, piso, teleporte, contorno | [planta.md](../architecture/planta.md#cômodos) | `data/rooms.js` |
| Ajustar pilar, shaft, bancada, louça ou box | [planta.md](../architecture/planta.md#pilares-shafts-e-equipamentos) | `data/structure.js`, `data/fixtures.js` |
| Planta cresceu ou mudou o contorno externo | [planta.md](../architecture/planta.md#contorno-externo) | `data/apartment.js` |
| Ajustar os móveis da cozinha | [cena-3d.md](../architecture/cena-3d.md#rotas-de-mudança) | `data/kitchen.js` |
| Mudar aparência 3D: materiais, luz, geometria | [cena-3d.md](../architecture/cena-3d.md#rotas-de-mudança) | `src/scene/` (ver guia) |
| Mudar navegação, paredes baixas, portas, trena, minimapa | [interacao.md](../architecture/interacao.md#rotas-de-mudança) | `src/interaction/`, `src/ui/` (ver guia) |
| Mudar telas, botões ou estilo | [interacao.md](../architecture/interacao.md#interface) | `index.html`, `css/style.css` |
| Gerar o HTML único para compartilhar | [interacao.md](../architecture/interacao.md#ferramentas) | `tools/bundle_single_file.py` |

## Evitar sem necessidade

- `archive/`: scripts antigos de extração do PDF, não mantidos.
- `lib/`: Three.js de terceiros.
- `assets/plan_image_b64.js`: imagem em base64, gerada.
- `apartamento-3d-compartilhavel.html`: gerado; não editar.
- `docs/planta_original.pdf`: planta oficial; abrir só para conferir medidas.

## Validação

- Abrir `index.html` e conferir o console sem erros.
- `python tools/smoke_test_browser.py` abre índice e bundle no Edge (requer o pacote `playwright`).
- `node --test tests/` valida as regras da marcenaria da cozinha.
