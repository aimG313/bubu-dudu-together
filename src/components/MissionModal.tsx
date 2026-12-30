import React from 'react';
import { Award, Car, Compass, Plane, Ship, Sparkles, Star, X } from 'lucide-react';
import { MISSIONS } from '../game/worldData';
import type { GameMode, MissionProgressRecord } from '../types/game';

interface MissionModalProps {
  open: boolean;
  onClose: () => void;
  currentMode: GameMode;
  activeMissionId: string | null;
  progressMap: Record<string, MissionProgressRecord>;
  onSelectFreeRoam: () => void;
  onStartMission: (missionId: string) => void;
}

export const MissionModal: React.FC<MissionModalProps> = ({
  open,
  onClose,
  currentMode,
  activeMissionId,
  progressMap,
  onSelectFreeRoam,
  onStartMission,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border-2 border-rose-100 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 bg-gradient-to-r from-violet-500 to-rose-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5" />
            <h2 className="font-bold text-lg">Modes &amp; Co-op Missions</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
          {/* Free Roam Card */}
          <button
            type="button"
            onClick={() => {
              onSelectFreeRoam();
              onClose();
            }}
            className={`w-full p-4 rounded-2xl border-2 text-left transition flex items-center justify-between cursor-pointer ${
              currentMode === 'free_roam'
                ? 'border-emerald-400 bg-emerald-50'
                : 'border-slate-200 hover:border-emerald-300 bg-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-slate-800">Mode 1: Free Roam Together</div>
                <div className="text-xs text-slate-500">
                  Explore Sakura Meadow, Sunset Coast, Emerald Lake &amp; Mountain Skyway freely
                </div>
              </div>
            </div>
            {currentMode === 'free_roam' && (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2.5 py-1 rounded-full">
                Active
              </span>
            )}
          </button>

          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-2">
            Mode 2: Fun Missions Together
          </div>

          {MISSIONS.map((m) => {
            const rec = progressMap[m.id];
            const isActive = currentMode === 'missions' && activeMissionId === m.id;
            const Icon =
              m.recommendedVehicle === 'car'
                ? Car
                : m.recommendedVehicle === 'boat'
                  ? Ship
                  : m.recommendedVehicle === 'plane'
                    ? Plane
                    : Award;

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onStartMission(m.id);
                  onClose();
                }}
                className={`w-full p-4 rounded-2xl border-2 text-left transition flex items-start justify-between gap-3 cursor-pointer ${
                  isActive
                    ? 'border-violet-400 bg-violet-50'
                    : 'border-slate-200 hover:border-rose-300 bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 flex items-center gap-2">
                      {m.title}
                      {rec && rec.completions > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                          Done ×{rec.completions}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{m.description}</div>
                    <div className="flex items-center gap-3 mt-2 text-[11px] font-bold text-amber-600">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        +{m.rewardStars} Stars
                      </span>
                      <span>🪙 +{m.rewardCoins} Coins</span>
                      {rec?.best_time_sec != null && (
                        <span className="text-slate-400">Best: {rec.best_time_sec}s</span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
