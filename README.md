# Tour 3D Interativo — HI VIEW Alto da Boa Vista (125,79 m²)

Este projeto recria em escala **1:1** as proporções exatas da planta oficial de arquitetura (**Hi View — Finais 1 e 6**, pavimentos 4º ao 27º) para navegação 3D interativa em primeira pessoa e maquete orbital.

---

## 🚀 Como Abrir

1. Basta dar um duplo clique no arquivo [`abrir_tour_3d.bat`](abrir_tour_3d.bat) ou abrir diretamente o [`index.html`](index.html) no seu navegador (Google Chrome, Microsoft Edge, Firefox, etc.).
2. O projeto funciona **100% offline**, sem necessidade de instalar programas ou dependências adicionais.

---

## Como ajustar a planta

| O que mudar | Arquivo |
| :--- | :--- |
| Paredes, portas e janelas | `data/walls.js` |
| Cômodos, áreas e pontos de teleporte | `data/rooms.js` |
| Pilares e shafts | `data/structure.js` |
| Bancadas, louças e boxes | `data/fixtures.js` |
| Tamanho externo, minimapa, limites do caminhar | `data/apartment.js` |

Salve e recarregue o `index.html`. Para atualizar o arquivo único de compartilhar:

```powershell
python tools/bundle_single_file.py
```

Rode esse comando antes de publicar: ele também marca a versão de cada arquivo no `index.html`
(`tools/stamp_versions.py`), para o navegador não misturar arquivos antigos e novos.

Mapa do código: [docs/agent/repository-map.md](docs/agent/repository-map.md).

---

## 🕹️ Modos de Navegação

- **🚶 1ª Pessoa (Walkthrough)**:
  - Movimentação: Teclas `W`, `A`, `S`, `D` ou `Setas do Teclado`.
  - Correr: Segure `Shift`.
  - Olhar: clique e arraste. Clicar ou tocar no piso caminha até o ponto.
  - Altura dos olhos calibrada a 1,68 m com colisão física nas paredes.
  - O cabeçalho no topo da tela identifica automaticamente o cômodo e a metragem onde você está pisando.

- **🏠 Maquete 3D (Corte Isométrico / Dollhouse)**:
  - Girar em órbita: Botão esquerdo do mouse e arraste.
  - Zoom: Roda do mouse (scroll).
  - Pan: Botão direito do mouse e arraste.
  - Botão "Paredes baixas" (tecla `P`) e controle de altura de corte (0,80 m a 2,70 m), com tijolo aparente no topo.

- **📐 Planta 2D (Zenital Técnica)**:
  - Vista superior ortográfica para conferência de layout e medidas.

---

## 🛠️ Recursos Integrados

1. **Teletransporte Rápido**: Menu lateral com botões para ir diretamente para qualquer um dos 15 ambientes.
2. **Minimapa 2D em Tempo Real**: Localizado no canto inferior direito, exibe a sua posição e o cone de visão em tempo real. Clicar no minimapa teleporta você para aquele ponto.
3. **Trena / Medidor Digital**: Clique em "Medir Vão" para selecionar dois pontos e verificar distâncias livres em metros e centímetros.
4. **Iluminação Realista**: Alternância entre **Dia** (sol natural entrando pelo terraço a oeste), **Pôr do Sol** e **Noite** (iluminação pontual de teto conforme a planta elétrica).
5. **Planta 1:1 no Piso**: Opção no menu lateral para ligar/desligar a textura da planta original desenhada no chão como gabarito de conferência.

---

## 📐 Especificações do Apartamento (Área Privativa: 125,79 m²)

| Ambiente | Dimensões Úteis (L × P) | Área Estimada | Acabamento do Piso |
| :--- | :--- | :--- | :--- |
| **Sala de Estar / Jantar** | 5,20 m × 4,45 m | 23,1 m² | Laminado Madeira Média |
| **Terraço Gourmet** | 3,97 m × 3,77 m | 15,0 m² | Piso Frio 60×60 Cinza Claro |
| **Suíte Master** | 2,81 m × 4,11 m | 11,6 m² | Laminado Madeira Média |
| **Cozinha** | 5,13 m × 1,82 m | 10,0 m² | Piso Frio 60×60 Cinza Claro |
| **Suíte 1** | 2,50 m × 2,84 m | 7,1 m² | Laminado Madeira Média |
| **Suíte 2** | 2,50 m × 2,50 m | 7,1 m² | Laminado Madeira Média |
| **Área de Serviço** | 2,69 m × 1,78 m | 4,4 m² | Piso Frio 60×60 Cinza Claro |
| **Banho 1 (Suíte 1)** | 2,50 m × 1,33 m | 3,0 m² | Piso Frio 60×60 Cinza Claro |
| **Hall de Entrada** | 1,81 m × 2,17 m | 3,7 m² | Laminado Madeira Média |
| **Terraço Técnico (AC)** | 2,46 m × 1,10 m | 2,7 m² | Piso Frio 60×60 Cinza Claro |
| **Banho 2 (Suíte 2)** | 1,34 m × 2,45 m | 2,9 m² | Piso Frio 60×60 Cinza Claro |
| **Circulação Íntima** | 2,50 m × 0,91 m | 2,7 m² | Laminado Madeira Média |
| **Banho Master (Cuba Dupla)** | 1,75 m × 2,45 m | 3,8 m² | Piso Frio 60×60 Cinza Claro |
| **Lavabo Social** | 1,18 m × 1,54 m | 1,8 m² | Piso Frio 60×60 Cinza Claro |

## Desenhos para o marceneiro

Uma imagem PNG grande por móvel em `docs/marcenaria/` (vista fechada em cima e vista aberta com medidas internas embaixo),
gerado dos mesmos dados do tour. Depois de mudar um móvel, gere de novo:

```powershell
node tools/gerar_desenhos.js
```

Usa o Edge sem janela. Configuração em `data/drawings.js`; o desenho de cada móvel em `tools/desenhos/moveis/`.
