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

    // Trelica em X: um losango inteiro por garrafa. Coordenadas relativas a zona.
    function wineLattice(zone) {
        const { cols, rows } = zone;
        const px = zone.width / cols;
        const py = (zone.y1 - zone.y0) / rows;
        const boards = [];
        const add = (u0, u1, v) => boards.push({ x0: u0 * px, y0: v(u0) * py, x1: u1 * px, y1: v(u1) * py });
        for (let k = 1; k < cols + rows; k++) add(Math.max(0, k - rows), Math.min(cols, k), u => k - u);
        for (let k = 1 - rows; k < cols; k++) add(Math.max(0, k), Math.min(cols, k + rows), u => u - k);

        const slots = [];
        for (let i = 0; i < cols; i++) for (let j = 1; j < rows; j++) slots.push({ x: (i + 0.5) * px, y: j * py });
        for (let i = 1; i < cols; i++) for (let j = 0; j < rows; j++) slots.push({ x: i * px, y: (j + 0.5) * py });

        // Raio livre dentro de um losango, ja descontada a tabua.
        const clearRadius = (px / 2) * (py / 2) / Math.hypot(px / 2, py / 2) - zone.board / 2;
        return { boards, slots, clearRadius };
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
                doorLeaves(column, zone).forEach(leaf => add(leaf.hinge === "top" ? "porta basculante" : "porta",
                    { x0: leaf.x0, x1: leaf.x1, width: leaf.x1 - leaf.x0 }));
            } else if (zone.type === "drawers") {
                const height = (zone.y1 - zone.y0) / zone.count;
                for (let i = 0; i < zone.count; i++) {
                    add("gaveta", { y0: zone.y0 + i * height, y1: zone.y0 + (i + 1) * height, height });
                }
            } else if (zone.type === "niche") {
                add("nicho aberto", clear(inner(zone.width), inner(zone.y1 - zone.y0)));
            } else if (zone.type === "plants") {
                add("prateleira de plantas e livros", clear(inner(zone.width), inner(zone.y1 - zone.y0)));
            } else if (zone.type === "microwave") {
                add("nicho do micro-ondas", clear(inner(zone.width), inner(zone.y1 - zone.y0)));
            } else if (zone.type === "wine") {
                const { slots, clearRadius } = wineLattice(zone);
                add("adega em X (" + slots.length + " garrafas)", clear(inner(zone.width), inner(zone.y1 - zone.y0)));
                add("losango da adega", {
                    count: slots.length, label: false, width: zone.width / zone.cols,
                    height: (zone.y1 - zone.y0) / zone.rows, diameter: 2 * clearRadius
                });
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

    return { columns, leftover, doorLeaves, wineLattice, parts, summary };
})();

if (typeof module !== "undefined") module.exports = KitchenLayout;
