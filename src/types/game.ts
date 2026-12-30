export type CharacterType = 'bubu' | 'dudu';

export type GameMode = 'free_roam' | 'missions';

export type VehicleType = 'car' | 'boat' | 'plane';

export type ZoneId =
  | 'sakura_meadow'
  | 'coastal_highway'
  | 'emerald_lake'
  | 'mountain_skyway';

export interface PlayerProfile {
  id: string;
  display_name: string;
  character_choice: CharacterType;
  hearts: number;
  stars: number;
  coins: number;
  distance_driven: number;
  distance_boated: number;
  distance_flown: number;
  unlocked_places: string[];
}

export interface MissionProgressRecord {
  mission_id: string;
  completions: number;
  best_time_sec: number | null;
}

export interface PlayerState {
  id: string;
  name: string;
  character: CharacterType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // angle in radians
  vehicleId: string | null;
  seat: 'driver' | 'passenger' | null;
  emote: string | null;
  emoteUntil: number;
  chatBubble: string | null;
  chatBubbleUntil: number;
  isSpeaking: boolean;
}

export interface VehicleState {
  id: string;
  type: VehicleType;
  name: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  altitude: number; // 0 for car/boat, >0 for plane in flight
  driverId: string | null;
  passengerId: string | null;
  color: string;
}

export interface CollectibleItem {
  id: string;
  kind: 'strawberry' | 'boba' | 'flower' | 'lantern' | 'ring' | 'shell' | 'parcel' | 'heart_pad';
  x: number;
  y: number;
  collected: boolean;
  label?: string;
}

export interface MissionDefinition {
  id: string;
  title: string;
  subtitle: string;
  zone: ZoneId;
  recommendedVehicle: VehicleType | 'foot';
  rewardStars: number;
  rewardCoins: number;
  targetCount: number;
  description: string;
}

export interface ActiveMissionState {
  missionId: string;
  startedAt: number;
  progress: number;
  target: number;
  completed: boolean;
  items: CollectibleItem[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  character: CharacterType;
  text: string;
  sticker?: string;
  timestamp: number;
}
