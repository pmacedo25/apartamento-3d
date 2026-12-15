// Cenario do banho 2 no prototipo: cameras e cotas da planta.
(function () {
    const data = BATH2_DATA;
    const { bounds, counter, toilet } = data;

    function planDimensions({ toScreen, cm, measure, camera }) {
        const at = (x, z) => toScreen(x, 0, z, camera);
        const front = bounds.x0 + counter.depth;
        const end = bounds.z0 + counter.length;
        return measure(at(bounds.x0, bounds.z0 - 0.08), at(bounds.x1, bounds.z0 - 0.08), cm(bounds.x1 - bounds.x0), 0, -6) +
            measure(at(bounds.x0 - 0.08, bounds.z0), at(bounds.x0 - 0.08, end), cm(counter.length), -30, 4) +
            measure(at(bounds.x0 - 0.08, end), at(bounds.x0 - 0.08, toilet.z0), cm(toilet.z0 - end), -30, 4) +
            measure(at(bounds.x0, end - 0.08), at(front, end - 0.08), cm(counter.depth), 0, -6) +
            measure(at(front, 9.30), at(bounds.x1, 9.30), cm(bounds.x1 - front), 0, -6);
    }

    createBathStage({
        data,
        room: { position: [7.72, 1.65, 9.75], target: [6.60, 1.05, 8.80] },
        front: { x: bounds.x1 - 0.02, halfWidth: 0.80, halfHeight: 1.30 },
        plan: { halfWidth: 1.15, halfHeight: 1.50 },
        planDimensions
    });
})();
