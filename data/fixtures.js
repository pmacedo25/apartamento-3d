// Bancadas, loucas, boxes e equipamentos fixos: retangulo ocupado, canto (x,z), w, d, h.
// Vaso: rotY indica para onde olha (0 = sul, 1.5708 = leste, -1.5708 = oeste).
// Box: shower_pos e o centro do braco do chuveiro; shower_rot gira o braco (0 = para sul).
window.APARTMENT_GEOMETRY.fixtures = [
    { id: "fix_kitchen_counter", type: "counter_sink", room: "Cozinha", x: 4.87, z: 0.19, w: 2.45, d: 0.6, h: 0.9, material: "granite_black", sink_x: 6.1 },
    { id: "fix_service_tub", type: "laundry_tub", room: "Área de Serviço", x: 2.86, z: 0.5, w: 0.56, d: 0.42, h: 0.85, material: "ceramic_white", sink_x: 3.14 },
    { id: "fix_gourmet_counter", type: "gourmet_counter", room: "Terraço Gourmet", x: 1.05, z: 2.17, w: 0.63, d: 0.62, h: 0.9, material: "granite_black", sink_x: 1.36 },
    { id: "fix_gourmet_bbq", type: "barbecue", room: "Terraço Gourmet", x: 1.68, z: 2.17, w: 0.8, d: 0.62, h: 1.1, material: "masonry_dark" },
    { id: "fix_ac_condenser_niche", type: "ac_condenser", room: "Terraço Técnico (AC)", x: 11.4, z: 8.3, w: 0.9, d: 0.45, h: 0.75, material: "ac_condenser_unit" },
    { id: "fix_lavabo_toilet", type: "toilet", room: "Lavabo", x: 9.41, z: 0.47, w: 0.37, d: 0.62, h: 0.8, material: "ceramic_white" },
    { id: "fix_lavabo_vanity", type: "vanity", room: "Lavabo", x: 10.03, z: 1.2, w: 0.39, d: 0.8, h: 0.85, material: "marble_white" },
    { id: "fix_bath1_vanity", type: "vanity", room: "Banho 1", x: 10.63, z: 3.36, w: 0.85, d: 0.55, h: 0.85, material: "marble_white" },
    { id: "fix_bath1_toilet", type: "toilet", room: "Banho 1", x: 11.69, z: 3.36, w: 0.38, d: 0.62, h: 0.8, material: "ceramic_white" },
    { id: "fix_bath1_glass", type: "shower_box", room: "Banho 1", x: 12.2, z: 3.72, w: 0.02, d: 0.97, h: 2.1, material: "glass_screen", shower_pos: [12.7, 2.2, 3.9] },
    { id: "fix_bath_master_vanity", type: "double_vanity", room: "Banho Master", x: 4.52, z: 8.44, w: 0.56, d: 1.54, h: 0.85, material: "marble_white" },
    { id: "fix_bath_master_toilet", type: "toilet", room: "Banho Master", x: 5.65, z: 9.43, w: 0.62, d: 0.4, h: 0.8, material: "ceramic_white", rotY: -1.5708 },
    { id: "fix_bath_master_glass", type: "shower_box", room: "Banho Master", x: 5.1, z: 9.97, w: 1.17, d: 0.02, h: 2.1, material: "glass_screen", shower_pos: [5.29, 2.2, 10.42], shower_rot: 1.5708 },
    { id: "fix_bath2_vanity", type: "vanity", room: "Banho 2", x: 6.42, z: 8.44, w: 0.55, d: 0.81, h: 0.85, material: "marble_white" },
    { id: "fix_bath2_toilet", type: "toilet", room: "Banho 2", x: 6.42, z: 9.43, w: 0.62, d: 0.4, h: 0.8, material: "ceramic_white", rotY: 1.5708 },
    { id: "fix_bath2_glass", type: "shower_box", room: "Banho 2", x: 6.79, z: 9.97, w: 0.97, d: 0.02, h: 2.1, material: "glass_screen", shower_pos: [6.98, 2.2, 10.42], shower_rot: 1.5708 }
];
