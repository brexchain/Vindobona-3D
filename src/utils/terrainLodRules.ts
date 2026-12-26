export type TerrainLodId = 'street' | 'district' | 'basin';

export interface TerrainLodTier {
  id: TerrainLodId;
  label: string;
  shortLabel: string;
  segments: number;
  minDistance: number;
  triangleCount: number;
  wireOpacity: number;
  description: string;
}

/**
 * Three automatic zoom-calibrated triangle mesh tiers for the 3D Vienna Basin diorama.
 * Distances match Three.js OrbitControls range [8m street zoom .. 520m full basin overview].
 */
export const TERRAIN_LOD_TIERS: readonly TerrainLodTier[] = [
  {
    id: 'street',
    label: 'High Detail Triangle Mesh',
    shortLabel: 'Street Mesh',
    segments: 160,
    minDistance: 0,
    triangleCount: 160 * 160 * 2,
    wireOpacity: 0.14,
    description: 'Fine 160×160 triangular surface capturing Roman ditches, river embankments, and Schönbrunn terraces.',
  },
  {
    id: 'district',
    label: 'District Triangle Mesh',
    shortLabel: 'District Mesh',
    segments: 88,
    minDistance: 48,
    triangleCount: 88 * 88 * 2,
    wireOpacity: 0.2,
    description: 'Balanced 88×88 mesh framing the Inner City, surrounding suburbs, and Danube arms.',
  },
  {
    id: 'basin',
    label: 'Basin Overview Triangle Mesh',
    shortLabel: 'Basin Mesh',
    segments: 44,
    minDistance: 135,
    triangleCount: 44 * 44 * 2,
    wireOpacity: 0.26,
    description: 'Lightweight 44×44 geometric elevation mesh across the full Wienerwald ridges and Vienna Basin.',
  },
];

/**
 * Selects the active triangle-mesh LOD tier automatically from camera distance.
 */
export function getTerrainLodForDistance(cameraDistance: number): TerrainLodTier {
  const safeDist = Math.max(0, Number.isFinite(cameraDistance) ? cameraDistance : 0);
  let matched = TERRAIN_LOD_TIERS[0];
  for (const tier of TERRAIN_LOD_TIERS) {
    if (safeDist >= tier.minDistance) {
      matched = tier;
    }
  }
  return matched;
}

export function formatTriangleCount(triangles: number): string {
  if (triangles >= 1000) {
    return `${(triangles / 1000).toFixed(triangles % 1000 === 0 ? 0 : 1)}k tris`;
  }
  return `${triangles} tris`;
}
