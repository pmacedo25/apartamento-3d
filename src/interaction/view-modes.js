// Modos de camera, teleporte, altura de corte.

// Adjust Observer Eye Height (Custom anthropometric testing)
function setObserverHeight(heightVal) {
    const h = parseFloat(heightVal);
    player.height = h;
    player.pos.y = h;
    if (currentMode === 'fps') {
        camera.position.y = h;
    }
    const label = document.getElementById('observer-height-label');
    if (label) label.innerText = `${h.toFixed(2)} m`;
    const badge = document.getElementById('eye-height-display');
    if (badge) badge.innerText = `${h.toFixed(2)} m`;
}

// Dynamic FOV: Ensures Natural Human Horizontal Field of View (85 deg) even on Portrait Mobile!
function updateCameraFov() {
    const aspect = window.innerWidth / window.innerHeight;
    if (currentMode === 'fps') {
        const desiredHFovRad = 85 * (Math.PI / 180);
        if (aspect < 1.0) {
            const vFovRad = 2 * Math.atan(Math.tan(desiredHFovRad / 2) / aspect);
            camera.fov = Math.min(115, THREE.MathUtils.radToDeg(vFovRad));
        } else {
            camera.fov = 60;
        }
    } else if (currentMode === 'orbit') {
        camera.fov = 48;
    } else if (currentMode === 'plan') {
        camera.fov = 40;
    }
    // Longe da maquete o plano proximo precisa ser maior, senao piso e laje disputam profundidade.
    camera.near = currentMode === 'fps' ? 0.08 : 0.5;
    applyViewOffset();
    camera.updateProjectionMatrix();
}

// Switch View Mode
function setMode(mode) {
    currentMode = mode;
    cancelAutoWalk();
    ['fps', 'orbit', 'plan'].forEach(m => {
        const btn = document.getElementById(`btn-${m}`);
        if (btn) btn.classList.toggle('active', m === mode);
    });
    document.body.dataset.mode = mode;

    const isWalking = mode === 'fps';
    const show = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.style.display = value;
    };
    show('fps-crosshair', isWalking && !isMobile ? 'block' : 'none');
    show('virtual-joystick-container', isWalking && isMobile ? 'block' : 'none');
    if (!isMobile) show('navigation-help', 'flex');

    const toggleLabels = document.getElementById('toggle-labels');
    labelsGroup.visible = !isWalking && (toggleLabels ? toggleLabels.checked : true);

    if (orbitControls) {
        orbitControls.enabled = !isWalking;
        const isPlan = mode === 'plan';
        // Na planta, arrastar move o desenho; na maquete, gira.
        orbitControls.enableRotate = !isPlan;
        orbitControls.screenSpacePanning = true;
        orbitControls.mouseButtons.LEFT = isPlan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
        orbitControls.touches.ONE = isPlan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    }

    updateCameraFov();
    if (isWalking) {
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    } else {
        frameApartment(false);
    }

    applyCurrentWallHeight();
    updateNearestDoorHUD();

    if (isMobile) {
        closeSidebar();
    }
}

// Teleport to Room
function teleportTo(roomId) {
    const room = APARTMENT_DATA.rooms.find(r => r.id === roomId);
    if (!room) return;

    cancelAutoWalk();
    player.pos.set(room.spawn[0], player.height, room.spawn[2]);
    player.rotY = room.spawn[3];
    player.pitch = 0;

    if (currentMode !== 'fps') {
        setMode('fps');
    } else {
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }
    updateCurrentRoomDisplay();
    updateNearestDoorHUD();

    if (isMobile) {
        closeSidebar();
    }
}

// Wall Cut Height: o valor escolhido vale para todos os modos.
function setWallsHeight(heightVal) {
    wallsHeight = parseFloat(heightVal);
    applyCurrentWallHeight();
}

function toggleLowWalls() {
    const isLow = wallsHeight <= LAYOUT.lowWallHeight;
    setWallsHeight(isLow ? APARTMENT_DATA.dimensions.height : LAYOUT.lowWallHeight);
}

function applyCurrentWallHeight() {
    // A planta 2D sempre corta baixo o bastante para enxergar os vaos.
    const h = currentMode === 'plan' ? Math.min(wallsHeight, LAYOUT.planWallHeight) : wallsHeight;

    const valEl = document.getElementById('wall-height-val');
    if (valEl) valEl.innerText = `${h.toFixed(1)}m`;
    const slider = document.getElementById('wall-height-slider');
    if (slider) slider.value = wallsHeight;
    const lowButton = document.getElementById('btn-low-walls');
    if (lowButton) {
        const isLow = wallsHeight <= LAYOUT.lowWallHeight;
        lowButton.classList.toggle('active', isLow);
        lowButton.setAttribute('aria-pressed', String(isLow));
    }

    applyWallCut(h);
    labelsGroup.children.forEach(label => { label.position.y = Math.min(1.95, h + 0.45); });

    const ceilCheckbox = document.getElementById('toggle-ceiling');
    ceilingGroup.visible = (h >= 2.65 && ceilCheckbox && ceilCheckbox.checked);
}

// FPS Camera Look
function updateCameraRotation() {
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.x = player.pitch;
    euler.y = player.rotY;
    camera.quaternion.setFromEuler(euler);
}
