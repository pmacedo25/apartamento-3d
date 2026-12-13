// Hall no tour: espelho de corpo inteiro com moldura preta.

function buildHall() {
    const { wall, colors } = HALL_DATA;
    const { frame, depth } = HALL_DATA.mirror;
    const at = HallLayout.mirror(HALL_DATA);
    const material = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, clippingPlanes: [cutPlane] }, extra));
    const border = material(colors.frame, { roughness: 0.5 });
    const glass = material(colors.mirror, { emissive: colors.shine, metalness: 0.3, roughness: 0.15 });

    // Peca saliente da parede, que olha para o norte.
    function slab(x0, x1, y0, y1, thick, paint) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, thick), paint);
        mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, wall.z - thick / 2);
        fixturesGroup.add(mesh);
    }

    slab(at.x0, at.x1, at.y0, at.y0 + frame, depth, border);
    slab(at.x0, at.x1, at.y1 - frame, at.y1, depth, border);
    slab(at.x0, at.x0 + frame, at.y0 + frame, at.y1 - frame, depth, border);
    slab(at.x1 - frame, at.x1, at.y0 + frame, at.y1 - frame, depth, border);
    slab(at.x0 + frame, at.x1 - frame, at.y0 + frame, at.y1 - frame, depth / 2, glass);
}
