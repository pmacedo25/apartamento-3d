// Cenario da Suite 2 no prototipo do guarda-roupa infantil: comodo, cameras e cotas.
(function () {
    const data = KIDS_CLOSET_DATA;
    const { run, room, door } = data;

    function buildShell({ floor, wall, paint }) {
        const H = run.height;
        const south = Math.PI;
        const west = -Math.PI / 2;
        const east = Math.PI / 2;
        floor(room.x0, run.x1, room.north, room.south);
        floor(run.x0, run.x1, run.back, room.north);

        // Fundo e retorno do nicho.
        wall(run.x0, run.back, run.x1, run.back, 0, 0, H);
        wall(run.x0, run.back, run.x0, room.north, east, 0, H);
        // Parede da porta, em volta do vao.
        wall(room.x0, room.north, door.x0, room.north, 0, 0, H);
        wall(door.x1, room.north, run.x0, room.north, 0, 0, H);
        wall(door.x0, room.north, door.x1, room.north, 0, door.height, H);
        wall(door.x0, room.north, door.x1, room.north, 0, 0, door.height, paint.door);

        wall(room.x0, room.north, room.x0, room.south, east, 0, H);
        wall(run.x1, run.back, run.x1, room.south, west, 0, H);
        wall(room.x0, room.south, run.x1, room.south, south, 0, H);

        const { window: opening } = data;
        const z = room.south - 0.004;
        wall(opening.x0, z, opening.x1, z, south, opening.sill, opening.sill + opening.height, paint.glass);
        [opening.x0, (opening.x0 + opening.x1) / 2, opening.x1].forEach(x => {
            wall(x - 0.015, z - 0.002, x + 0.015, z - 0.002, south, opening.sill, opening.sill + opening.height, paint.frame);
        });
    }

    // Alem das cotas comuns, a altura do cabideiro que a crianca alcanca.
    function frontDimensions(view) {
        const { camera, toScreen, cm, measure } = view;
        const at = (x, y) => toScreen(x, y, ClosetLayout.front(data), camera);
        const low = Math.min(...data.sections.flatMap(s => s.parts.flatMap(p => p.rods || [])));
        return closetFrontDimensions(data, view) +
            measure(at(run.x0 - 0.08, 0), at(run.x0 - 0.08, low), cm(low), -30, 4);
    }

    function planDimensions({ camera, toScreen, cm, measure }) {
        const at = (x, z) => toScreen(x, 0, z, camera);
        return measure(at(run.x0, run.back - 0.12), at(run.x1, run.back - 0.12), cm(ClosetLayout.length(data)), 0, -6) +
            measure(at(run.x1 + 0.1, run.back), at(run.x1 + 0.1, run.back + run.depth), cm(run.depth), 28, 4);
    }

    createClosetStage({
        data,
        room: { position: [8.5, 1.6, 10.6], target: [9.6, 1.1, 8.2] },
        front: { y: 1.15, z: 10.2, halfWidth: 1.15, halfHeight: 2.05 },
        plan: { x: (room.x0 + run.x1) / 2, z: (run.back + room.south) / 2, halfWidth: 1.6, halfHeight: 1.85 },
        buildShell,
        dimensions: { front: frontDimensions, plan: planDimensions }
    });
})();
