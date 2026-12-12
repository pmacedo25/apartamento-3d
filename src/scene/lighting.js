// Iluminacao (dia, ocaso, noite).

// Lighting Setup: 100% Shadowless, Bright, Crisp & Architectural
let dirLight, fillLight, hemiLight, ambientLight, ceilingLights = [];
function setupLighting(preset = 'day') {
    if (dirLight) scene.remove(dirLight);
    if (fillLight) scene.remove(fillLight);
    if (hemiLight) scene.remove(hemiLight);
    if (ambientLight) scene.remove(ambientLight);
    ceilingLights.forEach(l => scene.remove(l));
    ceilingLights = [];

    if (preset === 'day') {
        scene.background = new THREE.Color(0x16181d);

        hemiLight = new THREE.HemisphereLight(0xffffff, 0x4a505b, 0.95);
        scene.add(hemiLight);

        dirLight = new THREE.DirectionalLight(0xfffbf2, 0.85);
        dirLight.position.set(-12, 18, 6);
        scene.add(dirLight);

        fillLight = new THREE.DirectionalLight(0xe8f0fc, 0.45);
        fillLight.position.set(12, 14, -8);
        scene.add(fillLight);

        ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
        scene.add(ambientLight);

    } else if (preset === 'sunset') {
        scene.background = new THREE.Color(0x232026);

        hemiLight = new THREE.HemisphereLight(0xffe2cc, 0x4a434d, 0.85);
        scene.add(hemiLight);

        dirLight = new THREE.DirectionalLight(0xffa055, 1.1);
        dirLight.position.set(-16, 8, 8);
        scene.add(dirLight);

        ambientLight = new THREE.AmbientLight(0xfff0e6, 0.35);
        scene.add(ambientLight);

    } else if (preset === 'night') {
        scene.background = new THREE.Color(0x121418);

        hemiLight = new THREE.HemisphereLight(0x353b47, 0x14161c, 0.45);
        scene.add(hemiLight);

        ambientLight = new THREE.AmbientLight(0x444b59, 0.3);
        scene.add(ambientLight);

        APARTMENT_DATA.rooms.forEach(room => {
            const cx = (room.box[0] + room.box[2]) / 2 - LAYOUT.center.x;
            const cz = (room.box[1] + room.box[3]) / 2 - LAYOUT.center.z;
            const light = new THREE.PointLight(0xffeed6, 0.95, 7.5);
            light.position.set(cx, 2.55, cz);
            scene.add(light);
            ceilingLights.push(light);

            const spotGeo = new THREE.SphereGeometry(0.06, 8, 8);
            const spotMat = new THREE.MeshBasicMaterial({ color: 0xffeedd });
            const spotMesh = new THREE.Mesh(spotGeo, spotMat);
            spotMesh.position.copy(light.position);
            scene.add(spotMesh);
            ceilingLights.push(spotMesh);
        });
    }
}
