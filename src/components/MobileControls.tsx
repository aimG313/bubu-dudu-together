import React, { useRef, useState } from 'react';
import { Car, Heart, LogOut, Plane, Ship } from 'lucide-react';
import type { VehicleType } from '../types/game';

interface MobileControlsProps {
  onMove: (dx: number, dy: number) => void;
  onAction: () => void;
  onEmote: () => void;
  nearbyVehicleType: VehicleType | null;
  inVehicleType: VehicleType | null;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMove,
  onAction,
  onEmote,
  nearbyVehicleType,
  inVehicleType,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef<number | null>(null);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 14;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const VehicleIcon =
    (inVehicleType ?? nearbyVehicleType) === 'car'
      ? Car
      : (inVehicleType ?? nearbyVehicleType) === 'boat'
        ? Ship
        : Plane;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 sm:p-6">
      {/* Virtual Analog Joystick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          activePointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointer.current === e.pointerId) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white/45 backdrop-blur-md border-2 border-white/80 shadow-lg flex items-center justify-center touch-none"
      >
        <div
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 border-2 border-white shadow-md transition-transform duration-75"
        />
      </div>

      {/* Right Action Buttons */}
      <div className="pointer-events-auto flex items-center gap-3">
        {(inVehicleType || nearbyVehicleType) && (
          <button
            type="button"
            onClick={onAction}
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg border-2 border-white flex flex-col items-center justify-center text-white font-bold text-[10px] active:scale-95 transition cursor-pointer ${
              inVehicleType
                ? 'bg-amber-500 hover:bg-amber-600'
                : 'bg-sky-500 hover:bg-sky-600 animate-bounce'
            }`}
          >
            {inVehicleType ? (
              <>
                <LogOut className="w-5 h-5" />
                <span>Exit</span>
              </>
            ) : (
              <>
                <VehicleIcon className="w-5 h-5" />
                <span>Ride</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onEmote}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-lg border-2 border-white flex flex-col items-center justify-center text-[10px] font-bold active:scale-95 transition cursor-pointer"
        >
          <Heart className="w-5 h-5 fill-white" />
          <span>Hug</span>
        </button>
      </div>
    </div>
  );
};
