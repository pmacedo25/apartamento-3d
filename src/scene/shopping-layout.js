// Qual item de compra um raio (origem e direcao na planta) encontra primeiro. Sem renderizacao.
const ShoppingLayout = (function () {
    // Distancia ao longo do raio ate a caixa, ou null se ele passa fora.
    function distanceToBox(origin, direction, box) {
        const from = [origin.x, origin.y, origin.z];
        const along = [direction.x, direction.y, direction.z];
        let near = 0;
        let far = Infinity;
        for (let axis = 0; axis < 3; axis++) {
            const min = box[axis * 2];
            const max = box[axis * 2 + 1];
            if (along[axis] === 0) {
                if (from[axis] < min || from[axis] > max) return null;
                continue;
            }
            const a = (min - from[axis]) / along[axis];
            const b = (max - from[axis]) / along[axis];
            near = Math.max(near, Math.min(a, b));
            far = Math.min(far, Math.max(a, b));
        }
        return near <= far ? near : null;
    }

    function pick(items, origin, direction) {
        let found = null;
        items.forEach(item => (item.places || [{ boxes: item.boxes }]).forEach(({ anchor, boxes }) => boxes.forEach(box => {
            const distance = distanceToBox(origin, direction, box);
            if (distance !== null && (!found || distance < found.distance)) found = { item, anchor, distance };
        })));
        return found;
    }

    return { distanceToBox, pick };
})();

if (typeof module !== "undefined") module.exports = ShoppingLayout;
