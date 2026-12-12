// Sala no tour: movel da parede leste e moveis soltos, com portas, gaveta e sofa clicaveis.

function buildLiving() {
    const materials = createLivingMaterials(createKitchenMaterials().wood);
    Object.values(materials).flat().forEach(material => { material.clippingPlanes = [cutPlane]; });

    const unit = buildLivingUnit(LIVING_DATA, materials);
    // Encostado na parede leste, de frente para oeste; o x local corre de norte para sul.
    unit.group.rotation.y = -Math.PI / 2;
    unit.group.position.set(LIVING_DATA.placement.x, 0, LIVING_DATA.placement.z);

    fixturesGroup.add(unit.group);
    unit.movable.forEach(addJoineryDoor);

    const furniture = buildRoomFurniture(ROOM_DATA, LIVING_DATA);
    furniture.group.traverse(part => { if (part.material) part.material.clippingPlanes = [cutPlane]; });
    fixturesGroup.add(furniture.group);
    furniture.seats.forEach(addJoineryDoor);
}
