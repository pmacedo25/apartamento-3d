// Estado global compartilhado.

// HI VIEW ALTO DA BOA VISTA - 3D INTERACTIVE ARCHITECTURAL VIEWER
// Proportions extracted 1:1 from Official Blueprint (Scale 1:75, 125.79 m²)
// 100% Compatible with all mobile devices (Firefox Android, Chrome, Safari iOS)
// Anthropometric Calibration: 1.70m Person (Eye Level: 1.60m)
// Daylight Clear Lighting (No Shadows, Bright & Airy)
// Full Meticulous Architectural Model: Walls, Pillars, Shafts, Built-in Fixtures, Interactive Doors

const APARTMENT_DATA = window.APARTMENT_GEOMETRY || {};
const LAYOUT = APARTMENT_DATA.layout;

// Menu lateral usa as mesmas áreas das legendas 3D (fonte única: apartment_geometry.js)
(function syncSidebarAreas() {
    const run = () => (APARTMENT_DATA.rooms || []).forEach(r => {
        const badge = document.querySelector(`.room-btn[onclick="goToRoom('${r.id}')"] .badge`);
        if (badge) badge.textContent = r.area.toFixed(1).replace('.', ',') + ' m²';
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

let scene, camera, renderer, orbitControls;
let currentMode = 'orbit'; // 'orbit', 'fps', 'plan'
let apartmentGroup, wallsGroup, floorsGroup, labelsGroup, ceilingGroup;
let pillarsGroup, shaftsGroup, fixturesGroup;
let floorPlanMesh = null;
let measurePoints = [];
let measureLine = null;
let isMeasuring = false;

// Device check
const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent) || (window.innerWidth < 768);

// Anthropometric First Person State (Person: 1.70m -> Eye Level: 1.60m)
const player = {
    pos: null,
    rotY: -Math.PI / 2, // Looking toward terrace
    pitch: 0,
    speed: 1.6, // Realistic human walking speed: ~5.8 km/h
    sprintMultiplier: 1.65,
    radius: 0.28,
    height: 1.60 // Standard eye line for a 1.70m tall person
};
const keys = { w: false, a: false, s: false, d: false, shift: false };
const touchJoystick = { active: false, startX: 0, startY: 0, moveX: 0, moveZ: 0 };
let isDraggingFPS = false;
let prevMousePos = { x: 0, y: 0 };
let currentRoom = null;

// Altura de corte das paredes escolhida pelo usuario, em metros.
let wallsHeight = 2.7;

// Interactive Doors
const interactiveDoors = [];
let nearestDoor = null;

// Clock
let clock;

// Textures cache
const textures = {};
