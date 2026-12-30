import { useState } from 'react';
import { AuthLobby } from './components/AuthLobby';
import { GameCanvas } from './components/GameCanvas';
import { loadMissionProgress, loadOrCreateProfile } from './lib/profileService';
import { supabase } from './lib/supabase';
import type {
  CharacterType,
  GameMode,
  MissionProgressRecord,
  PlayerProfile,
} from './types/game';

interface SessionState {
  profile: PlayerProfile;
  roomCode: string;
  mode: GameMode;
  missionProgress: Record<string, MissionProgressRecord>;
}

export function App() {
  const [session, setSession] = useState<SessionState | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEnterGame = async (params: {
    userId: string;
    displayName: string;
    character: CharacterType;
    roomCode: string;
    mode: GameMode;
    isGuest: boolean;
  }) => {
    setLoading(true);
    try {
      const [profile, missionProgress] = await Promise.all([
        loadOrCreateProfile(params.userId, params.displayName, params.character),
        loadMissionProgress(params.userId),
      ]);
      profile.display_name = params.displayName;
      profile.character_choice = params.character;
      setSession({
        profile,
        roomCode: params.roomCode,
        mode: params.mode,
        missionProgress,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExitToLobby = async () => {
    if (supabase && session && !session.profile.id.startsWith('guest-')) {
      await supabase.auth.signOut().catch(() => {});
    }
    setSession(null);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-rose-50 text-rose-600 font-bold text-lg">
        Preparing Bubu &amp; Dudu's World... 💕
      </div>
    );
  }

  if (!session) {
    return <AuthLobby onEnterGame={handleEnterGame} />;
  }

  return (
    <GameCanvas
      profile={session.profile}
      roomCode={session.roomCode}
      initialMode={session.mode}
      missionProgress={session.missionProgress}
      onUpdateProfile={(next) =>
        setSession((prev) => (prev ? { ...prev, profile: next } : prev))
      }
      onUpdateMissionProgress={(next) =>
        setSession((prev) => (prev ? { ...prev, missionProgress: next } : prev))
      }
      onExitToLobby={handleExitToLobby}
    />
  );
}

export default App;
