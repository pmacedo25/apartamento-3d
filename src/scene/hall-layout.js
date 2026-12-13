// Posicao do espelho do hall: centrado na largura e na altura da parede. Sem renderizacao.
const HallLayout = (function () {
    function mirror(data) {
        const { wall } = data;
        const { width, height } = data.mirror;
        const x0 = (wall.x0 + wall.x1 - width) / 2;
        const y0 = (wall.height - height) / 2;
        return { x0, x1: x0 + width, y0, y1: y0 + height };
    }

    return { mirror };
})();

if (typeof module !== "undefined") module.exports = HallLayout;
