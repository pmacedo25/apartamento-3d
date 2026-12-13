// Abrir/fechar portas e aviso de proximidade.

// Toggle Door Open/Close
function toggleDoor(door) {
    if (!door) return;
    door.isOpen = !door.isOpen;

    if (door.type === 'sliding_telescopic' || door.type === 'sliding_2f') {
        if (door.panels) {
            door.panels.forEach(p => {
                p.targetX = door.isOpen ? (p.baseX + p.slideOffset) : p.baseX;
            });
        }
    } else {
        door.targetAngle = door.isOpen ? door.openAngle : 0.0;
    }

    showDoorToast(`${door.isOpen ? 'Abrindo' : 'Fechando'} ${door.label}...`);
    updateNearestDoorHUD();
}

function triggerNearestDoor() {
    if (nearestDoor) {
        toggleDoor(nearestDoor);
    }
}

// Check Raycast Click on Door
function checkDoorClick(clientX, clientY) {
    const mouse = new THREE.Vector2(
        (clientX / window.innerWidth) * 2 - 1,
        -(clientY / window.innerHeight) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const hitTargets = [];
    interactiveDoors.forEach(d => {
        if (d.panels) {
            d.panels.forEach(p => {
                if (p.hitMesh) hitTargets.push(p.hitMesh);
                if (p.handleMesh) hitTargets.push(p.handleMesh);
                if (p.gMesh) hitTargets.push(p.gMesh);
            });
        }
        // Porta de giro aberta: a area de clique do vao sai, para o clique atravessar; fecha-se pela folha.
        if (d.hitMesh && !(d.pivot && d.isOpen)) hitTargets.push(d.hitMesh);
        if (d.leafMesh) hitTargets.push(d.leafMesh);
        if (d.handleMesh) hitTargets.push(d.handleMesh);
    });

    const intersects = raycaster.intersectObjects(hitTargets, true);
    if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj && (!obj.userData || !obj.userData.door)) {
            obj = obj.parent;
        }
        if (obj && obj.userData && obj.userData.door) {
            toggleDoor(obj.userData.door);
            return true;
        }
    }
    return false;
}

// Updates Door HUD in First Person Mode (Proximity Detection)
const tempDoorPos = new THREE.Vector3();
function updateNearestDoorHUD() {
    if (currentMode !== 'fps') {
        const hud = document.getElementById('door-hud');
        if (hud) hud.style.display = 'none';
        const mobBtn = document.getElementById('door-mobile-btn');
        if (mobBtn) mobBtn.style.display = 'none';
        nearestDoor = null;
        return;
    }

    let closest = null;
    let minDist = 2.4;
    const camPos = camera.position;

    interactiveDoors.forEach(d => {
        const targetObj = d.pivot || d.hitMesh || d.group;
        if (targetObj) {
            targetObj.getWorldPosition(tempDoorPos);
            const dist = camPos.distanceTo(tempDoorPos);
            if (dist < minDist) {
                minDist = dist;
                closest = d;
            }
        }
    });

    nearestDoor = closest;

    const hud = document.getElementById('door-hud');
    const hudText = document.getElementById('door-hud-text');
    const mobBtn = document.getElementById('door-mobile-btn');

    if (closest) {
        const actionLabel = closest.isOpen ? 'Fechar' : 'Abrir';
        if (hud && !isMobile) {
            hudText.innerHTML = `[E] ou Clique para <b>${actionLabel} ${closest.label}</b>`;
            hud.style.display = 'flex';
        }
        if (mobBtn && isMobile) {
            mobBtn.innerHTML = `🚪 ${actionLabel} ${closest.label}`;
            mobBtn.style.display = 'flex';
        }
    } else {
        if (hud) hud.style.display = 'none';
        if (mobBtn) mobBtn.style.display = 'none';
    }
}
