import React, { useState } from 'react';
import { MessageCircle, Mic, MicOff, Send, X } from 'lucide-react';
import type { ChatMessage } from '../types/game';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSend: (text: string, sticker?: string) => void;
  voiceEnabled: boolean;
  voiceStatus: 'off' | 'connecting' | 'connected' | 'error';
  onToggleVoice: () => void;
  localPlayerId: string;
}

const STICKERS = ['❤️', '😘', '🥺', '🧋', '🌸', '🚗', '⛵', '✈️'];

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  onSend,
  voiceEnabled,
  voiceStatus,
  onToggleVoice,
  localPlayerId,
}) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <div className="fixed top-16 right-3 sm:right-5 z-30 flex flex-col items-end gap-2">
      {/* Compact Top-Right Voice + Chat Pills */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleVoice}
          title="Toggle live voice talk with partner"
          className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold shadow-md border transition cursor-pointer ${
            voiceEnabled
              ? voiceStatus === 'connected'
                ? 'bg-emerald-500 text-white border-emerald-300'
                : 'bg-amber-500 text-white border-amber-300'
              : 'bg-white/90 text-slate-700 border-white hover:bg-white'
          }`}
        >
          {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          <span className="hidden sm:inline">
            {voiceEnabled
              ? voiceStatus === 'connected'
                ? 'Voice On'
                : 'Connecting...'
              : 'Talk'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 hover:bg-white text-slate-700 text-xs font-bold shadow-md border border-white transition cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-rose-500" />
          <span className="hidden sm:inline">Chat</span>
          {messages.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
              {messages.length}
            </span>
          )}
        </button>
      </div>

      {/* Expandable Chat Drawer */}
      {open && (
        <div className="w-72 sm:w-80 bg-white/92 backdrop-blur-xl rounded-2xl shadow-2xl border-2 border-rose-100 overflow-hidden flex flex-col">
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white flex items-center justify-between">
            <span className="text-xs font-bold">Couple Chat</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-0.5 rounded hover:bg-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-44 overflow-y-auto p-3 space-y-2 text-xs">
            {messages.length === 0 ? (
              <div className="text-center text-slate-400 py-8">
                Say hi or send a cute sticker to your partner! 💕
              </div>
            ) : (
              messages.map((m) => {
                const isMe = m.senderId === localPlayerId;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 mb-0.5">
                      {m.senderName}
                    </span>
                    <div
                      className={`px-3 py-1.5 rounded-2xl max-w-[85%] break-words ${
                        isMe
                          ? 'bg-rose-500 text-white rounded-br-sm'
                          : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Stickers */}
          <div className="px-2.5 py-1.5 border-t border-slate-100 flex items-center justify-between gap-1 overflow-x-auto">
            {STICKERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSend(s, s)}
                className="text-base hover:scale-125 transition px-1 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-2 border-t border-slate-100 flex gap-1.5">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Message partner..."
              className="flex-1 px-3 py-1.5 rounded-xl bg-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-rose-500 text-white hover:bg-rose-600 transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
