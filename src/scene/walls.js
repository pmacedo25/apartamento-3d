// Paredes e vaos.

function buildWalls() {
    interactiveDoors.length = 0;

    APARTMENT_DATA.walls.forEach(w => {
        const dx = w.x2 - w.x1;
        const dz = w.z2 - w.z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.05) return;

        const angle = Math.atan2(dz, dx);
        const wallHeight = w.height || 2.70;
        const thick = w.thick || 0.15;

        const wallObj = new THREE.Group();
        wallObj.position.set(w.x1, 0, w.z1);
        wallObj.rotation.y = -angle;
        wallObj.userData = { wallData: w, baseHeight: wallHeight };

        if (w.type === 'railing') {
            buildBalconyRailing(wallObj, len, 1.20, thick);
            wallsGroup.add(wallObj);
            return;
        }

        if (w.type === 'beam') {
            // Overhead dropped structural beam
            const beamGeo = new THREE.BoxGeometry(len, wallHeight, thick);
            const beamMesh = new THREE.Mesh(beamGeo, beamMaterial);
            beamMesh.position.set(len / 2, 2.70 - wallHeight / 2, 0);
            wallObj.add(beamMesh);
            wallsGroup.add(wallObj);
            return;
        }

        if (w.type === 'countertop') {
            const topGeo = new THREE.BoxGeometry(len, 0.95, thick);
            const topMesh = new THREE.Mesh(topGeo, graniteBlackMat);
            topMesh.position.set(len / 2, 0.475, 0);
            wallObj.add(topMesh);
            wallsGroup.add(wallObj);
            return;
        }

        if (w.type === 'sliding_glass_wall' || w.type === 'glass_slider') {
            buildSlidingGlassWall(wallObj, len, wallHeight, thick, w);
            wallsGroup.add(wallObj);
            return;
        }

        // Standard wall with doors/windows
        if (!w.openings || w.openings.length === 0) {
            const solidGeo = new THREE.BoxGeometry(len, wallHeight, thick);
            const solidMesh = new THREE.Mesh(solidGeo, wallMaterial);
            solidMesh.position.set(len / 2, wallHeight / 2, 0);
            wallObj.add(solidMesh);
            addWallCap(wallObj, len / 2, 0, len, thick, wallHeight / 2 - wallHeight / 2, wallHeight / 2 + wallHeight / 2);

            const bbGeo = new THREE.BoxGeometry(len, BASEBOARD_HEIGHT, thick + 0.02);
            const bbMesh = new THREE.Mesh(bbGeo, baseboardMaterial);
            bbMesh.position.set(len / 2, BASEBOARD_HEIGHT / 2, 0);
            wallObj.add(bbMesh);
        } else {
            let currentX = 0;
            w.openings.sort((a, b) => a.start - b.start);

            w.openings.forEach((op) => {
                const opStart = Math.max(0, op.start);
                const opEnd = Math.min(len, opStart + op.width);
                const segLen = opStart - currentX;

                if (segLen > 0.02) {
                    const segGeo = new THREE.BoxGeometry(segLen, wallHeight, thick);
                    const segMesh = new THREE.Mesh(segGeo, wallMaterial);
                    segMesh.position.set(currentX + segLen / 2, wallHeight / 2, 0);
                    wallObj.add(segMesh);
                    addWallCap(wallObj, currentX + segLen / 2, 0, segLen, thick, wallHeight / 2 - wallHeight / 2, wallHeight / 2 + wallHeight / 2);

                    const bbGeo = new THREE.BoxGeometry(segLen, BASEBOARD_HEIGHT, thick + 0.02);
                    const bbMesh = new THREE.Mesh(bbGeo, baseboardMaterial);
                    bbMesh.position.set(currentX + segLen / 2, BASEBOARD_HEIGHT / 2, 0);
                    wallObj.add(bbMesh);
                }

                const opW = opEnd - opStart;

                if (op.type === 'door' || op.type === 'opening') {
                    const dh = op.height || 2.10;
                    const lintelH = wallHeight - dh;
                    if (lintelH > 0.02) {
                        const lintelGeo = new THREE.BoxGeometry(opW, lintelH, thick);
                        const lintelMesh = new THREE.Mesh(lintelGeo, wallMaterial);
                        lintelMesh.position.set(opStart + opW / 2, dh + lintelH / 2, 0);
                        wallObj.add(lintelMesh);
                        addWallCap(wallObj, opStart + opW / 2, 0, opW, thick, dh + lintelH / 2 - lintelH / 2, dh + lintelH / 2 + lintelH / 2);
                    }

                    if (op.type === 'door') {
                        buildDoorFrameAndLeaf(wallObj, opStart, opW, dh, thick, op);
                    }
                } else if (op.type === 'window' || op.type === 'ventilation') {
                    const sill = op.sill || 0.90;
                    const wh = op.height || 1.30;
                    if (sill > 0.02) {
                        const sillGeo = new THREE.BoxGeometry(opW, sill, thick);
                        const sillMesh = new THREE.Mesh(sillGeo, wallMaterial);
                        sillMesh.position.set(opStart + opW / 2, sill / 2, 0);
                        wallObj.add(sillMesh);
                        addWallCap(wallObj, opStart + opW / 2, 0, opW, thick, sill / 2 - sill / 2, sill / 2 + sill / 2);

                        const bbGeo = new THREE.BoxGeometry(opW, BASEBOARD_HEIGHT, thick + 0.02);
                        const bbMesh = new THREE.Mesh(bbGeo, baseboardMaterial);
                        bbMesh.position.set(opStart + opW / 2, BASEBOARD_HEIGHT / 2, 0);
                        wallObj.add(bbMesh);
                    }

                    const topY = sill + wh;
                    const lintelH = wallHeight - topY;
                    if (lintelH > 0.02) {
                        const lintelGeo = new THREE.BoxGeometry(opW, lintelH, thick);
                        const lintelMesh = new THREE.Mesh(lintelGeo, wallMaterial);
                        lintelMesh.position.set(opStart + opW / 2, topY + lintelH / 2, 0);
                        wallObj.add(lintelMesh);
                        addWallCap(wallObj, opStart + opW / 2, 0, opW, thick, topY + lintelH / 2 - lintelH / 2, topY + lintelH / 2 + lintelH / 2);
                    }

                    buildWindowFrameAndGlass(wallObj, opStart, opW, sill, wh, thick);
                } else if (op.type === 'sliding_door_2f' || op.type === 'sliding_door') {
                    const sill = op.sill || 0.04;
                    const dh = op.height || 2.45;

                    // Soleira / peitoril baixo se houver
                    if (sill > 0.005) {
                        const sillGeo = new THREE.BoxGeometry(opW, sill, thick);
                        const sillMesh = new THREE.Mesh(sillGeo, frameMaterial);
                        sillMesh.position.set(opStart + opW / 2, sill / 2, 0);
                        wallObj.add(sillMesh);
                    }

                    // Bandeira / lintel superior
                    const topY = sill + dh;
                    const lintelH = wallHeight - topY;
                    if (lintelH > 0.02) {
                        const lintelGeo = new THREE.BoxGeometry(opW, lintelH, thick);
                        const lintelMesh = new THREE.Mesh(lintelGeo, wallMaterial);
                        lintelMesh.position.set(opStart + opW / 2, topY + lintelH / 2, 0);
                        wallObj.add(lintelMesh);
                        addWallCap(wallObj, opStart + opW / 2, 0, opW, thick, topY + lintelH / 2 - lintelH / 2, topY + lintelH / 2 + lintelH / 2);
                    }

                    buildSlidingDoor2Leaves(wallObj, opStart, opW, sill, dh, thick, op);
                }

                currentX = opEnd;
            });

            const remLen = len - currentX;
            if (remLen > 0.02) {
                const segGeo = new THREE.BoxGeometry(remLen, wallHeight, thick);
                const segMesh = new THREE.Mesh(segGeo, wallMaterial);
                segMesh.position.set(currentX + remLen / 2, wallHeight / 2, 0);
                wallObj.add(segMesh);
                addWallCap(wallObj, currentX + remLen / 2, 0, remLen, thick, wallHeight / 2 - wallHeight / 2, wallHeight / 2 + wallHeight / 2);

                const bbGeo = new THREE.BoxGeometry(remLen, BASEBOARD_HEIGHT, thick + 0.02);
                const bbMesh = new THREE.Mesh(bbGeo, baseboardMaterial);
                bbMesh.position.set(currentX + remLen / 2, BASEBOARD_HEIGHT / 2, 0);
                wallObj.add(bbMesh);
            }
        }

        wallsGroup.add(wallObj);
    });
}
