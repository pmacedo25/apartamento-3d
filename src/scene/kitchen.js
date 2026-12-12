// Cozinha planejada no tour: posiciona a marcenaria e torna portas e gavetas clicaveis.

function buildKitchen() {
    const materials = createKitchenMaterials();
    Object.values(materials).flat().forEach(material => { material.clippingPlanes = [cutPlane]; });

    const wall = buildKitchenUnit(KITCHEN_DATA, materials);
    wall.group.position.set(KITCHEN_DATA.placement.x, 0, KITCHEN_DATA.placement.z);

    const island = buildIslandUnit(KITCHEN_DATA, materials);
    placeIslandUnit(island.group, KITCHEN_DATA.island, { x: 0, z: 0 });

    fixturesGroup.add(wall.group, island.group);
    wall.movable.concat(island.movable).forEach(addJoineryDoor);
}
