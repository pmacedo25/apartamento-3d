// Guarda-corpo, portas de correr, portas e janelas.

function buildBalconyRailing(group, len, h, thick) {
    const glassGeo = new THREE.BoxGeometry(len, h - 0.10, 0.02);
    const glassMesh = new THREE.Mesh(glassGeo, glassMaterial);
    glassMesh.position.set(len / 2, h / 2, 0);
    group.add(glassMesh);

    const railGeo = new THREE.BoxGeometry(len, 0.06, 0.08);
    const railMesh = new THREE.Mesh(railGeo, frameMaterial);
    railMesh.position.set(len / 2, h - 0.03, 0);
    group.add(railMesh);

    const baseGeo = new THREE.BoxGeometry(len, 0.08, thick);
    const baseMesh = new THREE.Mesh(baseGeo, wallMaterial);
    baseMesh.position.set(len / 2, 0.04, 0);
    group.add(baseMesh);

    const numPosts = Math.max(2, Math.round(len / 1.2));
    for (let i = 0; i <= numPosts; i++) {
        const px = (len / numPosts) * i;
        const postGeo = new THREE.BoxGeometry(0.04, h, 0.04);
        const postMesh = new THREE.Mesh(postGeo, frameMaterial);
        postMesh.position.set(px, h / 2, 0);
        group.add(postMesh);
    }
}

function buildSlidingGlassWall(group, len, h, thick, wallData) {
    const doorH = 2.45;
    const lintelH = h - doorH;

    // Viga / Bandeira superior de alvenaria
    if (lintelH > 0.02) {
        const topGeo = new THREE.BoxGeometry(len, lintelH, thick);
        const topMesh = new THREE.Mesh(topGeo, wallMaterial);
        topMesh.position.set(len / 2, doorH + lintelH / 2, 0);
        group.add(topMesh);
        addWallCap(group, len / 2, 0, len, thick, doorH, h);
    }

    // Trilho superior e inferior de alumínio (sistema de 3 pistas)
    const trackGeo = new THREE.BoxGeometry(len, 0.035, thick);
    const bottomTrack = new THREE.Mesh(trackGeo, frameMaterial);
    bottomTrack.position.set(len / 2, 0.017, 0);
    group.add(bottomTrack);

    const topTrack = new THREE.Mesh(trackGeo, frameMaterial);
    topTrack.position.set(len / 2, doorH - 0.017, 0);
    group.add(topTrack);

    // Montantes laterais do vão
    const jambGeo = new THREE.BoxGeometry(0.045, doorH, thick);
    const leftJamb = new THREE.Mesh(jambGeo, frameMaterial);
    leftJamb.position.set(0.0225, doorH / 2, 0);
    group.add(leftJamb);

    const rightJamb = new THREE.Mesh(jambGeo, frameMaterial);
    rightJamb.position.set(len - 0.0225, doorH / 2, 0);
    group.add(rightJamb);

    // 3 Folhas Telescópicas de Correr (Sobreposição e 3 trilhos paralelos)
    const numPanels = 3;
    const overlap = 0.08;
    const panelW = (len - 0.08 + overlap * (numPanels - 1)) / numPanels;
    const sashThick = 0.045;
    const frameDepth = 0.035;

    // Panel sliding tracking
    const slidingPanels = [];

    for (let i = 0; i < numPanels; i++) {
        const basePx = 0.04 + i * (panelW - overlap) + panelW / 2;
        const pz = (i - 1) * 0.032;

        const panelGrp = new THREE.Group();
        panelGrp.position.set(basePx, 0, pz);

        // Perfil superior da folha
        const topSashGeo = new THREE.BoxGeometry(panelW, sashThick, frameDepth);
        const topSash = new THREE.Mesh(topSashGeo, frameMaterial);
        topSash.position.set(0, doorH - sashThick / 2 - 0.03, 0);
        panelGrp.add(topSash);

        // Perfil inferior da folha
        const botSashGeo = new THREE.BoxGeometry(panelW, sashThick * 1.5, frameDepth);
        const botSash = new THREE.Mesh(botSashGeo, frameMaterial);
        botSash.position.set(0, 0.03 + (sashThick * 1.5) / 2, 0);
        panelGrp.add(botSash);

        // Montante esquerdo da folha
        const glassH = doorH - 0.06 - sashThick * 2.5;
        const leftSashGeo = new THREE.BoxGeometry(sashThick, glassH, frameDepth);
        const leftSash = new THREE.Mesh(leftSashGeo, frameMaterial);
        leftSash.position.set(-panelW / 2 + sashThick / 2, doorH / 2, 0);
        panelGrp.add(leftSash);

        // Montante direito da folha
        const rightSashGeo = new THREE.BoxGeometry(sashThick, glassH, frameDepth);
        const rightSash = new THREE.Mesh(rightSashGeo, frameMaterial);
        rightSash.position.set(panelW / 2 - sashThick / 2, doorH / 2, 0);
        panelGrp.add(rightSash);

        // Painel de vidro temperado translúcido e limpo
        const gGeo = new THREE.BoxGeometry(panelW - sashThick * 2, glassH, 0.012);
        const gMesh = new THREE.Mesh(gGeo, glassMaterial);
        gMesh.position.set(0, doorH / 2, 0);
        panelGrp.add(gMesh);

        // Puxador vertical em inox/alumínio tubular
        const handleGeo = new THREE.BoxGeometry(0.025, 0.50, 0.045);
        const handleMesh = new THREE.Mesh(handleGeo, chromeMat);
        const hx = (i === 0) ? (panelW / 2 - sashThick - 0.02) : (-panelW / 2 + sashThick + 0.02);
        handleMesh.position.set(hx, 1.05, 0);
        panelGrp.add(handleMesh);

        // Hitbox invisível para clique e abertura
        const hitGeo = new THREE.BoxGeometry(panelW, doorH, 0.12);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.position.set(0, doorH / 2, 0);
        panelGrp.add(hitMesh);

        group.add(panelGrp);

        // Folhas móveis (folhas 1 e 2 recolhem para trás da folha fixa 0)
        // Telescopic slide: panel 2 slides max distance, panel 1 slides half distance
        const slideOffset = (i === 0) ? 0 : (i === 1 ? -(panelW - overlap) * 0.95 : -(panelW - overlap) * 1.90);
        slidingPanels.push({
            group: panelGrp,
            baseX: basePx,
            slideOffset: slideOffset,
            currentX: basePx,
            targetX: basePx,
            hitMesh: hitMesh,
            handleMesh: handleMesh,
            gMesh: gMesh
        });
    }

    // Registrar esquadria como porta de correr telescópica interativa
    const sliderData = {
        id: (wallData && wallData.id) || 'esquadria_living_terraco',
        label: 'Porta de Correr Varanda Gourmet (3 Folhas)',
        type: 'sliding_telescopic',
        group: group,
        panels: slidingPanels,
        hitMesh: slidingPanels[1].hitMesh,
        leafMesh: slidingPanels[1].gMesh,
        handleMesh: slidingPanels[1].handleMesh,
        isOpen: false,
        worldPos: new THREE.Vector3()
    };

    slidingPanels.forEach(p => {
        p.hitMesh.userData.door = sliderData;
        p.gMesh.userData.door = sliderData;
        p.handleMesh.userData.door = sliderData;
    });

    interactiveDoors.push(sliderData);
}

// Porta de correr de 2 folhas (Ex: Suíte 1 para Varanda Técnica)
function buildSlidingDoor2Leaves(group, start, w, sill, h, thick, op) {
    const doorH = h;
    const numPanels = 2;
    const overlap = 0.06;
    const panelW = (w + overlap) / 2;
    const sashThick = 0.045;
    const frameDepth = 0.035;

    // Moldura do vão (marco em alumínio)
    const frameThick = 0.04;
    const trackH = 0.03;

    // Trilho inferior
    const botTrackGeo = new THREE.BoxGeometry(w, trackH, thick * 0.75);
    const botTrack = new THREE.Mesh(botTrackGeo, frameMaterial);
    botTrack.position.set(start + w / 2, sill + trackH / 2, 0);
    group.add(botTrack);

    // Trilho superior
    const topTrackGeo = new THREE.BoxGeometry(w, trackH, thick * 0.75);
    const topTrack = new THREE.Mesh(topTrackGeo, frameMaterial);
    topTrack.position.set(start + w / 2, sill + doorH - trackH / 2, 0);
    group.add(topTrack);

    // Montantes verticais laterais do marco
    const jambGeo = new THREE.BoxGeometry(frameThick, doorH, thick * 0.75);
    const leftJamb = new THREE.Mesh(jambGeo, frameMaterial);
    leftJamb.position.set(start + frameThick / 2, sill + doorH / 2, 0);
    group.add(leftJamb);

    const rightJamb = new THREE.Mesh(jambGeo, frameMaterial);
    rightJamb.position.set(start + w - frameThick / 2, sill + doorH / 2, 0);
    group.add(rightJamb);

    // Duas folhas de correr (Folha 0 fixa / esquerda, Folha 1 móvel / direita deslizando sobre trilho interno)
    const panels = [];
    for (let i = 0; i < numPanels; i++) {
        const basePx = start + frameThick + (panelW - overlap) * i + panelW / 2;
        const pz = (i === 0 ? -0.018 : 0.018);

        const panelGrp = new THREE.Group();
        panelGrp.position.set(basePx, sill, pz);

        const netH = doorH - trackH * 2;

        // Perfis horizontais da folha
        const horizGeo = new THREE.BoxGeometry(panelW, sashThick, frameDepth);
        const topSash = new THREE.Mesh(horizGeo, frameMaterial);
        topSash.position.set(0, doorH - trackH - sashThick / 2, 0);
        panelGrp.add(topSash);

        const botSash = new THREE.Mesh(horizGeo, frameMaterial);
        botSash.position.set(0, trackH + sashThick / 2, 0);
        panelGrp.add(botSash);

        // Perfis verticais da folha
        const vertH = netH - sashThick * 2;
        const vertGeo = new THREE.BoxGeometry(sashThick, vertH, frameDepth);
        const leftSash = new THREE.Mesh(vertGeo, frameMaterial);
        leftSash.position.set(-panelW / 2 + sashThick / 2, sill + doorH / 2 - sill, 0);
        panelGrp.add(leftSash);

        const rightSash = new THREE.Mesh(vertGeo, frameMaterial);
        rightSash.position.set(panelW / 2 - sashThick / 2, sill + doorH / 2 - sill, 0);
        panelGrp.add(rightSash);

        // Painel de vidro
        const gGeo = new THREE.BoxGeometry(panelW - sashThick * 2, vertH, 0.01);
        const gMesh = new THREE.Mesh(gGeo, glassMaterial);
        gMesh.position.set(0, sill + doorH / 2 - sill, 0);
        panelGrp.add(gMesh);

        // Fecho concha / puxador embutido
        const handleGeo = new THREE.BoxGeometry(0.02, 0.22, 0.03);
        const handleMesh = new THREE.Mesh(handleGeo, chromeMat);
        const hx = (i === 0 ? panelW / 2 - sashThick - 0.015 : -panelW / 2 + sashThick + 0.015);
        handleMesh.position.set(hx, 1.05, 0);
        panelGrp.add(handleMesh);

        // Hitbox invisível
        const hitGeo = new THREE.BoxGeometry(panelW, doorH, 0.12);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.position.set(0, doorH / 2, 0);
        panelGrp.add(hitMesh);

        group.add(panelGrp);

        // Folha 1 é deslizante (desliza para trás da folha 0)
        const slideOffset = (i === 0) ? 0 : -(panelW - overlap * 1.2);
        panels.push({
            group: panelGrp,
            baseX: basePx,
            slideOffset: slideOffset,
            currentX: basePx,
            targetX: basePx,
            hitMesh: hitMesh,
            handleMesh: handleMesh,
            gMesh: gMesh
        });
    }

    // Registrar como porta de correr 2 folhas interativa
    const doorData = {
        id: (op && op.label) || 'porta_correr_suite1',
        label: (op && op.label) || 'Porta de Correr Suíte 1',
        type: 'sliding_2f',
        group: group,
        panels: panels,
        hitMesh: panels[1].hitMesh,
        leafMesh: panels[1].gMesh,
        handleMesh: panels[1].handleMesh,
        isOpen: false,
        worldPos: new THREE.Vector3()
    };

    panels.forEach(p => {
        p.hitMesh.userData.door = doorData;
        p.gMesh.userData.door = doorData;
        p.handleMesh.userData.door = doorData;
    });

    interactiveDoors.push(doorData);
}

// Angulo de abertura a partir dos dados: op.opens (n, s, e, w) e op.hinge.
// O eixo local z da parede aponta para sul (parede em x) ou para oeste (parede em z).
function swingAngle(group, op) {
    const wall = group.userData.wallData;
    const alongX = Math.abs(wall.x2 - wall.x1) >= Math.abs(wall.z2 - wall.z1);
    const positiveSide = alongX ? 's' : 'w';
    const side = (op && op.opens) === positiveSide ? 1 : -1;
    const hinge = (op && op.hinge) === 'end' ? 1 : -1;
    return side * hinge * Math.PI * 0.48;
}

// Interactive Door Frame & Leaf (Starts Closed, Opens on Click/Proximity)
function buildDoorFrameAndLeaf(group, start, w, h, thick, op) {
    const frameThick = 0.04;
    const leftPostGeo = new THREE.BoxGeometry(frameThick, h, thick + 0.01);
    const leftPost = new THREE.Mesh(leftPostGeo, frameMaterial);
    leftPost.position.set(start + frameThick / 2, h / 2, 0);
    group.add(leftPost);

    const rightPostGeo = new THREE.BoxGeometry(frameThick, h, thick + 0.01);
    const rightPost = new THREE.Mesh(rightPostGeo, frameMaterial);
    rightPost.position.set(start + w - frameThick / 2, h / 2, 0);
    group.add(rightPost);

    const headGeo = new THREE.BoxGeometry(w, frameThick, thick + 0.01);
    const head = new THREE.Mesh(headGeo, frameMaterial);
    head.position.set(start + w / 2, h - frameThick / 2, 0);
    group.add(head);

    const leafW = w - frameThick * 2;
    const leafGeo = new THREE.BoxGeometry(leafW, h - frameThick, 0.04);
    const leafMesh = new THREE.Mesh(leafGeo, doorWoodMaterial);
    const hingeAtEnd = !!(op && op.hinge === 'end');
    const leafDir = hingeAtEnd ? -1 : 1;
    leafMesh.position.set(leafDir * leafW / 2, (h - frameThick) / 2, 0);

    const pivot = new THREE.Group();
    pivot.position.set(hingeAtEnd ? start + w - frameThick : start + frameThick, 0, 0);
    pivot.rotation.y = 0; // Starts CLOSED by default!
    pivot.add(leafMesh);

    const handleGeo = new THREE.BoxGeometry(0.12, 0.03, 0.06);
    const handleMesh = new THREE.Mesh(handleGeo, chromeMat);
    handleMesh.position.set(leafDir * (leafW - 0.08), 0.98, 0.03);
    pivot.add(handleMesh);

    group.add(pivot);

    // Invisible Hitbox for comfortable tap/click interaction
    const hitGeo = new THREE.BoxGeometry(w + 0.25, h, thick + 0.5);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(start + w / 2, h / 2, 0);
    group.add(hitMesh);

    const doorData = {
        id: (op && op.label) || `porta_${interactiveDoors.length}`,
        label: (op && op.label) || 'Porta',
        pivot: pivot,
        group: group,
        leafMesh: leafMesh,
        handleMesh: handleMesh,
        hitMesh: hitMesh,
        isOpen: false,
        currentAngle: 0.0,
        targetAngle: 0.0,
        openAngle: swingAngle(group, op), // ~86 degrees swing
        worldPos: new THREE.Vector3()
    };

    leafMesh.userData.door = doorData;
    handleMesh.userData.door = doorData;
    hitMesh.userData.door = doorData;

    interactiveDoors.push(doorData);
}

function buildWindowFrameAndGlass(group, start, w, sill, h, thick) {
    const cy = sill + h / 2;
    const cx = start + w / 2;

    const glassGeo = new THREE.BoxGeometry(w - 0.08, h - 0.08, 0.015);
    const glassMesh = new THREE.Mesh(glassGeo, glassMaterial);
    glassMesh.position.set(cx, cy, 0);
    group.add(glassMesh);

    const frameGeo = new THREE.BoxGeometry(w, h, thick * 0.7);
    const frameMesh = new THREE.Mesh(frameGeo, frameMaterial);
    frameMesh.position.set(cx, cy, 0);
    group.add(frameMesh);
}
