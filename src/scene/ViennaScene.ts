import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EraId, LANDMARKS } from '../data/historyData';
import { getEraById, isEraAtLeast } from '../utils/historyRules';
import {
  computeCameraHeadingDeg,
  computeCameraPositionFromOrbit,
  computeCameraTiltDeg,
  normalizeHeadingDeg,
  shortestAngleDeltaDeg,
} from '../utils/dioramaGeoSync';
import {
  buildGroundY,
  danubeMainZ,
  distanceToDanubeMain,
  distanceToDonaukanal,
  distanceToWienRiver,
  donaukanalZ,
  groundHeightAt,
  isWaterPoint,
  WATER_LEVEL,
  wienRiverZ,
} from './terrain';
import { createProceduralTextures, ProceduralTextures } from './textures';
import {
  AnimatedBoat,
  AnimatedHorse,
  AnimatedTram,
  createDonauCity,
  createHorseUnit,
  createImperialCampTent,
  createKarlskirche,
  createLinienwall,
  createMedievalWalls,
  createRingstrasseEnsemble,
  createRiverBoat,
  createRomanAqueduct,
  createRomanCastrum,
  createSchonbrunnComplex,
  createStarBastions,
  createStephansdom,
  createViennaTram,
} from './models';

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface ViennaSceneCallbacks {
  onLabelsProjected?: (labels: ProjectedLabel[]) => void;
  onWebglError?: (message: string) => void;
  onCameraTargetChange?: (
    targetX: number,
    targetZ: number,
    distance: number,
    headingDeg: number,
    tiltDeg: number,
    viewportHeight: number,
  ) => void;
}

export interface ViennaSceneOptions {
  transparentOverlay?: boolean;
}

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class ViennaScene {
  private container: HTMLElement;
  private callbacks: ViennaSceneCallbacks;
  private transparentOverlay: boolean;
  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private textures!: ProceduralTextures;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private fog: THREE.FogExp2 | null = null;
  private lastCamSyncTime = 0;
  private lastCamSyncX = Number.NaN;
  private lastCamSyncZ = Number.NaN;
  private lastCamSyncDist = Number.NaN;
  private lastCamSyncHeading = Number.NaN;
  private lastCamSyncTilt = Number.NaN;

  // Era-controlled structural groups
  private romanCastrum!: THREE.Group;
  private romanAqueduct!: THREE.Group;
  private imperialTent!: THREE.Group;
  private romanCanabaeGroup!: THREE.Group;
  private medievalWalls!: THREE.Group;
  private starBastions!: THREE.Group;
  private ottomanCampGroup!: THREE.Group;
  private linienwall!: THREE.Group;
  private stephansdom!: THREE.Group;
  private katterburgRuins!: THREE.Group;
  private schonbrunnPalace!: THREE.Group;
  private gloriette!: THREE.Group;
  private karlskirche!: THREE.Group;
  private ringstrasseGroup!: THREE.Group;
  private donauinsel!: THREE.Mesh;
  private donauCity!: THREE.Group;

  // Instanced settlement layers
  private medievalVillageGroup!: THREE.Group;
  private baroqueVorstadtGroup!: THREE.Group;
  private modernCityGroup!: THREE.Group;
  private innerCityFillGroup!: THREE.Group;
  private medievalCoreFillGroup!: THREE.Group;

  // Animated actor collections
  private horses: AnimatedHorse[] = [];
  private boats: AnimatedBoat[] = [];
  private trams: AnimatedTram[] = [];

  // Runtime state
  private currentEra: EraId = '100';
  private animationPaused = false;
  private simTime = 0;
  private lastTimestamp = 0;
  private frameId = 0;
  private disposed = false;

  // Lighting mood interpolation targets
  private targetSunColor = new THREE.Color(0xfff0d0);
  private targetSkyColor = new THREE.Color(0xaad0ee);
  private targetGroundColor = new THREE.Color(0x627358);
  private targetFogColor = new THREE.Color(0xd4e2ea);
  private targetSunIntensity = 2.3;
  private targetFogDensity = 0.0052;
  private targetSunPos = new THREE.Vector3(46, 52, 34);

  // Smooth camera transition targets
  private camTransitionActive = false;
  private camGoalPos = new THREE.Vector3();
  private camGoalTarget = new THREE.Vector3();
  private orbitTweenActive = false;
  private orbitGoalHeading = 0;
  private orbitGoalTilt = 40;
  private orbitGoalDist = 44;

  // Bound handlers
  private handleResizeBound: () => void;
  private handleControlStartBound: () => void;
  private handleContextLostBound: (e: Event) => void;

  constructor(
    container: HTMLElement,
    callbacks: ViennaSceneCallbacks = {},
    options: ViennaSceneOptions = {},
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.transparentOverlay = Boolean(options.transparentOverlay);
    this.isSoftwareGl = detectSoftwareWebGL();
    this.handleResizeBound = this.handleResize.bind(this);
    this.handleControlStartBound = () => {
      this.camTransitionActive = false;
      this.orbitTweenActive = false;
    };
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onWebglError?.('WebGL rendering context paused. Refresh to resume the 3D scene.');
    };

    this.init();
  }

  private init(): void {
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: this.transparentOverlay,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.transparentOverlay ? 1.06 : 0.96;
    if (this.transparentOverlay) {
      this.renderer.setClearColor(0x000000, 0);
    }
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);
    this.renderer.domElement.setAttribute('data-testid', 'vienna-webgl-canvas');
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    if (!this.transparentOverlay) {
      this.scene.background = new THREE.Color(0xc2d5e6);
      this.fog = new THREE.FogExp2(0xc2d5e6, 0.0029);
      this.scene.fog = this.fog;
    } else {
      this.scene.background = null;
      this.scene.fog = null;
    }

    // Zero-dependency procedural studio environment map for crisp metallic/glass/copper reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.36;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 1400);
    this.camera.position.set(4.5, 34, 18);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minPolarAngle = 0.14;
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 520;
    this.controls.zoomSpeed = 1.25;
    this.controls.rotateSpeed = 0.85;
    this.controls.panSpeed = 1.05;
    this.controls.target.set(4.5, 1.2, -1);
    this.controls.addEventListener('start', this.handleControlStartBound);
    this.controls.update();

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());

    this.buildLights();
    this.buildTerrainAndWater();
    this.buildRoads();
    this.buildFoliageAndVineyards();
    this.buildHistoricalStructures();
    this.buildSettlementLayers();
    this.buildAnimatedActors();

    // Apply initial era immediately without snap glitch
    this.setEra('100', true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResizeBound);
    this.lastTimestamp = performance.now();
    this.scheduleNextFrame();
  }

  private buildLights(): void {
    this.hemiLight = new THREE.HemisphereLight(0x8cb8e4, 0x3b4d32, 0.58);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffebd0, 1.55);
    this.sunLight.position.set(46, 52, 34);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    const d = 72;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 180;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);

    // Subtle cool northern rim light to define silhouettes against Wienerwald hills
    const rimLight = new THREE.DirectionalLight(0x9abbe0, 0.35);
    rimLight.position.set(-48, 28, -55);
    this.scene.add(rimLight);
  }

  private buildTerrainAndWater(): void {
    const size = 280;
    const segs = 112;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI * 0.5);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = groundHeightAt(x, z);
      pos.setY(i, y);

      // Region-aware natural Viennese palette
      const dDanube = distanceToDanubeMain(x, z);
      const dKanal = distanceToDonaukanal(x, z);
      const dWien = distanceToWienRiver(x, z);

      let r = 0.24;
      let g = 0.36;
      let b = 0.19;

      if (y < WATER_LEVEL + 0.32 || dDanube < 8.1 || (x > -55 && dKanal < 3.2) || (x < 18 && dWien < 2.1)) {
        // Riverbed gravel & bank sand
        r = 0.48;
        g = 0.44;
        b = 0.34;
      } else if (x < -26 || (z < -26 && x < 6)) {
        // Lush Wienerwald forest slope
        const t = Math.min(1, Math.max(0, (y - 2) / 14));
        r = 0.14 + (1 - t) * 0.08;
        g = 0.27 + (1 - t) * 0.08;
        b = 0.12 + (1 - t) * 0.04;
      } else if (Math.hypot(x + 12, z + 24) < 12 || Math.hypot(x + 28, z + 8) < 11) {
        // Sunlit Grinzing & Ottakring vineyard soils
        r = 0.32;
        g = 0.40;
        b = 0.18;
      } else {
        // Open Vienna basin meadow
        const n = Math.sin(x * 0.09) * Math.cos(z * 0.09) * 0.035;
        r = 0.27 + n;
        g = 0.38 + n;
        b = 0.20 + n * 0.5;
      }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      bumpMap: this.textures.terrainBump,
      bumpScale: 0.32,
      roughness: 0.96,
      metalness: 0.0,
      transparent: this.transparentOverlay,
      opacity: this.transparentOverlay ? 0.24 : 1.0,
      depthWrite: !this.transparentOverlay,
    });
    const terrain = new THREE.Mesh(geo, terrainMat);
    terrain.receiveShadow = !this.isSoftwareGl;
    terrain.visible = !this.transparentOverlay;
    this.scene.add(terrain);

    // Animated water plane sitting cleanly at WATER_LEVEL across the carved channels
    const waterGeo = new THREE.PlaneGeometry(290, 260, 1, 1);
    waterGeo.rotateX(-Math.PI * 0.5);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: this.transparentOverlay ? 0x2b7a99 : 0x225a72,
      bumpMap: this.textures.waterBump,
      bumpScale: 0.18,
      roughness: 0.22,
      metalness: 0.14,
      clearcoat: 0.65,
      clearcoatRoughness: 0.25,
      transparent: this.transparentOverlay,
      opacity: this.transparentOverlay ? 0.42 : 1.0,
      depthWrite: !this.transparentOverlay,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = WATER_LEVEL;
    water.receiveShadow = !this.isSoftwareGl;
    water.visible = !this.transparentOverlay;
    this.scene.add(water);

    // Artificial Donauinsel (Danube Island, 1972–1988) emerging only in Modern 2026 era
    const islandPoints: THREE.Vector3[] = [];
    for (let x = -28; x <= 56; x += 6) {
      islandPoints.push(new THREE.Vector3(x, WATER_LEVEL + 0.28, danubeMainZ(x) - 0.8));
    }
    const islandCurve = new THREE.CatmullRomCurve3(islandPoints);
    const islandGeo = new THREE.TubeGeometry(islandCurve, 44, 1.3, 6, false);
    islandGeo.scale(1, 0.28, 1);
    this.donauinsel = new THREE.Mesh(
      islandGeo,
      new THREE.MeshStandardMaterial({ color: 0x5c844c, roughness: 0.92 }),
    );
    this.donauinsel.position.y = WATER_LEVEL + 0.08;
    this.scene.add(this.donauinsel);
  }

  private buildRoads(): void {
    const roadMat = new THREE.MeshStandardMaterial({
      color: this.transparentOverlay ? 0xd8b874 : 0x9b8667,
      roughness: 0.92,
      transparent: this.transparentOverlay,
      opacity: this.transparentOverlay ? 0.58 : 1.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const paths: [number, number][][] = [
      // Mariahilfer Straße / Imperial road: Inner City -> Gumpendorf -> Schönbrunn Gate -> Penzing
      [
        [2, 2],
        [-4, 8],
        [-9.7, 13.7],
        [-21, 17.5],
        [-32.5, 19.6],
        [-37.2, 17.2],
        [-54, 15.8],
      ],
      // Eastern Limes road: Inner City -> Erdberg
      [
        [8, 1],
        [16, 6],
        [24.9, 10.9],
        [42, 15],
      ],
      // Northern wine road: Inner City -> Grinzing
      [
        [1, -6],
        [-5, -22],
        [-13.9, -42.6],
      ],
      // Western slope road: Inner City -> Ottakring
      [
        [-2, -2],
        [-16, -2.4],
        [-31.1, -2.7],
      ],
    ];

    const roadRadius = this.transparentOverlay ? 0.36 : 0.72;
    for (const raw of paths) {
      const vecs = raw.map(([x, z]) => new THREE.Vector3(x, buildGroundY(x, z) + 0.14, z));
      const curve = new THREE.CatmullRomCurve3(vecs);
      const geo = new THREE.TubeGeometry(curve, 36, roadRadius, 4, false);
      // Flatten tube slightly vertically so it lies flush like a road ribbon
      const attr = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        const px = attr.getX(i);
        const pz = attr.getZ(i);
        attr.setY(i, buildGroundY(px, pz) + 0.14);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, roadMat);
      mesh.receiveShadow = !this.isSoftwareGl;
      this.scene.add(mesh);
    }
  }

  private buildFoliageAndVineyards(): void {
    const rand = seededRand(881);
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.9, 6);
    trunkGeo.translate(0, 0.45, 0);
    const canopyGeo = new THREE.ConeGeometry(0.95, 2.35, 7);
    canopyGeo.translate(0, 1.9, 0);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.95 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });

    const treePositions: { x: number; z: number; scale: number; tint: number }[] = [];
    for (let i = 0; i < 950; i++) {
      const x = (rand() - 0.5) * 195;
      const z = (rand() - 0.5) * 175;
      if (isWaterPoint(x, z)) continue;

      // Avoid Inner City core, Schönbrunn parterre, village centers
      if (Math.hypot(x - 4, z + 2) < 15.5) continue;
      if (Math.hypot(x + 32.5, z - 25.5) < 12.5) continue;
      if (Math.hypot(x + 9.7, z - 13.7) < 6.2) continue;
      if (Math.hypot(x + 37.2, z - 17.6) < 6.2) continue;
      if (Math.hypot(x - 24.9, z - 10.9) < 6.2) continue;
      if (Math.hypot(x - 29.6, z + 20.8) < 11) continue;

      // Prefer Wienerwald hills, Kahlenberg, Danube floodplain woods, Schönbrunn outer park
      const inForestZone =
        x < -24 ||
        z < -34 ||
        (Math.hypot(x + 33.5, z - 27.5) < 25 && Math.hypot(x + 32.5, z - 25.5) > 12.5) ||
        rand() < 0.22;
      if (!inForestZone) continue;

      treePositions.push({
        x,
        z,
        scale: 0.85 + rand() * 0.52,
        tint: rand(),
      });
    }

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treePositions.length);
    const greenPalette = [0x2a4f26, 0x355e2e, 0x22421e, 0x3f6834, 0x2e5529];

    treePositions.forEach((tp, idx) => {
      const gy = groundHeightAt(tp.x, tp.z);
      _dummy.position.set(tp.x, gy - 0.12, tp.z);
      _dummy.rotation.set(0, tp.tint * Math.PI * 2, 0);
      _dummy.scale.setScalar(tp.scale);
      _dummy.updateMatrix();
      trunks.setMatrixAt(idx, _dummy.matrix);
      canopies.setMatrixAt(idx, _dummy.matrix);
      _color.setHex(greenPalette[Math.floor(tp.tint * greenPalette.length)]);
      canopies.setColorAt(idx, _color);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    canopies.castShadow = !this.isSoftwareGl;
    this.scene.add(trunks, canopies);

    // Vineyard rows along Grinzing and Ottakring slopes (sunk deep enough to hug sloped terrain cleanly)
    const vineGeo = new THREE.BoxGeometry(0.42, 0.72, 3.8);
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b6324, roughness: 0.94 });
    const vineCenters: [number, number][] = [
      [-11, -39],
      [-16, -40],
      [-10, -45],
      [-29, 0],
      [-34, 0],
    ];
    const vines = new THREE.InstancedMesh(vineGeo, vineMat, vineCenters.length * 6);
    let vi = 0;
    for (const [cx, cz] of vineCenters) {
      for (let r = 0; r < 6; r++) {
        const vx = cx + (r - 2.5) * 1.1;
        const vy = buildGroundY(vx, cz);
        _dummy.position.set(vx, vy + 0.08, cz);
        _dummy.rotation.set(0, 0.25, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        vines.setMatrixAt(vi++, _dummy.matrix);
      }
    }
    vines.instanceMatrix.needsUpdate = true;
    vines.computeBoundingSphere();
    this.scene.add(vines);
  }

  private buildHistoricalStructures(): void {
    const sh = !this.isSoftwareGl;

    this.romanCastrum = createRomanCastrum(this.textures, sh);
    this.scene.add(this.romanCastrum);

    this.romanAqueduct = createRomanAqueduct(this.textures, sh);
    this.scene.add(this.romanAqueduct);

    this.imperialTent = createImperialCampTent(sh);
    this.scene.add(this.imperialTent);

    this.medievalWalls = createMedievalWalls(this.textures, sh);
    this.scene.add(this.medievalWalls);

    this.starBastions = createStarBastions(this.textures, sh);
    this.scene.add(this.starBastions);

    this.linienwall = createLinienwall(sh);
    this.scene.add(this.linienwall);

    this.stephansdom = createStephansdom(this.textures, sh);
    this.scene.add(this.stephansdom);

    const schon = createSchonbrunnComplex(this.textures, sh);
    this.katterburgRuins = schon.ruinsGroup;
    this.schonbrunnPalace = schon.palaceGroup;
    this.gloriette = schon.glorietteGroup;
    if (this.transparentOverlay) {
      // Keep hill elevation gentle in transparent overlay mode so perspective parallax keeps Gloriette south of the parterre
      this.gloriette.position.y = 2.0;
      const mound = new THREE.Mesh(
        new THREE.ConeGeometry(7.5, 2.2, 16),
        new THREE.MeshStandardMaterial({
          color: 0x3b6331,
          transparent: true,
          opacity: 0.44,
          roughness: 0.94,
          depthWrite: false,
        }),
      );
      mound.scale.set(1.25, 0.85, 0.65);
      mound.position.y = -0.9;
      this.gloriette.add(mound);
    }
    this.scene.add(this.katterburgRuins, this.schonbrunnPalace, this.gloriette);

    this.karlskirche = createKarlskirche(sh);
    this.scene.add(this.karlskirche);

    this.ringstrasseGroup = createRingstrasseEnsemble(sh);
    this.scene.add(this.ringstrasseGroup);

    this.donauCity = createDonauCity(sh);
    this.scene.add(this.donauCity);

    // 1683 Ottoman siege camp canvas tents on outer western/southern slope
    this.ottomanCampGroup = new THREE.Group();
    const tentWhite = new THREE.MeshStandardMaterial({ color: 0xebe4d4, roughness: 0.86 });
    const tentRed = new THREE.MeshStandardMaterial({ color: 0xa2332a, roughness: 0.86 });
    const tentGeo = new THREE.ConeGeometry(0.95, 1.35, 6);
    const campRand = seededRand(1683);
    for (let i = 0; i < 22; i++) {
      const x = -28 + campRand() * 32;
      const z = 20 + campRand() * 14;
      const gy = buildGroundY(x, z);
      const t = new THREE.Mesh(tentGeo, i % 4 === 0 ? tentRed : tentWhite);
      t.position.set(x, gy + 0.6, z);
      t.castShadow = sh;
      this.ottomanCampGroup.add(t);
    }
    this.scene.add(this.ottomanCampGroup);
  }

  /** Helper: build instanced settlement houses (box + pitched roof) for crisp silhouettes */
  private createHouseCluster(
    specs: { x: number; z: number; w: number; d: number; h: number; rot: number; wallHex: number; roofHex: number }[],
  ): THREE.Group {
    const group = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
    bodyGeo.translate(0, 0.5, 0);
    const roofGeo = new THREE.CylinderGeometry(0.08, 0.78, 0.52, 4);
    roofGeo.rotateY(Math.PI * 0.25);
    roofGeo.translate(0, 0.26, 0);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });

    const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, specs.length);
    const roofs = new THREE.InstancedMesh(roofGeo, roofMat, specs.length);

    specs.forEach((s, i) => {
      const gy = buildGroundY(s.x, s.z);
      _dummy.position.set(s.x, gy - 0.05, s.z);
      _dummy.rotation.set(0, s.rot, 0);
      _dummy.scale.set(s.w, s.h, s.d);
      _dummy.updateMatrix();
      bodies.setMatrixAt(i, _dummy.matrix);
      _color.setHex(s.wallHex);
      bodies.setColorAt(i, _color);

      _dummy.position.set(s.x, gy + s.h - 0.07, s.z);
      _dummy.scale.set(s.w * 1.12, Math.max(0.8, s.h * 0.72), s.d * 1.12);
      _dummy.updateMatrix();
      roofs.setMatrixAt(i, _dummy.matrix);
      _color.setHex(s.roofHex);
      roofs.setColorAt(i, _color);
    });

    bodies.instanceMatrix.needsUpdate = true;
    roofs.instanceMatrix.needsUpdate = true;
    if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
    if (roofs.instanceColor) roofs.instanceColor.needsUpdate = true;
    bodies.computeBoundingSphere();
    roofs.computeBoundingSphere();
    bodies.castShadow = !this.isSoftwareGl;
    bodies.receiveShadow = !this.isSoftwareGl;
    group.add(bodies, roofs);
    return group;
  }

  private buildSettlementLayers(): void {
    const rand = seededRand(2026);

    // 1. Roman civilian canabae huts around castrum & Erdberg (100–180 CE)
    const canabaeSpecs = [];
    for (let i = 0; i < 42; i++) {
      const nearArena = i < 20;
      const cx = nearArena ? 23.5 : 6;
      const cz = nearArena ? 10 : 7;
      const x = cx + (rand() - 0.5) * 12;
      const z = cz + (rand() - 0.5) * 8;
      if (isWaterPoint(x, z)) continue;
      canabaeSpecs.push({
        x,
        z,
        w: 0.9 + rand() * 0.8,
        d: 0.8 + rand() * 0.7,
        h: 0.6 + rand() * 0.45,
        rot: rand() * Math.PI,
        wallHex: rand() > 0.4 ? 0xcbbba0 : 0xbca98b,
        roofHex: rand() > 0.35 ? 0xa3643c : 0x8e6b43,
      });
    }
    this.romanCanabaeGroup = this.createHouseCluster(canabaeSpecs);
    this.scene.add(this.romanCanabaeGroup);

    // 2. Surrounding Medieval Villages (Gumpendorf, Penzing, Erdberg, Ottakring, Grinzing) — 1150+
    const villageCenters: [number, number, number][] = [
      [-9.7, 13.7, 16], // Gumpendorf
      [-37.2, 17.6, 15], // Penzing
      [24.9, 10.9, 16], // Erdberg
      [-31.1, -2.7, 12], // Ottakring
      [-13.9, -42.6, 12], // Grinzing
    ];
    const villageSpecs = [];
    for (const [cx, cz, cnt] of villageCenters) {
      for (let i = 0; i < cnt; i++) {
        const ang = (i / cnt) * Math.PI * 2 + rand() * 0.4;
        const rad = 1.6 + rand() * 4.2;
        const x = cx + Math.cos(ang) * rad;
        const z = cz + Math.sin(ang) * rad * 0.78;
        if (isWaterPoint(x, z)) continue;
        // Keep Schönbrunn palace grounds & south Wien River bank clear of Penzing houses
        if (Math.hypot(x + 32.5, z - 22.8) < 8.0) continue;
        if (cx < -30 && z > 16.8) continue;
        villageSpecs.push({
          x,
          z,
          w: 1.0 + rand() * 0.9,
          d: 0.85 + rand() * 0.8,
          h: 0.85 + rand() * 0.65,
          rot: rand() * Math.PI,
          wallHex: rand() > 0.4 ? 0xe0d6c2 : 0xcfbda0,
          roofHex: rand() > 0.3 ? 0x9b4d32 : 0x7b5d3f,
        });
      }
    }
    this.medievalVillageGroup = this.createHouseCluster(villageSpecs);
    this.scene.add(this.medievalVillageGroup);

    // 3. Medieval Inner City burgher houses inside city wall (1150+)
    const coreSpecs = [];
    for (let i = 0; i < 68; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 2.6 + rand() * 6.8;
      const x = 4.5 + Math.cos(ang) * rad;
      const z = -0.8 + Math.sin(ang) * rad * 0.82;
      if (Math.hypot(x - 5.2, z - 0.9) < 3.4) continue; // keep St. Stephen's plaza clear
      coreSpecs.push({
        x,
        z,
        w: 1.15 + rand() * 1.1,
        d: 1.05 + rand() * 0.95,
        h: 1.25 + rand() * 1.2,
        rot: rand() * 0.5,
        wallHex: [0xe6dac4, 0xdccbb0, 0xe8dfd0, 0xd8c3a5][Math.floor(rand() * 4)],
        roofHex: [0x9e432b, 0x873b27, 0xb05336][Math.floor(rand() * 3)],
      });
    }
    this.medievalCoreFillGroup = this.createHouseCluster(coreSpecs);
    this.scene.add(this.medievalCoreFillGroup);

    // 4. Baroque Vorstadt ochre townhouses filling inside Linienwall (1745+)
    const baroqueSpecs = [];
    for (let i = 0; i < 95; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 14.5 + rand() * 9.5;
      const x = 2 + Math.cos(ang) * rad;
      const z = 1 + Math.sin(ang) * rad * 0.84;
      if (isWaterPoint(x, z)) continue;
      if (Math.hypot(x + 32.5, z - 22.8) < 10) continue;
      baroqueSpecs.push({
        x,
        z,
        w: 1.45 + rand() * 1.35,
        d: 1.25 + rand() * 1.2,
        h: 1.35 + rand() * 1.2,
        rot: -0.15 + (rand() - 0.5) * 0.5,
        wallHex: [0xecd595, 0xf0e4c8, 0xe6c87e, 0xe8ddd0][Math.floor(rand() * 4)],
        roofHex: [0x8f412c, 0x733a2c, 0x5c534c][Math.floor(rand() * 3)],
      });
    }
    this.baroqueVorstadtGroup = this.createHouseCluster(baroqueSpecs);
    this.scene.add(this.baroqueVorstadtGroup);

    // 5. Dense Gründerzeit / Modern city blocks linking Inner City, Gumpendorf, Penzing, Erdberg (1870+)
    const modernSpecs = [];
    for (let i = 0; i < 165; i++) {
      const x = -44 + rand() * 82;
      const z = -20 + rand() * 44;
      if (isWaterPoint(x, z)) continue;
      // Keep Inner City core & Schönbrunn palace grounds clear
      if (Math.hypot(x - 4.5, z + 0.8) < 13.5) continue;
      if (Math.hypot(x + 33.5, z - 25.5) < 13.5) continue;
      if (x < -28 && z > 20) continue; // Keep Schönbrunn hillside green
      if (Math.hypot(x + 13.9, z + 42.6) < 8) continue; // Keep Grinzing vineyards
      modernSpecs.push({
        x,
        z,
        w: 1.7 + rand() * 1.6,
        d: 1.5 + rand() * 1.4,
        h: 1.6 + rand() * 2.1,
        rot: Math.floor(rand() * 2) * (Math.PI * 0.5) + 0.12,
        wallHex: [0xe6dfd2, 0xd8d3c8, 0xefe9de, 0xcfd1cf][Math.floor(rand() * 4)],
        roofHex: [0x595e62, 0x6b4f41, 0x4b5358][Math.floor(rand() * 3)],
      });
    }
    this.modernCityGroup = this.createHouseCluster(modernSpecs);
    this.scene.add(this.modernCityGroup);

    // Inner city subtle modern fill for 1870–2026
    const innerModernSpecs = [];
    for (let i = 0; i < 36; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 3.2 + rand() * 6.5;
      const x = 4.5 + Math.cos(ang) * rad;
      const z = -0.8 + Math.sin(ang) * rad * 0.82;
      if (Math.hypot(x - 5.2, z - 0.9) < 3.4) continue;
      innerModernSpecs.push({
        x,
        z,
        w: 1.45,
        d: 1.35,
        h: 2.1 + rand() * 1.1,
        rot: 0.15,
        wallHex: 0xeee8db,
        roofHex: 0x4d565c,
      });
    }
    this.innerCityFillGroup = this.createHouseCluster(innerModernSpecs);
    this.scene.add(this.innerCityFillGroup);
  }

  private buildAnimatedActors(): void {
    const makeCurve = (pts: [number, number][], closed = true): THREE.CatmullRomCurve3 => {
      const vecs = pts.map(([x, z]) => new THREE.Vector3(x, buildGroundY(x, z) + 0.08, z));
      return new THREE.CatmullRomCurve3(vecs, closed);
    };

    // Road 1: Imperial Hofburg ↔ Gumpendorf ↔ Schönbrunn Gate ↔ Penzing
    const imperialRoad = makeCurve(
      [
        [2, 2.5],
        [-4, 8],
        [-9.7, 13.7],
        [-21, 17.5],
        [-32.5, 19.6],
        [-37.2, 17.2],
        [-32.5, 19.6],
        [-21, 17.5],
        [-9.7, 13.7],
        [-4, 8],
      ],
      true,
    );

    // Road 2: Roman Limes Patrol Loop (Inner City ↔ Erdberg)
    const limesLoop = makeCurve(
      [
        [-3, 5],
        [4, 6],
        [15, 7.5],
        [24.9, 10.9],
        [14, 1],
        [4, -5],
        [-4, -4],
      ],
      true,
    );

    // Road 3: Ringstraße circular loop (for modern Vienna trams)
    const ringPts: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ringPts.push([4.5 + Math.cos(a) * 12.6, -0.8 + Math.sin(a) * 12.6]);
    }
    const ringLoop = makeCurve(ringPts, true);

    // Create 6 animated horse units (some cavalry, some supply carts, some golden imperial carriages)
    const horseConfigs: {
      color: number;
      path: THREE.CatmullRomCurve3;
      progress: number;
      speed: number;
      hasCart?: boolean;
      isImperialCarriage?: boolean;
      hasRider?: boolean;
    }[] = [
      { color: 0x6f472c, path: limesLoop, progress: 0.05, speed: 0.048, hasRider: true },
      { color: 0xd9d2c5, path: limesLoop, progress: 0.52, speed: 0.044, hasRider: true },
      { color: 0x4b3526, path: imperialRoad, progress: 0.12, speed: 0.032, hasCart: true },
      { color: 0x8b5a36, path: imperialRoad, progress: 0.62, speed: 0.03, hasCart: true },
      { color: 0xf0ece2, path: imperialRoad, progress: 0.35, speed: 0.038, isImperialCarriage: true },
      { color: 0x5c3c24, path: imperialRoad, progress: 0.85, speed: 0.036, isImperialCarriage: true },
    ];

    horseConfigs.forEach((cfg, idx) => {
      const unit = createHorseUnit(this.textures, cfg.color, {
        hasCart: cfg.hasCart,
        isImperialCarriage: cfg.isImperialCarriage,
        hasRider: cfg.hasRider,
      });
      this.scene.add(unit.group);
      this.horses.push({
        group: unit.group,
        legs: unit.legs,
        phaseOffset: idx * 1.4,
        speed: cfg.speed,
        path: cfg.path,
        progress: cfg.progress,
        hasCart: cfg.hasCart,
        isImperialCarriage: cfg.isImperialCarriage,
      });
    });

    // Danube boats (2 barges / 1 modern excursion vessel)
    const boatConfigs: { channel: 'main' | 'kanal'; x: number; dir: 1 | -1; speed: number; modern: boolean }[] = [
      { channel: 'main', x: -30, dir: 1, speed: 3.4, modern: false },
      { channel: 'kanal', x: 18, dir: -1, speed: 2.6, modern: false },
      { channel: 'main', x: 32, dir: -1, speed: 4.1, modern: true },
    ];
    for (const bc of boatConfigs) {
      const mesh = createRiverBoat(bc.modern);
      this.scene.add(mesh);
      this.boats.push({
        group: mesh,
        speed: bc.speed,
        xPos: bc.x,
        direction: bc.dir,
        channel: bc.channel,
        isModern: bc.modern,
      });
    }

    // Vienna Trams gliding along the Ringstraße (1870–2026)
    for (let i = 0; i < 3; i++) {
      const tram = createViennaTram();
      this.scene.add(tram);
      this.trams.push({
        group: tram,
        path: ringLoop,
        progress: i / 3,
        speed: 0.042,
      });
    }
  }

  public setEra(eraId: EraId, instant = false): void {
    this.currentEra = eraId;
    const era = getEraById(eraId);

    // Lighting mood transition targets
    this.targetSunColor.setHex(era.lightingMood.sunColor);
    this.targetSkyColor.setHex(era.lightingMood.skyColor);
    this.targetGroundColor.setHex(era.lightingMood.groundColor);
    this.targetFogColor.setHex(era.lightingMood.fogColor);
    this.targetSunIntensity = era.lightingMood.sunIntensity;
    this.targetFogDensity = era.lightingMood.fogDensity;
    this.targetSunPos.set(...era.lightingMood.sunPosition);

    if (instant) {
      this.sunLight.color.copy(this.targetSunColor);
      this.sunLight.intensity = this.targetSunIntensity;
      this.sunLight.position.copy(this.targetSunPos);
      this.hemiLight.color.copy(this.targetSkyColor);
      this.hemiLight.groundColor.copy(this.targetGroundColor);
      if (this.fog) {
        this.fog.color.copy(this.targetFogColor);
        this.fog.density = this.targetFogDensity;
      }
      if (!this.transparentOverlay && this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(this.targetFogColor);
      }
    }

    // Structural visibility choreography per era
    const isRoman = eraId === '100' || eraId === '180';
    this.romanCastrum.visible = isRoman;
    this.romanAqueduct.visible = eraId === '180';
    this.imperialTent.visible = eraId === '180';
    this.romanCanabaeGroup.visible = isRoman;

    this.medievalWalls.visible = eraId === '1150' || eraId === '1400';
    this.medievalCoreFillGroup.visible = isEraAtLeast(eraId, '1150') && !isEraAtLeast(eraId, '1870');
    this.starBastions.visible = eraId === '1683' || eraId === '1745';
    this.ottomanCampGroup.visible = eraId === '1683';
    this.linienwall.visible = eraId === '1745';

    this.stephansdom.visible = isEraAtLeast(eraId, '1150');
    this.medievalVillageGroup.visible = isEraAtLeast(eraId, '1150');
    this.baroqueVorstadtGroup.visible = isEraAtLeast(eraId, '1745');

    this.katterburgRuins.visible = eraId === '1400' || eraId === '1683';
    this.schonbrunnPalace.visible = isEraAtLeast(eraId, '1745');
    this.gloriette.visible = isEraAtLeast(eraId, '1745');
    this.karlskirche.visible = isEraAtLeast(eraId, '1745');

    this.ringstrasseGroup.visible = isEraAtLeast(eraId, '1870');
    this.modernCityGroup.visible = isEraAtLeast(eraId, '1870');
    this.innerCityFillGroup.visible = isEraAtLeast(eraId, '1870');

    this.donauinsel.visible = eraId === '2026';
    this.donauCity.visible = eraId === '2026';

    // Show appropriate horses/carriages/trams per era
    for (const h of this.horses) {
      if (h.isImperialCarriage) {
        h.group.visible = eraId === '1745' || eraId === '1870';
      } else if (h.hasCart) {
        h.group.visible = eraId === '1150' || eraId === '1400' || eraId === '1683' || eraId === '1745';
      } else {
        // Mounted cavalry
        h.group.visible = isRoman || eraId === '1150' || eraId === '1683';
      }
    }
    for (const tr of this.trams) {
      tr.group.visible = isEraAtLeast(eraId, '1870');
    }
    for (const b of this.boats) {
      b.group.visible = !b.isModern || isEraAtLeast(eraId, '1870');
    }
  }

  /** Full 360° horizontal orbiting is always unlocked so both maps can rotate together. */
  public setAzimuthLocked(_locked: boolean): void {
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
  }

  public focusCamera(position: [number, number, number], target: [number, number, number], instant = false): void {
    this.orbitTweenActive = false;
    this.camGoalPos.set(...position);
    this.camGoalTarget.set(...target);
    if (instant) {
      this.camera.position.copy(this.camGoalPos);
      this.controls.target.copy(this.camGoalTarget);
      this.camTransitionActive = false;
      this.controls.update();
      this.emitCameraSync(true);
    } else {
      this.camTransitionActive = true;
    }
  }

  private getCurrentOrbit(): { heading: number; tilt: number; distance: number } {
    const tx = this.controls.target.x;
    const ty = this.controls.target.y;
    const tz = this.controls.target.z;
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;
    const distance = Math.max(10, Math.min(520, this.camera.position.distanceTo(this.controls.target)));
    const heading = computeCameraHeadingDeg(cx, cz, tx, tz);
    const horizDist = Math.hypot(cx - tx, cz - tz);
    const tilt = computeCameraTiltDeg(cy, ty, horizDist);
    return { heading, tilt, distance };
  }

  /** Turns the 3D camera around the current focus target to any compass bearing [0, 360). */
  public setHeading(headingDeg: number, instant = false): void {
    const normalized = normalizeHeadingDeg(headingDeg);
    const current = this.getCurrentOrbit();
    const targetHeading = normalized;
    const targetTilt = this.orbitTweenActive ? this.orbitGoalTilt : current.tilt;
    const targetDist = this.orbitTweenActive ? this.orbitGoalDist : current.distance;

    if (instant || this.isSoftwareGl) {
      const [nx, ny, nz] = computeCameraPositionFromOrbit(
        this.controls.target.x,
        this.controls.target.y,
        this.controls.target.z,
        targetDist,
        targetHeading,
        targetTilt,
      );
      this.camera.position.set(nx, ny, nz);
      this.camTransitionActive = false;
      this.orbitTweenActive = false;
      this.controls.update();
      this.emitCameraSync(true);
      return;
    }

    this.camTransitionActive = false;
    this.orbitGoalHeading = targetHeading;
    this.orbitGoalTilt = targetTilt;
    this.orbitGoalDist = targetDist;
    this.orbitTweenActive = true;
  }

  public rotateHeadingBy(deltaDeg: number, instant = false): void {
    const base = this.orbitTweenActive ? this.orbitGoalHeading : this.getCurrentOrbit().heading;
    this.setHeading(base + deltaDeg, instant);
  }

  /** Smoothly adjusts camera tilt in degrees [10, 80] around the active focus target. */
  public setTilt(tiltDeg: number, instant = false): void {
    const clampedTilt = Math.max(10, Math.min(80, tiltDeg));
    const current = this.getCurrentOrbit();
    const targetHeading = this.orbitTweenActive ? this.orbitGoalHeading : current.heading;
    const targetDist = this.orbitTweenActive ? this.orbitGoalDist : current.distance;

    if (instant || this.isSoftwareGl) {
      const [nx, ny, nz] = computeCameraPositionFromOrbit(
        this.controls.target.x,
        this.controls.target.y,
        this.controls.target.z,
        targetDist,
        targetHeading,
        clampedTilt,
      );
      this.camera.position.set(nx, ny, nz);
      this.camTransitionActive = false;
      this.orbitTweenActive = false;
      this.controls.update();
      this.emitCameraSync(true);
      return;
    }

    this.camTransitionActive = false;
    this.orbitGoalHeading = targetHeading;
    this.orbitGoalTilt = clampedTilt;
    this.orbitGoalDist = targetDist;
    this.orbitTweenActive = true;
  }

  /** Smoothly zooms in (factor < 1) or out (factor > 1) up to the full Vienna basin overview. */
  public zoomByFactor(factor: number, instant = false): void {
    const current = this.getCurrentOrbit();
    const baseDist = this.orbitTweenActive ? this.orbitGoalDist : current.distance;
    const targetDist = Math.max(10, Math.min(520, baseDist * factor));
    const targetHeading = this.orbitTweenActive ? this.orbitGoalHeading : current.heading;
    const targetTilt = this.orbitTweenActive ? this.orbitGoalTilt : current.tilt;

    if (instant || this.isSoftwareGl) {
      const [nx, ny, nz] = computeCameraPositionFromOrbit(
        this.controls.target.x,
        this.controls.target.y,
        this.controls.target.z,
        targetDist,
        targetHeading,
        targetTilt,
      );
      this.camera.position.set(nx, ny, nz);
      this.camTransitionActive = false;
      this.orbitTweenActive = false;
      this.controls.update();
      this.emitCameraSync(true);
      return;
    }

    this.camTransitionActive = false;
    this.orbitGoalHeading = targetHeading;
    this.orbitGoalTilt = targetTilt;
    this.orbitGoalDist = targetDist;
    this.orbitTweenActive = true;
  }

  /** Smoothly rotates the camera horizontally back to True North-Up (000° N) around the active focus target. */
  public snapToNorth(): void {
    this.setHeading(0);
  }

  public setAnimationPaused(paused: boolean): void {
    this.animationPaused = paused;
  }

  private emitCameraSync(force = false, now = performance.now()): void {
    if (!this.callbacks.onCameraTargetChange) return;
    if (!force && now - this.lastCamSyncTime < 24) return;

    const tx = this.controls.target.x;
    const ty = this.controls.target.y;
    const tz = this.controls.target.z;
    const camX = this.camera.position.x;
    const camY = this.camera.position.y;
    const camZ = this.camera.position.z;
    const d = this.camera.position.distanceTo(this.controls.target);
    const heading = computeCameraHeadingDeg(camX, camZ, tx, tz);
    const horizDist = Math.hypot(camX - tx, camZ - tz);
    const tilt = computeCameraTiltDeg(camY, ty, horizDist);

    const rawDelta = Math.abs(heading - this.lastCamSyncHeading);
    const headingDelta = Number.isNaN(rawDelta) ? 999 : Math.min(rawDelta, 360 - rawDelta);

    const moved =
      force ||
      Number.isNaN(this.lastCamSyncX) ||
      Math.hypot(tx - this.lastCamSyncX, tz - this.lastCamSyncZ) > 0.04 ||
      Math.abs(d - this.lastCamSyncDist) > 0.08 ||
      headingDelta > 0.15 ||
      Math.abs(tilt - this.lastCamSyncTilt) > 0.2;

    if (moved) {
      this.lastCamSyncTime = now;
      this.lastCamSyncX = tx;
      this.lastCamSyncZ = tz;
      this.lastCamSyncDist = d;
      this.lastCamSyncHeading = heading;
      this.lastCamSyncTilt = tilt;
      const vh = this.renderer.domElement.clientHeight || window.innerHeight;
      this.callbacks.onCameraTargetChange(tx, tz, d, heading, tilt, vh);
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.emitCameraSync(true);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 85);
        }
      };
      this.frameId = window.setTimeout(poll, 6);
    } else {
      this.frameId = window.setTimeout(cb, 90);
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;

    if (!this.animationPaused) {
      this.simTime += dt;
      // Gentle river ripple scrolling
      this.textures.waterBump.offset.x = (this.simTime * 0.045) % 1;
      this.textures.waterBump.offset.y = (this.simTime * 0.012) % 1;

      // Animate horses & stride legs
      for (const h of this.horses) {
        if (!h.group.visible) continue;
        h.progress = (h.progress + dt * h.speed) % 1;
        h.path.getPointAt(h.progress, _vec3);
        const nextP = (h.progress + 0.015) % 1;
        h.path.getPointAt(nextP, _vec3B);
        h.group.position.copy(_vec3);
        h.group.lookAt(_vec3B.x, _vec3.y, _vec3B.z);

        const stride = this.simTime * 9.5 + h.phaseOffset;
        h.legs[0].rotation.x = Math.sin(stride) * 0.48;
        h.legs[1].rotation.x = Math.sin(stride + Math.PI) * 0.48;
        h.legs[2].rotation.x = Math.sin(stride + Math.PI * 0.5) * 0.48;
        h.legs[3].rotation.x = Math.sin(stride + Math.PI * 1.5) * 0.48;
      }

      // Animate Danube riverboats
      for (const b of this.boats) {
        b.xPos += b.direction * b.speed * dt;
        if (b.xPos > 62) b.xPos = -56;
        if (b.xPos < -56) b.xPos = 62;
        const z = b.channel === 'main' ? danubeMainZ(b.xPos) + (b.direction > 0 ? 1.8 : -2.6) : donaukanalZ(b.xPos);
        b.group.position.set(b.xPos, WATER_LEVEL + 0.04 + Math.sin(this.simTime * 2 + b.xPos) * 0.03, z);
        const slopeZ = (b.channel === 'main' ? danubeMainZ(b.xPos + b.direction) : donaukanalZ(b.xPos + b.direction)) - z;
        b.group.rotation.y = -Math.atan2(slopeZ, b.direction);
      }

      // Animate Vienna Ringstraße trams
      for (const tr of this.trams) {
        if (!tr.group.visible) continue;
        tr.progress = (tr.progress + dt * tr.speed) % 1;
        tr.path.getPointAt(tr.progress, _vec3);
        tr.path.getPointAt((tr.progress + 0.015) % 1, _vec3B);
        tr.group.position.copy(_vec3);
        tr.group.lookAt(_vec3B.x, _vec3.y, _vec3B.z);
      }
    }

    // Smooth lighting mood damping
    const dampL = 1 - Math.exp(-3.5 * dt);
    this.sunLight.color.lerp(this.targetSunColor, dampL);
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, this.targetSunIntensity, dampL);
    this.sunLight.position.lerp(this.targetSunPos, dampL);
    this.hemiLight.color.lerp(this.targetSkyColor, dampL);
    this.hemiLight.groundColor.lerp(this.targetGroundColor, dampL);
    if (this.fog) {
      this.fog.color.lerp(this.targetFogColor, dampL);
      this.fog.density = THREE.MathUtils.lerp(this.fog.density, this.targetFogDensity, dampL);
      if (!this.transparentOverlay && this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(this.fog.color);
      }
    }

    // Smooth spherical orbit tween for seamless compass turns & zoom buttons
    if (this.orbitTweenActive) {
      const cur = this.getCurrentOrbit();
      const dHeading = shortestAngleDeltaDeg(cur.heading, this.orbitGoalHeading);
      const dTilt = this.orbitGoalTilt - cur.tilt;
      const dDist = this.orbitGoalDist - cur.distance;
      const k = 1 - Math.exp(-11 * Math.min(0.14, dt));

      const done =
        Math.abs(dHeading) < 0.25 &&
        Math.abs(dTilt) < 0.2 &&
        Math.abs(dDist) < 0.15;

      const nextHeading = done ? this.orbitGoalHeading : cur.heading + dHeading * k;
      const nextTilt = done ? this.orbitGoalTilt : cur.tilt + dTilt * k;
      const nextDist = done ? this.orbitGoalDist : cur.distance + dDist * k;

      const [nx, ny, nz] = computeCameraPositionFromOrbit(
        this.controls.target.x,
        this.controls.target.y,
        this.controls.target.z,
        nextDist,
        nextHeading,
        nextTilt,
      );
      this.camera.position.set(nx, ny, nz);
      if (done) {
        this.orbitTweenActive = false;
      }
    }

    // Smooth damped camera transition with graceful arc lift over rooftops
    if (this.camTransitionActive) {
      if (this.isSoftwareGl) {
        this.camera.position.copy(this.camGoalPos);
        this.controls.target.copy(this.camGoalTarget);
        this.camTransitionActive = false;
      } else {
        const k = 1 - Math.exp(-9.5 * Math.min(0.14, dt));
        const dist = this.camera.position.distanceTo(this.camGoalPos);
        this.camera.position.lerp(this.camGoalPos, k);
        if (dist > 14) {
          this.camera.position.y += Math.min(2.2, dist * 0.04) * k;
        }
        this.controls.target.lerp(this.camGoalTarget, k);
        if (dist < 0.35 && this.controls.target.distanceTo(this.camGoalTarget) < 0.25) {
          this.camera.position.copy(this.camGoalPos);
          this.controls.target.copy(this.camGoalTarget);
          this.camTransitionActive = false;
        }
      }
    }

    this.controls.update();

    this.emitCameraSync(false, now);

    this.renderer.render(this.scene, this.camera);

    // Project 3D landmark pins to viewport coordinates for DOM labels
    if (this.callbacks.onLabelsProjected) {
      const w = this.renderer.domElement.clientWidth;
      const h = this.renderer.domElement.clientHeight;
      const projected: ProjectedLabel[] = [];
      for (const lm of LANDMARKS) {
        const active = isEraAtLeast(this.currentEra, lm.firstAppearsEra);
        if (!active) {
          projected.push({ id: lm.id, x: 0, y: 0, visible: false });
          continue;
        }
        const gy = groundHeightAt(lm.position[0], lm.position[1]);
        _vec3.set(lm.position[0], gy + lm.labelHeight, lm.position[1]);
        _vec3.project(this.camera);
        const inFront = _vec3.z > -1 && _vec3.z < 1;
        const x = (_vec3.x * 0.5 + 0.5) * w;
        const y = (-_vec3.y * 0.5 + 0.5) * h;
        const onScreen = inFront && x > 24 && x < w - 24 && y > 56 && y < h - 105;
        projected.push({ id: lm.id, x, y, visible: onScreen });
      }
      this.callbacks.onLabelsProjected(projected);
    }

    this.scheduleNextFrame();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResizeBound);
    this.controls.removeEventListener('start', this.handleControlStartBound);
    this.controls.dispose();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
