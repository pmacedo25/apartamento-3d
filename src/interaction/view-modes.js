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
    camera.updateProjectionMatrix();
}

// Switch View Mode
function setMode(mode) {
    currentMode = mode;
    ['fps', 'orbit', 'plan'].forEach(m => {
        const btn = document.getElementById(`btn-${m}`);
        if (btn) btn.classList.toggle('active', m === mode);
    });

    const fpsHUD = document.getElementById('fps-crosshair');
    const cutControl = document.getElementById('cut-height-control');
    const joystickEl = document.getElementById('virtual-joystick-container');
    const navHelp = document.getElementById('navigation-help');

    if (mode === 'orbit') {
        if (orbitControls) orbitControls.enabled = true;
        camera.position.set(0, 14, 16);
        if (orbitControls) {
            orbitControls.target.set(0, 1.2, 0);
            orbitControls.update();
        }
        if (fpsHUD) fpsHUD.style.display = 'none';
        if (cutControl) cutControl.style.display = 'flex';
        if (joystickEl) joystickEl.style.display = 'none';
        if (navHelp && !isMobile) navHelp.style.display = 'flex';
        
        const toggleLabels = document.getElementById('toggle-labels');
        labelsGroup.visible = toggleLabels ? toggleLabels.checked : true;

        const slider = document.getElementById('wall-height-slider');
        if (slider) setWallsHeight(slider.value);

    } else if (mode === 'plan') {
        if (orbitControls) orbitControls.enabled = true;
        camera.position.set(0, 22, 0.001);
        if (orbitControls) {
            orbitControls.target.set(0, 0, 0);
            orbitControls.update();
        }
        if (fpsHUD) fpsHUD.style.display = 'none';
        if (cutControl) cutControl.style.display = 'none';
        if (joystickEl) joystickEl.style.display = 'none';
        if (navHelp && !isMobile) navHelp.style.display = 'flex';

        const toggleLabels = document.getElementById('toggle-labels');
        labelsGroup.visible = toggleLabels ? toggleLabels.checked : true;

        setWallsHeight(1.2);

    } else if (mode === 'fps') {
        if (orbitControls) orbitControls.enabled = false;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
        if (fpsHUD) fpsHUD.style.display = isMobile ? 'none' : 'block';
        if (cutControl) cutControl.style.display = 'none';
        if (joystickEl) joystickEl.style.display = isMobile ? 'block' : 'none';
        if (navHelp && !isMobile) navHelp.style.display = 'flex';

        // Hide room labels in First Person
        labelsGroup.visible = false;

        setWallsHeight(2.70);
    }

    updateCameraFov();
    updateNearestDoorHUD();

    if (isMobile) {
        closeSidebar();
    }
}

// Teleport to Room
function teleportTo(roomId) {
    const room = APARTMENT_DATA.rooms.find(r => r.id === roomId);
    if (!room) return;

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

// Wall Cut Height
function setWallsHeight(heightVal) {
    const h = parseFloat(heightVal);
    const valEl = document.getElementById('wall-height-val');
    if (valEl) valEl.innerText = `${h.toFixed(1)}m`;

    wallsGroup.children.forEach(wObj => {
        const baseH = wObj.userData.baseHeight || 2.70;
        const targetScaleY = Math.min(1.0, h / baseH);
        wObj.scale.y = targetScaleY;
    });

    pillarsGroup.children.forEach(pObj => {
        const baseH = pObj.userData.baseHeight || 2.70;
        pObj.scale.y = Math.min(1.0, h / baseH);
    });

    shaftsGroup.children.forEach(sObj => {
        const baseH = sObj.userData.baseHeight || 2.70;
        sObj.scale.y = Math.min(1.0, h / baseH);
    });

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
