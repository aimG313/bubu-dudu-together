import type { MissionDefinition, VehicleState, ZoneId } from '../types/game';

export const WORLD_WIDTH = 3600;
export const WORLD_HEIGHT = 2600;

export interface ZoneInfo {
  id: ZoneId;
  name: string;
  subtitle: string;
  color: string;
  bounds: { x: number; y: number; w: number; h: number };
}

export const ZONES: ZoneInfo[] = [
  {
    id: 'sakura_meadow',
    name: 'Sakura Meadow',
    subtitle: 'Cozy cottage, cherry blossoms & picnic hill',
    color: '#fda4af',
    bounds: { x: 0, y: 0, w: 1800, h: 1300 },
  },
  {
    id: 'mountain_skyway',
    name: 'Mountain Skyway',
    subtitle: 'Airstrip, starry overlook & drifting clouds',
    color: '#93c5fd',
    bounds: { x: 1800, y: 0, w: 1800, h: 1300 },
  },
  {
    id: 'coastal_highway',
    name: 'Sunset Coast',
    subtitle: 'Long-drive highway, golden beach & lighthouse',
    color: '#fdba74',
    bounds: { x: 0, y: 1300, w: 1800, h: 1300 },
  },
  {
    id: 'emerald_lake',
    name: 'Emerald Lake',
    subtitle: 'Boat dock, whispering island & sky lanterns',
    color: '#6ee7b7',
    bounds: { x: 1800, y: 1300, w: 1800, h: 1300 },
  },
];

export function getZoneAt(x: number, y: number): ZoneInfo {
  if (x < 1800 && y < 1300) return ZONES[0];
  if (x >= 1800 && y < 1300) return ZONES[1];
  if (x < 1800 && y >= 1300) return ZONES[2];
  return ZONES[3];
}

// Road segments for the Long Drive highway
export const ROAD_POINTS: Array<{ x: number; y: number }> = [
  { x: 760, y: 760 },
  { x: 760, y: 1200 },
  { x: 420, y: 1500 },
  { x: 420, y: 1920 },
  { x: 1050, y: 1980 },
  { x: 1520, y: 1980 },
  { x: 1850, y: 1760 },
  { x: 1850, y: 1100 },
  { x: 2150, y: 880 },
];

export function isOnRoad(x: number, y: number): boolean {
  const roadHalfWidth = 58;
  for (let i = 0; i < ROAD_POINTS.length - 1; i++) {
    const a = ROAD_POINTS[i];
    const b = ROAD_POINTS[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) continue;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lenSq));
    const px = a.x + t * dx;
    const py = a.y + t * dy;
    if (Math.hypot(x - px, y - py) <= roadHalfWidth) {
      return true;
    }
  }
  return false;
}

// Water areas: Heart pond, Sunset Ocean (bottom-left), Emerald Lake (bottom-right)
export function isWater(x: number, y: number): boolean {
  // Sunset Ocean
  if (x < 1850 && y > 2260) return true;

  // Emerald Lake (with Love Island carved out in the middle)
  const lakeCx = 2700;
  const lakeCy = 1950;
  const normLake =
    ((x - lakeCx) * (x - lakeCx)) / (720 * 720) +
    ((y - lakeCy) * (y - lakeCy)) / (460 * 460);
  if (normLake <= 1) {
    // Love Island in center
    const islandDist = Math.hypot(x - 2700, y - 1950);
    if (islandDist < 175) return false;
    return true;
  }

  // Heart pond in Sakura Meadow
  if (Math.hypot(x - 980, y - 420) < 95) return true;

  return false;
}

export function createInitialVehicles(): VehicleState[] {
  return [
    {
      id: 'car-1',
      type: 'car',
      name: 'Bubu Roadster',
      x: 760,
      y: 780,
      angle: Math.PI / 2,
      speed: 0,
      altitude: 0,
      driverId: null,
      passengerId: null,
      color: '#fb7185',
    },
    {
      id: 'boat-1',
      type: 'boat',
      name: 'Swan Love Boat',
      x: 2040,
      y: 1810,
      angle: 0,
      speed: 0,
      altitude: 0,
      driverId: null,
      passengerId: null,
      color: '#ffffff',
    },
    {
      id: 'plane-1',
      type: 'plane',
      name: 'Sky Bear Plane',
      x: 2140,
      y: 820,
      angle: 0,
      speed: 0,
      altitude: 0,
      driverId: null,
      passengerId: null,
      color: '#38bdf8',
    },
  ];
}

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'picnic_basket',
    title: 'Boba & Strawberry Picnic',
    subtitle: 'Sakura Meadow',
    zone: 'sakura_meadow',
    recommendedVehicle: 'foot',
    rewardStars: 3,
    rewardCoins: 30,
    targetCount: 6,
    description:
      'Gather 6 sweet strawberries, boba teas, and sakura flowers around Sakura Meadow together!',
  },
  {
    id: 'sunset_drive',
    title: 'Sunset Coastal Road Trip',
    subtitle: 'Long Drive Together',
    zone: 'coastal_highway',
    recommendedVehicle: 'car',
    rewardStars: 4,
    rewardCoins: 45,
    targetCount: 5,
    description:
      'Hop into the Bubu Roadster together and cruise through all 5 highway checkpoints to the Lighthouse!',
  },
  {
    id: 'lantern_lake',
    title: 'Lantern Lake Boat Ride',
    subtitle: 'Emerald Lake',
    zone: 'emerald_lake',
    recommendedVehicle: 'boat',
    rewardStars: 4,
    rewardCoins: 50,
    targetCount: 6,
    description:
      'Sail the Swan Love Boat across Emerald Lake to light 6 floating sky-lanterns around Love Island!',
  },
  {
    id: 'sky_delivery',
    title: 'Cloud-9 Plane Journey',
    subtitle: 'Mountain Skyway',
    zone: 'mountain_skyway',
    recommendedVehicle: 'plane',
    rewardStars: 5,
    rewardCoins: 65,
    targetCount: 6,
    description:
      'Take off in the Sky Bear Plane together and fly through 6 golden sky-rings above the clouds!',
  },
];

// Decorative scenery trees & landmarks generated deterministically
export interface SceneryItem {
  kind: 'sakura_tree' | 'palm_tree' | 'pine_tree' | 'cottage' | 'lighthouse' | 'picnic' | 'balloon';
  x: number;
  y: number;
  scale: number;
}

export function createScenery(): SceneryItem[] {
  const items: SceneryItem[] = [
    { kind: 'cottage', x: 560, y: 540, scale: 1 },
    { kind: 'picnic', x: 640, y: 650, scale: 1 },
    { kind: 'lighthouse', x: 1560, y: 2120, scale: 1 },
    { kind: 'balloon', x: 2450, y: 420, scale: 1 },
    { kind: 'balloon', x: 3150, y: 680, scale: 0.9 },
  ];

  // Sakura trees
  const sakuraCoords = [
    [280, 320], [420, 260], [820, 240], [1180, 320], [1420, 520],
    [320, 820], [500, 980], [1120, 860], [1360, 1020], [1600, 360],
  ];
  for (const [x, y] of sakuraCoords) {
    items.push({ kind: 'sakura_tree', x, y, scale: 0.9 + ((x % 3) * 0.1) });
  }

  // Palm trees along the beach
  const palmCoords = [
    [180, 2120], [420, 2160], [690, 2140], [950, 2170], [1230, 2140], [1420, 2160],
  ];
  for (const [x, y] of palmCoords) {
    items.push({ kind: 'palm_tree', x, y, scale: 1 });
  }

  // Pine trees in Mountain Skyway
  const pineCoords = [
    [1980, 280], [2200, 340], [2680, 240], [2950, 320], [3260, 360],
    [3380, 620], [3120, 960], [2780, 1040],
  ];
  for (const [x, y] of pineCoords) {
    items.push({ kind: 'pine_tree', x, y, scale: 1 });
  }

  return items;
}
