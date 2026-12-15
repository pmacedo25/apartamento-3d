// Cenario da suite master e do closet no prototipo: comodo, cameras e cotas.
(function () {
    const data = MASTER_CLOSET_DATA;
    const { run, room, entryDoor, bathDoor } = data;

    function buildShell({ floor, wall, paint }) {
        const H = run.height;
        floor(run.x0, room.bathX, room.north, room.south);
        floor(room.bathX, run.x1, room.north, room.bathZ);

        const south = Math.PI;
        const west = -Math.PI / 2;
        const east = Math.PI / 2;
        wall(run.x0, room.north, run.x1, room.north, 0, 0, H);
        wall(run.x0, room.north, run.x0, room.south, east, 0, H);
        wall(run.x0, room.south, room.bathX, room.south, south, 0, H);
        wall(room.bathX, room.bathZ, room.bathX, room.south, west, 0, H);
        // Parede do banheiro e parede da porta da suite, em volta dos vaos.
        wall(room.bathX, room.bathZ, bathDoor.x0, room.bathZ, south, 0, H);
        wall(bathDoor.x1, room.bathZ, run.x1, room.bathZ, south, 0, H);
        wall(bathDoor.x0, room.bathZ, bathDoor.x1, room.bathZ, south, bathDoor.height, H);
        wall(bathDoor.x0, room.bathZ, bathDoor.x1, room.bathZ, south, 0, bathDoor.height, paint.door);
        wall(run.x1, room.north, run.x1, entryDoor.z0, west, 0, H);
        wall(run.x1, entryDoor.z1, run.x1, room.bathZ, west, 0, H);
        wall(run.x1, entryDoor.z0, run.x1, entryDoor.z1, west, entryDoor.height, H);
        wall(run.x1, entryDoor.z0, run.x1, entryDoor.z1, west, 0, entryDoor.height, paint.door);

        const { window: opening } = data;
        const x = run.x0 + 0.004;
        wall(x, opening.z0, x, opening.z1, east, opening.sill, opening.sill + opening.height, paint.glass);
        [opening.z0, (opening.z0 + opening.z1) / 2, opening.z1].forEach(z => {
            wall(x + 0.002, z - 0.015, x + 0.002, z + 0.015, east, opening.sill, opening.sill + opening.height, paint.frame);
        });
    }

    function planDimensions({ camera, toScreen, cm, measure }) {
        const at = (x, z) => toScreen(x, 0, z, camera);
        const front = ClosetLayout.front(data);
        return measure(at(run.x0, run.back - 0.12), at(run.x1, run.back - 0.12), cm(ClosetLayout.length(data)), 0, -6) +
            measure(at(5.0, run.back), at(5.0, run.back + run.depth), cm(run.depth), 24, 4) +
            measure(at(6.4, front), at(6.4, room.bathZ), cm(ClosetLayout.passage(data)), 24, 4) +
            measure(at(run.x0, room.south + 0.12), at(room.bathX, room.south + 0.12), cm(room.bathX - run.x0), 0, 18);
    }

    createClosetStage({
        data,
        room: { position: [2.0, 1.65, 10.3], target: [4.2, 1.2, 7.2] },
        // De frente, a camera fica no corredor do closet, antes da parede do banheiro.
        front: { y: 1.30, z: room.bathZ - 0.02, halfWidth: 3.75, halfHeight: 1.85 },
        plan: { x: (run.x0 + run.x1) / 2, z: (run.back + room.south) / 2, halfWidth: 3.4, halfHeight: 2.45 },
        buildShell,
        dimensions: { front: view => closetFrontDimensions(data, view), plan: planDimensions }
    });
})();
