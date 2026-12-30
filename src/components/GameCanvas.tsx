import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Copy, Check, LogOut, Sparkles, Users } from 'lucide-react';
import {
  createInitialVehicles,
  createScenery,
  getZoneAt,
  isOnRoad,
  isWater,
  MISSIONS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../game/worldData';
import { createMissionState } from '../game/missions';
import {
  drawBear,
  drawChatBubble,
  drawCollectibles,
  drawMinimap,
  drawParticles,
  drawScenery,
  drawVehicle,
  drawWorldBackground,
  type Particle,
} from '../game/renderer';
import { useRealtimeCouple } from '../hooks/useRealtimeCouple';
import { saveProfileProgress, recordMissionCompletion } from '../lib/profileService';
import type {
  ActiveMissionState,
  ChatMessage,
  GameMode,
  MissionProgressRecord,
  PlayerProfile,
  PlayerState,
  VehicleState,
  VehicleType,
} from '../types/game';
import { MobileControls } from './MobileControls';
import { ChatPanel } from './ChatPanel';
import { MissionModal } from './MissionModal';

interface GameCanvasProps {
  profile: PlayerProfile;
  roomCode: string;
  initialMode: GameMode;
  missionProgress: Record<string, MissionProgressRecord>;
  onUpdateProfile: (next: PlayerProfile) => void;
  onUpdateMissionProgress: (next: Record<string, MissionProgressRecord>) => void;
  onExitToLobby: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  profile,
  roomCode,
  initialMode,
  missionProgress,
  onUpdateProfile,
  onUpdateMissionProgress,
  onExitToLobby,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [activeMission, setActiveMission] = useState<ActiveMissionState | null>(() =>
    initialMode === 'missions' ? createMissionState(MISSIONS[0].id) : null
  );
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [zoneName, setZoneName] = useState('Sakura Meadow');
  const [nearbyVehicleType, setNearbyVehicleType] = useState<VehicleType | null>(null);
  const [inVehicleType, setInVehicleType] = useState<VehicleType | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const profileRef = useRef(profile);
  profileRef.current = profile;
  const missionProgressRef = useRef(missionProgress);
  missionProgressRef.current = missionProgress;
  const activeMissionRef = useRef(activeMission);
  activeMissionRef.current = activeMission;

  const sceneryRef = useRef(createScenery());
  const vehiclesRef = useRef<VehicleState[]>(createInitialVehicles());
  const particlesRef = useRef<Particle[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const mobileInputRef = useRef({ dx: 0, dy: 0 });

  const meRef = useRef<PlayerState>({
    id: profile.id,
    name: profile.display_name,
    character: profile.character_choice,
    x: 640,
    y: 720,
    vx: 0,
    vy: 0,
    facing: 0,
    vehicleId: null,
    seat: null,
    emote: null,
    emoteUntil: 0,
    chatBubble: null,
    chatBubbleUntil: 0,
    isSpeaking: false,
  });

  const partnerRef = useRef<PlayerState>({
    id: 'ai-partner',
    name: profile.character_choice === 'bubu' ? 'Dudu (Partner)' : 'Bubu (Partner)',
    character: profile.character_choice === 'bubu' ? 'dudu' : 'bubu',
    x: 700,
    y: 720,
    vx: 0,
    vy: 0,
    facing: 0,
    vehicleId: null,
    seat: null,
    emote: null,
    emoteUntil: 0,
    chatBubble: null,
    chatBubbleUntil: 0,
    isSpeaking: false,
  });

  const remotePartnerStateRef = useRef<PlayerState | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const handleRemotePlayerState = useCallback((state: PlayerState) => {
    remotePartnerStateRef.current = state;
  }, []);

  const handleRemoteVehicleState = useCallback((incoming: VehicleState) => {
    const list = vehiclesRef.current;
    const idx = list.findIndex((v) => v.id === incoming.id);
    if (idx !== -1) {
      // Only overwrite if we are not the driver of this vehicle
      if (list[idx].driverId !== meRef.current.id) {
        list[idx] = incoming;
      }
    }
  }, []);

  const handleRemoteMissionSync = useCallback(
    (payload: {
      action: 'start' | 'collect' | 'reset';
      missionId?: string;
      itemId?: string;
      mode?: GameMode;
    }) => {
      if (payload.action === 'reset') {
        setMode('free_roam');
        setActiveMission(null);
      } else if (payload.action === 'start' && payload.missionId) {
        setMode('missions');
        setActiveMission(createMissionState(payload.missionId));
        showToast('Partner started a co-op mission!');
      } else if (payload.action === 'collect' && payload.itemId) {
        setActiveMission((prev) => {
          if (!prev) return prev;
          const items = prev.items.map((it) =>
            it.id === payload.itemId ? { ...it, collected: true } : it
          );
          const progress = items.filter((i) => i.collected).length;
          return {
            ...prev,
            items,
            progress,
            completed: progress >= prev.target,
          };
        });
      }
    },
    [showToast]
  );

  const {
    partnerOnline,
    messages,
    voiceEnabled,
    voiceStatus,
    isLocalSpeaking,
    broadcastPlayerState,
    broadcastVehicleState,
    broadcastMissionSync,
    sendChatMessage,
    toggleVoice,
  } = useRealtimeCouple({
    roomCode,
    localPlayerId: profile.id,
    localName: profile.display_name,
    onRemotePlayerState: handleRemotePlayerState,
    onRemoteVehicleState: handleRemoteVehicleState,
    onRemoteMissionSync: handleRemoteMissionSync,
  });

  useEffect(() => {
    meRef.current.isSpeaking = isLocalSpeaking;
  }, [isLocalSpeaking]);

  const spawnHearts = useCallback((x: number, y: number, count = 7) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y - 10,
        vx: (Math.random() - 0.5) * 45,
        vy: -35 - Math.random() * 45,
        life: 1.2 + Math.random() * 0.5,
        maxLife: 1.7,
        kind: 'heart',
        size: 16 + Math.random() * 8,
        color: '#fb7185',
      });
    }
  }, []);

  const handleEmote = useCallback(() => {
    const me = meRef.current;
    me.emote = '❤️';
    me.emoteUntil = Date.now() + 1800;
    spawnHearts(me.x, me.y, 8);

    const p = partnerOnline && remotePartnerStateRef.current
      ? remotePartnerStateRef.current
      : partnerRef.current;

    if (Math.hypot(me.x - p.x, me.y - p.y) < 130) {
      const nextProfile = {
        ...profileRef.current,
        hearts: profileRef.current.hearts + 1,
      };
      onUpdateProfile(nextProfile);
      saveProfileProgress(nextProfile);
      if (!partnerOnline) {
        partnerRef.current.emote = '❤️';
        partnerRef.current.emoteUntil = Date.now() + 1800;
        spawnHearts(p.x, p.y, 6);
      }
    }
  }, [partnerOnline, spawnHearts, onUpdateProfile]);

  const handleVehicleAction = useCallback(() => {
    const me = meRef.current;
    const vehicles = vehiclesRef.current;

    if (me.vehicleId) {
      const v = vehicles.find((item) => item.id === me.vehicleId);
      if (v) {
        if (v.driverId === me.id) v.driverId = null;
        if (v.passengerId === me.id) v.passengerId = null;
        v.speed = 0;
        v.altitude = 0;
        me.x = v.x + 56;
        me.y = v.y + 44;
        broadcastVehicleState({ ...v });
      }
      me.vehicleId = null;
      me.seat = null;
      setInVehicleType(null);
      return;
    }

    // Find nearest vehicle
    let closest: VehicleState | null = null;
    let bestDist = 110;
    for (const v of vehicles) {
      const d = Math.hypot(me.x - v.x, me.y - v.y);
      if (d < bestDist) {
        bestDist = d;
        closest = v;
      }
    }

    if (closest) {
      if (!closest.driverId) {
        closest.driverId = me.id;
        me.vehicleId = closest.id;
        me.seat = 'driver';
      } else if (!closest.passengerId) {
        closest.passengerId = me.id;
        me.vehicleId = closest.id;
        me.seat = 'passenger';
      } else {
        showToast('Vehicle is full!');
        return;
      }
      setInVehicleType(closest.type);
      broadcastVehicleState({ ...closest });
      showToast(
        closest.type === 'car'
          ? 'Road trip time! 🚗'
          : closest.type === 'boat'
            ? 'Sailing together! ⛵'
            : 'Ready for takeoff! ✈️'
      );
    }
  }, [broadcastVehicleState, showToast]);

  const handleSendChat = useCallback(
    (text: string, sticker?: string) => {
      const msg: ChatMessage = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderId: profile.id,
        senderName: profile.display_name,
        character: profile.character_choice,
        text,
        sticker,
        timestamp: Date.now(),
      };
      meRef.current.chatBubble = text;
      meRef.current.chatBubbleUntil = Date.now() + 4000;
      sendChatMessage(msg);
    },
    [profile.id, profile.display_name, profile.character_choice, sendChatMessage]
  );

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      keysRef.current[e.key.toLowerCase()] = true;
      if (e.key.toLowerCase() === 'e') {
        handleVehicleAction();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleEmote();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleVehicleAction, handleEmote]);

  // Main 60FPS Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let syncTimer = 0;
    let saveDistanceAcc = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewW = window.innerWidth;
      const viewH = window.innerHeight;
      if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
        canvas.width = Math.floor(viewW * dpr);
        canvas.height = Math.floor(viewH * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(loop);
        return;
      }

      // 1. Read Movement Input (Keyboard + Mobile Joystick)
      let ix = mobileInputRef.current.dx;
      let iy = mobileInputRef.current.dy;
      const k = keysRef.current;
      if (k['w'] || k['arrowup']) iy -= 1;
      if (k['s'] || k['arrowdown']) iy += 1;
      if (k['a'] || k['arrowleft']) ix -= 1;
      if (k['d'] || k['arrowright']) ix += 1;
      const mag = Math.hypot(ix, iy);
      if (mag > 1) {
        ix /= mag;
        iy /= mag;
      }

      const me = meRef.current;
      const vehicles = vehiclesRef.current;

      // 2. Update Local Player or Driven Vehicle
      if (me.vehicleId) {
        const v = vehicles.find((item) => item.id === me.vehicleId);
        if (v) {
          if (me.seat === 'driver') {
            const maxSpeed =
              v.type === 'plane'
                ? 440
                : v.type === 'car'
                  ? isOnRoad(v.x, v.y)
                    ? 360
                    : 240
                  : 240;

            if (mag > 0.08) {
              const targetAngle = Math.atan2(iy, ix);
              let diff = targetAngle - v.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              v.angle += diff * Math.min(1, dt * 6);
              v.speed = Math.min(maxSpeed, v.speed + dt * 320);
            } else {
              v.speed = Math.max(0, v.speed - dt * 260);
            }

            const nx = Math.max(60, Math.min(WORLD_WIDTH - 60, v.x + Math.cos(v.angle) * v.speed * dt));
            const ny = Math.max(60, Math.min(WORLD_HEIGHT - 60, v.y + Math.sin(v.angle) * v.speed * dt));

            // Terrain rules per vehicle
            const waterAtNext = isWater(nx, ny);
            if (v.type === 'car' && !waterAtNext) {
              v.x = nx;
              v.y = ny;
            } else if (v.type === 'boat' && waterAtNext) {
              v.x = nx;
              v.y = ny;
            } else if (v.type === 'plane') {
              v.x = nx;
              v.y = ny;
              const targetAlt = v.speed > 130 ? Math.min(95, (v.speed - 130) * 0.4) : 0;
              v.altitude += (targetAlt - v.altitude) * Math.min(1, dt * 3);
            } else {
              v.speed *= 0.5;
            }

            const stepDist = v.speed * dt;
            saveDistanceAcc += stepDist;
            if (saveDistanceAcc > 400) {
              const delta = saveDistanceAcc;
              saveDistanceAcc = 0;
              const nextP = { ...profileRef.current };
              if (v.type === 'car') nextP.distance_driven += delta;
              if (v.type === 'boat') nextP.distance_boated += delta;
              if (v.type === 'plane') nextP.distance_flown += delta;
              onUpdateProfile(nextP);
              saveProfileProgress(nextP);
            }

            // Boat wake particles
            if (v.type === 'boat' && v.speed > 30 && Math.random() < 0.4) {
              particlesRef.current.push({
                x: v.x - Math.cos(v.angle) * 32,
                y: v.y - Math.sin(v.angle) * 32,
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() - 0.5) * 20,
                life: 0.6,
                maxLife: 0.6,
                kind: 'wake',
                size: 6,
                color: 'rgba(255,255,255,0.7)',
              });
            }
          }
          me.x = v.x;
          me.y = v.y;
          me.facing = v.angle;
        }
      } else {
        const walkSpeed = 195;
        me.vx = ix * walkSpeed;
        me.vy = iy * walkSpeed;
        const nx = Math.max(40, Math.min(WORLD_WIDTH - 40, me.x + me.vx * dt));
        const ny = Math.max(40, Math.min(WORLD_HEIGHT - 40, me.y + me.vy * dt));
        if (!isWater(nx, ny)) {
          me.x = nx;
          me.y = ny;
        }
        if (mag > 0.1) {
          me.facing = Math.atan2(iy, ix);
        }
      }

      // 3. Update Partner (Remote real partner OR cozy AI partner)
      const partner = partnerRef.current;
      if (partnerOnline && remotePartnerStateRef.current) {
        const r = remotePartnerStateRef.current;
        partner.id = r.id;
        partner.name = r.name;
        partner.character = r.character;
        partner.x += (r.x - partner.x) * Math.min(1, dt * 12);
        partner.y += (r.y - partner.y) * Math.min(1, dt * 12);
        partner.vx = r.vx;
        partner.vy = r.vy;
        partner.vehicleId = r.vehicleId;
        partner.seat = r.seat;
        partner.emote = r.emote;
        partner.emoteUntil = r.emoteUntil;
        partner.chatBubble = r.chatBubble;
        partner.chatBubbleUntil = r.chatBubbleUntil;
        partner.isSpeaking = r.isSpeaking;
      } else {
        // AI Partner follows gently or rides in passenger seat!
        if (me.vehicleId) {
          const v = vehicles.find((item) => item.id === me.vehicleId);
          if (v && v.driverId === me.id) {
            v.passengerId = partner.id;
            partner.vehicleId = v.id;
            partner.seat = 'passenger';
            partner.x = v.x;
            partner.y = v.y;
          }
        } else {
          if (partner.vehicleId) {
            const v = vehicles.find((item) => item.id === partner.vehicleId);
            if (v && v.passengerId === partner.id) v.passengerId = null;
            partner.vehicleId = null;
            partner.seat = null;
          }
          const targetX = me.x - Math.cos(me.facing) * 52;
          const targetY = me.y - Math.sin(me.facing) * 52 + 12;
          const dx = targetX - partner.x;
          const dy = targetY - partner.y;
          const d = Math.hypot(dx, dy);
          if (d > 14) {
            partner.vx = (dx / d) * Math.min(185, d * 3);
            partner.vy = (dy / d) * Math.min(185, d * 3);
            const pnx = partner.x + partner.vx * dt;
            const pny = partner.y + partner.vy * dt;
            if (!isWater(pnx, pny)) {
              partner.x = pnx;
              partner.y = pny;
            }
          } else {
            partner.vx = 0;
            partner.vy = 0;
          }
        }
      }

      // 4. Nearby vehicle detection for HUD prompt
      let nearType: VehicleType | null = null;
      if (!me.vehicleId) {
        for (const v of vehicles) {
          if (Math.hypot(me.x - v.x, me.y - v.y) < 110) {
            nearType = v.type;
            break;
          }
        }
      }
      setNearbyVehicleType(nearType);

      // Zone detection
      const z = getZoneAt(me.x, me.y);
      setZoneName(z.name);

      // 5. Mission Collectible Collision
      const mission = activeMissionRef.current;
      if (mission && !mission.completed) {
        for (const item of mission.items) {
          if (!item.collected && Math.hypot(me.x - item.x, me.y - item.y) < 58) {
            item.collected = true;
            const progress = mission.items.filter((i) => i.collected).length;
            const completed = progress >= mission.target;
            const updated: ActiveMissionState = {
              ...mission,
              items: [...mission.items],
              progress,
              completed,
            };
            setActiveMission(updated);
            broadcastMissionSync({ action: 'collect', itemId: item.id });
            spawnHearts(item.x, item.y, 10);

            if (completed) {
              const def = MISSIONS.find((m) => m.id === mission.missionId);
              const elapsedSec = Math.max(1, Math.round((now - mission.startedAt) / 1000));
              if (def) {
                const nextProfile: PlayerProfile = {
                  ...profileRef.current,
                  stars: profileRef.current.stars + def.rewardStars,
                  coins: profileRef.current.coins + def.rewardCoins,
                  hearts: profileRef.current.hearts + 3,
                };
                onUpdateProfile(nextProfile);
                saveProfileProgress(nextProfile);
                recordMissionCompletion(
                  profileRef.current.id,
                  def.id,
                  elapsedSec,
                  missionProgressRef.current
                ).then(onUpdateMissionProgress);
                showToast(`Mission Complete! +${def.rewardStars}⭐ +${def.rewardCoins}🪙`);
              }
            }
          }
        }
      }

      // 6. Ambient Sakura Petals & Particles
      if (me.x < 1800 && me.y < 1300 && Math.random() < 0.25) {
        particlesRef.current.push({
          x: me.x + (Math.random() - 0.5) * viewW,
          y: me.y - viewH / 2 - 20,
          vx: -18 + Math.random() * 14,
          vy: 28 + Math.random() * 20,
          life: 4,
          maxLife: 4,
          kind: 'petal',
          size: 4,
          color: '#f9a8d4',
        });
      }

      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        return p.life > 0;
      });

      // 7. Broadcast state to partner (~16Hz)
      syncTimer += dt;
      if (syncTimer > 0.06) {
        syncTimer = 0;
        broadcastPlayerState({ ...me });
        if (me.vehicleId && me.seat === 'driver') {
          const v = vehicles.find((item) => item.id === me.vehicleId);
          if (v) broadcastVehicleState({ ...v });
        }
      }

      // 8. Camera & Render
      const camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, me.x - viewW / 2));
      const camY = Math.max(0, Math.min(WORLD_HEIGHT - viewH, me.y - viewH / 2));

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.translate(-camX, -camY);

      drawWorldBackground(ctx, camX, camY, viewW, viewH, timeSec);
      drawScenery(ctx, sceneryRef.current, timeSec);
      drawCollectibles(ctx, activeMissionRef.current, timeSec);

      // Draw vehicles (with seated characters)
      for (const v of vehicles) {
        const driver =
          me.vehicleId === v.id && me.seat === 'driver'
            ? me
            : partner.vehicleId === v.id && partner.seat === 'driver'
              ? partner
              : null;
        const passenger =
          me.vehicleId === v.id && me.seat === 'passenger'
            ? me
            : partner.vehicleId === v.id && partner.seat === 'passenger'
              ? partner
              : null;
        drawVehicle(ctx, v, driver, passenger, timeSec);
      }

      // Draw characters on foot sorted by Y
      const onFoot = [partner, me].filter((p) => !p.vehicleId).sort((a, b) => a.y - b.y);
      for (const p of onFoot) {
        const speed = Math.hypot(p.vx, p.vy);
        const walkPhase = speed > 10 ? timeSec : 0;
        const isEmoting = p.emoteUntil > now;
        drawBear(ctx, p.character, p.x, p.y, 1, walkPhase, isEmoting, p.name, p.isSpeaking);
      }

      // Chat bubbles
      for (const p of [partner, me]) {
        if (p.chatBubble && p.chatBubbleUntil > now) {
          drawChatBubble(ctx, p.x, p.y, p.chatBubble);
        }
      }

      drawParticles(ctx, particlesRef.current);
      ctx.restore();

      // Minimap on screen (top-left below HUD on desktop, compact)
      ctx.save();
      ctx.scale(dpr, dpr);
      const mapW = viewW < 640 ? 112 : 148;
      const mapH = Math.round(mapW * (WORLD_HEIGHT / WORLD_WIDTH));
      drawMinimap(
        ctx,
        me,
        partner,
        vehicles,
        activeMissionRef.current,
        12,
        viewW < 640 ? 74 : 82,
        mapW,
        mapH
      );
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    partnerOnline,
    broadcastPlayerState,
    broadcastVehicleState,
    broadcastMissionSync,
    spawnHearts,
    onUpdateProfile,
    onUpdateMissionProgress,
    showToast,
  ]);

  const handleCopyRoom = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-emerald-50">
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Top HUD Bar */}
      <div className="fixed top-3 inset-x-3 z-30 flex items-start justify-between gap-2 pointer-events-none">
        {/* Left: Zone & Room & Stats */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl shadow-md border border-white flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold text-slate-800">{zoneName}</span>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={handleCopyRoom}
              className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
              title="Copy Room Code"
            >
              <span>{roomCode}</span>
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <span
              className={`w-2 h-2 rounded-full ${
                partnerOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
              }`}
              title={partnerOnline ? 'Partner online!' : 'Waiting for partner (AI companion active)'}
            />
          </div>

          <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl shadow-md border border-white flex items-center gap-2.5 text-xs font-bold">
            <span className="text-rose-600">❤️ {profile.hearts}</span>
            <span className="text-amber-600">⭐ {profile.stars}</span>
            <span className="text-yellow-600 hidden sm:inline">🪙 {profile.coins}</span>
          </div>
        </div>

        {/* Center: Mode & Mission Progress */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMissionModalOpen(true)}
            className="px-3.5 py-2 rounded-full bg-gradient-to-r from-violet-500 to-rose-500 text-white text-xs font-bold shadow-md hover:brightness-105 transition flex items-center gap-1.5 cursor-pointer"
          >
            {mode === 'free_roam' ? (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Free Roam</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {activeMission
                    ? `${activeMission.progress}/${activeMission.target}`
                    : 'Missions'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onExitToLobby}
            title="Back to Lobby"
            className="p-2 rounded-full bg-white/90 hover:bg-white text-slate-600 shadow-md border border-white transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-slate-900/85 text-white text-xs sm:text-sm font-bold shadow-xl animate-bounce">
          {toast}
        </div>
      )}

      {/* Desktop Keyboard Hint */}
      <div className="hidden md:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-md text-[11px] font-bold text-slate-600 shadow border border-white gap-3 pointer-events-none">
        <span>WASD / Arrows: Move &amp; Steer</span>
        <span>•</span>
        <span>E: Ride / Exit Car, Boat, Plane</span>
        <span>•</span>
        <span>Space: Hug &amp; Hearts</span>
      </div>

      {/* Partner Status Pill (when waiting) */}
      {!partnerOnline && (
        <div className="hidden sm:flex fixed bottom-14 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-amber-100/90 text-amber-800 text-[11px] font-bold border border-amber-200 items-center gap-1.5 pointer-events-none">
          <Users className="w-3.5 h-3.5" />
          Share room code <span className="underline">{roomCode}</span> with your partner to play live!
        </div>
      )}

      {/* Chat & Voice Talk */}
      <ChatPanel
        messages={messages}
        onSend={handleSendChat}
        voiceEnabled={voiceEnabled}
        voiceStatus={voiceStatus}
        onToggleVoice={toggleVoice}
        localPlayerId={profile.id}
      />

      {/* Touch & Quick Action Controls (Works on Mobile & Tablet & Desktop) */}
      <MobileControls
        onMove={(dx, dy) => {
          mobileInputRef.current = { dx, dy };
        }}
        onAction={handleVehicleAction}
        onEmote={handleEmote}
        nearbyVehicleType={nearbyVehicleType}
        inVehicleType={inVehicleType}
      />

      {/* Mode & Mission Selector Modal */}
      <MissionModal
        open={missionModalOpen}
        onClose={() => setMissionModalOpen(false)}
        currentMode={mode}
        activeMissionId={activeMission?.missionId ?? null}
        progressMap={missionProgress}
        onSelectFreeRoam={() => {
          setMode('free_roam');
          setActiveMission(null);
          broadcastMissionSync({ action: 'reset' });
          showToast('Switched to Free Roam Together!');
        }}
        onStartMission={(missionId) => {
          setMode('missions');
          setActiveMission(createMissionState(missionId));
          broadcastMissionSync({ action: 'start', missionId });
          showToast('Mission Started! Have fun together!');
        }}
      />
    </div>
  );
};
