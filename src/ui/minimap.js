// Minimapa 2D.

// 2D Minimap
let minimapCanvas, minimapCtx;
function initMinimap() {
    minimapCanvas = document.getElementById('minimap-canvas');
    if (!minimapCanvas) return;
    minimapCtx = minimapCanvas.getContext('2d');

    minimapCanvas.addEventListener('click', (e) => {
        const rect = minimapCanvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        const aptX = (mx / rect.width) * LAYOUT.minimap.w;
        const aptZ = (my / rect.height) * LAYOUT.minimap.d;

        cancelAutoWalk();

        player.pos.set(aptX, player.height, aptZ);
        if (currentMode !== 'fps') setMode('fps');
        else camera.position.copy(player.pos).add(apartmentGroup.position);
    });
}

function renderMinimap() {
    if (!minimapCtx) return;
    const ctx = minimapCtx;
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1c1e24';
    ctx.fillRect(0, 0, w, h);

    const scaleX = w / LAYOUT.minimap.w;
    const scaleY = h / LAYOUT.minimap.d;

    APARTMENT_DATA.rooms.forEach(r => [r.box, ...(r.extraBoxes || [])].forEach(box => {
        const rx = box[0] * scaleX;
        const rz = box[1] * scaleY;
        const rw = (box[2] - box[0]) * scaleX;
        const rh = (box[3] - box[1]) * scaleY;

        ctx.fillStyle = (currentRoom && currentRoom.id === r.id) ? '#384d3b' : '#282b34';
        ctx.fillRect(rx, rz, rw, rh);
        ctx.strokeStyle = '#3d4352';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, rz, rw, rh);
    }));

    const px = player.pos.x * scaleX;
    const pz = player.pos.z * scaleY;

    // FOV cone
    ctx.fillStyle = 'rgba(197, 168, 130, 0.35)';
    ctx.beginPath();
    ctx.moveTo(px, pz);
    const fovAngle = 0.55;
    ctx.arc(px, pz, 20, -player.rotY - Math.PI / 2 - fovAngle, -player.rotY - Math.PI / 2 + fovAngle);
    ctx.closePath();
    ctx.fill();

    // Player dot
    ctx.fillStyle = '#c5a882';
    ctx.beginPath();
    ctx.arc(px, pz, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
}
