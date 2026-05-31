import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Play, Square, Copy, Check, Wifi, WifiOff, Leaf } from 'lucide-react';
import { useProfileStore } from '@/features/profile/store/profileStore';

interface Participant {
  userId: string;
  displayName: string;
  isActive: boolean;
  joinedAt: number;
}

interface RoomState {
  roomId: string;
  treeName: string;
  sessionStartedAt: number | null;
  durationMinutes: number;
  collectiveGrowthPoints: number;
  participants: Participant[];
}

type ConnStatus = 'connecting' | 'connected' | 'disconnected';

function getWsUrl(roomId: string, userId: string, name: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const loc = window.location;
  const proto = loc.protocol === 'https:' ? 'wss' : 'ws';
  const params = new URLSearchParams({ roomId, userId, name });
  return `${proto}://${loc.host}${base.replace('/focusbuddy', '')}/ws/oasis?${params}`;
}

function SharedTreeSVG({ growth, participantCount, growing }: { growth: number; participantCount: number; growing: boolean }) {
  const g = Math.max(0, Math.min(100, growth));
  return (
    <svg width="200" height="180" viewBox="0 0 200 180" fill="none">
      <ellipse cx="100" cy="172" rx="52" ry="7" fill="#D6E0D1" opacity="0.5" />
      <motion.g
        style={{ originX: '100px', originY: '172px' }}
        animate={growing ? { rotate: [-0.8, 0.8, -0.8] } : { rotate: 0 }}
        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
      >
        <rect x="93" y="120" width="14" height="52" rx="5" fill="#6B5D52" />
        <path d="M96 140 Q70 126 62 106" fill="none" stroke="#8C7A6B" strokeWidth="5" strokeLinecap="round" />
        <path d="M104 134 Q130 120 138 100" fill="none" stroke="#8C7A6B" strokeWidth="5" strokeLinecap="round" />
        {g > 10 && <ellipse cx="58" cy="100" rx={14 + g * 0.16} ry={12 + g * 0.12} fill="#94A78D" />}
        {g > 10 && <ellipse cx="140" cy="95" rx={12 + g * 0.14} ry={10 + g * 0.1} fill="#C5D1BE" />}
        {g > 20 && <ellipse cx="100" cy="88" rx={18 + g * 0.18} ry={14 + g * 0.14} fill="#A8B5A2" />}
        {g > 40 && <ellipse cx="78" cy="72" rx={14 + g * 0.1} ry={11 + g * 0.08} fill="#C5D1BE" />}
        {g > 40 && <ellipse cx="124" cy="68" rx={12 + g * 0.09} ry={10 + g * 0.07} fill="#A8B5A2" />}
        {g > 60 && <ellipse cx="100" cy="62" rx={16 + g * 0.08} ry={13 + g * 0.06} fill="#E8EDE5" />}
        {g > 80 && Array.from({ length: Math.min(participantCount + 2, 8) }).map((_, i) => (
          <motion.circle
            key={i}
            cx={72 + i * 10}
            cy={60 - (i % 2) * 8}
            r="2.5"
            fill="#D4A373"
            animate={{ opacity: [0.6, 1, 0.6], scale: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 2 + i * 0.3, delay: i * 0.2 }}
          />
        ))}
      </motion.g>
    </svg>
  );
}

function ParticipantDot({ p }: { p: Participant }) {
  const initials = p.displayName.slice(0, 2).toUpperCase();
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="flex flex-col items-center gap-1"
    >
      <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold ${
        p.isActive ? 'bg-[#A8B5A2] text-white' : 'bg-[#D6E0D1] text-[#8C7A6B]'
      }`}>
        {initials}
        <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#F8F4ED] ${
          p.isActive ? 'bg-[#6BAD7E]' : 'bg-[#C0B9B2]'
        }`} />
      </div>
      <span className="text-[9px] text-[#8C7A6B] max-w-[40px] truncate text-center">{p.displayName}</span>
    </motion.div>
  );
}

export function SharedOasisPage() {
  const { user } = useProfileStore();
  const [roomId, setRoomId] = useState(() => {
    const saved = sessionStorage.getItem('fb_room_id');
    return saved ?? Math.random().toString(36).slice(2, 8).toUpperCase();
  });
  const [inputRoom, setInputRoom] = useState('');
  const [joinMode, setJoinMode] = useState(false);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [connStatus, setConnStatus] = useState<ConnStatus>('disconnected');
  const [growing, setGrowing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(25);

  const wsRef = useRef<WebSocket | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const userId = useRef((user.displayName ?? 'gardener').toLowerCase().replace(/\s+/g, '_') + '_' + Math.random().toString(36).slice(2, 5));

  const connect = useCallback((rid: string) => {
    wsRef.current?.close();
    setConnStatus('connecting');
    sessionStorage.setItem('fb_room_id', rid);
    setRoomId(rid);

    const url = getWsUrl(rid, userId.current, user.displayName || 'Gardener');
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnStatus('connected');
      heartbeatRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'heartbeat' }));
      }, 8000);
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === 'room_state') setRoomState(msg as RoomState);
        if (msg.type === 'growth_update') setRoomState(prev => prev ? { ...prev, collectiveGrowthPoints: msg.collectiveGrowthPoints } : prev);
        if (msg.type === 'growth_tick') setGrowing(msg.growing);
      } catch {}
    };

    ws.onclose = () => {
      setConnStatus('disconnected');
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };

    ws.onerror = () => setConnStatus('disconnected');
  }, [user.displayName]);

  useEffect(() => {
    connect(roomId);
    return () => {
      wsRef.current?.close();
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };
  }, []);

  const send = (msg: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  };

  const startSession = () => send({ type: 'start_session', durationMinutes: selectedDuration });
  const endSession   = () => send({ type: 'end_session' });

  const copyCode = async () => {
    await navigator.clipboard.writeText(roomId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoin = () => {
    const code = inputRoom.trim().toUpperCase();
    if (code.length >= 4) {
      setJoinMode(false);
      connect(code);
    }
  };

  const isSessionActive = !!roomState?.sessionStartedAt;
  const participants = roomState?.participants ?? [];
  const activeCount = participants.filter(p => p.isActive).length;
  const growth = roomState?.collectiveGrowthPoints ?? 0;

  return (
    <div className="flex flex-col min-h-[calc(100vh-136px)] py-6 px-4 gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif italic text-xl text-[#6B5D52]">Shared Oasis</h2>
          <p className="text-xs text-[#8C7A6B]/70 mt-0.5">Grow together, grow stronger</p>
        </div>
        <div className="flex items-center gap-1.5">
          {connStatus === 'connected'    && <Wifi size={14} className="text-[#6BAD7E]" />}
          {connStatus === 'connecting'   && <Wifi size={14} className="text-[#D4A373] animate-pulse" />}
          {connStatus === 'disconnected' && <WifiOff size={14} className="text-[#C0B9B2]" />}
          <span className="text-[10px] text-[#8C7A6B]/60 capitalize">{connStatus}</span>
        </div>
      </div>

      {/* Room code */}
      <div className="soft-card p-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[#8C7A6B]/60 uppercase tracking-wider font-medium mb-1">Room Code</p>
          <span className="font-mono text-xl font-bold text-[#6B5D52] tracking-widest">{roomId}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={copyCode}
            className="p-2.5 rounded-xl neumorphic text-[#8C7A6B] flex items-center gap-1.5 text-xs"
          >
            {copied ? <Check size={14} className="text-[#6BAD7E]" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Share'}
          </button>
          <button
            onClick={() => setJoinMode(j => !j)}
            className="p-2.5 rounded-xl neumorphic text-[#8C7A6B] text-xs"
          >
            Join room
          </button>
        </div>
      </div>

      {/* Join input */}
      <AnimatePresence>
        {joinMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex gap-2"
          >
            <input
              value={inputRoom}
              onChange={e => setInputRoom(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              maxLength={8}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#D6E0D1] bg-[#F8F4ED] text-[#6B5D52] font-mono text-base placeholder:text-[#8C7A6B]/40 outline-none focus:border-[#A8B5A2]"
            />
            <button
              onClick={handleJoin}
              className="px-4 py-2.5 rounded-xl bg-[#A8B5A2] text-white text-sm font-medium"
            >
              Join
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shared tree */}
      <div className="flex flex-col items-center py-2">
        <SharedTreeSVG growth={growth} participantCount={participants.length} growing={growing && isSessionActive} />
        <div className="mt-2 text-center">
          <p className="font-serif italic text-[#8C7A6B] text-sm">{roomState?.treeName ?? 'Shared Bonsai'}</p>
          <div className="mt-2 w-48 h-2 bg-[#E8EDE5] rounded-full overflow-hidden mx-auto">
            <motion.div
              className="h-full bg-[#A8B5A2] rounded-full"
              animate={{ width: `${growth}%` }}
              transition={{ type: 'spring', stiffness: 40 }}
            />
          </div>
          <p className="text-[10px] text-[#8C7A6B]/60 mt-1">{growth}% collective growth</p>
        </div>
      </div>

      {/* Participants */}
      <div className="soft-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users size={14} className="text-[#A8B5A2]" />
          <span className="text-xs text-[#8C7A6B] font-medium">
            {participants.length} gardener{participants.length !== 1 ? 's' : ''} · {activeCount} active
          </span>
        </div>
        <div className="flex gap-3 flex-wrap">
          {participants.length === 0 ? (
            <div className="flex items-center gap-2 text-[#8C7A6B]/60 text-sm">
              <Leaf size={14} />
              <span>Waiting for gardeners to arrive…</span>
            </div>
          ) : (
            participants.map(p => <ParticipantDot key={p.userId} p={p} />)
          )}
        </div>
        {!isSessionActive && activeCount > 0 && (
          <p className="text-xs text-[#8C7A6B]/50 mt-3 italic">All active members must be here before starting</p>
        )}
        {isSessionActive && activeCount < participants.length && (
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-xs text-[#D4A373] mt-3"
          >
            ⚠ Some gardeners are inactive — tree growth paused
          </motion.p>
        )}
      </div>

      {/* Duration + action */}
      {!isSessionActive && (
        <div className="flex gap-2 flex-wrap justify-center">
          {[15, 25, 45, 60].map(m => (
            <button
              key={m}
              onClick={() => setSelectedDuration(m)}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedDuration === m ? 'bg-[#A8B5A2] text-white' : 'neumorphic text-[#8C7A6B]'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-center">
        {connStatus !== 'connected' ? (
          <button
            onClick={() => connect(roomId)}
            className="focus-button px-8 py-3.5 text-sm font-medium flex items-center gap-2"
          >
            <Wifi size={16} /> Reconnect
          </button>
        ) : isSessionActive ? (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={endSession}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-medium border-2 border-[#D6E0D1] text-[#8C7A6B]"
          >
            <Square size={16} fill="currentColor" /> End Session
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={startSession}
            disabled={participants.length === 0}
            className="focus-button px-8 py-3.5 text-sm font-medium flex items-center gap-2 disabled:opacity-50"
          >
            <Play size={16} fill="currentColor" /> Start Together ({selectedDuration}m)
          </motion.button>
        )}
      </div>

    </div>
  );
}
