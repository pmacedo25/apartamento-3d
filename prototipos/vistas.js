// Apoio comum das vistas dos prototipos: cotas em SVG e enquadramento ortografico.
function createViewTools(canvas) {
    function toScreen(x, y, z, camera) {
        const p = new THREE.Vector3(x, y, z).project(camera);
        return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight];
    }

    const cm = value => Math.round(value * 100) + " cm";

    // Cota entre dois pontos da tela, com o valor no meio.
    function measure(a, b, value, dx, dy) {
        return `<line class="cota" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` +
            `<text x="${(a[0] + b[0]) / 2 + (dx || 0)}" y="${(a[1] + b[1]) / 2 + (dy || 0)}">${value}</text>`;
    }

    function frameOrtho(camera, halfWidth, halfHeight) {
        const aspect = canvas.clientWidth / canvas.clientHeight;
        const halfW = Math.max(halfWidth, halfHeight * aspect);
        Object.assign(camera, { left: -halfW, right: halfW, top: halfW / aspect, bottom: -halfW / aspect });
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
    }

    return { toScreen, cm, measure, frameOrtho };
}
