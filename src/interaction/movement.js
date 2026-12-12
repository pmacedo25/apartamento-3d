// Movimento em 1a pessoa e deteccao de comodo.

// First Person Movement with Natural Stride Pace
function updateFPSMovement(dt) {
    if (currentMode !== 'fps') return;

    autoWalkStep(dt);

    let moveX = 0;
    let moveZ = 0;

    if (keys.w) moveZ -= 1;
    if (keys.s) moveZ += 1;
    if (keys.a) moveX -= 1;
    if (keys.d) moveX += 1;

    if (touchJoystick.active) {
        moveX += touchJoystick.moveX;
        moveZ += touchJoystick.moveZ;
    }

    if (moveX !== 0 || moveZ !== 0) {
        const len = Math.hypot(moveX, moveZ);
        if (len > 1.0) {
            moveX /= len;
            moveZ /= len;
        }

        const currentSpeed = keys.shift ? player.speed * player.sprintMultiplier : player.speed;
        const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotY);
        const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotY);

        const deltaMove = new THREE.Vector3()
            .addScaledVector(forward, -moveZ * currentSpeed * dt)
            .addScaledVector(right, moveX * currentSpeed * dt);

        const targetX = player.pos.x + deltaMove.x;
        const targetZ = player.pos.z + deltaMove.z;

        const boundedX = Math.max(LAYOUT.walkBounds.minX, Math.min(LAYOUT.walkBounds.maxX, targetX));
        const boundedZ = Math.max(LAYOUT.walkBounds.minZ, Math.min(LAYOUT.walkBounds.maxZ, targetZ));

        player.pos.x = boundedX;
        player.pos.z = boundedZ;
        player.pos.y = player.height;

        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCurrentRoomDisplay();
    }

    updateNearestDoorHUD();
}

// Room detection based on coordinates
function updateCurrentRoomDisplay() {
    const px = player.pos.x;
    const pz = player.pos.z;

    let found = null;
    for (const r of APARTMENT_DATA.rooms) {
        const boxes = [r.box, ...(r.extraBoxes || [])];
        if (boxes.some(b => px >= b[0] && px <= b[2] && pz >= b[1] && pz <= b[3])) {
            found = r;
            break;
        }
    }

    if (found && found !== currentRoom) {
        currentRoom = found;
        const badge = document.getElementById('current-room-badge');
        if (badge) {
            badge.innerHTML = `📍 <b>${found.name}</b> <span style="opacity:0.75">(${found.area.toFixed(1)} m²)</span>`;
        }
    }
}
