// Posicoes de um banheiro com bancada (u ao longo da parede da bancada, v para fora dela), sem renderizacao.
const BathLayout = (function () {
    // Ponto (u, v) da parede da bancada na planta.
    // Sem "wall", a bancada fica na parede oeste; com "north", na norte.
    function onWall(data, u, v) {
        return data.wall === "north"
            ? { x: data.bounds.x0 + u, z: data.bounds.z0 + v }
            : { x: data.bounds.x0 + v, z: data.bounds.z0 + u };
    }

    function basins(data) {
        const { u, v, width, depth } = data.basins;
        return u.map(center => ({ u0: center - width / 2, u1: center + width / 2, v0: v - depth / 2, v1: v + depth / 2 }));
    }

    // Pecas do tampo em volta das cubas: faixas inteiras atras e na frente, e os trechos entre elas.
    function slabPieces(data) {
        const { length, depth } = data.counter;
        // Cuba de apoio: o tampo e inteiro.
        if (data.basins.type === "vessel") return [{ u0: 0, u1: length, v0: 0, v1: depth }];
        const holes = basins(data);
        const { v0, v1 } = holes[0];
        const pieces = [{ u0: 0, u1: length, v0: 0, v1: v0 }, { u0: 0, u1: length, v0: v1, v1: depth }];
        let from = 0;
        holes.concat({ u0: length }).forEach(hole => {
            pieces.push({ u0: from, u1: hole.u0, v0, v1 });
            from = hole.u1;
        });
        return pieces;
    }

    // Frentes do gabinete, na ordem, com o trecho de parede de cada uma.
    function modules(data) {
        let u = 0;
        return data.cabinet.modules.map(module => {
            const piece = Object.assign({ u0: u, u1: u + module.width }, module);
            u += module.width;
            return piece;
        });
    }

    function mirrorDoors(data) {
        const { counter, mirror } = data;
        const width = counter.length / mirror.doors;
        const y0 = counter.top + counter.backsplash;
        return Array.from({ length: mirror.doors }, (_, i) => ({
            u0: i * width, u1: (i + 1) * width, y0, y1: y0 + mirror.height
        }));
    }

    // Espelho simples, centrado na primeira cuba.
    function plainMirror(data) {
        const { width, height, bottom } = data.mirror;
        const center = data.basins.u[0];
        return { u0: center - width / 2, u1: center + width / 2, y0: bottom, y1: bottom + height };
    }

    // Passagem livre entre a bancada e o vaso.
    function walkway(data) {
        return data.toilet.x0 - (data.bounds.x0 + data.counter.depth);
    }

    // Folga entre a folha aberta da porta e a frente da bancada.
    function doorClearance(data) {
        return data.door.hinge.x - data.door.leaf - (data.bounds.x0 + data.counter.depth);
    }

    return { onWall, basins, slabPieces, modules, mirrorDoors, plainMirror, walkway, doorClearance };
})();

if (typeof module !== "undefined") module.exports = BathLayout;
