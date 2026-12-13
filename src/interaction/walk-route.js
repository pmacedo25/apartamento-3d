// Caminho a pe pela planta, contornando paredes e passando so por vaos abertos. Sem renderizacao.
const WalkRoute = (function () {
    const JAMB = 0.04; // batente de porta
    const SNAP = 0.45; // distancia maxima para encostar um ponto na area livre

    // Trecho do vao, medido ao longo da parede, por onde da para passar.
    function passage(wall, opening, length, isOpen) {
        if (wall.type === 'sliding_glass_wall') {
            // A primeira das tres folhas e fixa; as outras recolhem atras dela.
            return isOpen(wall.id) ? [length / 3 + 0.05, length - 0.045] : null;
        }
        const from = opening.start;
        const to = opening.start + opening.width;
        if (opening.type === 'opening') return [from, to];
        if (opening.type === 'door') return isOpen(opening.label) ? [from + JAMB, to - JAMB] : null;
        if (opening.type === 'sliding_door_2f') return isOpen(opening.label) ? [(from + to) / 2, to - JAMB] : null;
        return null;
    }

    // Retangulos macicos de uma parede, ja sem os vaos livres.
    function solidParts(wall, isOpen) {
        const alongX = Math.abs(wall.x2 - wall.x1) >= Math.abs(wall.z2 - wall.z1);
        const length = alongX ? Math.abs(wall.x2 - wall.x1) : Math.abs(wall.z2 - wall.z1);
        const openings = wall.type === 'sliding_glass_wall' ? [{}] : wall.openings;
        const gaps = openings.map(o => passage(wall, o, length, isOpen)).filter(Boolean).sort((a, b) => a[0] - b[0]);
        const parts = [];
        let at = 0;
        gaps.concat([[length, length]]).forEach(([from, to]) => {
            if (from - at > 0.001) parts.push([at, from]);
            at = Math.max(at, to);
        });
        const half = wall.thick / 2;
        return parts.map(([a, b]) => alongX
            ? { x0: wall.x1 + a, x1: wall.x1 + b, z0: wall.z1 - half, z1: wall.z1 + half }
            : { x0: wall.x1 - half, x1: wall.x1 + half, z0: wall.z1 + a, z1: wall.z1 + b });
    }

    // plan: { walls, blocks (pilares e shafts), bounds (walkBounds), cell, radius }.
    function buildGrid(plan, isOpen) {
        const { bounds, cell, radius } = plan;
        const cols = Math.floor((bounds.maxX - bounds.minX) / cell) + 1;
        const rows = Math.floor((bounds.maxZ - bounds.minZ) / cell) + 1;
        const blocked = new Uint8Array(cols * rows);
        const solids = plan.blocks.map(b => ({ x0: b.x, x1: b.x + b.w, z0: b.z, z1: b.z + b.d }))
            .concat(...plan.walls.map(wall => solidParts(wall, isOpen)));
        solids.forEach(r => {
            const firstCol = Math.max(0, Math.ceil((r.x0 - radius - bounds.minX) / cell));
            const lastCol = Math.min(cols - 1, Math.floor((r.x1 + radius - bounds.minX) / cell));
            const firstRow = Math.max(0, Math.ceil((r.z0 - radius - bounds.minZ) / cell));
            const lastRow = Math.min(rows - 1, Math.floor((r.z1 + radius - bounds.minZ) / cell));
            for (let row = firstRow; row <= lastRow; row++) {
                for (let col = firstCol; col <= lastCol; col++) blocked[row * cols + col] = 1;
            }
        });
        return { cols, rows, cell, minX: bounds.minX, minZ: bounds.minZ, blocked };
    }

    const free = (grid, col, row) => col >= 0 && row >= 0 && col < grid.cols && row < grid.rows &&
        !grid.blocked[row * grid.cols + col];

    const pointOf = (grid, index) => ({
        x: grid.minX + (index % grid.cols) * grid.cell,
        z: grid.minZ + Math.floor(index / grid.cols) * grid.cell
    });

    function nearestFree(grid, point) {
        const col = Math.round((point.x - grid.minX) / grid.cell);
        const row = Math.round((point.z - grid.minZ) / grid.cell);
        const reach = Math.ceil(SNAP / grid.cell);
        let best = -1;
        let bestDistance = SNAP;
        for (let dr = -reach; dr <= reach; dr++) {
            for (let dc = -reach; dc <= reach; dc++) {
                if (!free(grid, col + dc, row + dr)) continue;
                const index = (row + dr) * grid.cols + col + dc;
                const p = pointOf(grid, index);
                const distance = Math.hypot(p.x - point.x, p.z - point.z);
                if (distance < bestDistance) { best = index; bestDistance = distance; }
            }
        }
        return best;
    }

    function clearLine(grid, a, b) {
        const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (grid.cell / 2));
        for (let i = 0; i <= steps; i++) {
            const t = steps ? i / steps : 0;
            const col = Math.round((a.x + (b.x - a.x) * t - grid.minX) / grid.cell);
            const row = Math.round((a.z + (b.z - a.z) * t - grid.minZ) / grid.cell);
            if (!free(grid, col, row)) return false;
        }
        return true;
    }

    // Tira os pontos intermediarios que podem ser ligados em linha reta.
    function straighten(grid, points) {
        const route = [];
        let from = 0;
        while (from < points.length - 1) {
            let to = points.length - 1;
            while (to > from + 1 && !clearLine(grid, points[from], points[to])) to--;
            route.push(points[to]);
            from = to;
        }
        return route;
    }

    // Pontos a percorrer de "from" ate "to" ({x, z}), ou null quando nao ha passagem.
    function find(grid, from, to) {
        const start = nearestFree(grid, from);
        const goal = nearestFree(grid, to);
        if (start < 0 || goal < 0) return null;
        const previous = new Int32Array(grid.cols * grid.rows).fill(-1);
        previous[start] = start;
        const queue = [start];
        const steps = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (let head = 0; head < queue.length && previous[goal] < 0; head++) {
            const col = queue[head] % grid.cols;
            const row = Math.floor(queue[head] / grid.cols);
            steps.forEach(([dc, dr]) => {
                // Na diagonal nao se corta a quina de uma parede.
                if (!free(grid, col + dc, row + dr) || !free(grid, col + dc, row) || !free(grid, col, row + dr)) return;
                const next = (row + dr) * grid.cols + col + dc;
                if (previous[next] >= 0) return;
                previous[next] = queue[head];
                queue.push(next);
            });
        }
        if (previous[goal] < 0) return null;
        const path = [pointOf(grid, goal)];
        for (let at = goal; at !== start; at = previous[at]) path.push(pointOf(grid, previous[at]));
        path.reverse();
        return path.length > 1 ? straighten(grid, path) : path;
    }

    return { buildGrid, find, solidParts };
})();

if (typeof module !== "undefined") module.exports = WalkRoute;
