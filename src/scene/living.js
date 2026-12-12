// Movel da sala no tour: posiciona na parede leste e torna portas e gavetas clicaveis.

function buildLiving() {
    const materials = createLivingMaterials(createKitchenMaterials().wood);
    Object.values(materials).flat().forEach(material => { material.clippingPlanes = [cutPlane]; });

    const unit = buildLivingUnit(LIVING_DATA, materials);
    // Encostado na parede leste, de frente para oeste; o x local corre de norte para sul.
    unit.group.rotation.y = -Math.PI / 2;
    unit.group.position.set(LIVING_DATA.placement.x, 0, LIVING_DATA.placement.z);

    fixturesGroup.add(unit.group);
    unit.movable.forEach(addJoineryDoor);
}
