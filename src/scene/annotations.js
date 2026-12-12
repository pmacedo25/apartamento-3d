// Planta no piso e rotulos dos comodos.

// Overlay Original Floor Plan on Ground
function buildFloorPlanOverlay() {
    if (typeof APARTMENT_PLAN_B64 === 'undefined' || !APARTMENT_PLAN_B64) return;
    try {
        const img = new Image();
        img.src = APARTMENT_PLAN_B64;
        img.onload = () => {
            const tex = new THREE.Texture(img);
            tex.generateMipmaps = false;
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            tex.minFilter = THREE.LinearFilter;
            tex.needsUpdate = true;

            const planeGeo = new THREE.PlaneGeometry(LAYOUT.planImage.w, LAYOUT.planImage.d);
            const planeMat = new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                opacity: 0.85,
                depthWrite: false
            });
            floorPlanMesh = new THREE.Mesh(planeGeo, planeMat);
            floorPlanMesh.rotation.x = -Math.PI / 2;
            floorPlanMesh.position.set(LAYOUT.planImage.w / 2, 0.003, LAYOUT.planImage.d / 2);
            floorPlanMesh.visible = false;
            apartmentGroup.add(floorPlanMesh);
        };
    } catch(e) {
        console.warn('Erro ao carregar overlay da planta:', e);
    }
}

// 3D Room Badges (Only displayed in Orbit & 2D Plan; HIDDEN in First Person!)
function buildRoomLabels() {
    try {
        APARTMENT_DATA.rooms.forEach(r => {
            const cx = (r.box[0] + r.box[2]) / 2;
            const cz = (r.box[1] + r.box[3]) / 2;

            const canvas = document.createElement('canvas');
            canvas.width = 256; canvas.height = 128;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = 'rgba(24, 26, 30, 0.82)';
            drawRoundRect(ctx, 4, 4, 248, 120, 16);
            ctx.fill();

            ctx.strokeStyle = '#c5a882';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 22px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(r.name, 128, 52);

            ctx.fillStyle = '#c5a882';
            ctx.font = 'bold 20px monospace';
            ctx.fillText(`${r.area.toFixed(1)} m²`, 128, 92);

            const tex = new THREE.CanvasTexture(canvas);
            tex.generateMipmaps = false;
            tex.minFilter = THREE.LinearFilter;
            const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.position.set(cx, 1.95, cz);
            sprite.scale.set(1.4, 0.7, 1);
            labelsGroup.add(sprite);
        });
    } catch(e) {
        console.warn('Erro ao criar rótulos 3D:', e);
    }
}
