// Posicoes dos moveis soltos (retangulos na planta: x0, x1, z0, z1), sem renderizacao.
const RoomLayout = (function () {
    function table(room) {
        const { bounds, curtain, chairZone, table: t } = room;
        const x0 = bounds.x0 + curtain.depth + chairZone;
        return { x0, x1: x0 + t.width, z0: t.centerZ - t.length / 2, z1: t.centerZ + t.length / 2 };
    }

    // Cadeiras guardadas: "tuck" do assento fica sob o tampo. O encosto fica no eixo
    // "axis", do lado "side" (-1 = oeste ou norte). atEachEnd = 0 ou 1 por cabeceira.
    function chairs(room) {
        const top = table(room);
        const { count, atEachEnd, width, depth, tuck } = room.chair;
        const perSide = (count - 2 * atEachEnd) / 2;
        const spacing = (top.z1 - top.z0) / perSide;
        const sides = [-1, 1].flatMap(side => Array.from({ length: perSide }, (_, i) => {
            const z = top.z0 + spacing * (i + 0.5);
            const x0 = side < 0 ? top.x0 + tuck - depth : top.x1 - tuck;
            return { x0, x1: x0 + depth, z0: z - width / 2, z1: z + width / 2, axis: "x", side };
        }));
        const center = (top.x0 + top.x1) / 2;
        const ends = (atEachEnd ? [-1, 1] : []).map(side => {
            const z0 = side < 0 ? top.z0 + tuck - depth : top.z1 - tuck;
            return { x0: center - width / 2, x1: center + width / 2, z0, z1: z0 + depth, axis: "z", side };
        });
        return sides.concat(ends);
    }

    // Centralizado na TV.
    function sofa(room, living) {
        const x0 = table(room).x1 + room.sofa.gapFromTable;
        const center = living.placement.z + living.tv.centerX;
        return { x0, x1: x0 + room.sofa.depth, z0: center - room.sofa.width / 2, z1: center + room.sofa.width / 2 };
    }

    // Face da frente do movel da TV.
    function tvFront(living) {
        return living.placement.x - living.cabinet.depth;
    }

    // Divisao da largura da sala, do vidro a parede da TV.
    function widthChain(room, living) {
        const top = table(room);
        const couch = sofa(room, living);
        return [room.bounds.x0, room.bounds.x0 + room.curtain.depth, top.x0, top.x1,
            couch.x0, couch.x1, tvFront(living), room.bounds.x1];
    }

    // Distancia aproximada do olho de quem esta sentado ate a tela.
    function viewingDistance(room, living) {
        return living.placement.x - living.tv.depth - (sofa(room, living).x0 + 0.30);
    }

    return { table, chairs, sofa, tvFront, widthChain, viewingDistance };
})();

if (typeof module !== "undefined") module.exports = RoomLayout;
