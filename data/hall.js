// Hall: espelho na parede sul, em frente a porta de entrada. Metros, nas coordenadas da planta.
const HALL_DATA = {
    // Face da parede (data/walls.js, hall_bath1) entre o canto oeste e o pilar leste.
    wall: { x0: 10.42, x1: 12.22, z: 3.20, height: 2.70 },
    mirror: { width: 1.00, height: 2.00, frame: 0.03, depth: 0.035 },
    colors: { frame: 0x151517, mirror: 0xdfe6e8, shine: 0x50575a }
};

if (typeof module !== "undefined") module.exports = HALL_DATA;
