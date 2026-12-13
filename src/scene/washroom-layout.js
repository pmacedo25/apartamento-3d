// Posicoes e folgas do lavabo (retangulos na planta: x0, x1, z0, z1), sem renderizacao.
const WashroomLayout = (function () {
    // Ponto da parede da bancada (u ao longo dela, v para dentro do comodo) na planta.
    function onWall(data, u, v) {
        return { x: data.bounds.x1 - v, z: data.bounds.z0 + u };
    }

    function counter(data) {
        const { x1, z0, z1 } = data.bounds;
        return { x0: x1 - data.counter.depth, x1, z0, z1 };
    }

    function toilet(data) {
        const { x, width, depth } = data.toilet;
        return { x0: x - width / 2, x1: x + width / 2, z0: data.bounds.z0, z1: data.bounds.z0 + depth };
    }

    // Passagem livre entre a bancada e a parede oposta.
    function walkway(data) {
        return counter(data).x0 - data.bounds.x0;
    }

    // Folga entre a ponta da folha aberta e a frente da bancada.
    function doorClearance(data) {
        return counter(data).x0 - (data.door.hinge.x + data.door.leaf);
    }

    // Ponta da bica, onde a agua cai.
    function spout(data) {
        const { faucet } = data;
        return onWall(data, faucet.u - faucet.reach, faucet.v);
    }

    return { onWall, counter, toilet, walkway, doorClearance, spout };
})();

if (typeof module !== "undefined") module.exports = WashroomLayout;
