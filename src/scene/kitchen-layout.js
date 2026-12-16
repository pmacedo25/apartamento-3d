// Regras de montagem, sem renderizacao: posicao das colunas e folhas de porta.
const KitchenLayout = (function () {
    function columns(data) {
        let x = 0;
        return data.run.concat([data.fridge]).map(column => {
            const placed = Object.assign({}, column, { x0: x, x1: x + column.width });
            x += column.width;
            return placed;
        });
    }

    // Sobra (positiva) ou falta (negativa) de parede.
    function leftover(data) {
        const used = data.run.concat([data.fridge]).reduce((sum, c) => sum + c.width, 0);
        return Math.round((data.wall.width - used) * 1000) / 1000;
    }

    // Em par, as dobradicas ficam nas bordas externas; folha unica usa zone.hinge.
    function doorLeaves(column, zone) {
        const width = zone.width / zone.leaves;
        return Array.from({ length: zone.leaves }, (_, i) => ({
            x0: column.x0 + zone.dx + i * width,
            x1: column.x0 + zone.dx + (i + 1) * width,
            y0: zone.y0,
            y1: zone.y1,
            depth: zone.depth,
            hinge: zone.leaves === 2 ? (i === 0 ? "left" : "right") : zone.hinge
        }));
    }

    // Prateleiras de uma zona: n tabuas iguais, vaos internos de mesma altura.
    // Devolve a base de cada tabua e a altura livre de cada vao.
    function shelves(zone, board) {
        const count = zone.shelves || 0;
        const inner = zone.y1 - zone.y0 - 2 * board;
        const gap = (inner - count * board) / (count + 1);
        const bases = Array.from({ length: count }, (_, i) => zone.y0 + board + (i + 1) * gap + i * board);
        return { count, bases, gap };
    }

    // Cada peca com medidas nominais (m). "clear" e o vao livre interno de caixas e nichos.
    function parts(data) {
        const list = [];
        const inner = size => size - 2 * data.board;
        columns(data).forEach(column => column.zones.forEach(zone => {
            const x0 = column.x0 + zone.dx;
            const x1 = x0 + zone.width;
            const add = (name, extra) => list.push(Object.assign({
                module: column.label, name, x0, x1, y0: zone.y0, y1: zone.y1,
                width: zone.width, height: zone.y1 - zone.y0, depth: zone.depth
            }, extra));
            const clear = (width, height) => ({ clear: { width, height } });
            if (zone.type === "doors") {
                doorLeaves(column, zone).forEach(leaf => add("porta",
                    { x0: leaf.x0, x1: leaf.x1, width: leaf.x1 - leaf.x0 }));
                if (zone.shelves) add("prateleira", { count: zone.shelves, width: zone.width - 2 * data.board, height: data.board, depth: zone.depth - 0.02 - data.back });
            } else if (zone.type === "drawers") {
                const height = (zone.y1 - zone.y0) / zone.count;
                for (let i = 0; i < zone.count; i++) {
                    add("gaveta", { y0: zone.y0 + i * height, y1: zone.y0 + (i + 1) * height, height });
                }
            } else if (zone.type === "niche") {
                add("nicho aberto", clear(inner(zone.width), inner(zone.y1 - zone.y0)));
            } else if (zone.type === "panel") {
                add("fechamento fixo");
            } else if (zone.type === "oven") {
                add("vão do forno", clear(zone.width, zone.y1 - zone.y0));
            } else if (zone.type === "dishwasher") {
                add("lava-louças");
            } else if (zone.type === "fridge") {
                add("geladeira");
            }
        }));
        return list;
    }

    // Linhas iguais do mesmo modulo viram uma so, com a quantidade.
    function summary(data) {
        const rows = new Map();
        parts(data).forEach(part => {
            const key = [part.module, part.name, part.width, part.height, part.depth].map(v => typeof v === "number" ? v.toFixed(3) : v).join("|");
            const row = rows.get(key) || Object.assign({}, part, { count: 0 });
            row.count += part.count || 1;
            rows.set(key, row);
        });
        return Array.from(rows.values());
    }

    // Armarios da bancada da passagem, da lateral de pedra ate a parede: modulos iguais
    // de duas portas e, no canto, o nicho do micro-ondas com gavetas embaixo.
    function islandColumns(island) {
        const { microwaveModule: oven, doorModules } = island;
        const width = (island.length - island.thickness - oven.width) / doorModules;
        const depth = island.width - island.overhang;
        const top = island.height - island.thickness;
        const doors = (size, y1) => ({ type: "doors", dx: 0, width: size, y0: island.toeKick, y1, depth, leaves: 2, shelves: island.doorShelves });
        const column = (id, x0, size, zones) => ({ id, x0, x1: x0 + size, width: size, zones });
        const list = Array.from({ length: doorModules }, (_, i) =>
            column("island_" + i, i * width, width, [doors(width, top)]));
        const sill = top - oven.nicheHeight;
        list.push(column("island_microwave", doorModules * width, oven.width, [
            { type: "drawers", dx: 0, width: oven.width, y0: island.toeKick, y1: sill, depth, count: oven.drawers },
            { type: "niche", dx: 0, width: oven.width, y0: sill, y1: top, depth }
        ]));
        return list;
    }

    // Micro-ondas centralizado no nicho, apoiado na prateleira, coordenadas da bancada.
    function islandMicrowave(data) {
        const column = islandColumns(data.island).pop();
        const niche = column.zones.find(zone => zone.type === "niche");
        const { width, height, depth } = data.island.microwave;
        const x0 = column.x0 + (column.width - width) / 2;
        const y0 = niche.y0 + data.board;
        return { x0, x1: x0 + width, y0, y1: y0 + height, z0: niche.depth - depth, z1: niche.depth };
    }

    // Banquetas em coordenadas da bancada (z negativo = lado da sala): cada lugar tem a
    // mesma largura e a banqueta encosta no painel de tras dos armarios.
    function stools(data) {
        const { island, board } = data;
        const { count, seat } = island.stools;
        const spacing = (island.length - island.thickness) / count;
        return Array.from({ length: count }, (_, i) => {
            const center = spacing * (i + 0.5);
            return { x0: center - seat.width / 2, x1: center + seat.width / 2,
                z0: -board - seat.depth, z1: -board, spacing };
        });
    }

    return { columns, leftover, doorLeaves, shelves, parts, summary, islandColumns, islandMicrowave, stools };
})();

if (typeof module !== "undefined") module.exports = KitchenLayout;
