import type { ActiveMissionState, CollectibleItem } from '../types/game';
import { MISSIONS } from './worldData';

export function createMissionState(missionId: string): ActiveMissionState {
  const def = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
  let items: CollectibleItem[] = [];

  if (missionId === 'picnic_basket') {
    items = [
      { id: 'p1', kind: 'strawberry', x: 420, y: 460, collected: false, label: 'Strawberry' },
      { id: 'p2', kind: 'boba', x: 860, y: 560, collected: false, label: 'Boba Tea' },
      { id: 'p3', kind: 'flower', x: 1120, y: 420, collected: false, label: 'Sakura' },
      { id: 'p4', kind: 'strawberry', x: 520, y: 840, collected: false, label: 'Strawberry' },
      { id: 'p5', kind: 'boba', x: 1020, y: 880, collected: false, label: 'Boba Tea' },
      { id: 'p6', kind: 'flower', x: 1340, y: 660, collected: false, label: 'Sakura' },
    ];
  } else if (missionId === 'sunset_drive') {
    items = [
      { id: 'd1', kind: 'ring', x: 760, y: 1180, collected: false, label: 'Highway Start' },
      { id: 'd2', kind: 'ring', x: 420, y: 1520, collected: false, label: 'Palm Curve' },
      { id: 'd3', kind: 'ring', x: 460, y: 1920, collected: false, label: 'Ocean View' },
      { id: 'd4', kind: 'ring', x: 1050, y: 1980, collected: false, label: 'Sunset Strip' },
      { id: 'd5', kind: 'ring', x: 1520, y: 1980, collected: false, label: 'Lighthouse Finish' },
    ];
  } else if (missionId === 'lantern_lake') {
    items = [
      { id: 'l1', kind: 'lantern', x: 2220, y: 1700, collected: false, label: 'Lantern 1' },
      { id: 'l2', kind: 'lantern', x: 2560, y: 1560, collected: false, label: 'Lantern 2' },
      { id: 'l3', kind: 'lantern', x: 3040, y: 1680, collected: false, label: 'Lantern 3' },
      { id: 'l4', kind: 'lantern', x: 3180, y: 2080, collected: false, label: 'Lantern 4' },
      { id: 'l5', kind: 'lantern', x: 2820, y: 2280, collected: false, label: 'Lantern 5' },
      { id: 'l6', kind: 'lantern', x: 2320, y: 2180, collected: false, label: 'Lantern 6' },
    ];
  } else if (missionId === 'sky_delivery') {
    items = [
      { id: 's1', kind: 'ring', x: 2450, y: 820, collected: false, label: 'Takeoff Ring' },
      { id: 's2', kind: 'ring', x: 2880, y: 650, collected: false, label: 'Cloud Gate' },
      { id: 's3', kind: 'ring', x: 3200, y: 420, collected: false, label: 'Peak Ring' },
      { id: 's4', kind: 'ring', x: 2680, y: 310, collected: false, label: 'Starry Arch' },
      { id: 's5', kind: 'ring', x: 1950, y: 420, collected: false, label: 'Meadow Flyover' },
      { id: 's6', kind: 'ring', x: 1300, y: 650, collected: false, label: 'Sakura Sky' },
    ];
  }

  return {
    missionId: def.id,
    startedAt: Date.now(),
    progress: 0,
    target: items.length,
    completed: false,
    items,
  };
}
