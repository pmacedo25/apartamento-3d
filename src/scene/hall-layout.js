// Posicao do espelho do hall: centrado na largura e na altura da parede. Sem renderizacao.
const HallLayout = (function () {
    function mirror(data) {
        const { wall } = data;
        const { width, height } = data.mirror;
        const x0 = (wall.x0 + wall.x1 - width) / 2;
        const y0 = (wall.height - height) / 2;
        return { x0, x1: x0 + width, y0, y1: y0 + height };
    }

    function bench(data) {
        const { x, z, length, depth, height } = data.bench;
        return { x0: x, x1: x + depth, z0: z, z1: z + length, height };
    }

    // Corte do casaco numa altura qualquer, interpolado entre os cortes da tabela.
    function slice(rings, y) {
        const next = rings.findIndex(ring => ring.y <= y);
        if (next === 0) return rings[0];
        if (next < 0) return rings[rings.length - 1];
        const a = rings[next - 1], b = rings[next];
        const t = (a.y - y) / (a.y - b.y);
        const mix = key => a[key] + (b[key] - a[key]) * t;
        return { y, w: mix("w"), d: mix("d"), fold: mix("fold") };
    }

    // Ponto do tecido no angulo "angle" (0 a PI e a frente). x corre pela parede, z sai dela.
    function coatPoint(coat, ring, angle) {
        const wave = 1 + ring.fold * Math.cos(angle * coat.folds);
        const back = coat.gap + ring.d * (1 + ring.fold);
        return { x: ring.w * Math.cos(angle), y: ring.y, z: back + ring.d * wave * Math.sin(angle) };
    }

    // Folhas espalhadas pelo angulo aureo: sem sorteio, sempre iguais. "lean" e quanto
    // a ponta se afasta da base.
    function leaves(plant) {
        const { count, min, max, width, spread, lean } = plant.leaves;
        return Array.from({ length: count }, (_, i) => {
            const angle = i * Math.PI * (3 - Math.sqrt(5));
            const radius = spread * Math.sqrt((i + 0.5) / count);
            const height = min + (max - min) * ((i * 7) % count) / (count - 1);
            return {
                x: plant.x + radius * Math.cos(angle), z: plant.z + radius * Math.sin(angle),
                angle, height, width, lean: lean * radius / spread
            };
        });
    }

    return { mirror, bench, slice, coatPoint, leaves };
})();

if (typeof module !== "undefined") module.exports = HallLayout;
