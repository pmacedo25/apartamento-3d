// Banho 1: o mesmo gabinete do banho 2 (bancada, cuba, torneira e espelho), na parede norte.
// "u" mede ao longo da parede a partir do canto oeste e "v" e a distancia ate a parede.
const BATH1_DATA = (function () {
    const same = typeof module !== "undefined" ? require("./bath2.js") : BATH2_DATA;
    return Object.assign({}, same, {
        wall: "north",
        // Faces internas das paredes (data/walls.js).
        bounds: { x0: 10.62, x1: 13.125, z0: 3.36, z1: 4.69, height: 2.70 },
        // Porta na parede sul, abrindo para dentro, dobradica do lado oeste.
        door: { hinge: { x: 10.66, z: 4.69 }, leaf: 0.71 },
        // Vaso do modelo (data/fixtures.js).
        toilet: { x0: 11.69, x1: 12.07, z0: 3.36, z1: 3.98 }
    });
})();

if (typeof module !== "undefined") module.exports = BATH1_DATA;
