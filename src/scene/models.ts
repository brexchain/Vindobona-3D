import * as THREE from 'three';
import { buildGroundY, groundHeightAt } from './terrain';
import { ProceduralTextures } from './textures';

export interface AnimatedHorse {
  group: THREE.Group;
  legs: THREE.Mesh[];
  phaseOffset: number;
  speed: number;
  path: THREE.CatmullRomCurve3;
  progress: number;
  hasCart?: boolean;
  isImperialCarriage?: boolean;
}

export interface AnimatedBoat {
  group: THREE.Group;
  speed: number;
  xPos: number;
  direction: 1 | -1;
  channel: 'main' | 'kanal';
  isModern?: boolean;
}

export interface AnimatedTram {
  group: THREE.Group;
  path: THREE.CatmullRomCurve3;
  progress: number;
  speed: number;
}

/** Shared helper: add soft radial contact shadow underneath a prop/actor */
export function makeContactShadow(
  textures: ProceduralTextures,
  radiusX: number,
  radiusZ = radiusX,
  opacity = 0.42,
): THREE.Mesh {
  const geo = new THREE.CircleGeometry(1, 20);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(radiusX, 1, radiusZ);
  mesh.position.y = 0.04;
  return mesh;
}

/** Composite 3D Roman Vindobona Castrum ("White Base") in the First District */
export function createRomanCastrum(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
  isRoadPoint?: (wx: number, wz: number) => boolean,
): THREE.Group {
  const group = new THREE.Group();
  const cx = 4;
  const cz = -2;
  const rotY = -0.22;
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  const toWorld = (lx: number, lz: number): [number, number] => [
    cx + lx * cosR + lz * sinR,
    cz - lx * sinR + lz * cosR,
  ];
  const baseY = buildGroundY(cx, cz);
  group.position.set(cx, baseY, cz);
  group.rotation.y = rotY;

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xe6dcc6,
    map: textures.masonryColor,
    bumpMap: textures.masonryBump,
    bumpScale: 0.18,
    roughness: 0.9,
    metalness: 0.04,
  });
  const stoneTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc2b69e,
    roughness: 0.82,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x9b412b,
    roughness: 0.78,
    metalness: 0.02,
  });
  const plazaMat = new THREE.MeshStandardMaterial({
    color: 0xb2a588,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Ground courtyard pad inside castrum (sits flush under road ribbon)
  const pad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 10.6), plazaMat);
  pad.position.y = 0.02;
  pad.receiveShadow = shadowEnabled;
  group.add(pad);

  // Outer perimeter walls split around open gateways & ride crossings
  const wH = 2.0;
  const wT = 0.65;
  const wallSegments: [number, number, number, number][] = [
    [-3.5, -5.2, 4.4, wT],
    [3.5, -5.2, 4.4, wT],
    [-3.5, 5.2, 4.4, wT],
    [3.5, 5.2, 4.4, wT],
    [-5.6, -3.25, wT, 3.9],
    [-5.6, 3.25, wT, 3.9],
    [5.6, -3.25, wT, 3.9],
    [5.6, 3.25, wT, 3.9],
  ];
  for (const [x, z, w, d] of wallSegments) {
    const [wx, wz] = toWorld(x, z);
    if (isRoadPoint?.(wx, wz)) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, wH, d), wallMat);
    m.position.set(x, wH * 0.5, z);
    m.castShadow = shadowEnabled;
    m.receiveShadow = shadowEnabled;
    group.add(m);
  }

  // Watchtowers at corners & open arched gatehouses at the 4 cardinal gates
  const towerPositions: [number, number, boolean][] = [
    [-5.5, -5.1, false],
    [5.5, -5.1, false],
    [-5.5, 5.1, false],
    [5.5, 5.1, false],
    [0, -5.2, true],
    [0, 5.2, true],
    [-5.6, 0, true],
    [5.6, 0, true],
  ];
  for (const [x, z, isGate] of towerPositions) {
    const tGroup = new THREE.Group();
    if (isGate) {
      // Twin flanking gate towers + high bridge lintel leaving road open underneath
      const sideX = Math.abs(x) > 1;
      for (const s of [-1.15, 1.15]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.82, 3.1, 0.9), stoneTrimMat);
        pier.position.set(sideX ? 0 : s, 1.55, sideX ? s : 0);
        pier.castShadow = shadowEnabled;
        tGroup.add(pier);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.9, 4), roofMat);
        cap.rotation.y = Math.PI * 0.25;
        cap.position.set(sideX ? 0 : s, 3.55, sideX ? s : 0);
        tGroup.add(cap);
      }
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(sideX ? 0.9 : 2.3, 0.65, sideX ? 2.3 : 0.9),
        stoneTrimMat,
      );
      lintel.position.y = 2.65;
      tGroup.add(lintel);
    } else {
      const tw = 1.3;
      const th = 2.9;
      const body = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), stoneTrimMat);
      body.position.y = th * 0.5;
      body.castShadow = shadowEnabled;
      body.receiveShadow = shadowEnabled;
      tGroup.add(body);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(tw * 0.82, 1.05, 4), roofMat);
      roof.rotation.y = Math.PI * 0.25;
      roof.position.y = th + 0.52;
      roof.castShadow = shadowEnabled;
      tGroup.add(roof);
    }

    tGroup.position.set(x, 0, z);
    group.add(tGroup);
  }

  // Principia (headquarters courtyard) shifted west of Via Principalis street axis
  const [hqWx, hqWz] = toWorld(-2.9, -0.5);
  if (!isRoadPoint?.(hqWx, hqWz)) {
    const hqBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 2.3), stoneTrimMat);
    hqBase.position.set(-2.9, 0.8, -0.5);
    hqBase.castShadow = shadowEnabled;
    hqBase.receiveShadow = shadowEnabled;
    group.add(hqBase);
    const hqRoof = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.32, 2.6), roofMat);
    hqRoof.position.set(-2.9, 1.66, -0.5);
    hqRoof.castShadow = shadowEnabled;
    group.add(hqRoof);
    const hqHall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.1), stoneTrimMat);
    hqHall.position.set(-2.9, 2.05, -0.9);
    hqHall.castShadow = shadowEnabled;
    group.add(hqHall);
  }

  // Legionary red-tiled barracks rows kept cleanly off active ride streets
  const barrackCoords: [number, number, number, number][] = [
    [-3.3, -3.1, 2.8, 0.95],
    [3.3, -3.1, 2.8, 0.95],
    [3.3, -1.2, 2.8, 0.95],
    [-3.3, 2.7, 2.8, 0.95],
    [3.3, 2.7, 2.8, 0.95],
  ];
  for (const [bx, bz, bw, bd] of barrackCoords) {
    const [bWx, bWz] = toWorld(bx, bz);
    if (isRoadPoint?.(bWx, bWz)) continue;
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.95, bd), stoneTrimMat);
    bBody.position.set(bx, 0.52, bz);
    bBody.castShadow = shadowEnabled;
    bBody.receiveShadow = shadowEnabled;
    group.add(bBody);

    const roofGeo = new THREE.CylinderGeometry(bd * 0.62, bd * 0.62, bw + 0.16, 3);
    roofGeo.rotateZ(Math.PI * 0.5);
    roofGeo.rotateX(-Math.PI * 0.5);
    roofGeo.scale(1, 0.68, 1);
    const bRoof = new THREE.Mesh(roofGeo, roofMat);
    bRoof.position.set(bx, 1.20, bz);
    bRoof.castShadow = shadowEnabled;
    group.add(bRoof);
  }

  // Roman timber/stone Amphitheater (near Erdberg)
  const amph = new THREE.Group();
  const amphPos = new THREE.Vector3(24.9 - 4, 0, 10.9 + 2);
  const amphGeo = new THREE.TorusGeometry(2.6, 0.68, 8, 22);
  amphGeo.rotateX(Math.PI * 0.5);
  const amphRing = new THREE.Mesh(amphGeo, wallMat);
  amphRing.scale.set(1.25, 1.5, 1.0);
  amphRing.position.y = 0.55;
  amphRing.castShadow = shadowEnabled;
  amphRing.receiveShadow = shadowEnabled;
  amph.add(amphRing);
  const arenaFloor = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 20).rotateX(-Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xc2ab83, roughness: 0.95 }),
  );
  arenaFloor.scale.set(1.25, 1, 1);
  arenaFloor.position.y = 0.15;
  amph.add(arenaFloor);
  amph.position.set(amphPos.x, groundHeightAt(24.9, 10.9) - baseY, amphPos.z);
  group.add(amph);

  return group;
}

/** Roman Aqueduct arches approaching Vindobona from the southwest (for 180 CE) */
export function createRomanAqueduct(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.masonryColor,
    roughness: 0.85,
  });

  const startX = -22;
  const startZ = 20;
  const endX = -2.5;
  const endZ = 3.5;
  const segments = 14;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = THREE.MathUtils.lerp(startX, endX, t);
    const z = THREE.MathUtils.lerp(startZ, endZ, t);
    const gy = buildGroundY(x, z);
    const topY = 2.65;
    const pillarH = Math.max(1.2, topY - gy);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, pillarH, 0.5), mat);
    pillar.position.set(x, gy + pillarH * 0.5, z);
    pillar.castShadow = shadowEnabled;
    group.add(pillar);
  }
  const dx = endX - startX;
  const dz = endZ - startZ;
  const len = Math.sqrt(dx * dx + dz * dz);
  const channel = new THREE.Mesh(new THREE.BoxGeometry(len, 0.52, 0.58), mat);
  channel.position.set((startX + endX) * 0.5, 2.75, (startZ + endZ) * 0.5);
  channel.rotation.y = -Math.atan2(dz, dx);
  channel.castShadow = shadowEnabled;
  group.add(channel);

  return group;
}

/** Marcus Aurelius Imperial Command Tent & glowing camp braziers (180 CE) */
export function createImperialCampTent(shadowEnabled: boolean): THREE.Group {
  const group = new THREE.Group();
  const gx = -5.5;
  const gz = 6.2;
  group.position.set(gx, buildGroundY(gx, gz), gz);

  const canvasMat = new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd8b154, roughness: 0.35, metalness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.9 });

  const tentBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.3, 2.1), canvasMat);
  tentBody.position.y = 0.65;
  tentBody.castShadow = shadowEnabled;
  group.add(tentBody);

  const tentRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.35, 4), canvasMat);
  tentRoof.rotation.y = Math.PI * 0.25;
  tentRoof.scale.set(1.15, 1, 0.9);
  tentRoof.position.y = 1.95;
  tentRoof.castShadow = shadowEnabled;
  group.add(tentRoof);

  // Golden Roman eagle standard
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), woodMat);
  pole.position.set(1.9, 1.6, 0.8);
  group.add(pole);
  const eagle = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), trimMat);
  eagle.position.set(1.9, 3.3, 0.8);
  group.add(eagle);

  // Two warm brazier bowls
  const fireMat = new THREE.MeshBasicMaterial({ color: 0xffa644 });
  for (const bx of [-1.7, 1.7]) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.14, 0.45, 8), woodMat);
    bowl.position.set(bx, 0.22, -1.2);
    group.add(bowl);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), fireMat);
    ember.position.set(bx, 0.5, -1.2);
    group.add(ember);
  }
  return group;
}

/** Medieval Curtain Wall wrapping the expanded Inner City (1150–1400) */
export function createMedievalWalls(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
  isRoadPoint?: (wx: number, wz: number) => boolean,
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.masonryColor,
    bumpMap: textures.masonryBump,
    bumpScale: 0.12,
    roughness: 0.88,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8f432c, roughness: 0.8 });

  const cx = 4.5;
  const cz = -1.0;
  const pts: [number, number][] = [
    [-9.5, -6.8],
    [1.5, -8.5],
    [10.2, -5.2],
    [11.2, 3.2],
    [5.8, 9.6],
    [-4.2, 9.2],
    [-10.4, 2.5],
  ];

  for (let i = 0; i < pts.length; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[(i + 1) % pts.length];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    const rotY = -Math.atan2(dz, dx);

    // Split wall segment at midpoint if a ride road crosses through
    const subCount = 3;
    for (let s = 0; s < subCount; s++) {
      const f0 = s / subCount;
      const f1 = (s + 1) / subCount;
      const fm = (f0 + f1) * 0.5;
      const mx = cx + x1 + dx * fm;
      const mz = cz + z1 + dz * fm;
      if (isRoadPoint?.(mx, mz)) continue;
      const gy = buildGroundY(mx, mz);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(len / subCount, 2.5, 0.72), wallMat);
      wall.position.set(mx, gy + 1.05, mz);
      wall.rotation.y = rotY;
      wall.castShadow = shadowEnabled;
      wall.receiveShadow = shadowEnabled;
      group.add(wall);
    }

    // Watchtower at each vertex
    const tx = cx + x1;
    const tz = cz + z1;
    const tgy = buildGroundY(tx, tz);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 3.9, 8), wallMat);
    tower.position.set(tx, tgy + 1.75, tz);
    tower.castShadow = shadowEnabled;
    group.add(tower);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.18, 1.5, 8), roofMat);
    cap.position.set(tx, tgy + 4.45, tz);
    cap.castShadow = shadowEnabled;
    group.add(cap);
  }
  return group;
}

/** 1683 Star-shaped Renaissance Bastion Fortifications + Open Glacis Ring */
export function createStarBastions(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
  isRoadPoint?: (wx: number, wz: number) => boolean,
): THREE.Group {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({
    color: 0xb78466,
    bumpMap: textures.masonryBump,
    bumpScale: 0.14,
    roughness: 0.85,
  });
  const topGrassMat = new THREE.MeshStandardMaterial({ color: 0x677e4e, roughness: 0.94 });
  const glacisMat = new THREE.MeshStandardMaterial({
    color: 0x7b9158,
    roughness: 0.96,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const cx = 4.5;
  const cz = -0.8;
  const cy = buildGroundY(cx, cz);

  // Wide empty Glacis firing zone disc
  const glacis = new THREE.Mesh(new THREE.RingGeometry(11.8, 18.8, 36).rotateX(-Math.PI * 0.5), glacisMat);
  glacis.position.set(cx, cy - 0.15, cz);
  glacis.receiveShadow = shadowEnabled;
  group.add(glacis);

  // 11 star-bastion wedge projections
  const count = 11;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const rx = Math.cos(ang) * 11.4;
    const rz = Math.sin(ang) * 10.6;
    if (!isRoadPoint?.(cx + rx, cz + rz)) {
      const bastion = new THREE.Group();

      const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 2.55, 2.4, 4), brickMat);
      wedge.rotation.y = Math.PI * 0.25;
      wedge.position.y = 1.05;
      wedge.scale.set(1.0, 1.0, 1.35);
      wedge.castShadow = shadowEnabled;
      wedge.receiveShadow = shadowEnabled;
      bastion.add(wedge);

      const earthTop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.9, 0.28, 4), topGrassMat);
      earthTop.rotation.y = Math.PI * 0.25;
      earthTop.position.y = 2.26;
      earthTop.scale.set(1.0, 1.0, 1.32);
      bastion.add(earthTop);

      bastion.position.set(cx + rx, cy - 0.1, cz + rz);
      bastion.rotation.y = -ang + Math.PI * 0.5;
      group.add(bastion);
    }

    // Connecting curtain wall segment (skip if crossing an imperial road gateway)
    const nextAng = ((i + 1) / count) * Math.PI * 2;
    const nx = Math.cos(nextAng) * 10.5;
    const nz = Math.sin(nextAng) * 9.8;
    const sx = cx + Math.cos(ang) * 10.5;
    const sz = cz + Math.sin(ang) * 9.8;
    const mx = (sx + cx + nx) * 0.5;
    const mz = (sz + cz + nz) * 0.5;
    if (!isRoadPoint?.(mx, mz)) {
      const segLen = Math.hypot(cx + nx - sx, cz + nz - sz);
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(segLen, 1.95, 1.15), brickMat);
      curtain.position.set(mx, cy + 0.85, mz);
      curtain.rotation.y = -Math.atan2(cz + nz - sz, cx + nx - sx);
      curtain.castShadow = shadowEnabled;
      group.add(curtain);
    }
  }
  return group;
}

/** 1704 Linienwall outer earthen rampart encircling Gumpendorf & Vorstädte */
export function createLinienwall(shadowEnabled: boolean): THREE.Group {
  const group = new THREE.Group();
  const rampartMat = new THREE.MeshStandardMaterial({ color: 0x8b7e5f, roughness: 0.94 });
  const pts: [number, number][] = [
    [-25, 15],
    [-26, -2],
    [-20, -14],
    [-6, -18],
    [12, -16],
    [25, -4],
    [29, 12],
    [17, 22],
    [0, 23],
    [-16, 20],
  ];
  for (let i = 0; i < pts.length; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[(i + 1) % pts.length];
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const len = Math.hypot(x2 - x1, z2 - z1);
    const gy = buildGroundY(mx, mz);
    const bank = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, 0.95), rampartMat);
    bank.position.set(mx, gy + 0.35, mz);
    bank.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    bank.receiveShadow = shadowEnabled;
    group.add(bank);
  }
  return group;
}

/** Composite 3D St. Stephen's Cathedral (Stephansdom) with diamond glazed roof & Steffl tower */
export function createStephansdom(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const sx = 5.2;
  const sz = 0.9;
  const gy = buildGroundY(sx, sz);
  group.position.set(sx, gy, sz);
  group.rotation.y = -0.18;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c1,
    bumpMap: textures.masonryBump,
    bumpScale: 0.08,
    roughness: 0.86,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stephensRoof,
    roughness: 0.42,
    metalness: 0.12,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0x5c8c78,
    roughness: 0.38,
    metalness: 0.38,
  });

  // Nave body
  const nave = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.9, 2.4), stoneMat);
  nave.position.y = 1.45;
  nave.castShadow = shadowEnabled;
  nave.receiveShadow = shadowEnabled;
  group.add(nave);

  // Steep pitched diamond roof
  const roofGeo = new THREE.CylinderGeometry(0.1, 1.85, 4.5, 3);
  roofGeo.rotateZ(Math.PI * 0.5);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.scale.set(1, 1.45, 0.96);
  roof.position.y = 3.85;
  roof.castShadow = shadowEnabled;
  group.add(roof);

  // Apse choir extension
  const choir = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.5, 1.8), stoneMat);
  choir.position.set(2.7, 1.25, 0);
  choir.castShadow = shadowEnabled;
  group.add(choir);
  const choirRoof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.8, 4), roofMat);
  choirRoof.rotation.y = Math.PI * 0.25;
  choirRoof.position.set(2.7, 3.35, 0);
  group.add(choirRoof);

  // Soaring South Tower ("Steffl")
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), stoneMat);
  tBase.position.set(0.35, 2.6, 1.55);
  tBase.castShadow = shadowEnabled;
  group.add(tBase);
  const tMid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 2.8, 8), stoneMat);
  tMid.position.set(0.35, 6.5, 1.55);
  tMid.castShadow = shadowEnabled;
  group.add(tMid);
  const tSpire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.8, 8), stoneMat);
  tSpire.position.set(0.35, 9.8, 1.55);
  tSpire.castShadow = shadowEnabled;
  group.add(tSpire);

  // Unfinished stubby North Tower with green Renaissance dome
  const nBase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.6, 1.0), stoneMat);
  nBase.position.set(0.35, 1.8, -1.55);
  nBase.castShadow = shadowEnabled;
  group.add(nBase);
  const nDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), copperMat);
  nDome.position.set(0.35, 3.65, -1.55);
  group.add(nDome);

  group.add(makeContactShadow(textures, 4.2, 2.9, 0.32));
  return group;
}

/** Hero Composite 3D Schloss Schönbrunn + Formal Parterre + Neptune Fountain + Gloriette */
export function createSchonbrunnComplex(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): {
  ruinsGroup: THREE.Group;
  palaceGroup: THREE.Group;
  glorietteGroup: THREE.Group;
} {
  const palaceX = -32.5;
  const palaceZ = 22.8;
  const gy = buildGroundY(palaceX, palaceZ);

  // A. Early Katterburg / 1683 burned shell ruins
  const ruinsGroup = new THREE.Group();
  ruinsGroup.position.set(palaceX, gy, palaceZ);
  ruinsGroup.scale.setScalar(0.62);
  const charredMat = new THREE.MeshStandardMaterial({ color: 0x6b6052, roughness: 0.94 });
  const rMain = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 2.1), charredMat);
  rMain.position.y = 0.7;
  rMain.castShadow = shadowEnabled;
  ruinsGroup.add(rMain);
  const rWall1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.9, 0.5), charredMat);
  rWall1.position.set(-2.0, 0.95, 0.7);
  ruinsGroup.add(rWall1);
  const rWall2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 0.5), charredMat);
  rWall2.position.set(1.8, 0.8, -0.6);
  ruinsGroup.add(rWall2);

  // B. Maria Theresa's grand Schloss Schönbrunn (1743–1749)
  const palaceGroup = new THREE.Group();
  palaceGroup.position.set(palaceX, gy, palaceZ);
  palaceGroup.scale.setScalar(0.56);

  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.schonbrunnFacade,
    roughness: 0.68,
    metalness: 0.04,
  });
  const solidYellowMat = new THREE.MeshStandardMaterial({ color: 0xe3bf54, roughness: 0.68 });
  const slateRoofMat = new THREE.MeshStandardMaterial({ color: 0x454e55, roughness: 0.58, metalness: 0.16 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdab248, roughness: 0.25, metalness: 0.88 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3b6336, roughness: 0.9 });
  const gravelMat = new THREE.MeshStandardMaterial({
    color: 0xdcd2b8,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x5ea2b5,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.8,
  });

  // Gravel Ehrenhof forecourt (north) + formal garden parterre (south)
  const forecourt = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.5).rotateX(-Math.PI * 0.5), gravelMat);
  forecourt.position.set(0, 0.06, -4.5);
  forecourt.receiveShadow = shadowEnabled;
  palaceGroup.add(forecourt);

  // Main Corps de Logis
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.8, 2.8), yellowMat);
  mainBody.position.y = 1.4;
  mainBody.castShadow = shadowEnabled;
  mainBody.receiveShadow = shadowEnabled;
  palaceGroup.add(mainBody);

  // Projecting central pavilion + classical triangular pediment (ExtrudeGeometry facing N/S)
  const centerPav = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.25, 3.3), yellowMat);
  centerPav.position.y = 1.62;
  centerPav.castShadow = shadowEnabled;
  palaceGroup.add(centerPav);
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.85, 0);
  pedShape.lineTo(1.85, 0);
  pedShape.lineTo(0, 0.88);
  pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, {
    depth: 3.45,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  pedGeo.translate(0, 0, -1.725);
  const pediment = new THREE.Mesh(pedGeo, marbleMat);
  pediment.position.set(0, 3.24, 0);
  pediment.castShadow = shadowEnabled;
  palaceGroup.add(pediment);

  // Mansard dark slate roof over main wing & center
  const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.72, 2.95), slateRoofMat);
  mainRoof.position.y = 3.12;
  mainRoof.castShadow = shadowEnabled;
  palaceGroup.add(mainRoof);

  // Two flanking Ehrenhof side wings extending north toward Wien River
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.25, 4.4), solidYellowMat);
    wing.position.set(side * 4.65, 1.12, -3.2);
    wing.castShadow = shadowEnabled;
    wing.receiveShadow = shadowEnabled;
    palaceGroup.add(wing);
    const wRoof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.58, 4.55), slateRoofMat);
    wRoof.position.set(side * 4.65, 2.52, -3.2);
    palaceGroup.add(wRoof);
    // Golden corner finial urn
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), goldMat);
    finial.position.set(side * 4.65, 3.0, -5.2);
    palaceGroup.add(finial);
  }
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
  crown.position.set(0, 4.15, 0);
  palaceGroup.add(crown);

  // Formal Baroque Parterre Gardens sweeping south up toward Gloriette
  const parterreBase = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 8.2).rotateX(-Math.PI * 0.5), gravelMat);
  parterreBase.position.set(0, 0.08, 5.4);
  parterreBase.receiveShadow = shadowEnabled;
  palaceGroup.add(parterreBase);

  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x5c8b43, roughness: 0.9 });
  for (const side of [-1, 1]) {
    for (const row of [0, 1]) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 2.8), lawnMat);
      lawn.position.set(side * 3.0, 0.12, 3.6 + row * 3.4);
      lawn.receiveShadow = shadowEnabled;
      palaceGroup.add(lawn);
      const border = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.34, 0.25), hedgeMat);
      border.position.set(side * 3.0, 0.22, 2.1 + row * 3.4);
      palaceGroup.add(border);
    }
    // Tall trimmed hedge allees flanking the parterre
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 8.4), hedgeMat);
    sideWall.position.set(side * 7.2, 0.75, 5.4);
    sideWall.castShadow = shadowEnabled;
    palaceGroup.add(sideWall);
  }

  // Neptune Fountain basin at foot of the Gloriette slope
  const basinRim = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 1.8), marbleMat);
  basinRim.position.set(0, 0.24, 9.2);
  palaceGroup.add(basinRim);
  const basinWater = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.3).rotateX(-Math.PI * 0.5), waterMat);
  basinWater.position.set(0, 0.48, 9.2);
  palaceGroup.add(basinWater);
  const neptuneArch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 0.5), marbleMat);
  neptuneArch.position.set(0, 0.75, 10.0);
  palaceGroup.add(neptuneArch);

  palaceGroup.add(makeContactShadow(textures, 7.2, 3.6, 0.28));

  // C. The Gloriette Colonnade crowning the southern hillcrest
  const glorietteGroup = new THREE.Group();
  const glX = -35.1;
  const glZ = 29.8;
  const glY = groundHeightAt(glX, glZ);
  glorietteGroup.position.set(glX, glY - 0.1, glZ);
  glorietteGroup.scale.setScalar(0.58);

  const glBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.75, 2.0), marbleMat);
  glBase.position.y = 0.35;
  glBase.castShadow = shadowEnabled;
  glBase.receiveShadow = shadowEnabled;
  glorietteGroup.add(glBase);

  // Central vaulted hall
  const glHall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.35, 1.75), marbleMat);
  glHall.position.y = 1.85;
  glHall.castShadow = shadowEnabled;
  glorietteGroup.add(glHall);
  const glWindow = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.45, 1.84),
    new THREE.MeshStandardMaterial({ color: 0x3b5868, roughness: 0.18, metalness: 0.65 }),
  );
  glWindow.position.y = 1.8;
  glorietteGroup.add(glWindow);

  // Classical wing colonnade columns + roof entablature
  for (let i = -4; i <= 4; i++) {
    if (Math.abs(i) <= 1) continue;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.9, 8), marbleMat);
    col.position.set(i * 1.0, 1.65, 0);
    glorietteGroup.add(col);
  }
  const entablature = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.42, 1.9), marbleMat);
  entablature.position.y = 2.75;
  entablature.castShadow = shadowEnabled;
  glorietteGroup.add(entablature);

  // Imperial eagle crest crowning Gloriette
  const glCrest = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.85, 4), goldMat);
  glCrest.rotation.y = Math.PI * 0.25;
  glCrest.position.y = 3.55;
  glorietteGroup.add(glCrest);

  return { ruinsGroup, palaceGroup, glorietteGroup };
}

/** Karlskirche Baroque copper dome & twin columns (1745+) */
export function createKarlskirche(shadowEnabled: boolean): THREE.Group {
  const group = new THREE.Group();
  const x = 7.5;
  const z = 10.2;
  group.position.set(x, buildGroundY(x, z), z);

  const creamMat = new THREE.MeshStandardMaterial({ color: 0xeee6d5, roughness: 0.7 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x4f947f, roughness: 0.36, metalness: 0.38 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 2.2), creamMat);
  base.position.y = 0.8;
  base.castShadow = shadowEnabled;
  group.add(base);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 1.4, 14), creamMat);
  drum.position.y = 2.15;
  group.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.98, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), copperMat);
  dome.position.y = 2.75;
  dome.castShadow = shadowEnabled;
  group.add(dome);
  for (const sx of [-1.25, 1.25]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.0, 10), creamMat);
    col.position.set(sx, 1.5, -1.25);
    col.castShadow = shadowEnabled;
    group.add(col);
  }
  return group;
}

/** Ringstraße Monumental Ensemble (Rathaus, Parliament, State Opera, Votive Church) for 1870+ */
export function createRingstrasseEnsemble(shadowEnabled: boolean): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4c5860, roughness: 0.6, metalness: 0.14 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x5c8f7d, roughness: 0.4, metalness: 0.35 });

  // Tree-lined Ringstraße boulevard oval
  const ringRoad = new THREE.Mesh(
    new THREE.RingGeometry(11.6, 13.6, 48).rotateX(-Math.PI * 0.5),
    new THREE.MeshStandardMaterial({
      color: 0xb6b2a6,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  ringRoad.position.set(4.5, buildGroundY(4.5, -0.8) + 0.08, -0.8);
  ringRoad.receiveShadow = shadowEnabled;
  group.add(ringRoad);

  // Neo-Gothic Rathaus (west side)
  const rathaus = new THREE.Group();
  rathaus.position.set(-7.5, buildGroundY(-7.5, -3.5), -3.5);
  const rhBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 4.4), stoneMat);
  rhBody.position.y = 1.1;
  rhBody.castShadow = shadowEnabled;
  rathaus.add(rhBody);
  const rhSpire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4.4, 4), copperMat);
  rhSpire.position.set(1.2, 4.4, 0);
  rhSpire.rotation.y = Math.PI * 0.25;
  rhSpire.castShadow = shadowEnabled;
  rathaus.add(rhSpire);
  group.add(rathaus);

  // State Opera (south side)
  const opera = new THREE.Group();
  opera.position.set(2.5, buildGroundY(2.5, 11.4), 11.4);
  const opBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.85, 2.8), stoneMat);
  opBody.position.y = 0.92;
  opBody.castShadow = shadowEnabled;
  opera.add(opBody);
  const opRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 2.95), roofMat);
  opRoof.position.y = 2.1;
  opera.add(opRoof);
  group.add(opera);

  // Parliament (southwest classical portico)
  const parl = new THREE.Group();
  parl.position.set(-5.8, buildGroundY(-5.8, 3.8), 3.8);
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 4.2), stoneMat);
  pBody.position.y = 0.75;
  pBody.castShadow = shadowEnabled;
  parl.add(pBody);
  const pPed = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.85, 4), roofMat);
  pPed.position.set(1.0, 1.85, 0);
  parl.add(pPed);
  group.add(parl);

  // Hofburg expanded core wing
  const hofburg = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 3.6), new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.7 }));
  hofburg.position.set(-0.6, buildGroundY(-0.6, 2.5) + 0.95, 2.5);
  hofburg.castShadow = shadowEnabled;
  group.add(hofburg);

  return group;
}

/** Contemporary Donau City Skyline & DC Tower (2026) */
export function createDonauCity(shadowEnabled: boolean): THREE.Group {
  const group = new THREE.Group();
  const baseX = 29.6;
  const baseZ = -20.8;
  const gy = buildGroundY(baseX, baseZ);
  group.position.set(baseX, gy, baseZ);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b6a88,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 0.9,
  });
  const glassLightMat = new THREE.MeshPhysicalMaterial({
    color: 0x7ba4be,
    roughness: 0.16,
    metalness: 0.72,
    clearcoat: 0.85,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xd0d4d8, roughness: 0.65 });

  // Iconic DC Tower 1 (slender dark faceted silhouette)
  const dc1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 14.5, 1.5), glassMat);
  dc1.position.set(0, 7.25, 0);
  dc1.rotation.y = 0.28;
  dc1.castShadow = shadowEnabled;
  group.add(dc1);
  const dcCrown = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 1.2), glassLightMat);
  dcCrown.position.set(0.1, 15.1, 0);
  dcCrown.rotation.y = 0.28;
  group.add(dcCrown);

  // Accompanying Donau City towers
  const towers: [number, number, number, number, number, boolean][] = [
    [-4.2, -1.6, 2.2, 8.2, 2.0, true],
    [3.8, 1.4, 2.0, 9.6, 1.8, false],
    [-2.4, 2.8, 2.4, 6.2, 2.0, true],
    [6.6, -2.1, 2.1, 7.5, 1.9, true],
    [-7.2, 1.2, 2.5, 5.4, 2.2, false],
  ];
  for (const [tx, tz, w, h, d, light] of towers) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), light ? glassLightMat : concreteMat);
    t.position.set(tx, h * 0.5, tz);
    t.castShadow = shadowEnabled;
    group.add(t);
  }
  return group;
}

/** Articulated composite 3D Horse (with optional wooden supply cart or golden imperial carriage) */
export function createHorseUnit(
  textures: ProceduralTextures,
  colorHex: number,
  options: { hasCart?: boolean; isImperialCarriage?: boolean; hasRider?: boolean } = {},
): { group: THREE.Group; legs: THREE.Mesh[] } {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdab248, roughness: 0.26, metalness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6f4d30, roughness: 0.88 });

  // Horse sub-group (facing +Z)
  const horse = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.95), coatMat);
  body.position.set(0, 0.68, 0);
  horse.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), coatMat);
  chest.position.set(0, 0.7, 0.44);
  horse.add(chest);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.28), coatMat);
  neck.position.set(0, 0.96, 0.48);
  neck.rotation.x = 0.48;
  horse.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.36), coatMat);
  head.position.set(0, 1.15, 0.66);
  head.rotation.x = 0.35;
  horse.add(head);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.12), maneMat);
  tail.position.set(0, 0.62, -0.52);
  tail.rotation.x = -0.3;
  horse.add(tail);

  const legGeo = new THREE.BoxGeometry(0.11, 0.56, 0.11);
  legGeo.translate(0, -0.28, 0); // pivot at hip/shoulder
  const legOffsets: [number, number, number][] = [
    [-0.15, 0.54, 0.34],
    [0.15, 0.54, 0.34],
    [-0.15, 0.54, -0.34],
    [0.15, 0.54, -0.34],
  ];
  const legs: THREE.Mesh[] = [];
  for (const [lx, ly, lz] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, coatMat);
    leg.position.set(lx, ly, lz);
    horse.add(leg);
    legs.push(leg);
  }

  if (options.hasRider) {
    const cloak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.19, 0.44, 8),
      new THREE.MeshStandardMaterial({ color: 0x8f2420, roughness: 0.8 }),
    );
    cloak.position.set(0, 1.06, -0.04);
    horse.add(cloak);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc2b8a3, metalness: 0.72, roughness: 0.32 }));
    helm.position.set(0, 1.34, -0.02);
    horse.add(helm);
  }

  group.add(horse);

  // Optional trailing wooden supply cart (medieval Gumpendorf/Penzing trade)
  if (options.hasCart) {
    horse.position.z = 0.8;
    const cart = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.42, 1.35), woodMat);
    cart.position.set(0, 0.54, -0.75);
    group.add(cart);
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.09, 10);
    wheelGeo.rotateZ(Math.PI * 0.5);
    for (const sx of [-0.48, 0.48]) {
      const w = new THREE.Mesh(wheelGeo, woodMat);
      w.position.set(sx, 0.32, -0.75);
      group.add(w);
    }
    group.add(makeContactShadow(textures, 0.8, 1.7, 0.32));
  } else if (options.isImperialCarriage) {
    // Golden Baroque Imperial Carriage linking Hofburg & Schönbrunn (1745)
    horse.position.z = 1.05;
    const coach = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 1.5), goldMat);
    coach.position.set(0, 0.86, -0.72);
    group.add(coach);
    const coachRoof = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.22, 1.56),
      new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.65 }),
    );
    coachRoof.position.set(0, 1.32, -0.72);
    group.add(coachRoof);
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.09, 12);
    wheelGeo.rotateZ(Math.PI * 0.5);
    for (const sx of [-0.52, 0.52]) {
      const wf = new THREE.Mesh(wheelGeo, goldMat);
      wf.position.set(sx, 0.34, -0.2);
      group.add(wf);
      const wr = new THREE.Mesh(wheelGeo, goldMat);
      wr.position.set(sx, 0.34, -1.22);
      group.add(wr);
    }
    group.add(makeContactShadow(textures, 0.9, 1.9, 0.36));
  } else {
    group.add(makeContactShadow(textures, 0.55, 0.85, 0.32));
  }

  return { group, legs };
}

/** Composite Danube riverboat (barge / modern excursion boat) */
export function createRiverBoat(isModern: boolean): THREE.Group {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: isModern ? 0xf2f4f6 : 0x6b472c,
    roughness: isModern ? 0.35 : 0.85,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: isModern ? 0xc0322b : 0xa07b50,
    roughness: 0.72,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.48, 0.95), hullMat);
  hull.position.y = 0.2;
  group.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.95, 4), hullMat);
  bow.rotation.z = -Math.PI * 0.5;
  bow.rotation.x = Math.PI * 0.25;
  bow.position.set(2.05, 0.2, 0);
  group.add(bow);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(isModern ? 2.1 : 1.1, isModern ? 0.62 : 0.42, 0.68),
    deckMat,
  );
  cabin.position.set(isModern ? -0.2 : -0.5, 0.62, 0);
  group.add(cabin);
  return group;
}

/** Iconic red-and-white Vienna tramcar gliding along the Ringstraße / Schönbrunn road */
export function createViennaTram(): THREE.Group {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xbf2c28, roughness: 0.38, metalness: 0.15 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x263540, roughness: 0.18, metalness: 0.6 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 2.35), redMat);
  lower.position.y = 0.34;
  group.add(lower);
  const winBand = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 2.28), glassMat);
  winBand.position.y = 0.72;
  group.add(winBand);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 2.38), whiteMat);
  roof.position.y = 0.98;
  group.add(roof);
  return group;
}

export interface HeroCarriage {
  group: THREE.Group;
  legs: THREE.Mesh[];
  wheels: THREE.Object3D[];
}

/**
 * Detailed hero Viennese Fiaker / Imperial Carriage pulled by two articulated horses.
 * Designed for both street-level chase and inside-coach driver perspective (+Z forward).
 */
export function createHeroCarriage(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): HeroCarriage {
  const group = new THREE.Group();
  const lacqueredCoachMat = new THREE.MeshPhysicalMaterial({
    color: 0x202731,
    roughness: 0.32,
    metalness: 0.25,
    clearcoat: 0.85,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd8b154,
    roughness: 0.26,
    metalness: 0.86,
  });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.85 });
  const wheelWoodMat = new THREE.MeshStandardMaterial({ color: 0x5d3d22, roughness: 0.76 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x456075,
    roughness: 0.15,
    metalness: 0.4,
    transparent: true,
    opacity: 0.65,
  });

  const legs: THREE.Mesh[] = [];
  const wheels: THREE.Object3D[] = [];

  // Two matched Viennese carriage horses side by side ahead (+Z)
  const horseColors = [0x4c2d19, 0x362013];
  const horseOffsets = [-0.26, 0.26];
  for (let i = 0; i < 2; i++) {
    const h = createHorseUnit(textures, horseColors[i], {});
    h.group.scale.setScalar(0.84);
    h.group.position.set(horseOffsets[i], 0, 1.05);
    // Remove extra individual shadow disc under each horse; hero unit has one unified shadow
    const maybeShadow = h.group.children[h.group.children.length - 1];
    if (maybeShadow instanceof THREE.Mesh) h.group.remove(maybeShadow);
    group.add(h.group);
    legs.push(...h.legs);

    // Shaft / harness pole connecting horse back to carriage front axle
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.15), wheelWoodMat);
    shaft.position.set(horseOffsets[i] * 0.8, 0.56, 0.52);
    group.add(shaft);
  }

  // Carriage cabin (lower hull, passenger window frame, arched roof, gilded trim)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 1.25), lacqueredCoachMat);
  hull.position.set(0, 0.66, -0.58);
  hull.castShadow = shadowEnabled;
  group.add(hull);

  const goldBelt = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.09, 1.28), goldMat);
  goldBelt.position.set(0, 0.91, -0.58);
  group.add(goldBelt);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.95), glassMat);
  cabin.position.set(0, 1.14, -0.68);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 1.08), leatherMat);
  roof.position.set(0, 1.38, -0.68);
  roof.castShadow = shadowEnabled;
  group.add(roof);

  // Coachman bench & figure in top hat at front of carriage
  const boxSeat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.34), leatherMat);
  boxSeat.position.set(0, 0.98, 0.05);
  group.add(boxSeat);

  const driverCoat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.36, 8), lacqueredCoachMat);
  driverCoat.position.set(0, 1.25, 0.06);
  group.add(driverCoat);

  const driverHat = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 8), leatherMat);
  driverHat.position.set(0, 1.50, 0.06);
  group.add(driverHat);

  // Pair of warm brass carriage lanterns on front flanks
  for (const sx of [-0.48, 0.48]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), lampGlowMat);
    lamp.position.set(sx, 1.08, 0.04);
    group.add(lamp);
  }

  // Four spoked carriage wheels (front smaller, rear larger) centered at axles for smooth rotation
  const wheelSpecs: [number, number, number, number][] = [
    [-0.52, 0.26, 0.04, 0.26],
    [0.52, 0.26, 0.04, 0.26],
    [-0.54, 0.34, -0.95, 0.34],
    [0.54, 0.34, -0.95, 0.34],
  ];
  for (const [wx, wy, wz, radius] of wheelSpecs) {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(wx, wy, wz);
    const rimGeo = new THREE.TorusGeometry(radius, 0.036, 8, 16);
    rimGeo.rotateY(Math.PI * 0.5);
    const rim = new THREE.Mesh(rimGeo, wheelWoodMat);
    wheelPivot.add(rim);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), goldMat);
    hub.rotation.z = Math.PI * 0.5;
    wheelPivot.add(hub);

    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, radius * 1.9, 0.03), goldMat);
      spoke.rotation.x = (s * Math.PI) / 3;
      wheelPivot.add(spoke);
    }

    group.add(wheelPivot);
    wheels.push(wheelPivot);
  }

  group.add(makeContactShadow(textures, 0.9, 2.2, 0.42));
  return { group, legs, wheels };
}

export interface HeroHorseRider {
  group: THREE.Group;
  legs: THREE.Mesh[];
}

/**
 * Detailed composite 100 CE Roman Mounted Horse & Centurion Rider (+Z forward).
 */
export function createHeroHorseRider(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): HeroHorseRider {
  const group = new THREE.Group();
  const unit = createHorseUnit(textures, 0x6f4324, { hasRider: true });
  // Remove individual sub-shadow so we attach a clean hero contact shadow below
  const subShadow = unit.group.children[unit.group.children.length - 1];
  if (subShadow instanceof THREE.Mesh) unit.group.remove(subShadow);
  unit.group.scale.setScalar(1.12);
  group.add(unit.group);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd8b154,
    roughness: 0.28,
    metalness: 0.86,
  });
  const crestMat = new THREE.MeshStandardMaterial({ color: 0xa62620, roughness: 0.72 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x8d241c, roughness: 0.78 });

  // Crimson cavalry saddlecloth + Roman shield on left flank + helmet crest
  const saddleCloth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.56), clothMat);
  saddleCloth.position.set(0, 0.94, -0.04);
  saddleCloth.castShadow = shadowEnabled;
  group.add(saddleCloth);

  const phalera = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), brassMat);
  phalera.rotation.x = Math.PI * 0.5;
  phalera.position.set(0, 0.78, 0.58);
  group.add(phalera);

  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.34), crestMat);
  shield.position.set(-0.34, 1.12, 0.02);
  shield.rotation.y = 0.12;
  group.add(shield);

  const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), brassMat);
  shieldBoss.position.set(-0.38, 1.12, 0.02);
  group.add(shieldBoss);

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.28), crestMat);
  crest.position.set(0, 1.62, -0.03);
  group.add(crest);

  group.add(makeContactShadow(textures, 0.65, 1.05, 0.42));
  return { group, legs: unit.legs };
}

export interface HeroTram {
  group: THREE.Group;
  wheels: THREE.Object3D[];
}

/**
 * Detailed composite 1870–1910 Viennese Ringstraße Streetcar / Tram (+Z forward).
 */
export function createHeroTram(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): HeroTram {
  const group = new THREE.Group();
  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xb92b24,
    roughness: 0.34,
    metalness: 0.18,
    clearcoat: 0.7,
  });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.75 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x3a566a,
    roughness: 0.14,
    metalness: 0.45,
    transparent: true,
    opacity: 0.68,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdab254, roughness: 0.28, metalness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x262a2f, roughness: 0.55, metalness: 0.75 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });

  // Lower crimson apron & bumper frame
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.46, 2.58), redMat);
  lowerHull.position.set(0, 0.43, 0);
  lowerHull.castShadow = shadowEnabled;
  group.add(lowerHull);

  const creamBelt = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.08, 2.6), creamMat);
  creamBelt.position.set(0, 0.67, 0);
  group.add(creamBelt);

  // Glazed passenger cabin
  const glassBay = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.46, 2.42), glassMat);
  glassBay.position.set(0, 0.94, 0);
  group.add(glassBay);

  // Cream window pilasters along sides
  for (const pz of [-0.92, -0.32, 0.32, 0.92]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.46, 0.09), creamMat);
    pillar.position.set(0, 0.94, pz);
    group.add(pillar);
  }

  // Arched cream ceiling + dark clerestory roof + rooftop bow collector pantograph
  const lowerRoof = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 2.62), creamMat);
  lowerRoof.position.set(0, 1.22, 0);
  lowerRoof.castShadow = shadowEnabled;
  group.add(lowerRoof);

  const clerestory = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.13, 1.92), roofMat);
  clerestory.position.set(0, 1.33, 0);
  group.add(clerestory);

  const pantoBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.42), steelMat);
  pantoBase.position.set(0, 1.43, -0.1);
  group.add(pantoBase);
  const pantoBow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.06), brassMat);
  pantoBow.position.set(0, 1.66, -0.12);
  group.add(pantoBow);
  const pantoArmL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.04), steelMat);
  pantoArmL.position.set(-0.1, 1.54, -0.11);
  group.add(pantoArmL);
  const pantoArmR = pantoArmL.clone();
  pantoArmR.position.x = 0.1;
  group.add(pantoArmR);

  // Brass headlamp & cowcatcher apron
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 10), lampGlowMat);
  lamp.rotation.x = Math.PI * 0.5;
  lamp.position.set(0, 0.54, 1.32);
  group.add(lamp);

  const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.08), woodMat);
  dashTrim.position.set(0, 0.72, 1.27);
  group.add(dashTrim);

  // Four spinning steel flanged bogie wheels
  const wheels: THREE.Object3D[] = [];
  const bogieCoords: [number, number, number][] = [
    [-0.44, 0.2, 0.78],
    [0.44, 0.2, 0.78],
    [-0.44, 0.2, -0.78],
    [0.44, 0.2, -0.78],
  ];
  for (const [wx, wy, wz] of bogieCoords) {
    const wGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12);
    wGeo.rotateZ(Math.PI * 0.5);
    const w = new THREE.Mesh(wGeo, steelMat);
    w.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.1, 8).rotateZ(Math.PI * 0.5),
      brassMat,
    );
    w.add(hub);
    group.add(w);
    wheels.push(w);
  }

  group.add(makeContactShadow(textures, 0.78, 1.65, 0.42));
  return { group, wheels };
}

export interface HeroCar {
  group: THREE.Group;
  wheels: THREE.Object3D[];
}

/**
 * Detailed composite 3D Modern Electric Car (EV) cruiser for Today (2026).
 * Sculpted metallic alpine-teal silhouette, panoramic glass canopy, and glowing LED lightbars (+Z forward).
 */
export function createHeroCar(
  textures: ProceduralTextures,
  shadowEnabled: boolean,
): HeroCar {
  const group = new THREE.Group();

  const bodyPaintMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d687d,
    roughness: 0.2,
    metalness: 0.52,
    clearcoat: 0.96,
  });
  const aeroTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1d232b,
    roughness: 0.55,
    metalness: 0.35,
  });
  const silverRimMat = new THREE.MeshStandardMaterial({
    color: 0xd9e1e8,
    roughness: 0.2,
    metalness: 0.88,
  });
  const cabinGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2e3d,
    roughness: 0.1,
    metalness: 0.5,
    clearcoat: 0.95,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.88 });
  const ledFrontMat = new THREE.MeshBasicMaterial({ color: 0xd8f8ff });
  const ledRearMat = new THREE.MeshBasicMaterial({ color: 0xff463a });
  const copperAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd8a84e,
    roughness: 0.26,
    metalness: 0.86,
  });

  // Low battery-skate chassis & smooth sculpted hood
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.33, 2.22), bodyPaintMat);
  chassis.position.set(0, 0.35, 0);
  chassis.castShadow = shadowEnabled;
  group.add(chassis);

  const batterySkirt = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 2.18), aeroTrimMat);
  batterySkirt.position.set(0, 0.18, 0);
  group.add(batterySkirt);

  // Fastback panoramic glass canopy
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.32, 1.32), cabinGlassMat);
  cabin.position.set(0, 0.65, -0.14);
  cabin.castShadow = shadowEnabled;
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 1.04), cabinGlassMat);
  roof.position.set(0, 0.83, -0.18);
  group.add(roof);

  // Smooth closed EV aero nose cone (no combustion grille or tailpipes) + front LED lightbar
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.12), bodyPaintMat);
  nose.position.set(0, 0.37, 1.08);
  group.add(nose);

  const frontLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.045, 0.05), ledFrontMat);
  frontLedBar.position.set(0, 0.44, 1.13);
  group.add(frontLedBar);

  const rearLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.05), ledRearMat);
  rearLedBar.position.set(0, 0.43, -1.12);
  group.add(rearLedBar);

  const chargeBadge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.12), copperAccentMat);
  chargeBadge.position.set(0.49, 0.4, 0.56);
  group.add(chargeBadge);

  // Four spinning aero-blade EV wheels
  const wheels: THREE.Mesh[] = [];
  const wheelCoords: [number, number, number][] = [
    [-0.49, 0.22, 0.7],
    [0.49, 0.22, 0.7],
    [-0.49, 0.22, -0.7],
    [0.49, 0.22, -0.7],
  ];
  for (const [wx, wy, wz] of wheelCoords) {
    const tireGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16);
    tireGeo.rotateZ(Math.PI * 0.5);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.15, 10).rotateZ(Math.PI * 0.5),
      silverRimMat,
    );
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.035), aeroTrimMat);
    tire.add(hub, spoke);
    group.add(tire);
    wheels.push(tire);
  }

  group.add(makeContactShadow(textures, 0.74, 1.48, 0.42));
  return { group, wheels };
}

