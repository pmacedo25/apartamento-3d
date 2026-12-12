// Teclado, mouse, toque e joystick.

// Event Listeners
function setupEvents() {
    window.addEventListener('resize', onWindowResize);

    // Keyboard
    window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'w' || k === 'arrowup') keys.w = true;
        if (k === 'a' || k === 'arrowleft') keys.a = true;
        if (k === 's' || k === 'arrowdown') keys.s = true;
        if (k === 'd' || k === 'arrowright') keys.d = true;
        if (e.shiftKey) keys.shift = true;

        if (e.key === '1') setMode('fps');
        if (e.key === '2') setMode('orbit');
        if (e.key === '3') setMode('plan');
        if (e.key === 'm') toggleMeasure();
        if (k === 'e') triggerNearestDoor();
    });

    window.addEventListener('keyup', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'w' || k === 'arrowup') keys.w = false;
        if (k === 'a' || k === 'arrowleft') keys.a = false;
        if (k === 's' || k === 'arrowdown') keys.s = false;
        if (k === 'd' || k === 'arrowright') keys.d = false;
        if (!e.shiftKey) keys.shift = false;
    });

    // Mouse Controls
    const canvas = renderer.domElement;
    canvas.addEventListener('mousedown', (e) => {
        if (isMeasuring) {
            handleMeasureClick(e);
            return;
        }

        const doorClicked = checkDoorClick(e.clientX, e.clientY);
        if (doorClicked) return;

        if (currentMode === 'fps') {
            isDraggingFPS = true;
            prevMousePos = { x: e.clientX, y: e.clientY };
            if (e.button === 0) {
                try { canvas.requestPointerLock?.(); } catch(_) {}
            }
        }
    });

    window.addEventListener('mouseup', () => {
        isDraggingFPS = false;
    });

    document.addEventListener('pointerlockchange', () => {
        isPointerLocked = (document.pointerLockElement === canvas);
    });

    window.addEventListener('mousemove', (e) => {
        if (currentMode === 'fps') {
            let movementX = 0;
            let movementY = 0;

            if (isPointerLocked) {
                movementX = e.movementX || 0;
                movementY = e.movementY || 0;
            } else if (isDraggingFPS) {
                movementX = e.clientX - prevMousePos.x;
                movementY = e.clientY - prevMousePos.y;
                prevMousePos = { x: e.clientX, y: e.clientY };
            }

            if (movementX !== 0 || movementY !== 0) {
                const sensitivity = 0.0022;
                player.rotY -= movementX * sensitivity;
                player.pitch -= movementY * sensitivity;
                player.pitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, player.pitch));
                updateCameraRotation();
            }
        }
    });

    // Mobile Touch Controls
    setupTouchControls();
}

// Touch Controls
function setupTouchControls() {
    const canvas = renderer.domElement;
    let touchLookStart = { x: 0, y: 0 };
    let isLookingTouch = false;
    let touchStartTime = 0;

    canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 0) return;
        touchStartTime = Date.now();

        if (currentMode === 'fps') {
            for (let i = 0; i < e.touches.length; i++) {
                const t = e.touches[i];
                if (t.clientX > window.innerWidth * 0.32) {
                    isLookingTouch = true;
                    touchLookStart = { x: t.clientX, y: t.clientY };
                    break;
                }
            }
        }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
        if (currentMode === 'fps' && isLookingTouch) {
            for (let i = 0; i < e.touches.length; i++) {
                const t = e.touches[i];
                if (t.clientX > window.innerWidth * 0.32) {
                    const dx = t.clientX - touchLookStart.x;
                    const dy = t.clientY - touchLookStart.y;
                    touchLookStart = { x: t.clientX, y: t.clientY };

                    const sensitivity = 0.0035;
                    player.rotY -= dx * sensitivity;
                    player.pitch -= dy * sensitivity;
                    player.pitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, player.pitch));
                    updateCameraRotation();
                    break;
                }
            }
        }
    }, { passive: true });

    canvas.addEventListener('touchend', (e) => {
        isLookingTouch = false;
        if (Date.now() - touchStartTime < 250 && e.changedTouches.length > 0) {
            const t = e.changedTouches[0];
            checkDoorClick(t.clientX, t.clientY);
        }
    }, { passive: true });

    setupVirtualJoystick();
}

function setupVirtualJoystick() {
    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    if (!zone || !knob) return;

    let touchId = null;

    zone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        touchId = t.identifier;
        const rect = zone.getBoundingClientRect();
        touchJoystick.active = true;
        touchJoystick.startX = rect.left + rect.width / 2;
        touchJoystick.startY = rect.top + rect.height / 2;
    }, { passive: false });

    zone.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (!touchJoystick.active) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === touchId) {
                const dx = t.clientX - touchJoystick.startX;
                const dy = t.clientY - touchJoystick.startY;
                const maxR = 38;
                const dist = Math.hypot(dx, dy);
                const angle = Math.atan2(dy, dx);
                const clampedR = Math.min(dist, maxR);

                const kx = Math.cos(angle) * clampedR;
                const ky = Math.sin(angle) * clampedR;
                knob.style.transform = `translate(${kx}px, ${ky}px)`;

                touchJoystick.moveX = kx / maxR;
                touchJoystick.moveZ = ky / maxR;
                break;
            }
        }
    }, { passive: false });

    const endHandler = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === touchId) {
                touchJoystick.active = false;
                touchJoystick.moveX = 0;
                touchJoystick.moveZ = 0;
                knob.style.transform = 'translate(0px, 0px)';
                touchId = null;
                break;
            }
        }
    };

    zone.addEventListener('touchend', endHandler, { passive: true });
    zone.addEventListener('touchcancel', endHandler, { passive: true });
}

// Window Resize & Dynamic FOV update
function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    updateCameraFov();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
