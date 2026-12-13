// Navegacao: enquadramento, foco em comodo, toque para ir, zoom e deslocamento da camera.

const TAP_MAX_MOVE_PX = 10;
const TAP_MAX_MS = 400;
const DOUBLE_TAP_MS = 350;
const AUTO_WALK_SPEED = 3.2;
const AUTO_TURN_RATE = 6; // quao depressa o olhar vira para o caminho
const FOCUS_DISTANCE = 7.5;
// Faixas da tela ocupadas pelo cabecalho e pela barra de comodos.
const HUD_TOP_PX = 72;
const HUD_BOTTOM_PX = 100;

let cameraTween = null;
let walkPath = [];
let walkTurns = false;
let pointerHeld = false;
let lastTap = { time: 0, x: 0, y: 0 };
let focusedRoom = null;

function roomCenter(room) {
    return { x: (room.box[0] + room.box[2]) / 2, z: (room.box[1] + room.box[3]) / 2 };
}

function toWorld(x, z) {
    return new THREE.Vector3(x, 0, z).add(apartmentGroup.position);
}

// Area da tela livre do menu lateral (so ha menu fixo em telas largas).
function sidebarWidth() {
    const aside = document.querySelector('aside');
    const isFixed = window.innerWidth > 768 && aside && !aside.classList.contains('collapsed');
    return isFixed ? aside.offsetWidth + 12 : 0;
}

function applyViewOffset() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (currentMode === 'fps') camera.clearViewOffset();
    else camera.setViewOffset(w, h, -sidebarWidth() / 2, (HUD_BOTTOM_PX - HUD_TOP_PX) / 2, w, h);
}

// Distancia para o apartamento inteiro caber na tela, na vertical e na horizontal.
function fitDistance(width, depth) {
    const freeWidth = window.innerWidth - sidebarWidth();
    const vertical = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const horizontal = vertical * (freeWidth / window.innerHeight);
    const freeShare = (window.innerHeight - HUD_TOP_PX - HUD_BOTTOM_PX) / window.innerHeight;
    return Math.max(depth / 2 / (vertical * freeShare), width / 2 / horizontal);
}

// Vista geral. Em tela em pe, gira a planta para o lado maior ficar na vertical.
function frameApartment(animate) {
    const portrait = window.innerWidth < window.innerHeight;
    const size = APARTMENT_DATA.dimensions;
    const width = portrait ? size.depth : size.width;
    const depth = portrait ? size.width : size.depth;
    const distance = fitDistance(width, depth) * 1.05;
    const tilt = currentMode === 'plan' ? 0.001 : THREE.MathUtils.degToRad(40);
    const azimuth = portrait ? Math.PI / 2 : 0;
    const target = new THREE.Vector3(0, currentMode === 'plan' ? 0 : 0.8, 0);
    const position = new THREE.Vector3().setFromSphericalCoords(distance, tilt, azimuth).add(target);
    moveCamera(position, target, animate);
}

function moveCamera(position, target, animate) {
    if (!orbitControls) {
        camera.position.copy(position);
        camera.lookAt(target);
        return;
    }
    if (!animate) {
        cameraTween = null;
        camera.position.copy(position);
        orbitControls.target.copy(target);
        orbitControls.update();
        return;
    }
    cameraTween = { position: position, target: target };
}

// Aproxima a maquete ou a planta de um ponto, mantendo o angulo atual.
function focusPoint(x, z, distance) {
    const target = toWorld(x, z);
    const offset = camera.position.clone().sub(orbitControls.target);
    offset.setLength(Math.min(offset.length(), distance));
    moveCamera(target.clone().add(offset), target, true);
}

function goToRoom(roomId) {
    const room = APARTMENT_DATA.rooms.find(r => r.id === roomId);
    if (!room) return;
    focusedRoom = room;
    markActiveRoom(room.id);
    if (currentMode === 'fps') {
        teleportTo(room.id);
    } else {
        const center = roomCenter(room);
        focusPoint(center.x, center.z, FOCUS_DISTANCE);
        showRoomName(room);
    }
    if (isMobile) closeSidebar();
}

function walkFrom(x, z) {
    player.pos.set(x, player.height, z);
    setMode('fps');
    updateCurrentRoomDisplay();
}

function zoomView(factor) {
    if (currentMode === 'fps' || !orbitControls) return;
    const offset = camera.position.clone().sub(orbitControls.target);
    const length = THREE.MathUtils.clamp(offset.length() * factor, orbitControls.minDistance, orbitControls.maxDistance);
    moveCamera(orbitControls.target.clone().add(offset.setLength(length)), orbitControls.target.clone(), true);
}

function resetView() {
    if (currentMode === 'fps') setMode('orbit');
    else frameApartment(true);
    markActiveRoom(null);
    focusedRoom = null;
}

// WASD/setas na maquete e na planta deslocam a vista.
function panWithKeys(dt) {
    const x = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
    const z = (keys.s ? 1 : 0) - (keys.w ? 1 : 0);
    if (!x && !z) return;
    cameraTween = null;
    const speed = camera.position.distanceTo(orbitControls.target) * 0.8 * dt;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
    const forward = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), right);
    const delta = right.multiplyScalar(x * speed).addScaledVector(forward, -z * speed);
    camera.position.add(delta);
    orbitControls.target.add(delta);
}

function updateNavigation(dt) {
    if (currentMode === 'fps') return;
    if (cameraTween) {
        const step = 1 - Math.pow(0.001, dt);
        camera.position.lerp(cameraTween.position, step);
        orbitControls.target.lerp(cameraTween.target, step);
        if (camera.position.distanceTo(cameraTween.position) < 0.03) cameraTween = null;
    }
    panWithKeys(dt);
    scaleRoomLabels();
}

// Rotulos encolhem quando a camera se aproxima, para nao cobrir o comodo.
function scaleRoomLabels() {
    const distance = camera.position.distanceTo(orbitControls.target);
    const scale = THREE.MathUtils.clamp(distance / 18, 0.4, 1.1);
    labelsGroup.children.forEach(label => label.scale.set(1.4 * scale, 0.7 * scale, 1));
}

// Passo automatico pelos pontos do caminho; teclado ou joystick cancelam.
function autoWalkStep(dt) {
    if (!walkPath.length) return false;
    let step = AUTO_WALK_SPEED * dt;
    while (walkPath.length && step > 0) {
        const next = walkPath[0];
        const dx = next.x - player.pos.x;
        const dz = next.z - player.pos.z;
        const distance = Math.hypot(dx, dz);
        if (distance <= step) {
            player.pos.x = next.x;
            player.pos.z = next.z;
            walkPath.shift();
        } else {
            player.pos.x += dx / distance * step;
            player.pos.z += dz / distance * step;
            turnTowards(dx, dz, dt);
        }
        step -= distance;
    }
    camera.position.copy(player.pos).add(apartmentGroup.position);
    updateCurrentRoomDisplay();
    return true;
}

// Ao mudar de comodo, o olhar acompanha o caminho, a menos que a pessoa esteja arrastando.
function turnTowards(dx, dz, dt) {
    if (!walkTurns || pointerHeld) return;
    const wanted = Math.atan2(-dx, -dz);
    const difference = Math.atan2(Math.sin(wanted - player.rotY), Math.cos(wanted - player.rotY));
    player.rotY += difference * Math.min(1, AUTO_TURN_RATE * dt);
    updateCameraRotation();
}

function cancelAutoWalk() {
    walkPath = [];
}

// Anda ate o ponto pelos vaos abertos; porta fechada no caminho avisa em vez de atravessar.
function walkTo(point, room) {
    const grid = WalkRoute.buildGrid({
        walls: APARTMENT_DATA.walls, blocks: APARTMENT_DATA.pillars.concat(APARTMENT_DATA.shafts),
        bounds: LAYOUT.walkBounds, cell: LAYOUT.walk.cell, radius: LAYOUT.walk.radius
    }, id => interactiveDoors.some(door => door.id === id && door.isOpen));
    const path = WalkRoute.find(grid, player.pos, point);
    if (!path) {
        showDoorToast(`Abra a porta para entrar em ${room.name}`);
        return;
    }
    walkTurns = room !== currentRoom;
    walkPath = path;
}

// No passeio, clique em parede nao leva ao piso escondido atras dela.
function behindWall(clientX, clientY, point) {
    const pointer = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);
    raycaster.camera = camera;
    const distance = camera.position.distanceTo(point.clone().add(apartmentGroup.position));
    return raycaster.intersectObjects(wallsGroup.children, true)
        .some(hit => hit.object.isMesh && hit.object.material.visible !== false &&
            hit.point.y <= cutPlane.constant && hit.distance < distance - 0.1);
}

function pickFloor(clientX, clientY) {
    const pointer = new THREE.Vector2(
        (clientX / window.innerWidth) * 2 - 1,
        -(clientY / window.innerHeight) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(floorsGroup.children.filter(m => m.userData.room))[0];
    if (!hit) return null;
    return { point: hit.point.clone().sub(apartmentGroup.position), room: hit.object.userData.room };
}

function handleTap(clientX, clientY) {
    if (isMeasuring) {
        handleMeasureClick({ clientX: clientX, clientY: clientY });
        return;
    }
    if (checkDoorClick(clientX, clientY)) return;

    const now = Date.now();
    const isDouble = now - lastTap.time < DOUBLE_TAP_MS &&
        Math.hypot(clientX - lastTap.x, clientY - lastTap.y) < 30;
    lastTap = { time: isDouble ? 0 : now, x: clientX, y: clientY };

    const picked = pickFloor(clientX, clientY);
    if (!picked) return;

    if (currentMode === 'fps') {
        if (!behindWall(clientX, clientY, picked.point)) walkTo({ x: picked.point.x, z: picked.point.z }, picked.room);
    } else if (isDouble) {
        walkFrom(picked.point.x, picked.point.z);
    } else {
        focusedRoom = picked.room;
        markActiveRoom(picked.room.id);
        showRoomName(picked.room);
        focusPoint(picked.point.x, picked.point.z, FOCUS_DISTANCE);
    }
}

// Um toque curto e parado e um "toque"; arrastar continua girando a camera.
function setupTapNavigation(canvas) {
    let start = null;
    let pointers = 0;
    canvas.addEventListener('pointerdown', (e) => {
        pointers++;
        pointerHeld = false;
        cameraTween = null;
        start = pointers === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, time: Date.now() } : null;
    });
    canvas.addEventListener('pointermove', (e) => {
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) >= TAP_MAX_MOVE_PX) pointerHeld = true;
    });
    const release = (e) => {
        pointers = Math.max(0, pointers - 1);
        pointerHeld = false;
        if (start && e.type === 'pointerup' && Date.now() - start.time < TAP_MAX_MS &&
            Math.hypot(e.clientX - start.x, e.clientY - start.y) < TAP_MAX_MOVE_PX) {
            handleTap(e.clientX, e.clientY);
        }
        start = null;
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    canvas.addEventListener('wheel', () => { cameraTween = null; }, { passive: true });
}

function markActiveRoom(roomId) {
    document.querySelectorAll('.room-chip').forEach(chip => {
        const active = chip.dataset.room === roomId;
        chip.classList.toggle('active', active);
        if (active) chip.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    });
}

function showRoomName(room) {
    showDoorToast(`${room.name} · ${room.area.toFixed(1).replace('.', ',')} m²`);
}

function buildRoomBar() {
    const bar = document.getElementById('room-bar');
    if (!bar) return;
    bar.innerHTML = '';
    APARTMENT_DATA.rooms.forEach(room => {
        const chip = document.createElement('button');
        chip.className = 'room-chip';
        chip.dataset.room = room.id;
        chip.textContent = room.short || room.name;
        chip.addEventListener('click', () => goToRoom(room.id));
        bar.appendChild(chip);
    });
}
