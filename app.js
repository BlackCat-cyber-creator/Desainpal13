/**
 * STUDIO ARSITEKTUR - 3D MASTERPLAN & SIMULATION ENGINE
 * Proyek: Pondok Kebun & Masterplan Kawasan 75 × 18 m (Pal 13 Pontianak)
 */

// Global State
let scene, camera, renderer, controls;
let container;
let exploded = false;
let isTourPlaying = false;
let tourProgress = 0;
const tourDuration = 50; // 50 seconds smooth drone tour
let clock = new THREE.Clock();

// Interactive Object Groups
const pondokGroup = new THREE.Group();
const floor1Group = new THREE.Group();
const floor2Group = new THREE.Group();
const roofGroup = new THREE.Group();
const interactiveObjects = [];

// Lights
let sunLight, ambientLight, hemiLight;
const pointLights = [];

// Camera Target Lerping for Presets
let targetCamPos = null;
let targetCamLook = null;
const LERP_SPEED = 0.06;

// Smooth Catmull-Rom Drone Flight Spline Paths
let dronePathCurve, droneLookCurve;

// Smooth 3D Drone Flight Path (Camera Y is always safely above ground 6.5m - 30m)
const DRONE_CAMERA_POINTS = [
  new THREE.Vector3(18, 16, -42),   // 0.0: Front Road Entrance
  new THREE.Vector3(12, 10, -26),   // 0.15: Villa Resort & Pool
  new THREE.Vector3(9, 14, -8),     // 0.30: Fruit Orchard
  new THREE.Vector3(-9, 11, 14),    // 0.45: Vegetable Beds & Trellis
  new THREE.Vector3(-11, 8.5, 27),  // 0.60: Greenhouse & Bioflok Pond
  new THREE.Vector3(-2, 7.5, 33),   // 0.75: Pondok Lt 2 & Cantilever Daybed (1.5x0.8m)
  new THREE.Vector3(10, 6.5, 29),   // 0.88: Pondok Lt 1 Dapur U & Semi-open Hub
  new THREE.Vector3(26, 30, -5),    // 1.0: Masterplan Overview
];

const DRONE_LOOK_POINTS = [
  new THREE.Vector3(0, 3, -28),     // Look at Resort
  new THREE.Vector3(-2, 1.5, -28),  // Look at Pool & Deck
  new THREE.Vector3(0, 2.5, 0),     // Look at Orchard
  new THREE.Vector3(0, 1.5, 18),    // Look at Vegetable Beds
  new THREE.Vector3(-4.5, 2.5, 25), // Look at Greenhouse & Pond
  new THREE.Vector3(3.5, 5.0, 28),  // Look at 2nd floor & Cantilever
  new THREE.Vector3(4.0, 1.8, 28),  // Look at Floor 1 Kitchen
  new THREE.Vector3(0, 0, 0),       // Look at Center of Masterplan
];

// Subtitle stops along the curve
const TOUR_SUBTITLES = [
  { t: 0.0,  text: "Pintu masuk utama lahan 75 × 18 m di Pal 13 Pontianak: Gerbang Masuk Utama untuk Villa Resort Tropis Mewah." },
  { t: 0.15, text: "Area Depan (20 × 18 m): Villa Resort Mewah dengan Kolam Renang Privat, Dinding Kaca & Sunken Lounge." },
  { t: 0.30, text: "Area Tengah (30 × 18 m): Kebun Buah Produktif — Mangga, Jambu Kristal, Jeruk Pontianak & Alpukat sebagai buffer alami." },
  { t: 0.45, text: "Area Belakang (Target Des 2026): Kawasan kebun sayur terpadu dengan 10 Raised Bed & Trellis Rambat 20 m." },
  { t: 0.60, text: "Greenhouse 4 × 6 m & Kolam Ikan Terpal 3 × 4 m Bioflok yang terintegrasi dengan pemupukan organik." },
  { t: 0.75, text: "Pondok Kebun 5 × 6 m: Lantai 2 menampilkan Kamar Tidur Utama & Kursi Cantilever Menjorok (1.5 × 0.8 m) dengan view 360° kebun." },
  { t: 0.88, text: "Lantai 1 Semi-Terbuka: Dapur U dengan Dual-Sink, Kamar Karyawan, WC, Gudang Alat (1.8×1m) & Gudang Stok (1.2×1m)." },
  { t: 0.98, text: "Masterplan terpadu 75 × 18 m Pal 13 Pontianak siap dibangun bertahap. Pondok Kebun siap mulai konstruksi Desember 2026!" }
];

// Camera Presets
const CAMERA_PRESETS = {
  masterplan: {
    pos: new THREE.Vector3(26, 32, -5),
    target: new THREE.Vector3(0, 0, 0),
    title: "Masterplan Kawasan 75 × 18 m",
    desc: "Menampilkan 3 zona: Villa Resort Depan (20m), Kebun Buah Tengah (30m), dan Pondok Kebun Belakang (25m - Target Des 2026)."
  },
  pondok: {
    pos: new THREE.Vector3(13, 9, 34),
    target: new THREE.Vector3(4, 3.2, 28),
    title: "Pondok Kebun 5 × 6 m (2 Lantai)",
    desc: "Struktur hybrid beton ekspos lantai 1 dan kabin kayu lantai 2 dengan sirkulasi semi-terbuka (Target Des 2026)."
  },
  cantilever: {
    pos: new THREE.Vector3(-1.5, 7.5, 30.5),
    target: new THREE.Vector3(1.5, 5.0, 28),
    title: "Kursi Cantilever (1.5 × 0.8 m)",
    desc: "Daybed santai kayu menjorok keluar ke arah kiri di lantai 2. Area relaksasi untuk membaca buku dan memandang kebun secara panoramic."
  },
  kitchen: {
    pos: new THREE.Vector3(1.5, 2.8, 28),
    target: new THREE.Vector3(4, 1.2, 28),
    title: "Dapur U & Dual-Sink Sanitasi",
    desc: "Dapur bentuk U dengan pemisahan Sink 1 (cuci piring stainless) dan Sink 2 (bak keramik kotor daging/ikan basah)."
  },
  greenhouse: {
    pos: new THREE.Vector3(-14, 8, 24),
    target: new THREE.Vector3(-4.5, 2, 24),
    title: "Greenhouse (4×6m) & Kolam Ikan Bioflok (3×4m)",
    desc: "Fasilitas budidaya sayuran daun premium dan kolam ikan terpal dengan integrasi air kaya nutrien."
  },
  resort: {
    pos: new THREE.Vector3(16, 11, -26),
    target: new THREE.Vector3(0, 2, -28),
    title: "Villa Resort Tropis Modern",
    desc: "Villa resort kontemporer (20 × 18 m) dengan private infinity swimming pool dan sunken lounge."
  }
};

// Initialize on DOM Loaded
document.addEventListener('DOMContentLoaded', () => {
  init3D();
  setupUI();
  setupTour();
  setupDrawingTabs();
  animate();
});

/* ==========================================================================
   3D SCENE SETUP (CLEAN ARCHITECTURAL DAYLIGHT)
   ========================================================================== */

function init3D() {
  container = document.getElementById('canvas-container');
  if (!container) return;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || (window.innerHeight - 68);

  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);
  scene.fog = new THREE.Fog(0xdbeafe, 60, 220);

  // Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 300);
  camera.position.copy(CAMERA_PRESETS.masterplan.pos);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // Controls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // Never go below ground
  controls.minDistance = 3;
  controls.maxDistance = 140;
  controls.target.copy(CAMERA_PRESETS.masterplan.target);

  // Setup Spline Curves for Drone Tour
  dronePathCurve = new THREE.CatmullRomCurve3(DRONE_CAMERA_POINTS, false, 'catmullrom', 0.5);
  droneLookCurve = new THREE.CatmullRomCurve3(DRONE_LOOK_POINTS, false, 'catmullrom', 0.5);

  // Setup Lighting
  setupLighting();

  // Build Masterplan 75 x 18 m
  buildTerrainAndFences();
  buildPondokKebun();
  buildGardenAndGreenhouse();
  buildFruitOrchard();
  buildLuxuryResort();

  // Raycaster for clicking 3D elements
  setupRaycaster();

  // Resize handler
  window.addEventListener('resize', onWindowResize);
}

/* ==========================================================================
   LIGHTING SYSTEM
   ========================================================================== */

function setupLighting() {
  ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334d28, 0.5);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xfffaed, 1.3);
  sunLight.position.set(35, 50, 25);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 160;
  const d = 50;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  addWarmPointLight(4, 2.5, 28, 0xffaa44, 1.2, 12); // Kitchen
  addWarmPointLight(4, 5.5, 28, 0xffd59e, 1.0, 10); // Master Bedroom
  addWarmPointLight(1.5, 5.2, 28, 0xffaa44, 0.8, 6);  // Cantilever nook
  addWarmPointLight(-4.5, 3.0, 28, 0x38bdf8, 0.8, 10); // Greenhouse
  addWarmPointLight(0, 1.2, -28, 0x00f5d4, 1.5, 16);  // Resort pool
}

function addWarmPointLight(x, y, z, color, intensity, distance) {
  const light = new THREE.PointLight(color, intensity, distance);
  light.position.set(x, y, z);
  scene.add(light);
  pointLights.push(light);
}

function setLightingMode(mode) {
  if (mode === 'day') {
    scene.background.setHex(0xdbeafe);
    scene.fog.color.setHex(0xdbeafe);
    ambientLight.color.setHex(0xffffff);
    ambientLight.intensity = 0.7;
    sunLight.color.setHex(0xfffaed);
    sunLight.intensity = 1.3;
    sunLight.position.set(35, 50, 25);
    pointLights.forEach(p => p.intensity = 0.3);
  } else if (mode === 'sunset') {
    scene.background.setHex(0xfb923c);
    scene.fog.color.setHex(0xfb923c);
    ambientLight.color.setHex(0xffedd5);
    ambientLight.intensity = 0.6;
    sunLight.color.setHex(0xf97316);
    sunLight.intensity = 1.5;
    sunLight.position.set(45, 15, -10);
    pointLights.forEach(p => p.intensity = 1.2);
  } else if (mode === 'night') {
    scene.background.setHex(0x0f172a);
    scene.fog.color.setHex(0x0f172a);
    ambientLight.color.setHex(0x334155);
    ambientLight.intensity = 0.3;
    sunLight.color.setHex(0x38bdf8);
    sunLight.intensity = 0.25;
    sunLight.position.set(-20, 30, -20);
    pointLights.forEach(p => p.intensity = 2.0);
  }
}

/* ==========================================================================
   TERRAIN & MASTERPLAN BASE (75 × 18 m)
   ========================================================================== */

function buildTerrainAndFences() {
  const terrainGeo = new THREE.PlaneGeometry(18, 75, 32, 64);
  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0x3d6b3d,
    roughness: 0.85,
    metalness: 0.05
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = 0;
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Surrounding Ambient Land
  const outerTerrainGeo = new THREE.PlaneGeometry(120, 150);
  const outerTerrainMat = new THREE.MeshStandardMaterial({ color: 0x2b4c2b, roughness: 0.9 });
  const outerTerrain = new THREE.Mesh(outerTerrainGeo, outerTerrainMat);
  outerTerrain.rotation.x = -Math.PI / 2;
  outerTerrain.position.y = -0.05;
  outerTerrain.receiveShadow = true;
  scene.add(outerTerrain);

  // Front Road (Asphalt) at Z = -41
  const roadGeo = new THREE.PlaneGeometry(60, 8);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -41.5);
  scene.add(road);

  // Central Spine Walkway (1.2m wide)
  const walkGeo = new THREE.PlaneGeometry(1.2, 55);
  const walkMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.6 });
  const walkway = new THREE.Mesh(walkGeo, walkMat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.05, 10);
  walkway.receiveShadow = true;
  scene.add(walkway);

  // Perimeter Boundary Wall
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
  createBox(0.2, 1.8, 75, -9, 0.9, 0, wallMat, scene, true);
  createBox(0.2, 1.8, 75, 9, 0.9, 0, wallMat, scene, true);
  createBox(18, 1.8, 0.2, 0, 0.9, 37.5, wallMat, scene, true);

  // Drainage Ditches along side boundaries
  const ditchMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  createBox(0.4, 0.3, 75, -8.7, 0.02, 0, ditchMat, scene);
  createBox(0.4, 0.3, 75, 8.7, 0.02, 0, ditchMat, scene);
}

/* ==========================================================================
   AREA BELAKANG: PONDOK KEBUN 5 × 6 m (2 LANTAI) - DESEMBER 2026
   ========================================================================== */

function buildPondokKebun() {
  pondokGroup.position.set(4.0, 0, 28.0);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a6a45, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
    transmission: 0.85
  });
  const roofMetalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4, roughness: 0.4 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });

  // --- LANTAI 1 (SEMI-OPEN HUB) ---
  const slabL1 = createBox(5.0, 0.4, 6.0, 0, 0.2, 0, concreteMat, floor1Group, true, true);
  slabL1.userData = {
    title: "Lantai 1 Pondok Kebun (5 × 6 m)",
    desc: "Elevasi panggung mini +40 cm dari tanah, semi-terbuka dengan sirkulasi udara maksimal untuk dapur dan area kerja."
  };
  interactiveObjects.push(slabL1);

  // 6 Reinforced Concrete Columns
  const pillarCoords = [
    [-2.3, -2.8], [0, -2.8], [2.3, -2.8],
    [-2.3, 2.8], [0, 2.8], [2.3, 2.8]
  ];
  pillarCoords.forEach(([px, pz]) => {
    createBox(0.35, 3.2, 0.35, px, 1.8, pz, concreteMat, floor1Group, true, true);
  });

  // U-SHAPED KITCHEN COUNTER
  createBox(2.2, 0.85, 0.6, -0.6, 0.625, -2.3, darkWoodMat, floor1Group, true);
  createBox(0.6, 0.85, 1.8, -2.0, 0.625, -1.4, darkWoodMat, floor1Group, true);
  createBox(1.4, 0.85, 0.6, -1.0, 0.625, -0.5, darkWoodMat, floor1Group, true);

  // Granite Countertop
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
  createBox(2.3, 0.05, 0.65, -0.6, 1.06, -2.3, graniteMat, floor1Group);
  createBox(0.65, 0.05, 1.85, -2.0, 1.06, -1.4, graniteMat, floor1Group);
  createBox(1.45, 0.05, 0.65, -1.0, 1.06, -0.5, graniteMat, floor1Group);

  // DUAL-SINK SYSTEM
  // Sink 1: Stainless Steel (Cuci Piring)
  const sink1Mat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });
  const sink1 = createBox(0.5, 0.25, 0.4, -0.6, 1.05, -2.3, sink1Mat, floor1Group);
  sink1.userData = {
    title: "Sink 1: Wastafel Cuci Piring Stainless",
    desc: "Wastafel stainless steel higienis khusus untuk mencuci piring, sendok, dan wadah makan bersih."
  };
  interactiveObjects.push(sink1);

  // Sink 2: Ceramic Deep Basin (Cuci Daging/Ikan Kotor)
  const sink2Mat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  const sink2 = createBox(0.5, 0.35, 0.45, -2.0, 1.05, -1.4, sink2Mat, floor1Group);
  sink2.userData = {
    title: "Sink 2: Bak Keramik Deep Basin (Cuci Daging & Ikan Kotor)",
    desc: "Wastafel khusus bahan mentah kotor, daging basah, ikan segar dan hasil panen bertanah dari kebun agar dapur bersih tetap steril."
  };
  interactiveObjects.push(sink2);

  // Dining Table (Solid Wood) & Chairs
  createBox(1.8, 0.75, 0.9, 0, 0.775, 1.2, woodMat, floor1Group, true);
  for (let ci = -0.6; ci <= 0.6; ci += 0.6) {
    createBox(0.4, 0.45, 0.4, ci, 0.625, 0.5, darkWoodMat, floor1Group);
    createBox(0.4, 0.45, 0.4, ci, 0.625, 1.9, darkWoodMat, floor1Group);
  }

  // Worker Room (2.5 x 2.0 m)
  const workerWallMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  createBox(2.4, 2.8, 0.1, 1.2, 1.8, -1.7, workerWallMat, floor1Group);
  createBox(0.1, 2.8, 2.0, 0.0, 1.8, -2.6, workerWallMat, floor1Group);
  createBox(1.2, 0.4, 1.9, 1.2, 0.6, -2.6, woodMat, floor1Group);

  // WC Lt 1 (1.5 x 1.4 m)
  createBox(1.5, 2.8, 0.1, 1.6, 1.8, -0.6, workerWallMat, floor1Group);
  createBox(0.1, 2.8, 1.4, 0.8, 1.8, 0.05, workerWallMat, floor1Group);

  // Tool Storage (1.8 x 1.0 m) & Inventory Storage (1.2 x 1.0 m)
  createBox(1.8, 2.8, 0.1, 1.4, 1.8, 0.75, workerWallMat, floor1Group);
  createBox(1.2, 2.8, 0.1, -1.8, 1.8, 0.75, workerWallMat, floor1Group);

  // External Timber Stairs on Right
  const stairMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.6 });
  for (let s = 0; s < 14; s++) {
    const sy = 0.4 + s * (2.8 / 14);
    const sz = 2.8 - s * (3.5 / 14);
    createBox(0.8, 0.15, 0.3, 2.8, sy, sz, stairMat, floor1Group);
  }
  createBox(0.05, 3.2, 3.6, 3.2, 2.0, 1.0, darkWoodMat, floor1Group);

  // --- LANTAI 2 (MASTER BEDROOM & BALCONY) ---
  floor2Group.position.set(0, 3.2, 0);

  const slabL2 = createBox(5.0, 0.2, 6.0, 0, 0.1, 0, woodMat, floor2Group, true, true);
  slabL2.userData = {
    title: "Lantai 2: Kamar Tidur Utama & Balkon",
    desc: "Kabin kayu jati hangat dengan kamar tidur utama, kamar mandi indoor, teras balkon luas, dan kursi cantilever menjorok."
  };
  interactiveObjects.push(slabL2);

  // Master Bedroom Walls
  createBox(5.0, 2.6, 0.15, 0, 1.4, -2.9, woodMat, floor2Group, true);
  createBox(0.15, 2.6, 6.0, 2.4, 1.4, 0, woodMat, floor2Group, true);
  createBox(0.15, 2.6, 4.2, -2.4, 1.4, -0.9, woodMat, floor2Group, true);
  createBox(0.1, 2.6, 2.0, 1.0, 1.4, -1.9, woodMat, floor2Group);

  // King Bed
  createBox(2.0, 0.5, 2.0, -0.6, 0.45, -1.7, darkWoodMat, floor2Group);
  createBox(1.8, 0.2, 1.8, -0.6, 0.7, -1.7, cushionMat, floor2Group);

  // Ensuite Bathroom (WC Indoor 1.5 x 2.0 m)
  const toiletMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  createBox(0.5, 0.6, 0.5, 1.8, 0.5, -2.4, toiletMat, floor2Group);

  // Front Glass Sliding Wall
  createBox(4.8, 2.4, 0.05, 0, 1.4, 1.2, glassMat, floor2Group);

  // Front Balcony (1.5 x 5.0 m) Railings
  createBox(4.8, 0.9, 0.05, 0, 0.65, 2.9, darkWoodMat, floor2Group);
  createBox(0.05, 0.9, 1.7, 2.4, 0.65, 2.05, darkWoodMat, floor2Group);

  // =========================================================================
  // KURSI CANTILEVER MENJOROK KE KIRI (1.5 × 0.8 m)
  // =========================================================================
  const cantileverNook = new THREE.Group();
  cantileverNook.position.set(-2.4, 0, 2.15);

  const nookBase = createBox(0.9, 0.2, 1.6, -0.45, 0.1, 0, darkWoodMat, cantileverNook, true, true);
  createBox(0.08, 0.9, 1.6, -0.86, 0.55, 0, darkWoodMat, cantileverNook);
  createBox(0.85, 0.9, 0.08, -0.45, 0.55, -0.76, darkWoodMat, cantileverNook);
  createBox(0.85, 0.9, 0.08, -0.45, 0.55, 0.76, darkWoodMat, cantileverNook);

  // Diagonal support timber brackets underneath
  const strutMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });
  const strut1 = createBox(0.12, 1.2, 0.12, -0.45, -0.45, -0.6, strutMat, cantileverNook);
  strut1.rotation.z = Math.PI / 4;
  const strut2 = createBox(0.12, 1.2, 0.12, -0.45, -0.45, 0.6, strutMat, cantileverNook);
  strut2.rotation.z = Math.PI / 4;

  // Soft outdoor cushion & pillows
  createBox(0.75, 0.15, 1.45, -0.45, 0.25, 0, cushionMat, cantileverNook);
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.8 });
  createBox(0.35, 0.25, 0.35, -0.45, 0.4, -0.5, pillowMat, cantileverNook);
  createBox(0.35, 0.25, 0.35, -0.45, 0.4, 0.5, pillowMat, cantileverNook);

  nookBase.userData = {
    title: "Kursi Cantilever (1.5 × 0.8 m)",
    desc: "Daybed kayu menjorok keluar ke arah kiri di lantai 2. Dilengkapi bantalan empuk tahan cuaca. Tempat ternyaman untuk menikmati teh sore, membaca buku, dan mengawasi seluruh kebun secara panoramic."
  };
  interactiveObjects.push(nookBase);
  floor2Group.add(cantileverNook);

  // --- ROOF STRUCTURE ---
  roofGroup.position.set(0, 5.8, 0);
  const roof = createBox(6.2, 0.12, 7.4, 0, 0.6, 0, roofMetalMat, roofGroup, true);
  roof.rotation.x = -0.12;
  roof.userData = {
    title: "Atap Metal Pasir Berinsulasi",
    desc: "Atap miring tropis dengan insulasi aluminium foil bubble peredam panas matahari khatulistiwa dan suara hujan deras Pontianak."
  };
  interactiveObjects.push(roof);

  // Assemble
  pondokGroup.add(floor1Group);
  pondokGroup.add(floor2Group);
  pondokGroup.add(roofGroup);
  scene.add(pondokGroup);
}

/* ==========================================================================
   AREA BELAKANG: GARDEN, GREENHOUSE, FISH POND & UTILITIES
   ========================================================================== */

function buildGardenAndGreenhouse() {
  const gardenGroup = new THREE.Group();

  // GREENHOUSE (4.0 × 6.0 m) at X = -4.5, Z = 28.0
  const ghGroup = new THREE.Group();
  ghGroup.position.set(-4.5, 0, 28.0);

  const ghFrameMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.3 });
  const ghPolyMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.4,
    roughness: 0.2,
    transmission: 0.7
  });

  const ghBox = createBox(4.0, 2.6, 6.0, 0, 1.3, 0, ghPolyMat, ghGroup, true);
  createBox(4.05, 0.08, 0.08, 0, 2.6, -3.0, ghFrameMat, ghGroup);
  createBox(4.05, 0.08, 0.08, 0, 2.6, 3.0, ghFrameMat, ghGroup);
  createBox(0.08, 2.6, 0.08, -2.0, 1.3, -3.0, ghFrameMat, ghGroup);
  createBox(0.08, 2.6, 0.08, 2.0, 1.3, -3.0, ghFrameMat, ghGroup);
  createBox(0.08, 2.6, 0.08, -2.0, 1.3, 3.0, ghFrameMat, ghGroup);
  createBox(0.08, 2.6, 0.08, 2.0, 1.3, 3.0, ghFrameMat, ghGroup);

  const vegMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.9 });
  createBox(1.2, 0.8, 5.0, -1.0, 0.5, 0, vegMat, ghGroup);
  createBox(1.2, 0.8, 5.0, 1.0, 0.5, 0, vegMat, ghGroup);

  ghBox.userData = {
    title: "Greenhouse Modular (4.0 × 6.0 m)",
    desc: "Rangka galvanis dengan atap plastik UV 14% dan dinding insect net 50 mesh untuk pembibitan dan sayuran daun premium."
  };
  interactiveObjects.push(ghBox);
  gardenGroup.add(ghGroup);

  // KOLAM IKAN TERPAL BIOFLOK (3.0 × 4.0 m) at X = -4.5, Z = 20.0
  const pondGroup = new THREE.Group();
  pondGroup.position.set(-4.5, 0, 20.0);

  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 });

  const pondRim = createBox(3.0, 1.0, 4.0, 0, 0.5, 0, tarpMat, pondGroup, true);
  createBox(2.8, 0.85, 3.8, 0, 0.45, 0, waterMat, pondGroup);

  pondRim.userData = {
    title: "Kolam Ikan Terpal Bioflok (3.0 × 4.0 m)",
    desc: "Kolam ikan terpal rangka besi dengan sistem bioflok. Air kurasan kaya nutrien dialirkan sebagai pupuk organik sayuran."
  };
  interactiveObjects.push(pondRim);
  gardenGroup.add(pondGroup);

  // 10 MODULAR VEGETABLE RAISED BEDS (1.0 × 4.0 m)
  const bedWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.7 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x271c14, roughness: 0.9 });
  const plantGreens = [0x16a34a, 0x22c55e, 0x15803d, 0x4ade80];

  const bedPositions = [
    { x: -6.5, z: 14 }, { x: -4.5, z: 14 }, { x: -2.5, z: 14 },
    { x: -6.5, z: 16.5 }, { x: -4.5, z: 16.5 }, { x: -2.5, z: 16.5 },
    { x: 2.5, z: 14 }, { x: 4.8, z: 14 }, { x: 7.0, z: 14 },
    { x: 2.5, z: 16.5 }
  ];

  bedPositions.forEach((pos, idx) => {
    const bed = new THREE.Group();
    bed.position.set(pos.x, 0, pos.z);
    createBox(1.0, 0.35, 2.2, 0, 0.175, 0, bedWoodMat, bed, true);
    createBox(0.85, 0.3, 2.05, 0, 0.18, 0, soilMat, bed);

    const pColor = plantGreens[idx % plantGreens.length];
    const cropMat = new THREE.MeshStandardMaterial({ color: pColor, roughness: 0.8 });
    for (let cx = -0.3; cx <= 0.3; cx += 0.3) {
      for (let cz = -0.8; cz <= 0.8; cz += 0.4) {
        const crop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), cropMat);
        crop.position.set(cx, 0.4, cz);
        crop.scale.set(1, 0.7, 1);
        bed.add(crop);
      }
    }

    bed.children[0].userData = {
      title: `Raised Bed Sayur Modular #${idx + 1} (1.0 × 4.0 m)`,
      desc: "Bedding sayuran organik (bayam, kangkung, selada keriting, sawi, cabai rawit) dengan media tanam subur dan irigasi tetes."
    };
    interactiveObjects.push(bed.children[0]);
    gardenGroup.add(bed);
  });

  // VERTICAL CLIMBING TRELLIS (20m length) at X = -8.2
  const trellisMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const trellis = createBox(0.1, 2.2, 20.0, -8.2, 1.1, 24.0, trellisMat, gardenGroup, true);
  trellis.userData = {
    title: "Trellis Vertikal Tanaman Rambat (20 m)",
    desc: "Struktur rambatan untuk kacang panjang, tomat ceri, timun, dan buncis organik."
  };
  interactiveObjects.push(trellis);

  // UTILITIES AT REAR (Z = 35.5)
  // Water Tower
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
  createBox(1.5, 3.0, 1.5, 7.5, 1.5, 35.5, towerMat, gardenGroup, true);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.8, 16), tankMat);
  tank.position.set(7.5, 3.9, 35.5);
  tank.castShadow = true;
  tank.userData = {
    title: "Menara Tandon Air 2.000 L + Pompa Booster",
    desc: "Penyimpanan air bersih dan sistem pemanenan air hujan (rain harvesting) untuk suplai irigasi gravitasi ke seluruh kebun."
  };
  interactiveObjects.push(tank);
  gardenGroup.add(tank);

  // Composter
  const compMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
  const composter = createBox(2.2, 0.9, 0.9, 5.0, 0.45, 35.5, compMat, gardenGroup, true);
  composter.userData = {
    title: "Komposter 3 Bak Aerobik",
    desc: "Pengolahan limbah organik kebun menjadi pupuk kompos matang tanpa bau (Bak 1 Segar, Bak 2 Fermentasi, Bak 3 Siap Pakai)."
  };
  interactiveObjects.push(composter);

  // Smokeless Incinerator
  const incinMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
  const incin = createBox(1.0, 1.2, 1.0, 2.5, 0.6, 35.5, incinMat, gardenGroup, true);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.0, 12), incinMat);
  chimney.position.set(2.5, 2.6, 35.5);
  gardenGroup.add(chimney);
  incin.userData = {
    title: "Tungku Pembakaran Sampah Siklon Bebas Asap",
    desc: "Unit pembakaran tertutup dengan cerobong tinggi dan siklon penangkap partikel agar asap tidak mencemari tetangga."
  };
  interactiveObjects.push(incin);

  scene.add(gardenGroup);
}

/* ==========================================================================
   AREA TENGAH: FRUIT ORCHARD (30 × 18 m, Z = -17.5 to +12.5)
   ========================================================================== */

function buildFruitOrchard() {
  const orchardGroup = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.9 });
  const foliageMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });

  const treePositions = [
    { x: -6.0, z: -12.0, type: "Mangga Harum Manis" },
    { x: -3.0, z: -12.0, type: "Jeruk Siam Pontianak" },
    { x: 3.0, z: -12.0, type: "Jambu Kristal" },
    { x: 6.0, z: -12.0, type: "Alpukat Miki" },

    { x: -6.0, z: -5.0, type: "Jeruk Siam Pontianak" },
    { x: -3.0, z: -5.0, type: "Mangga Harum Manis" },
    { x: 3.0, z: -5.0, type: "Alpukat Miki" },
    { x: 6.0, z: -5.0, type: "Jambu Kristal" },

    { x: -6.0, z: 2.0, type: "Alpukat Miki" },
    { x: -3.0, z: 2.0, type: "Jambu Kristal" },
    { x: 3.0, z: 2.0, type: "Mangga Harum Manis" },
    { x: 6.0, z: 2.0, type: "Jeruk Siam Pontianak" },

    { x: -4.5, z: 8.5, type: "Sirsak Ratu" },
    { x: 4.5, z: 8.5, type: "Kelengkeng Kristal" }
  ];

  treePositions.forEach(tp => {
    const tree = new THREE.Group();
    tree.position.set(tp.x, 0, tp.z);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.4, 8), trunkMat);
    trunk.position.y = 1.2;
    trunk.castShadow = true;
    tree.add(trunk);

    const folMat = Math.random() > 0.5 ? foliageMat1 : foliageMat2;
    const foliage = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 8), folMat);
    foliage.position.y = 3.0;
    foliage.scale.set(1, 0.85, 1);
    foliage.castShadow = true;
    tree.add(foliage);

    const mulchMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.95 });
    const mulch = new THREE.Mesh(new THREE.CircleGeometry(1.1, 12), mulchMat);
    mulch.rotation.x = -Math.PI / 2;
    mulch.position.y = 0.02;
    tree.add(mulch);

    foliage.userData = {
      title: `Pohon Buah: ${tp.type}`,
      desc: "Area kebun buah produktif 30 × 18 m (540 m²) berfungsi sebagai penghasil buah segar dan buffer hijau alami menuju villa resort."
    };
    interactiveObjects.push(foliage);
    orchardGroup.add(tree);
  });

  scene.add(orchardGroup);
}

/* ==========================================================================
   AREA DEPAN: LUXURY RESORT VILLA & POOL (20 × 18 m, Z = -37.5 to -17.5)
   ========================================================================== */

function buildLuxuryResort() {
  const resortGroup = new THREE.Group();
  resortGroup.position.set(0, 0, -27.5);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const woodPanelMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.6 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.25,
    roughness: 0.1,
    transmission: 0.9
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const poolTileMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x00f5d4,
    transparent: true,
    opacity: 0.75,
    roughness: 0.05,
    transmission: 0.8
  });

  // Main Villa Building
  const villaBox = createBox(10.0, 3.6, 7.0, -2.5, 1.8, -3.0, wallMat, resortGroup, true);
  createBox(9.8, 3.2, 0.1, -2.5, 1.8, 0.5, glassMat, resortGroup);
  createBox(11.4, 0.3, 8.4, -2.5, 3.75, -3.0, roofMat, resortGroup, true);
  createBox(11.6, 0.35, 0.2, -2.5, 3.75, 1.2, woodPanelMat, resortGroup);

  villaBox.userData = {
    title: "Villa Resort Tropis Mewah (Area Depan 20 × 18 m)",
    desc: "Arsitektur tropis kontemporer modern dengan dinding kaca lapang, lounge mewah, kamar tidur master, dan teras santai menghadap pool."
  };
  interactiveObjects.push(villaBox);

  // SWIMMING POOL (8.0 × 4.0 m)
  createBox(8.0, 1.4, 4.0, -2.5, -0.6, 4.0, poolTileMat, resortGroup);
  const poolWater = createBox(7.6, 1.2, 3.6, -2.5, -0.5, 4.0, waterMat, resortGroup);
  poolWater.userData = {
    title: "Private Infinity Swimming Pool (8.0 × 4.0 m)",
    desc: "Kolam renang privat air jernih dengan dek santai, sun loungers, dan sunken lounge."
  };
  interactiveObjects.push(poolWater);

  // Deck & Sun Loungers
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x9a6a45, roughness: 0.6 });
  createBox(9.5, 0.1, 5.5, -2.5, 0.05, 4.0, deckMat, resortGroup);
  createBox(0.7, 0.35, 1.8, -5.5, 0.25, 4.0, woodPanelMat, resortGroup);
  createBox(0.7, 0.35, 1.8, -4.5, 0.25, 4.0, woodPanelMat, resortGroup);

  // Sunken Lounge
  const sunkenMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  createBox(3.0, 0.6, 3.0, 4.0, 0.3, 4.0, sunkenMat, resortGroup);
  const loungeCushionMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  createBox(2.6, 0.2, 0.6, 4.0, 0.4, 2.9, loungeCushionMat, resortGroup);
  createBox(2.6, 0.2, 0.6, 4.0, 0.4, 5.1, loungeCushionMat, resortGroup);

  // Palms
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.9 });
  const palmMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
  [-7.5, -0.5, 7.5].forEach(px => {
    const palm = new THREE.Group();
    palm.position.set(px, 0, -8.0);
    const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 6.0, 8), trunkMat);
    pTrunk.position.y = 3.0;
    palm.add(pTrunk);
    const pCrown = new THREE.Mesh(new THREE.SphereGeometry(2.0, 8, 8), palmMat);
    pCrown.position.y = 6.0;
    pCrown.scale.set(1.4, 0.6, 1.4);
    palm.add(pCrown);
    resortGroup.add(palm);
  });

  scene.add(resortGroup);
}

/* ==========================================================================
   HELPER UTILITY
   ========================================================================== */

function createBox(w, h, d, x, y, z, mat, parent, cast = false, receive = false) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (parent) parent.add(mesh);
  return mesh;
}

/* ==========================================================================
   UI CONTROLLERS & EVENT LISTENERS
   ========================================================================== */

function setupUI() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      navBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const tabId = btn.dataset.tab;
      const targetPane = document.getElementById(tabId);
      if (targetPane) {
        targetPane.classList.add('active');
        if (tabId === 'tab-3d') {
          onWindowResize();
        }
      }
    });
  });

  const viewBtns = document.querySelectorAll('.view-btn');
  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (isTourPlaying) {
        isTourPlaying = false;
        const playIcon = document.getElementById('play-icon');
        if (playIcon) playIcon.className = "fa-solid fa-play";
      }
      viewBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const viewKey = btn.dataset.view;
      switchCameraView(viewKey);
    });
  });

  const btnExplode = document.getElementById('btn-explode');
  if (btnExplode) {
    btnExplode.addEventListener('click', () => {
      exploded = !exploded;
      btnExplode.classList.toggle('active', exploded);
      animateExplode(exploded);
    });
  }

  const btnResetCam = document.getElementById('btn-reset-cam');
  if (btnResetCam) {
    btnResetCam.addEventListener('click', () => {
      if (isTourPlaying) {
        isTourPlaying = false;
        const playIcon = document.getElementById('play-icon');
        if (playIcon) playIcon.className = "fa-solid fa-play";
      }
      switchCameraView('masterplan');
    });
  }

  const lightBtns = document.querySelectorAll('.light-toggle');
  lightBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lightBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lightKey = btn.dataset.light;
      setLightingMode(lightKey);
    });
  });

  const btnCloseInfo = document.getElementById('btn-close-info');
  if (btnCloseInfo) {
    btnCloseInfo.addEventListener('click', () => {
      document.getElementById('info-panel').style.display = 'none';
    });
  }
}

function switchCameraView(viewKey) {
  const preset = CAMERA_PRESETS[viewKey];
  if (!preset) return;

  targetCamPos = preset.pos.clone();
  targetCamLook = preset.target.clone();

  showInfoCallout(preset.title, preset.desc);
}

function animateExplode(isExploded) {
  const targetFloor2Y = isExploded ? 6.5 : 3.2;
  const targetRoofY = isExploded ? 10.5 : 5.8;

  let t = 0;
  const initialF2 = floor2Group.position.y;
  const initialRoof = roofGroup.position.y;

  function stepExplode() {
    t += 0.05;
    floor2Group.position.y = THREE.MathUtils.lerp(initialF2, targetFloor2Y, Math.min(t, 1));
    roofGroup.position.y = THREE.MathUtils.lerp(initialRoof, targetRoofY, Math.min(t, 1));
    if (t < 1) requestAnimationFrame(stepExplode);
  }
  stepExplode();
}

function showInfoCallout(title, desc) {
  const panel = document.getElementById('info-panel');
  const titleEl = document.getElementById('info-title');
  const descEl = document.getElementById('info-desc');
  if (panel && titleEl && descEl) {
    titleEl.textContent = title;
    descEl.textContent = desc;
    panel.style.display = 'block';
  }
}

/* ==========================================================================
   2D CAD BLUEPRINTS TABS
   ========================================================================== */

function setupDrawingTabs() {
  const subBtns = document.querySelectorAll('.subnav-btn');
  const sheets = {
    master: document.getElementById('sheet-master'),
    phase1: document.getElementById('sheet-phase1'),
    lt1: document.getElementById('sheet-lt1'),
    lt2: document.getElementById('sheet-lt2'),
    tampak: document.getElementById('sheet-tampak')
  };

  subBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      subBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const dwgKey = btn.dataset.dwg;
      Object.keys(sheets).forEach(k => {
        if (sheets[k]) sheets[k].style.display = (k === dwgKey) ? 'block' : 'none';
      });
    });
  });
}

/* ==========================================================================
   DRONE VIDEO TOUR (CATMULL-ROM SMOOTH FLIGHT)
   ========================================================================== */

function setupTour() {
  const btnPlay = document.getElementById('btn-play-tour');
  const playIcon = document.getElementById('play-icon');
  const btnReset = document.getElementById('btn-reset-tour');
  const slider = document.getElementById('tour-slider');

  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      isTourPlaying = !isTourPlaying;
      if (isTourPlaying) {
        targetCamPos = null;
        targetCamLook = null;
        playIcon.className = "fa-solid fa-pause";
      } else {
        playIcon.className = "fa-solid fa-play";
      }
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      tourProgress = 0;
      if (slider) slider.value = 0;
      updateDronePosition(0);
    });
  }

  if (slider) {
    slider.addEventListener('input', (e) => {
      tourProgress = parseFloat(e.target.value) / 100;
      updateDronePosition(tourProgress);
    });
  }
}

function updateDronePosition(prog) {
  if (!dronePathCurve || !droneLookCurve) return;

  const clampedProg = Math.max(0, Math.min(1, prog));
  const curPos = dronePathCurve.getPointAt(clampedProg);
  const curLook = droneLookCurve.getPointAt(clampedProg);

  camera.position.copy(curPos);
  controls.target.copy(curLook);
  controls.update();

  // Find matching subtitle
  let activeSubtitle = TOUR_SUBTITLES[0].text;
  for (let i = TOUR_SUBTITLES.length - 1; i >= 0; i--) {
    if (clampedProg >= TOUR_SUBTITLES[i].t) {
      activeSubtitle = TOUR_SUBTITLES[i].text;
      break;
    }
  }

  const timeEl = document.getElementById('tour-time');
  const capEl = document.getElementById('tour-caption');

  if (timeEl) {
    const curSec = Math.floor(clampedProg * tourDuration);
    const m = String(Math.floor(curSec / 60)).padStart(2, '0');
    const s = String(curSec % 60).padStart(2, '0');
    timeEl.textContent = `${m}:${s} / 00:50`;
  }
  if (capEl) capEl.textContent = activeSubtitle;
}

/* ==========================================================================
   RAYCASTER CLICK DETECTOR
   ========================================================================== */

function setupRaycaster() {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  window.addEventListener('pointerdown', (event) => {
    if (event.target.tagName !== 'CANVAS') return;

    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects, true);

    if (intersects.length > 0) {
      let hitObj = intersects[0].object;
      while (hitObj && !hitObj.userData.title && hitObj.parent) {
        hitObj = hitObj.parent;
      }
      if (hitObj && hitObj.userData && hitObj.userData.title) {
        showInfoCallout(hitObj.userData.title, hitObj.userData.desc);
      }
    }
  });
}

function onWindowResize() {
  if (!container || !renderer || !camera) return;
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || (window.innerHeight - 68);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

/* ==========================================================================
   ANIMATION LOOP
   ========================================================================== */

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  if (isTourPlaying) {
    tourProgress += delta / tourDuration;
    if (tourProgress >= 1.0) {
      tourProgress = 1.0;
      isTourPlaying = false;
      const playIcon = document.getElementById('play-icon');
      if (playIcon) playIcon.className = "fa-solid fa-play";
    }
    const slider = document.getElementById('tour-slider');
    if (slider) slider.value = (tourProgress * 100).toFixed(1);
    updateDronePosition(tourProgress);
  } else {
    if (targetCamPos && targetCamLook) {
      camera.position.lerp(targetCamPos, LERP_SPEED);
      controls.target.lerp(targetCamLook, LERP_SPEED);
      if (camera.position.distanceTo(targetCamPos) < 0.08) {
        targetCamPos = null;
        targetCamLook = null;
      }
    }
    controls.update();
  }

  renderer.render(scene, camera);
}
