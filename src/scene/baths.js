// Banheiros no tour: os mesmos moveis dos prototipos, com portas e gavetas clicaveis.

function buildBath(data) {
    // Reforco de luz do tour, para a louca e o MDF brancos nao ficarem cinza.
    const colors = Object.assign({ glow: data.colors.tourGlow }, data.colors);
    const unit = buildBathFurniture(Object.assign({}, data, { colors }), createKitchenMaterials().wood);
    unit.group.traverse(part => {
        if (part.material) [].concat(part.material).forEach(material => { material.clippingPlanes = [cutPlane]; });
    });
    fixturesGroup.add(unit.group);
    unit.movable.forEach(addJoineryDoor);
}
