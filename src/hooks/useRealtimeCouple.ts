import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ActiveMissionState,
  ChatMessage,
  GameMode,
  PlayerState,
  VehicleState,
} from '../types/game';

interface UseRealtimeCoupleProps {
  roomCode: string | null;
  localPlayerId: string;
  localName: string;
  onRemotePlayerState: (state: PlayerState) => void;
  onRemoteVehicleState: (vehicle: VehicleState) => void;
  onRemoteMissionSync: (payload: {
    action: 'start' | 'collect' | 'reset';
    missionId?: string;
    itemId?: string;
    missionState?: ActiveMissionState;
    mode?: GameMode;
  }) => void;
}

export function useRealtimeCouple({
  roomCode,
  localPlayerId,
  localName,
  onRemotePlayerState,
  onRemoteVehicleState,
  onRemoteMissionSync,
}: UseRealtimeCoupleProps) {
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<'off' | 'connecting' | 'connected' | 'error'>('off');
  const [isLocalSpeaking, setIsLocalSpeaking] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const callbacksRef = useRef({
    onRemotePlayerState,
    onRemoteVehicleState,
    onRemoteMissionSync,
  });

  useEffect(() => {
    callbacksRef.current = {
      onRemotePlayerState,
      onRemoteVehicleState,
      onRemoteMissionSync,
    };
  }, [onRemotePlayerState, onRemoteVehicleState, onRemoteMissionSync]);

  // Setup hidden audio element for remote WebRTC voice
  useEffect(() => {
    const audio = new Audio();
    audio.autoplay = true;
    remoteAudioRef.current = audio;
    return () => {
      audio.srcObject = null;
      remoteAudioRef.current = null;
    };
  }, []);

  const cleanupPeer = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    setVoiceEnabled(false);
    setVoiceStatus('off');
    setIsLocalSpeaking(false);
  }, []);

  const createPeerConnection = useCallback(
    (stream: MediaStream) => {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = (e) => {
        if (e.candidate && channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: 'rtc_signal',
            payload: {
              senderId: localPlayerId,
              kind: 'ice',
              candidate: e.candidate,
            },
          });
        }
      };

      pc.ontrack = (e) => {
        if (remoteAudioRef.current && e.streams[0]) {
          remoteAudioRef.current.srcObject = e.streams[0];
          remoteAudioRef.current.play().catch(() => {});
        }
        setVoiceStatus('connected');
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setVoiceStatus('connected');
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          setVoiceStatus('connecting');
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [localPlayerId]
  );

  // Connect to Supabase Realtime room
  useEffect(() => {
    if (!roomCode || !isSupabaseConfigured || !supabase) {
      return;
    }

    const channel = supabase.channel(`bubu_dudu_room:${roomCode}`, {
      config: {
        presence: { key: localPlayerId },
        broadcast: { self: false },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ id: string; name: string }>();
        const others = Object.entries(state)
          .filter(([key]) => key !== localPlayerId)
          .flatMap(([, entries]) => entries);
        setPartnerOnline(others.length > 0);
        setPartnerName(others[0]?.name ?? null);
      })
      .on('broadcast', { event: 'player_state' }, ({ payload }) => {
        if (payload && payload.id !== localPlayerId) {
          callbacksRef.current.onRemotePlayerState(payload as PlayerState);
        }
      })
      .on('broadcast', { event: 'vehicle_state' }, ({ payload }) => {
        if (payload && payload.senderId !== localPlayerId) {
          callbacksRef.current.onRemoteVehicleState(payload.vehicle as VehicleState);
        }
      })
      .on('broadcast', { event: 'mission_sync' }, ({ payload }) => {
        if (payload && payload.senderId !== localPlayerId) {
          callbacksRef.current.onRemoteMissionSync(payload);
        }
      })
      .on('broadcast', { event: 'chat_msg' }, ({ payload }) => {
        if (payload) {
          setMessages((prev) => [...prev.slice(-49), payload as ChatMessage]);
        }
      })
      .on('broadcast', { event: 'rtc_signal' }, async ({ payload }) => {
        if (!payload || payload.senderId === localPlayerId) return;
        try {
          if (payload.kind === 'offer') {
            let stream = localStreamRef.current;
            if (!stream && navigator.mediaDevices?.getUserMedia) {
              stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              localStreamRef.current = stream;
              setVoiceEnabled(true);
            }
            if (!stream) return;
            const pc = pcRef.current ?? createPeerConnection(stream);
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            channel.send({
              type: 'broadcast',
              event: 'rtc_signal',
              payload: {
                senderId: localPlayerId,
                kind: 'answer',
                sdp: answer,
              },
            });
          } else if (payload.kind === 'answer' && pcRef.current) {
            await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          } else if (payload.kind === 'ice' && pcRef.current && payload.candidate) {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
          }
        } catch {
          setVoiceStatus('error');
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ id: localPlayerId, name: localName });
        }
      });

    channelRef.current = channel;

    return () => {
      cleanupPeer();
      supabase?.removeChannel(channel);
      channelRef.current = null;
      setPartnerOnline(false);
    };
  }, [roomCode, localPlayerId, localName, cleanupPeer, createPeerConnection]);

  const broadcastPlayerState = useCallback((state: PlayerState) => {
    channelRef.current?.send({
      type: 'broadcast',
      event: 'player_state',
      payload: state,
    });
  }, []);

  const broadcastVehicleState = useCallback(
    (vehicle: VehicleState) => {
      channelRef.current?.send({
        type: 'broadcast',
        event: 'vehicle_state',
        payload: { senderId: localPlayerId, vehicle },
      });
    },
    [localPlayerId]
  );

  const broadcastMissionSync = useCallback(
    (payload: {
      action: 'start' | 'collect' | 'reset';
      missionId?: string;
      itemId?: string;
      missionState?: ActiveMissionState;
      mode?: GameMode;
    }) => {
      channelRef.current?.send({
        type: 'broadcast',
        event: 'mission_sync',
        payload: { senderId: localPlayerId, ...payload },
      });
    },
    [localPlayerId]
  );

  const sendChatMessage = useCallback(
    (msg: ChatMessage) => {
      setMessages((prev) => [...prev.slice(-49), msg]);
      channelRef.current?.send({
        type: 'broadcast',
        event: 'chat_msg',
        payload: msg,
      });
    },
    []
  );

  const toggleVoice = useCallback(async () => {
    if (voiceEnabled) {
      cleanupPeer();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceStatus('error');
      return;
    }

    try {
      setVoiceStatus('connecting');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      setVoiceEnabled(true);

      // Simple voice activity detection for glowing speaking ring
      try {
        const audioCtx = new AudioContext();
        const src = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!localStreamRef.current) {
            audioCtx.close().catch(() => {});
            return;
          }
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          setIsLocalSpeaking(avg > 18);
          requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // ignore AudioContext restriction
      }

      if (channelRef.current) {
        const pc = createPeerConnection(stream);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        channelRef.current.send({
          type: 'broadcast',
          event: 'rtc_signal',
          payload: {
            senderId: localPlayerId,
            kind: 'offer',
            sdp: offer,
          },
        });
      } else {
        // Local mic active in demo/solo mode
        setVoiceStatus('connected');
      }
    } catch {
      setVoiceStatus('error');
      setVoiceEnabled(false);
    }
  }, [voiceEnabled, cleanupPeer, createPeerConnection, localPlayerId]);

  return {
    partnerOnline,
    partnerName,
    messages,
    voiceEnabled,
    voiceStatus,
    isLocalSpeaking,
    broadcastPlayerState,
    broadcastVehicleState,
    broadcastMissionSync,
    sendChatMessage,
    toggleVoice,
  };
}
