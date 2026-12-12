// Trena.

// Measuring Tool
function toggleMeasure() {
    isMeasuring = !isMeasuring;
    const btn = document.getElementById('btn-measure');
    if (btn) btn.classList.toggle('active', isMeasuring);

    const info = document.getElementById('measure-info');
    if (info) info.style.display = isMeasuring ? 'block' : 'none';

    if (!isMeasuring) clearMeasure();
}

function handleMeasureClick(e) {
    const mouse = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects([...floorsGroup.children, ...wallsGroup.children, ...pillarsGroup.children, ...fixturesGroup.children], true);
    const visibleHit = intersects.find(hit => !renderer.localClippingEnabled || cutPlane.distanceToPoint(hit.point) >= 0);
    if (visibleHit) {
        const pt = visibleHit.point;
        measurePoints.push(pt);

        const dotGeo = new THREE.SphereGeometry(0.08, 10, 10);
        const dotMat = new THREE.MeshBasicMaterial({ color: 0xff3344 });
        const dotMesh = new THREE.Mesh(dotGeo, dotMat);
        dotMesh.position.copy(pt);
        scene.add(dotMesh);

        if (measurePoints.length === 2) {
            const p1 = measurePoints[0];
            const p2 = measurePoints[1];
            const dist = p1.distanceTo(p2);

            const lineGeo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
            const lineMat = new THREE.LineBasicMaterial({ color: 0xffcc00, linewidth: 3 });
            measureLine = new THREE.Line(lineGeo, lineMat);
            scene.add(measureLine);

            const info = document.getElementById('measure-info');
            if (info) {
                info.innerHTML = `📏 Distância: <b>${dist.toFixed(2)} m</b> (${(dist * 100).toFixed(0)} cm)`;
            }
            measurePoints = [];
        }
    }
}

function clearMeasure() {
    measurePoints = [];
    if (measureLine) {
        scene.remove(measureLine);
        measureLine = null;
    }
    const info = document.getElementById('measure-info');
    if (info) info.innerHTML = '📏 Clique em dois pontos para medir';
}
