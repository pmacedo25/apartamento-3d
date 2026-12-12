// Regras de montagem do movel da sala, sem renderizacao.
const LivingLayout = (function () {
    // Vaos ate o nicho da caixa de som. O de gaveta (moduleWidth) vem depois de
    // "doorsBefore" portas (0 = na ponta esquerda); as portas repartem o resto da largura.
    function slots(data) {
        const { x0, moduleWidth, doorCount, drawerSlots, doorsBefore = 0 } = data.cabinet;
        const doorWidth = (niche(data).x0 - x0 - drawerSlots * moduleWidth) / doorCount;
        let left = x0;
        return Array.from({ length: drawerSlots + doorCount }, (_, i) => {
            const drawer = i >= doorsBefore && i < doorsBefore + drawerSlots;
            const slot = { x0: left, x1: left + (drawer ? moduleWidth : doorWidth), drawer };
            left = slot.x1;
            return slot;
        });
    }

    // Folhas do armario, em pares com as dobradicas nas bordas externas.
    function doors(data) {
        const { y0, y1, depth, board } = data.cabinet;
        return slots(data).filter(slot => !slot.drawer).map((slot, i) => Object.assign({}, slot, {
            y0: y0 + board, y1: y1 - board, depth, hinge: i % 2 === 0 ? "left" : "right"
        }));
    }

    // Altura do eixo da chapa que separa o nicho (em cima) da gaveta (embaixo).
    function split(data) {
        const { y1, board, receiver } = data.cabinet;
        return y1 - board - receiver.nicheHeight - board / 2;
    }

    function drawers(data) {
        const { y0, depth, board } = data.cabinet;
        return slots(data).filter(slot => slot.drawer).map(slot => Object.assign({}, slot, {
            y0: y0 + board, y1: split(data) - board / 2, depth
        }));
    }

    function openNiches(data) {
        const { x0: start, y1, depth, board } = data.cabinet;
        return slots(data).filter(slot => slot.drawer).map(slot => {
            // Na ponta a chapa fica inteira dentro do vao; no meio, metade de cada lado.
            const x0 = slot.x0 + (slot.x0 === start ? board : board / 2);
            const x1 = slot.x1 - board / 2;
            return Object.assign({}, slot, {
                y0: split(data) + board / 2, y1: y1 - board, depth, clear: { x0, x1, width: x1 - x0 }
            });
        });
    }

    // Modulo da caixa de som, na ponta direita, e o seu vao livre. A chapa da esquerda
    // fica centrada na divisa, como nos demais modulos.
    function niche(data) {
        const { x1, y0, y1, board, moduleWidth: width } = data.cabinet;
        const x0 = x1 - width;
        return { x0, x1, y0, y1, clear: { x0: x0 + board / 2, x1: x1 - board,
            width: width - 1.5 * board, height: y1 - y0 - 2 * board } };
    }

    // Posicao (face esquerda) das chapas verticais do armario: nos dois lados do vao
    // com gaveta, a cada par de portas e nos dois lados do nicho da caixa de som.
    function dividers(data) {
        const { x0, x1, board } = data.cabinet;
        const list = slots(data);
        const result = [x0];
        let run = 0;
        for (let i = 1; i < list.length; i++) {
            run = list[i - 1].drawer ? 0 : run + 1;
            if (list[i].drawer || list[i - 1].drawer || run % 2 === 0) result.push(list[i].x0 - board / 2);
        }
        return result.concat(niche(data).x0 - board / 2, x1 - board);
    }

    // Laterais nos dois cantos da parede.
    function sides(data) {
        const { width, height } = data.wall;
        return [0, width - data.board].map(x0 => ({
            x0, x1: x0 + data.board, y0: 0, y1: height, depth: data.sidePanels.depth
        }));
    }

    // Chapas verticais intermediarias, com a espessura padrao.
    function uprights(data) {
        return data.uprights.map(u => ({ x0: u.x, x1: u.x + data.board, y0: u.y0, y1: u.y1, depth: u.depth }));
    }

    // Cada peca de marcenaria como uma caixa nominal.
    function parts(data) {
        const panels = uprights(data).map(u => Object.assign({ name: "painel vertical" }, u));
        const shelves = data.shelves.map(s => ({
            name: "prateleira", x0: s.x0, x1: s.x1, y0: s.y - data.board, y1: s.y, depth: s.depth
        }));
        const ends = sides(data).map(side => Object.assign({ name: "lateral" }, side));
        const leaves = doors(data).map(leaf => Object.assign({ name: "porta lisa" }, leaf))
            .concat(drawers(data).map(box => Object.assign({ name: "gaveta" }, box)))
            .concat(openNiches(data).map(box => Object.assign({ name: "nicho do receiver (vão livre)" }, box,
                { x0: box.clear.x0, x1: box.clear.x1 })))
            .concat(drawers(data).map(slot => Object.assign({ name: "chapa entre nicho e gaveta (MDF)" }, slot,
                { y0: split(data) - data.cabinet.board / 2, y1: split(data) + data.cabinet.board / 2 })));
        const open = niche(data);
        const speakerNiche = Object.assign({ name: "nicho da caixa de som (vão livre)", depth: data.cabinet.depth },
            { x0: open.clear.x0, x1: open.clear.x1,
              y0: open.y0 + data.cabinet.board, y1: open.y1 - data.cabinet.board });
        return panels.concat(shelves, ends, leaves, speakerNiche);
    }

    // Linhas iguais viram uma so, com a quantidade.
    function summary(data) {
        const rows = new Map();
        parts(data).forEach(part => {
            const width = part.x1 - part.x0;
            const height = part.y1 - part.y0;
            const key = [part.name, width, height, part.depth].map(v => typeof v === "number" ? v.toFixed(3) : v).join("|");
            const row = rows.get(key) || { name: part.name, width, height, depth: part.depth, count: 0 };
            row.count++;
            rows.set(key, row);
        });
        return Array.from(rows.values());
    }

    // Divisao da largura da parede: lateral, modulos do armario e lateral.
    function widthChain(data) {
        const starts = slots(data).map(slot => slot.x0);
        return [0].concat(starts, niche(data).x0, data.cabinet.x1, data.wall.width);
    }

    function tvBox(data) {
        const { centerX, width, bottom, height } = data.tv;
        return { x0: centerX - width / 2, x1: centerX + width / 2, y0: bottom, y1: bottom + height };
    }

    return { sides, uprights, slots, doors, split, drawers, openNiches, niche, dividers, parts, summary, widthChain, tvBox };
})();

if (typeof module !== "undefined") module.exports = LivingLayout;
