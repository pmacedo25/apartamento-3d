// Armarios no tour (suite master e Suite 2): os mesmos moveis dos prototipos, com portas e
// gavetas clicaveis.

function buildCloset(data) {
    const materials = createKitchenMaterials();
    // Mesmo reforco de luz das paredes, para o off-white nao ficar cinza no tour.
    materials.cream.emissive.set(WALL_GLOW);
    const colors = Object.assign({}, data.colors, { body: data.colors.tourBody });
    const unit = buildClosetFurniture(Object.assign({}, data, { colors }), materials);
    unit.group.traverse(part => {
        if (part.material) [].concat(part.material).forEach(material => { material.clippingPlanes = [cutPlane]; });
    });
    fixturesGroup.add(unit.group);
    unit.movable.forEach(addJoineryDoor);
}
