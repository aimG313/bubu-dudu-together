import React, { useState } from 'react';
import { Heart, Sparkles, Users, LogIn, UserPlus, Play, Copy, Check } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { generateRoomCode } from '../lib/profileService';
import type { CharacterType, GameMode } from '../types/game';

interface AuthLobbyProps {
  onEnterGame: (params: {
    userId: string;
    displayName: string;
    character: CharacterType;
    roomCode: string;
    mode: GameMode;
    isGuest: boolean;
  }) => void;
}

export const AuthLobby: React.FC<AuthLobbyProps> = ({ onEnterGame }) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('Bubu');
  const [character, setCharacter] = useState<CharacterType>('bubu');
  const [roomCode, setRoomCode] = useState(() => generateRoomCode());
  const [gameMode, setGameMode] = useState<GameMode>('free_roam');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCharacterSelect = (c: CharacterType) => {
    setCharacter(c);
    if (displayName === 'Bubu' || displayName === 'Dudu') {
      setDisplayName(c === 'bubu' ? 'Bubu' : 'Dudu');
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSupabaseAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);

    try {
      if (authMode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() || 'Sweet Bear', character },
          },
        });
        if (signUpErr) throw signUpErr;
        if (!data.user) throw new Error('Check your email to confirm your account.');
        onEnterGame({
          userId: data.user.id,
          displayName: displayName.trim() || 'Sweet Bear',
          character,
          roomCode: roomCode.trim().toUpperCase() || generateRoomCode(),
          mode: gameMode,
          isGuest: false,
        });
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        if (!data.user) throw new Error('Could not sign in.');
        onEnterGame({
          userId: data.user.id,
          displayName: displayName.trim() || 'Sweet Bear',
          character,
          roomCode: roomCode.trim().toUpperCase() || generateRoomCode(),
          mode: gameMode,
          isGuest: false,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestPlay = () => {
    const guestId = `guest-${Math.random().toString(36).slice(2, 10)}`;
    onEnterGame({
      userId: guestId,
      displayName: displayName.trim() || (character === 'bubu' ? 'Bubu' : 'Dudu'),
      character,
      roomCode: roomCode.trim().toUpperCase() || generateRoomCode(),
      mode: gameMode,
      isGuest: true,
    });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-rose-100 via-amber-50 to-sky-100 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white/85 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-white p-5 sm:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-bold mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-500" />
            Real-Time Couple World
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-tight">
            Bubu &amp; Dudu Together
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Free roam, long drives, boat rides, plane journeys &amp; live voice chat
          </p>
        </div>

        {/* Character Picker */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => handleCharacterSelect('bubu')}
            className={`p-3.5 rounded-2xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer ${
              character === 'bubu'
                ? 'border-rose-400 bg-rose-50 shadow-md scale-[1.01]'
                : 'border-slate-200 bg-white hover:border-rose-200'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-white border-2 border-rose-300 flex items-center justify-center text-2xl shrink-0 shadow-sm">
              🐻‍❄️
            </div>
            <div>
              <div className="font-bold text-slate-800">Bubu</div>
              <div className="text-xs text-slate-500">Sweet white bear</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleCharacterSelect('dudu')}
            className={`p-3.5 rounded-2xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer ${
              character === 'dudu'
                ? 'border-amber-500 bg-amber-50 shadow-md scale-[1.01]'
                : 'border-slate-200 bg-white hover:border-amber-200'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-amber-800/15 border-2 border-amber-500 flex items-center justify-center text-2xl shrink-0 shadow-sm">
              🐻
            </div>
            <div>
              <div className="font-bold text-slate-800">Dudu</div>
              <div className="text-xs text-slate-500">Cozy brown bear</div>
            </div>
          </button>
        </div>

        {/* Display Name & Room Code & Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Your Nickname</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={18}
              placeholder="Bubu"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Partner Room Code (share with partner)
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={12}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              <button
                type="button"
                onClick={handleCopyCode}
                title="Copy room code"
                className="px-3 rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200 transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Game Mode */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          <button
            type="button"
            onClick={() => setGameMode('free_roam')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer flex items-center justify-center gap-2 ${
              gameMode === 'free_roam'
                ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            1. Free Roaming
          </button>
          <button
            type="button"
            onClick={() => setGameMode('missions')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer flex items-center justify-center gap-2 ${
              gameMode === 'missions'
                ? 'bg-violet-500 text-white border-violet-500 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            2. Fun Missions
          </button>
        </div>

        {/* Supabase Auth Form (if configured) */}
        {isSupabaseConfigured ? (
          <form onSubmit={handleSupabaseAuth} className="space-y-3 border-t border-rose-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                Sign in to save progress in the cloud
              </span>
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${
                    authMode === 'login' ? 'bg-white shadow text-rose-600' : 'text-slate-500'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${
                    authMode === 'signup' ? 'bg-white shadow text-rose-600' : 'text-slate-500'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
            </div>

            {error && (
              <div className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-sm shadow-md hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {authMode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                {loading
                  ? 'Connecting...'
                  : authMode === 'login'
                    ? 'Login & Play Together'
                    : 'Create Account & Play'}
              </button>

              <button
                type="button"
                onClick={handleGuestPlay}
                className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Quick Guest
              </button>
            </div>
          </form>
        ) : (
          <div className="border-t border-rose-100 pt-4 space-y-3">
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
              <strong>Local / Demo Mode:</strong> Progress saves locally in your browser. Add{' '}
              <code>VITE_SUPABASE_URL</code> &amp; <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code>.env</code> to enable cloud login &amp; online partner sync.
            </div>
            <button
              type="button"
              onClick={handleGuestPlay}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-base shadow-lg hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white" />
              Enter Bubu &amp; Dudu World
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
