import * as THREE from 'three';

export interface ProceduralTextures {
  terrainBump: THREE.CanvasTexture;
  masonryColor: THREE.CanvasTexture;
  masonryBump: THREE.CanvasTexture;
  schonbrunnFacade: THREE.CanvasTexture;
  stephensRoof: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random for consistent textures */
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const rand = seeded(1745);

  // 1. Subtle terrain micro-relief bump map
  const [tbCanvas, tbCtx] = makeCanvas(256, 256);
  tbCtx.fillStyle = '#808080';
  tbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 3.5;
    const v = Math.floor(105 + rand() * 50);
    tbCtx.fillStyle = `rgb(${v},${v},${v})`;
    tbCtx.beginPath();
    tbCtx.arc(x, y, r, 0, Math.PI * 2);
    tbCtx.fill();
  }
  const terrainBump = finalizeTexture(tbCanvas, false, maxAnisotropy, 18, 18);

  // 2. Roman / Medieval limestone masonry color + bump
  const [mcCanvas, mcCtx] = makeCanvas(256, 128);
  const [mbCanvas, mbCtx] = makeCanvas(256, 128);
  mcCtx.fillStyle = '#d3cbb8';
  mcCtx.fillRect(0, 0, 256, 128);
  mbCtx.fillStyle = '#505050';
  mbCtx.fillRect(0, 0, 256, 128);

  const rows = 8;
  const rowH = 128 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 6;
    const colW = 256 / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const tone = 198 + Math.floor((rand() - 0.5) * 28);
      mcCtx.fillStyle = `rgb(${tone},${tone - 9},${tone - 22})`;
      mcCtx.fillRect(bx + 1.5, by + 1.5, colW - 3, rowH - 3);
      const bv = 165 + Math.floor((rand() - 0.5) * 35);
      mbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      mbCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
    }
  }
  const masonryColor = finalizeTexture(mcCanvas, true, maxAnisotropy, 4, 1);
  const masonryBump = finalizeTexture(mbCanvas, false, maxAnisotropy, 4, 1);

  // 3. Schloss Schönbrunn authentic yellow Baroque facade with arched windows & pilasters
  const [sfCanvas, sfCtx] = makeCanvas(512, 256);
  // Warm Habsburgergelb base
  sfCtx.fillStyle = '#e5c158';
  sfCtx.fillRect(0, 0, 512, 256);
  // Pale cream ground rustication band
  sfCtx.fillStyle = '#d9b54e';
  sfCtx.fillRect(0, 172, 512, 84);
  for (let y = 178; y < 256; y += 14) {
    sfCtx.fillStyle = 'rgba(120, 90, 28, 0.22)';
    sfCtx.fillRect(0, y, 512, 2);
  }
  // White cornice bands
  sfCtx.fillStyle = '#f2ece0';
  sfCtx.fillRect(0, 0, 512, 16);
  sfCtx.fillRect(0, 164, 512, 10);
  sfCtx.fillRect(0, 244, 512, 12);

  // Repeating Baroque bays (12 bays across)
  const bays = 12;
  const bayW = 512 / bays;
  for (let i = 0; i < bays; i++) {
    const cx = i * bayW + bayW * 0.5;
    // White pilaster divider
    sfCtx.fillStyle = 'rgba(242, 236, 224, 0.85)';
    sfCtx.fillRect(i * bayW - 3, 16, 6, 148);
    // Upper tall piano nobile arched window
    sfCtx.fillStyle = '#2d3b46';
    sfCtx.fillRect(cx - 8.5, 42, 17, 52);
    sfCtx.beginPath();
    sfCtx.arc(cx, 42, 8.5, Math.PI, 0);
    sfCtx.fill();
    // White window mullions & pediment
    sfCtx.strokeStyle = '#f2ece0';
    sfCtx.lineWidth = 2;
    sfCtx.strokeRect(cx - 9, 42, 18, 52);
    sfCtx.fillStyle = '#f2ece0';
    sfCtx.fillRect(cx - 11, 28, 22, 5);
    // Mezzanine upper square window
    sfCtx.fillStyle = '#2b3944';
    sfCtx.fillRect(cx - 7, 118, 14, 26);
    sfCtx.strokeStyle = '#f2ece0';
    sfCtx.strokeRect(cx - 7, 118, 14, 26);
    // Ground floor arched bay
    sfCtx.fillStyle = '#33404a';
    sfCtx.fillRect(cx - 8.5, 198, 17, 36);
    sfCtx.beginPath();
    sfCtx.arc(cx, 198, 8.5, Math.PI, 0);
    sfCtx.fill();
    sfCtx.strokeStyle = '#f2ece0';
    sfCtx.strokeRect(cx - 8.5, 198, 17, 36);
  }
  const schonbrunnFacade = finalizeTexture(sfCanvas, true, maxAnisotropy, 1, 1);

  // 4. St. Stephen's glazed diamond-chevron roof tiles
  const [srCanvas, srCtx] = makeCanvas(256, 256);
  srCtx.fillStyle = '#486049';
  srCtx.fillRect(0, 0, 256, 256);
  const step = 32;
  const palette = ['#2d4a3a', '#d7c89a', '#8c3f2c', '#e6dfc7', '#35483a'];
  for (let y = -step; y < 256 + step; y += step) {
    for (let x = -step; x < 256 + step; x += step) {
      const idx = Math.abs(Math.floor(x / step) + Math.floor(y / step)) % palette.length;
      srCtx.fillStyle = palette[idx];
      srCtx.beginPath();
      srCtx.moveTo(x + step * 0.5, y);
      srCtx.lineTo(x + step, y + step * 0.5);
      srCtx.lineTo(x + step * 0.5, y + step);
      srCtx.lineTo(x, y + step * 0.5);
      srCtx.closePath();
      srCtx.fill();
      srCtx.strokeStyle = 'rgba(20,25,20,0.28)';
      srCtx.lineWidth = 1.5;
      srCtx.stroke();
    }
  }
  const stephensRoof = finalizeTexture(srCanvas, true, maxAnisotropy, 2, 2);

  // 5. Danube flowing water wave bump map
  const [wbCanvas, wbCtx] = makeCanvas(256, 256);
  wbCtx.fillStyle = '#7e7e7e';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const w =
        Math.sin(x * 0.14 + Math.sin(y * 0.08) * 1.6) * 0.45 +
        Math.sin(y * 0.18 - x * 0.05) * 0.35 +
        Math.cos((x + y) * 0.24) * 0.2;
      const v = Math.floor(128 + w * 48);
      wbCtx.fillStyle = `rgb(${v},${v},${v})`;
      wbCtx.fillRect(x, y, 2, 2);
    }
  }
  const waterBump = finalizeTexture(wbCanvas, false, maxAnisotropy, 12, 4);

  // 6. Soft radial contact shadow disc for grounding actors/monuments
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const grad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(18, 22, 26, 0.48)');
  grad.addColorStop(0.55, 'rgba(18, 22, 26, 0.20)');
  grad.addColorStop(1, 'rgba(18, 22, 26, 0.0)');
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCanvas);
  contactShadow.colorSpace = THREE.NoColorSpace;
  contactShadow.needsUpdate = true;

  return {
    terrainBump,
    masonryColor,
    masonryBump,
    schonbrunnFacade,
    stephensRoof,
    waterBump,
    contactShadow,
    dispose: () => {
      terrainBump.dispose();
      masonryColor.dispose();
      masonryBump.dispose();
      schonbrunnFacade.dispose();
      stephensRoof.dispose();
      waterBump.dispose();
      contactShadow.dispose();
    },
  };
}
