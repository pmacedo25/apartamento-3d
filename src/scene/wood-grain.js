// Veios da madeira em escala real: a textura cobre sempre a mesma area em metros
// (WOOD_FINISH.tile) e corre no sentido do lado mais comprido de cada face, como numa chapa.
const WoodGrain = (function () {
    // Ordem das faces do THREE.BoxGeometry: +x, -x, +y, -y, +z, -z. Devolve [largura, altura]
    // de cada uma, nos eixos u e v da textura.
    function faceSizes({ width, height, depth }) {
        const x = [depth, height], y = [width, depth], z = [width, height];
        return [x, x, y, y, z, z];
    }

    // Converte a coordenada (u, v) de 0 a 1 de uma face para a textura. Os veios sao linhas
    // de u constante, entao o eixo que atravessa os veios vai para u.
    function map(u, v, [sizeU, sizeV], tile) {
        const [across, along] = sizeU > sizeV ? [v * sizeV, u * sizeU] : [u * sizeU, v * sizeV];
        return [across / tile.width, along / tile.length];
    }

    return { faceSizes, map };
})();

// Ajusta as pecas de madeira dentro de "root" (materiais com userData.grainTile).
function fitWoodGrain(root) {
    root.traverse(mesh => {
        const material = [].concat(mesh.material || []).find(m => m.userData.grainTile);
        if (!material || mesh.geometry.userData.grainFitted) return;
        const tile = material.userData.grainTile;
        const { type, parameters, attributes } = mesh.geometry;
        const uv = attributes.uv;
        if (type === "BoxGeometry") {
            const sizes = WoodGrain.faceSizes(parameters);
            // 4 vertices por face.
            for (let i = 0; i < uv.count; i++) uv.setXY(i, ...WoodGrain.map(uv.getX(i), uv.getY(i), sizes[i >> 2], tile));
        } else if (type === "ExtrudeGeometry") {
            // Ja vem em metros.
            for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile.width, uv.getY(i) / tile.length);
        } else return;
        uv.needsUpdate = true;
        mesh.geometry.userData.grainFitted = true;
    });
}

if (typeof module !== "undefined") module.exports = WoodGrain;
