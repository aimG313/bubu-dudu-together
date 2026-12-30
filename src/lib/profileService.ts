import { supabase, isSupabaseConfigured } from './supabase';
import type { CharacterType, MissionProgressRecord, PlayerProfile } from '../types/game';

const LOCAL_PROFILE_KEY = 'bubu_dudu_local_profile_v1';
const LOCAL_MISSIONS_KEY = 'bubu_dudu_local_missions_v1';

export function createDefaultProfile(
  id: string,
  displayName = 'Bubu',
  character: CharacterType = 'bubu'
): PlayerProfile {
  return {
    id,
    display_name: displayName,
    character_choice: character,
    hearts: 5,
    stars: 0,
    coins: 20,
    distance_driven: 0,
    distance_boated: 0,
    distance_flown: 0,
    unlocked_places: ['sakura_meadow'],
  };
}

export async function loadOrCreateProfile(
  userId: string,
  displayName: string,
  character: CharacterType
): Promise<PlayerProfile> {
  if (isSupabaseConfigured && supabase && !userId.startsWith('guest-')) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      return data as PlayerProfile;
    }

    const fresh = createDefaultProfile(userId, displayName, character);
    const { data: inserted, error: insertErr } = await supabase
      .from('profiles')
      .upsert(fresh)
      .select('*')
      .single();

    if (!insertErr && inserted) {
      return inserted as PlayerProfile;
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlayerProfile;
      return {
        ...parsed,
        display_name: displayName || parsed.display_name,
        character_choice: character || parsed.character_choice,
      };
    }
  } catch {
    // ignore storage errors
  }

  const fallback = createDefaultProfile(userId, displayName, character);
  saveLocalProfile(fallback);
  return fallback;
}

export function saveLocalProfile(profile: PlayerProfile) {
  try {
    localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export async function saveProfileProgress(profile: PlayerProfile): Promise<void> {
  saveLocalProfile(profile);
  if (isSupabaseConfigured && supabase && !profile.id.startsWith('guest-')) {
    await supabase
      .from('profiles')
      .update({
        display_name: profile.display_name,
        character_choice: profile.character_choice,
        hearts: profile.hearts,
        stars: profile.stars,
        coins: profile.coins,
        distance_driven: Math.round(profile.distance_driven),
        distance_boated: Math.round(profile.distance_boated),
        distance_flown: Math.round(profile.distance_flown),
        unlocked_places: profile.unlocked_places,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id);
  }
}

export async function loadMissionProgress(
  userId: string
): Promise<Record<string, MissionProgressRecord>> {
  if (isSupabaseConfigured && supabase && !userId.startsWith('guest-')) {
    const { data, error } = await supabase
      .from('mission_progress')
      .select('mission_id, completions, best_time_sec')
      .eq('user_id', userId);

    if (!error && data) {
      const map: Record<string, MissionProgressRecord> = {};
      for (const row of data) {
        map[row.mission_id] = row as MissionProgressRecord;
      }
      return map;
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_MISSIONS_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<string, MissionProgressRecord>;
    }
  } catch {
    // ignore
  }
  return {};
}

export async function recordMissionCompletion(
  userId: string,
  missionId: string,
  elapsedSec: number,
  currentMap: Record<string, MissionProgressRecord>
): Promise<Record<string, MissionProgressRecord>> {
  const prev = currentMap[missionId];
  const nextRecord: MissionProgressRecord = {
    mission_id: missionId,
    completions: (prev?.completions ?? 0) + 1,
    best_time_sec:
      prev?.best_time_sec != null
        ? Math.min(prev.best_time_sec, elapsedSec)
        : elapsedSec,
  };
  const nextMap = { ...currentMap, [missionId]: nextRecord };

  try {
    localStorage.setItem(LOCAL_MISSIONS_KEY, JSON.stringify(nextMap));
  } catch {
    // ignore
  }

  if (isSupabaseConfigured && supabase && !userId.startsWith('guest-')) {
    await supabase.from('mission_progress').upsert(
      {
        user_id: userId,
        mission_id: missionId,
        completions: nextRecord.completions,
        best_time_sec: nextRecord.best_time_sec,
        last_completed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,mission_id' }
    );
  }

  return nextMap;
}

export function generateRoomCode(): string {
  const prefixes = ['BUBU', 'DUDU', 'LOVE', 'BOBA', 'STAR'];
  const p = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${p}${num}`;
}
