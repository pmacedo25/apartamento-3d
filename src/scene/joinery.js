// Marcenaria do tour (cozinha e sala): portas e gavetas clicaveis.

// Porta ou gaveta entra na mesma lista clicavel das portas do apartamento.
function addJoineryDoor(part) {
    const door = {
        id: `marcenaria_${interactiveDoors.length}`,
        label: part.userData.name,
        type: 'joinery',
        pivot: part,
        leafMesh: part,
        openAngle: 1, // fracao aberta: de 0 (fechada) a 1
        currentAngle: 0,
        targetAngle: 0,
        isOpen: false
    };
    part.userData.door = door;
    interactiveDoors.push(door);
}
