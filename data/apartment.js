// Dados gerais da planta. Deve ser o primeiro arquivo de data/ a ser carregado.
// Unidades em metros. x cresce para leste, z cresce para sul.
window.APARTMENT_GEOMETRY = {
    "scale": "1:75",
    "private_area_m2": 125.79,
    "dimensions": {
        "width": 13.5,
        "depth": 11.38,
        "height": 2.7
    },
    // Enquadramento. Revise quando o contorno externo da planta mudar.
    "layout": {
        "center": { "x": 6.87, "z": 5.54 },
        "slab": { "w": 15, "d": 13 },
        "walkBounds": { "minX": 0.85, "maxX": 13.0, "minZ": 0.35, "maxZ": 10.75 },
        "minimap": { "w": 14.0, "d": 12.0 },
        "planImage": { "w": 13.494, "d": 11.377 },
        "start": { "x": 7.20, "z": 3.10 },
        "walk": { "cell": 0.07, "radius": 0.17 },
        "lowWallHeight": 1.0,
        "planWallHeight": 1.2
    }
};
