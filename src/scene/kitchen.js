// Cozinha planejada no tour: posiciona a marcenaria e torna portas e gavetas clicaveis.

function buildKitchen() {
    const materials = createKitchenMaterials();
    Object.values(materials).flat().forEach(material => { material.clippingPlanes = [cutPlane]; });

    const { group, movable } = buildKitchenUnit(KITCHEN_DATA, materials);
    group.position.set(KITCHEN_DATA.placement.x, 0, KITCHEN_DATA.placement.z);
    fixturesGroup.add(group);

    movable.forEach((part, index) => {
        const door = {
            id: `cozinha_${index}`,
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
    });
}
