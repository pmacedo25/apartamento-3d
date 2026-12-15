// Inicializacao, loop de animacao e funcoes expostas ao HTML. Carregar por ultimo.

function init() {
    try {
        clock = new THREE.Clock();
        player.pos = new THREE.Vector3(LAYOUT.start.x, player.height, LAYOUT.start.z);

        const container = document.getElementById('viewport-container');
        if (!container) throw new Error('Elemento #viewport-container não encontrado');
        container.innerHTML = '';

        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x16181d);
        scene.fog = null;

        // Camera
        camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.08, 150);
        window.camera = camera;

        // WebGL Renderer
        renderer = createSafeRenderer(container);
        window.renderer = renderer;

        // Orbit Controls
        if (typeof THREE.OrbitControls === 'function') {
            orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
            orbitControls.enableDamping = true;
            orbitControls.dampingFactor = 0.08;
            orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;
            orbitControls.minDistance = 2;
            orbitControls.maxDistance = 50;
            orbitControls.touches = {
                ONE: THREE.TOUCH.ROTATE,
                TWO: THREE.TOUCH.DOLLY_PAN
            };
            window.orbitControls = orbitControls;
        }

        // Groups
        apartmentGroup = new THREE.Group();
        wallsGroup = new THREE.Group();
        floorsGroup = new THREE.Group();
        pillarsGroup = new THREE.Group();
        shaftsGroup = new THREE.Group();
        fixturesGroup = new THREE.Group();
        labelsGroup = new THREE.Group();
        ceilingGroup = new THREE.Group();

        apartmentGroup.add(floorsGroup);
        apartmentGroup.add(wallsGroup);
        apartmentGroup.add(pillarsGroup);
        apartmentGroup.add(shaftsGroup);
        apartmentGroup.add(fixturesGroup);
        apartmentGroup.add(ceilingGroup);
        apartmentGroup.add(labelsGroup);
        scene.add(apartmentGroup);

        // Center apartment in the world
        apartmentGroup.position.set(-LAYOUT.center.x, 0, -LAYOUT.center.z);

        // Generate Procedural Metric Textures
        initTextures();
        enableWallCut();

        // Setup Bright Clear Lighting (No murky shadows)
        setupLighting('day');

        // Build Architectural Geometry
        buildFloors();
        buildWalls();
        buildPillars();
        buildShafts();
        buildFixtures();
        buildKitchen();
        buildLiving();
        buildWashroom();
        buildBath(MASTER_BATH_DATA);
        buildBath(BATH2_DATA);
        buildBath(BATH1_DATA);
        buildCloset(MASTER_CLOSET_DATA);
        buildCloset(KIDS_CLOSET_DATA);
        buildHall();
        buildFloorPlanOverlay();
        buildRoomLabels();

        buildRoomBar();

        // Setup Initial Camera Mode
        setMode('orbit');

        // Setup Event Listeners & Door Interaction
        setupEvents();

        // Minimap
        initMinimap();

        // Icone de compra sobre os itens com link; parede em pe entre a camera e o item esconde.
        createShopLinks({
            canvas: renderer.domElement,
            camera: () => camera,
            toPlan: point => point.sub(apartmentGroup.position),
            fromPlan: point => point.add(apartmentGroup.position),
            hidden: (raycaster, distance) => raycaster.intersectObjects(wallsGroup.children, true)
                .some(hit => hit.object.isMesh && hit.object.material.visible !== false &&
                    hit.point.y <= cutPlane.constant && hit.distance < distance - 0.15)
        });

        const errorEl = document.getElementById('webgl-error');
        if (errorEl) errorEl.style.display = 'none';

        // Start Loop
        animate();

    } catch (err) {
        console.error('Erro na inicialização 3D:', err);
        showErrorOnScreen(err.message || err);
    }
}

// Animation Loop: Smooth Interactive Door Swings
function animate() {
    requestAnimationFrame(animate);

    if (!clock) return;
    const dt = Math.min(clock.getDelta(), 0.1);

    interactiveDoors.forEach(d => {
        if (d.type === 'sliding_telescopic' || d.type === 'sliding_2f') {
            if (d.panels) {
                d.panels.forEach(p => {
                    if (Math.abs(p.currentX - p.targetX) > 0.001) {
                        p.currentX = THREE.MathUtils.lerp(p.currentX, p.targetX, dt * 7.5);
                        p.group.position.x = p.currentX;
                    }
                });
            }
        } else if (d.type === 'joinery') {
            if (Math.abs(d.currentAngle - d.targetAngle) > 0.001) {
                d.currentAngle = THREE.MathUtils.lerp(d.currentAngle, d.targetAngle, dt * 7.5);
                const { property, axis, openValue } = d.pivot.userData;
                d.pivot[property][axis] = d.currentAngle * openValue;
            }
        } else if (d.pivot) {
            if (Math.abs(d.currentAngle - d.targetAngle) > 0.001) {
                d.currentAngle = THREE.MathUtils.lerp(d.currentAngle, d.targetAngle, dt * 7.5);
                d.pivot.rotation.y = d.currentAngle;
            }
        }
    });

    if (currentMode === 'orbit' || currentMode === 'plan') {
        updateNavigation(dt);
        if (orbitControls) orbitControls.update();
    } else if (currentMode === 'fps') {
        updateFPSMovement(dt);
    }

    renderMinimap();
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

// Expose functions to window
window.setMode = setMode;
window.teleportTo = teleportTo;
window.goToRoom = goToRoom;
window.toggleLowWalls = toggleLowWalls;
window.zoomView = zoomView;
window.resetView = resetView;
window.setWallsHeight = setWallsHeight;
window.setupLighting = setupLighting;
window.setObserverHeight = setObserverHeight;
window.toggleDoor = toggleDoor;
window.triggerNearestDoor = triggerNearestDoor;
window.interactiveDoors = interactiveDoors;
window.camera = camera;
window.orbitControls = orbitControls;
window.toggleCeiling = function(checked) { ceilingGroup.visible = checked; };
window.toggleOverlay = function(checked) { if (floorPlanMesh) floorPlanMesh.visible = checked; };
window.toggleLabels = function(checked) { if (currentMode !== 'fps') labelsGroup.visible = checked; };
window.toggleMeasure = toggleMeasure;
window.toggleSidebar = toggleSidebar;
window.closeSidebar = closeSidebar;

// Boot
window.addEventListener('DOMContentLoaded', init);
