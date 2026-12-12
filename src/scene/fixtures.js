// Bancadas, loucas, churrasqueira e boxes.

// Build Built-in Fixed Architectural Fixtures (Bancadas, pias, churrasqueira, louças, boxes)
function buildFixtures() {
    if (!APARTMENT_DATA.fixtures) return;

    APARTMENT_DATA.fixtures.forEach(f => {
        const grp = new THREE.Group();
        grp.position.set(f.x, 0, f.z);

        if (f.type === 'counter_sink') {
            // Kitchen Countertop
            const topGeo = new THREE.BoxGeometry(f.w, f.h, f.d);
            const topMesh = new THREE.Mesh(topGeo, graniteBlackMat);
            topMesh.position.set(f.w / 2, f.h / 2, f.d / 2);
            grp.add(topMesh);

            // Stainless Steel Sink
            const sinkX = f.sink_x ? f.sink_x - f.x : f.w / 2;
            const sinkGeo = new THREE.BoxGeometry(0.60, 0.02, 0.40);
            const sinkMesh = new THREE.Mesh(sinkGeo, steelSinkMat);
            sinkMesh.position.set(sinkX, f.h + 0.005, f.d / 2);
            grp.add(sinkMesh);

            // Chrome Faucet
            buildFaucet(grp, sinkX, f.h + 0.01, f.d / 2 - 0.14);

        } else if (f.type === 'laundry_tub') {
            // Service laundry sink
            const tubGeo = new THREE.BoxGeometry(f.w, f.h, f.d);
            const tubMesh = new THREE.Mesh(tubGeo, ceramicWhiteMat);
            tubMesh.position.set(f.w / 2, f.h / 2, f.d / 2);
            grp.add(tubMesh);

            // Inset bowl
            const bowlGeo = new THREE.BoxGeometry(f.w - 0.14, 0.28, f.d - 0.14);
            const bowlMat = new THREE.MeshStandardMaterial({ color: 0xefefef, roughness: 0.15 });
            const bowlMesh = new THREE.Mesh(bowlGeo, bowlMat);
            bowlMesh.position.set(f.w / 2, f.h - 0.14, f.d / 2);
            grp.add(bowlMesh);

            buildFaucet(grp, f.w / 2, f.h + 0.01, 0.08);

        } else if (f.type === 'gourmet_counter' || (f.type === 'countertop' && f.room === 'Terraço Gourmet')) {
            // Bancada Gourmet em Granito Preto (Cuba redonda prep + torneira gourmet)
            const topGeo = new THREE.BoxGeometry(f.w, 0.06, f.d);
            const topMesh = new THREE.Mesh(topGeo, graniteBlackMat);
            topMesh.position.set(f.w / 2, f.h - 0.03, f.d / 2);
            grp.add(topMesh);

            // Gabinete inferior da bancada em acabamento grafite
            const cabGeo = new THREE.BoxGeometry(f.w - 0.04, f.h - 0.09, f.d - 0.04);
            const cabMat = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.6 });
            const cabMesh = new THREE.Mesh(cabGeo, cabMat);
            cabMesh.position.set(f.w / 2, (f.h - 0.09) / 2, f.d / 2);
            grp.add(cabMesh);

            // Cuba Redonda Inox de Apoio / Prep
            const roundSinkX = f.sink_x ? (f.sink_x - f.x) : 0.40;
            const roundSinkGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24);
            const roundSinkMesh = new THREE.Mesh(roundSinkGeo, steelSinkMat);
            roundSinkMesh.position.set(roundSinkX, f.h + 0.005, f.d / 2);
            grp.add(roundSinkMesh);

            // Torneira Gourmet Alta Cromada sobre a cuba redonda
            buildFaucet(grp, roundSinkX, f.h + 0.01, f.d / 2 - 0.16);

        } else if (f.type === 'barbecue' || f.type === 'gourmet_bbq') {
            // Churrasqueira Gourmet com base em alvenaria/granito, nicho refratário, grelha inox, coifa e chaminé até o teto
            // 1. Base em Alvenaria / Granito
            const baseGeo = new THREE.BoxGeometry(f.w, 0.90, f.d);
            const baseMesh = new THREE.Mesh(baseGeo, graniteBlackMat);
            baseMesh.position.set(f.w / 2, 0.45, f.d / 2);
            grp.add(baseMesh);

            // 2. Nicho Refratário da Churrasqueira
            const boxGeo = new THREE.BoxGeometry(f.w - 0.14, 0.55, f.d - 0.10);
            const boxMat = new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.9 });
            const boxMesh = new THREE.Mesh(boxGeo, boxMat);
            boxMesh.position.set(f.w / 2, 0.90 + 0.275, f.d / 2);
            grp.add(boxMesh);

            // 3. Grelha Inox de Parrilla / Queimador
            const grillGeo = new THREE.BoxGeometry(f.w - 0.22, 0.02, f.d - 0.16);
            const grillMesh = new THREE.Mesh(grillGeo, steelSinkMat);
            grillMesh.position.set(f.w / 2, 0.92, f.d / 2);
            grp.add(grillMesh);

            // 4. Coifa Piramidal (Exhaust Hood)
            const hoodGeo = new THREE.CylinderGeometry(f.w * 0.30, f.w * 0.50, 0.45, 4);
            const hoodMat = new THREE.MeshStandardMaterial({ color: 0x1c1e22, metalness: 0.7, roughness: 0.35 });
            const hoodMesh = new THREE.Mesh(hoodGeo, hoodMat);
            hoodMesh.position.set(f.w / 2, 1.45 + 0.225, f.d / 2);
            hoodMesh.rotation.y = Math.PI / 4;
            grp.add(hoodMesh);

            // 5. Duto de Fumaça / Chaminé até o teto (2.70m)
            const ductH = 2.70 - 1.90;
            const ductGeo = new THREE.BoxGeometry(f.w * 0.50, ductH, f.d * 0.65);
            const ductMesh = new THREE.Mesh(ductGeo, shaftMaterial);
            ductMesh.position.set(f.w / 2, 1.90 + ductH / 2, f.d / 2);
            grp.add(ductMesh);

        } else if (f.type === 'double_vanity' || f.type === 'vanity_double') {
            // Master Double Vanity em Mármore Branco com 2 Cubas e Gabinete
            const topGeo = new THREE.BoxGeometry(f.w, 0.06, f.d);
            const topMesh = new THREE.Mesh(topGeo, marbleLightMat);
            topMesh.position.set(f.w / 2, f.h - 0.03, f.d / 2);
            grp.add(topMesh);

            const cabGeo = new THREE.BoxGeometry(f.w - 0.04, f.h - 0.09, f.d - 0.04);
            const cabMat = new THREE.MeshStandardMaterial({ color: 0x32353a, roughness: 0.6 });
            const cabMesh = new THREE.Mesh(cabGeo, cabMat);
            cabMesh.position.set(f.w / 2, (f.h - 0.09) / 2, f.d / 2);
            grp.add(cabMesh);

            // Sink 1 & 2
            const z1 = f.d * 0.25;
            const z2 = f.d * 0.75;

            [z1, z2].forEach(zPos => {
                const sGeo = new THREE.BoxGeometry(f.w - 0.16, 0.02, 0.38);
                const sMesh = new THREE.Mesh(sGeo, ceramicWhiteMat);
                sMesh.position.set(f.w / 2, f.h + 0.005, zPos);
                grp.add(sMesh);

                buildFaucet(grp, 0.08, f.h + 0.01, zPos, 'side');
            });

        } else if (f.type === 'vanity') {
            // Single Bathroom Vanity
            const isLongZ = f.d > f.w;
            const topGeo = new THREE.BoxGeometry(f.w, 0.06, f.d);
            const topMesh = new THREE.Mesh(topGeo, marbleLightMat);
            topMesh.position.set(f.w / 2, f.h - 0.03, f.d / 2);
            grp.add(topMesh);

            const cabGeo = new THREE.BoxGeometry(f.w - 0.04, f.h - 0.09, f.d - 0.04);
            const cabMat = new THREE.MeshStandardMaterial({ color: 0x32353a, roughness: 0.6 });
            const cabMesh = new THREE.Mesh(cabGeo, cabMat);
            cabMesh.position.set(f.w / 2, (f.h - 0.09) / 2, f.d / 2);
            grp.add(cabMesh);

            const sGeo = new THREE.BoxGeometry(Math.min(0.42, f.w - 0.14), 0.02, Math.min(0.38, f.d - 0.14));
            const sMesh = new THREE.Mesh(sGeo, ceramicWhiteMat);
            sMesh.position.set(f.w / 2, f.h + 0.005, f.d / 2);
            grp.add(sMesh);

            if (isLongZ) {
                buildFaucet(grp, 0.08, f.h + 0.01, f.d / 2, 'side');
            } else {
                buildFaucet(grp, f.w / 2, f.h + 0.01, 0.08);
            }

        } else if (f.type === 'toilet') {
            // Caixa acoplada no fundo do retangulo; a bacia olha para rotY.
            const subGrp = new THREE.Group();
            const facesSideways = Math.abs(Math.sin(f.rotY || 0)) > 0.5;
            const length = facesSideways ? f.w : f.d;
            const width = facesSideways ? f.d : f.w;
            const tankDepth = 0.18;

            const bowlGeo = new THREE.BoxGeometry(width, 0.42, length - tankDepth);
            const bowlMesh = new THREE.Mesh(bowlGeo, ceramicWhiteMat);
            bowlMesh.position.set(0, 0.21, tankDepth / 2);
            subGrp.add(bowlMesh);

            const tankGeo = new THREE.BoxGeometry(width, 0.38, tankDepth);
            const tankMesh = new THREE.Mesh(tankGeo, ceramicWhiteMat);
            tankMesh.position.set(0, 0.58, -(length - tankDepth) / 2);
            subGrp.add(tankMesh);

            const btnGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.015, 16);
            const btnMesh = new THREE.Mesh(btnGeo, chromeMat);
            btnMesh.position.set(0, 0.775, -(length - tankDepth) / 2);
            subGrp.add(btnMesh);

            subGrp.rotation.y = f.rotY || 0;
            subGrp.position.set(f.w / 2, 0, f.d / 2);
            grp.add(subGrp);

        } else if (f.type === 'shower_box') {
            // Glass Shower Screen
            const isHorizontal = f.w > f.d;
            const glassLen = isHorizontal ? f.w : f.d;
            const glassGeo = new THREE.BoxGeometry(isHorizontal ? glassLen : 0.015, f.h, isHorizontal ? 0.015 : glassLen);
            const glassMesh = new THREE.Mesh(glassGeo, showerGlassMat);
            glassMesh.position.set(f.w / 2, f.h / 2, f.d / 2);
            grp.add(glassMesh);

            // Shower Head
            if (f.shower_pos) {
                const sGrp = new THREE.Group();
                sGrp.position.set(f.shower_pos[0] - f.x, f.shower_pos[1], f.shower_pos[2] - f.z);
                sGrp.rotation.y = f.shower_rot || 0;

                const armGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.35, 8);
                const armMesh = new THREE.Mesh(armGeo, chromeMat);
                armMesh.rotation.x = Math.PI / 2;
                sGrp.add(armMesh);

                const headGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.02, 24);
                const headMesh = new THREE.Mesh(headGeo, chromeMat);
                headMesh.position.set(0, -0.06, 0.18);
                sGrp.add(headMesh);

                grp.add(sGrp);
            }
        }

        fixturesGroup.add(grp);
    });
}

function buildFaucet(parentGroup, x, y, z, orient = 'front') {
    const fGrp = new THREE.Group();
    fGrp.position.set(x, y, z);

    const baseGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.04, 12);
    const baseMesh = new THREE.Mesh(baseGeo, chromeMat);
    baseMesh.position.y = 0.02;
    fGrp.add(baseMesh);

    const spoutGeo = new THREE.TorusGeometry(0.08, 0.015, 8, 16, Math.PI / 1.2);
    const spoutMesh = new THREE.Mesh(spoutGeo, chromeMat);
    spoutMesh.position.set(0, 0.10, orient === 'side' ? 0.04 : 0.04);
    if (orient === 'side') spoutMesh.rotation.y = Math.PI / 2;
    fGrp.add(spoutMesh);

    parentGroup.add(fGrp);
}
