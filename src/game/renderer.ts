import type {
  ActiveMissionState,
  CharacterType,
  CollectibleItem,
  PlayerState,
  VehicleState,
} from '../types/game';
import {
  ROAD_POINTS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type SceneryItem,
} from './worldData';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'heart' | 'petal' | 'sparkle' | 'wake' | 'dust';
  size: number;
  color: string;
}

export function drawBear(
  ctx: CanvasRenderingContext2D,
  character: CharacterType,
  x: number,
  y: number,
  scale = 1,
  walkPhase = 0,
  isEmoting = false,
  label?: string,
  isSpeaking = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.sin(walkPhase * 8) * 2.5;
  const isBubu = character === 'bubu';
  const bodyColor = isBubu ? '#fffaf7' : '#8b5e3c';
  const earInner = isBubu ? '#fbcfe8' : '#d6a883';
  const outline = isBubu ? '#57423c' : '#4a2f1d';

  // Soft shadow
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Speaking glow ring
  if (isSpeaking) {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 18, 22, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(0, bob);

  // Cute round feet
  const footOffset = Math.sin(walkPhase * 8) * 3;
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-7, 15 + footOffset * 0.4, 5.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(7, 15 - footOffset * 0.4, 5.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Chubby body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 6, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly patch for Dudu
  if (!isBubu) {
    ctx.fillStyle = '#e7c6a5';
    ctx.beginPath();
    ctx.ellipse(0, 7, 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms (raised if emoting!)
  const armAngle = isEmoting ? -0.9 : Math.sin(walkPhase * 8) * 0.25;
  ctx.fillStyle = bodyColor;
  ctx.save();
  ctx.translate(-13, 3);
  ctx.rotate(armAngle);
  ctx.beginPath();
  ctx.ellipse(0, 4, 4.5, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(13, 3);
  ctx.rotate(-armAngle);
  ctx.beginPath();
  ctx.ellipse(0, 4, 4.5, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Ears
  for (const dir of [-1, 1]) {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(dir * 12, -16, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = earInner;
    ctx.beginPath();
    ctx.arc(dir * 12, -16, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, -8, 17, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bubu's little pink bow / sprout
  if (isBubu) {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(-4, -22, 4.5, 3, -0.3, 0, Math.PI * 2);
    ctx.ellipse(4, -22, 4.5, 3, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -22, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snout
  ctx.fillStyle = isBubu ? '#ffffff' : '#f3d5b5';
  ctx.beginPath();
  ctx.ellipse(0, -4, 6.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-10.5, -5, 3.8, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(10.5, -5, 3.8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.arc(-6.5, -9, 2.2, 0, Math.PI * 2);
  ctx.arc(6.5, -9, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Cute eye shine
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-7.2, -9.8, 0.8, 0, Math.PI * 2);
  ctx.arc(5.8, -9.8, 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Nose & smile
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.ellipse(0, -5.5, 2.3, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-1.8, -3.2, 1.8, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1.8, -3.2, 1.8, 0, Math.PI);
  ctx.stroke();

  ctx.restore();

  // Name tag
  if (label) {
    ctx.save();
    ctx.font = '700 12px Nunito, sans-serif';
    const w = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 42 * scale, w, 19, 9);
    ctx.fill();
    ctx.fillStyle = isBubu ? '#e11d48' : '#78350f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - 32.5 * scale);
    ctx.restore();
  }
}

export function drawChatBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string
) {
  ctx.save();
  ctx.font = '700 12px Nunito, sans-serif';
  const display = text.length > 28 ? text.slice(0, 27) + '…' : text;
  const padding = 10;
  const w = Math.max(44, ctx.measureText(display).width + padding * 2);
  const h = 26;
  const bx = x - w / 2;
  const by = y - 74;

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 12);
  ctx.fill();
  ctx.stroke();

  // Little tail
  ctx.beginPath();
  ctx.moveTo(x - 5, by + h);
  ctx.lineTo(x, by + h + 6);
  ctx.lineTo(x + 5, by + h);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(display, x, by + h / 2);
  ctx.restore();
}

export function drawVehicle(
  ctx: CanvasRenderingContext2D,
  v: VehicleState,
  driver: PlayerState | null,
  passenger: PlayerState | null,
  time: number
) {
  ctx.save();

  // Plane altitude shadow
  if (v.type === 'plane' && v.altitude > 1) {
    ctx.save();
    ctx.translate(v.x + v.altitude * 0.4, v.y + v.altitude * 0.6);
    ctx.rotate(v.angle);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -48, 18, 96);
    ctx.restore();
  }

  const liftY = v.type === 'plane' ? -v.altitude : 0;
  const scale = v.type === 'plane' ? 1 + v.altitude / 220 : 1;

  ctx.translate(v.x, v.y + liftY);
  ctx.scale(scale, scale);
  ctx.rotate(v.angle);

  if (v.type === 'car') {
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.roundRect(-36, -21, 74, 46, 14);
    ctx.fill();

    // Wheels
    ctx.fillStyle = '#1e293b';
    for (const wx of [-22, 18]) {
      for (const wy of [-23, 17]) {
        ctx.beginPath();
        ctx.roundRect(wx, wy, 14, 6, 3);
        ctx.fill();
      }
    }

    // Convertible body
    ctx.fillStyle = '#fb7185';
    ctx.strokeStyle = '#9f1239';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-36, -20, 72, 40, 14);
    ctx.fill();
    ctx.stroke();

    // Interior
    ctx.fillStyle = '#ffe4e6';
    ctx.beginPath();
    ctx.roundRect(-20, -15, 34, 30, 8);
    ctx.fill();

    // Windshield
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.beginPath();
    ctx.roundRect(12, -16, 7, 32, 3);
    ctx.fill();

    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(34, -12, 3.5, 0, Math.PI * 2);
    ctx.arc(34, 12, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.type === 'boat') {
    // Water ripple
    const pulse = Math.sin(time * 4) * 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44 + pulse, 24 + pulse * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Boat hull
    ctx.fillStyle = '#fffbeb';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.quadraticCurveTo(22, 22, -34, 18);
    ctx.lineTo(-38, -18);
    ctx.quadraticCurveTo(22, -22, 42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Deck
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(-4, 0, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute swan head at bow
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(36, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(42, -3);
    ctx.lineTo(49, 0);
    ctx.lineTo(42, 3);
    ctx.fill();
  } else if (v.type === 'plane') {
    // Wings
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-10, -52, 22, 104, 10);
    ctx.fill();
    ctx.stroke();

    // Tail wings
    ctx.beginPath();
    ctx.roundRect(-42, -20, 14, 40, 5);
    ctx.fill();
    ctx.stroke();

    // Fuselage
    ctx.fillStyle = '#f0f9ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cockpit window
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(6, 0, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spinning propeller
    const propLen = 14 + Math.sin(time * (Math.abs(v.speed) > 10 ? 45 : 10)) * 12;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(45, -propLen);
    ctx.lineTo(45, propLen);
    ctx.stroke();
  }

  ctx.restore();

  // Draw seated characters upright on top of the vehicle!
  if (driver || passenger) {
    const cos = Math.cos(v.angle);
    const sin = Math.sin(v.angle);
    if (driver) {
      const lx = -4;
      const ly = -7;
      const wx = v.x + (lx * cos - ly * sin) * scale;
      const wy = v.y + liftY + (lx * sin + ly * cos) * scale - 4;
      drawBear(ctx, driver.character, wx, wy, 0.72 * scale, 0, false, driver.name, driver.isSpeaking);
    }
    if (passenger) {
      const lx = -4;
      const ly = 7;
      const wx = v.x + (lx * cos - ly * sin) * scale;
      const wy = v.y + liftY + (lx * sin + ly * cos) * scale - 4;
      drawBear(
        ctx,
        passenger.character,
        wx,
        wy,
        0.72 * scale,
        0,
        false,
        passenger.name,
        passenger.isSpeaking
      );
    }
  }
}

export function drawWorldBackground(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  time: number
) {
  // Base grass
  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(camX, camY, viewW, viewH);

  // Zone 1: Sakura Meadow (top-left) - soft blossom grass
  ctx.fillStyle = '#ecfccb';
  ctx.fillRect(0, 0, 1800, 1300);

  // Zone 2: Mountain Skyway (top-right) - alpine blue-green
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(1800, 0, 1800, 1300);

  // Zone 3: Sunset Coast (bottom-left) - warm meadow & golden beach
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 1300, 1800, 1300);
  // Sandy beach
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(0, 1980, 1850, 300);
  // Sunset Ocean
  const oceanGrad = ctx.createLinearGradient(0, 2260, 0, WORLD_HEIGHT);
  oceanGrad.addColorStop(0, '#38bdf8');
  oceanGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 2260, 1850, 340);

  // Zone 4: Emerald Lake (bottom-right)
  ctx.fillStyle = '#d1fae5';
  ctx.fillRect(1800, 1300, 1800, 1300);

  // Emerald Lake water ellipse
  ctx.save();
  const lakeGrad = ctx.createRadialGradient(2700, 1950, 120, 2700, 1950, 740);
  lakeGrad.addColorStop(0, '#2dd4bf');
  lakeGrad.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = lakeGrad;
  ctx.beginPath();
  ctx.ellipse(2700, 1950, 720, 460, 0, 0, Math.PI * 2);
  ctx.fill();

  // Love Island in the middle of Emerald Lake
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(2700, 1950, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#bbf7d0';
  ctx.beginPath();
  ctx.arc(2700, 1950, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Heart pond in Sakura Meadow
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(980, 420, 95, 0, Math.PI * 2);
  ctx.fill();

  // Wooden Boat Dock
  ctx.fillStyle = '#b45309';
  ctx.fillRect(1880, 1755, 130, 50);
  ctx.fillStyle = '#d97706';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(1886 + i * 21, 1758, 15, 44);
  }

  // Runway in Mountain Skyway
  ctx.save();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.roundRect(2020, 775, 580, 90, 12);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.setLineDash([24, 18]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(2050, 820);
  ctx.lineTo(2570, 820);
  ctx.stroke();
  ctx.restore();

  // Scenic Coastal Highway
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 104;
  ctx.beginPath();
  ROAD_POINTS.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.setLineDash([22, 18]);
  ctx.beginPath();
  ROAD_POINTS.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.restore();

  // Animated water sparkles
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let i = 0; i < 18; i++) {
    const sx = 2100 + ((i * 193) % 1200) + Math.sin(time * 2 + i) * 10;
    const sy = 1580 + ((i * 137) % 720);
    ctx.fillRect(sx, sy, 14, 3);
  }
}

export function drawScenery(
  ctx: CanvasRenderingContext2D,
  items: SceneryItem[],
  time: number
) {
  for (const item of items) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.scale(item.scale, item.scale);

    if (item.kind === 'sakura_tree') {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.ellipse(0, 26, 32, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-7, -10, 14, 36);

      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(0, -28, 34, 0, Math.PI * 2);
      ctx.arc(-22, -18, 24, 0, Math.PI * 2);
      ctx.arc(22, -18, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(-8, -32, 16, 0, Math.PI * 2);
      ctx.arc(14, -24, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'palm_tree') {
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(-6, 26);
      ctx.quadraticCurveTo(4, 0, 8, -36);
      ctx.lineTo(16, -36);
      ctx.quadraticCurveTo(10, 0, 4, 26);
      ctx.fill();

      ctx.fillStyle = '#22c55e';
      for (let a = 0; a < 5; a++) {
        ctx.save();
        ctx.translate(12, -36);
        ctx.rotate((a * Math.PI * 2) / 5 + Math.sin(time * 2) * 0.05);
        ctx.beginPath();
        ctx.ellipse(18, 0, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (item.kind === 'pine_tree') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-5, 6, 10, 20);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(-26, 8);
      ctx.lineTo(26, 8);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === 'cottage') {
      // Cute couple cottage
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-55, -25, 110, 70, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(-68, -22);
      ctx.lineTo(0, -72);
      ctx.lineTo(68, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.roundRect(-14, 12, 28, 33, 6);
      ctx.fill();
    } else if (item.kind === 'picnic') {
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(-38, -24, 76, 48);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-38, -8, 76, 12);
      ctx.fillRect(-10, -24, 16, 48);
    } else if (item.kind === 'lighthouse') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-22, 40);
      ctx.lineTo(-14, -55);
      ctx.lineTo(14, -55);
      ctx.lineTo(22, 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-16, -25, 32, 18);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -64, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'balloon') {
      const bob = Math.sin(time * 1.5 + item.x) * 8;
      ctx.translate(0, bob);
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0, -30, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(0, -30, 12, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-8, 8, 16, 12);
    }

    ctx.restore();
  }
}

export function drawCollectibles(
  ctx: CanvasRenderingContext2D,
  mission: ActiveMissionState | null,
  time: number
) {
  if (!mission) return;
  for (const item of mission.items) {
    if (item.collected) continue;
    drawCollectible(ctx, item, time);
  }
}

function drawCollectible(
  ctx: CanvasRenderingContext2D,
  item: CollectibleItem,
  time: number
) {
  const bob = Math.sin(time * 3.5 + item.x * 0.01) * 5;
  ctx.save();
  ctx.translate(item.x, item.y + bob);

  if (item.kind === 'ring') {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
    ctx.fill();
  } else if (item.kind === 'lantern') {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.roundRect(-12, -16, 24, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glowing aura
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const emoji =
      item.kind === 'strawberry'
        ? '🍓'
        : item.kind === 'boba'
          ? '🧋'
          : item.kind === 'flower'
            ? '🌸'
            : '✨';
    ctx.fillText(emoji, 0, 0);
  }

  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.kind === 'heart') {
      ctx.font = `${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❤️', 0, 0);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawMinimap(
  ctx: CanvasRenderingContext2D,
  me: PlayerState,
  partner: PlayerState | null,
  vehicles: VehicleState[],
  mission: ActiveMissionState | null,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 12);
  ctx.fill();
  ctx.stroke();

  const sx = w / WORLD_WIDTH;
  const sy = h / WORLD_HEIGHT;

  // Zones tint
  ctx.fillStyle = 'rgba(251, 113, 133, 0.14)';
  ctx.fillRect(2, 2, w / 2 - 2, h / 2 - 2);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.fillRect(w / 2, 2, w / 2 - 2, h / 2 - 2);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
  ctx.fillRect(2, h / 2, w / 2 - 2, h / 2 - 2);
  ctx.fillStyle = 'rgba(45, 212, 191, 0.2)';
  ctx.fillRect(w / 2, h / 2, w / 2 - 2, h / 2 - 2);

  // Mission items
  if (mission) {
    ctx.fillStyle = '#eab308';
    for (const item of mission.items) {
      if (item.collected) continue;
      ctx.beginPath();
      ctx.arc(item.x * sx, item.y * sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Vehicles
  for (const v of vehicles) {
    ctx.fillStyle = v.type === 'car' ? '#f43f5e' : v.type === 'boat' ? '#0ea5e9' : '#6366f1';
    ctx.fillRect(v.x * sx - 2.5, v.y * sy - 2.5, 5, 5);
  }

  // Partner
  if (partner) {
    ctx.fillStyle = '#8b5e3c';
    ctx.beginPath();
    ctx.arc(partner.x * sx, partner.y * sy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Me
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.arc(me.x * sx, me.y * sy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
