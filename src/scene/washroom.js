// Lavabo no tour: bancada, loucas e a parede de destaque atras do espelho.

function buildWashroom() {
    const { bounds } = WASHROOM_DATA;
    const group = buildWashroomFurniture(WASHROOM_DATA, createKitchenMaterials().wood);

    // Pintura sobre a face interna da parede leste, acima do rodape.
    const height = bounds.height - BASEBOARD_HEIGHT;
    const paint = createAccentPaint(SERENE_PAINT);
    const feature = new THREE.Mesh(new THREE.PlaneGeometry(bounds.z1 - bounds.z0, height), paint);
    feature.rotation.y = -Math.PI / 2;
    feature.position.set(bounds.x1 - 0.003, BASEBOARD_HEIGHT + height / 2, (bounds.z0 + bounds.z1) / 2);
    group.add(feature);

    group.traverse(part => {
        if (part.material) [].concat(part.material).forEach(material => { material.clippingPlanes = [cutPlane]; });
    });
    fixturesGroup.add(group);
}
