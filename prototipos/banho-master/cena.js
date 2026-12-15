// Cenario do banho master no prototipo: cameras e cotas da planta.
(function () {
    const data = MASTER_BATH_DATA;
    const { bounds, counter } = data;

    function planDimensions({ toScreen, cm, measure, camera }) {
        const at = (x, z) => toScreen(x, 0, z, camera);
        const front = bounds.x0 + counter.depth;
        return measure(at(bounds.x0, bounds.z0 - 0.08), at(bounds.x1, bounds.z0 - 0.08), cm(bounds.x1 - bounds.x0), 0, -6) +
            measure(at(bounds.x0 - 0.08, bounds.z0), at(bounds.x0 - 0.08, bounds.z0 + counter.length), cm(counter.length), -30, 4) +
            measure(at(bounds.x0, 9.70), at(front, 9.70), cm(counter.depth), 0, -6) +
            measure(at(front, 9.63), at(data.toilet.x0, 9.63), cm(BathLayout.walkway(data)), 0, -6);
    }

    createBathStage({
        data,
        room: { position: [6.20, 1.65, 8.55], target: [4.70, 1.05, 9.45] },
        // Antes do vaso, para ele nao tapar o gabinete.
        front: { x: data.toilet.x0 - 0.02, halfWidth: 1.05, halfHeight: 1.30 },
        plan: { halfWidth: 1.35, halfHeight: 1.50 },
        planDimensions
    });
})();
