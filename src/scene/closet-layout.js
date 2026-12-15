// Trechos, portas e folgas de um armario de parede (u ao longo da parede), sem renderizacao.
const ClosetLayout = (function () {
    const length = data => data.run.x1 - data.run.x0;

    function sections(data) {
        let u = 0;
        return data.sections.map(section => {
            const piece = Object.assign({ u0: u, u1: u + section.width }, section);
            u += section.width;
            return piece;
        });
    }

    // Folhas de cada trecho, de larguras iguais.
    function leaves(data) {
        return sections(data).flatMap(({ u0, u1, doors = [] }) => {
            const width = (u1 - u0) / doors.length;
            return doors.map((hinge, i) => ({ u0: u0 + i * width, u1: u0 + (i + 1) * width, hinge }));
        });
    }

    // Ponto mais saliente: a frente dos puxadores.
    const front = data => data.run.back + data.run.depth + data.handle.depth;

    // Passagem entre a frente do armario e a parede do banheiro, no trecho do closet.
    const passage = data => data.room.bathZ - front(data);

    // Folga entre a frente do armario e o vao da porta da suite.
    const entryClearance = data => data.entryDoor.z0 - front(data);

    return { length, sections, leaves, front, passage, entryClearance };
})();

if (typeof module !== "undefined") module.exports = ClosetLayout;
