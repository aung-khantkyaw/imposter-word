import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  Clipboard,
  Crown,
  Eye,
  Gamepad2,
  Home as HomeIcon,
  LogIn,
  MessageSquare,
  Mic,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Timer as TimerIcon,
  Trophy,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AvatarPicker from "./components/AvatarPicker";
import ChatPanel from "./components/ChatPanel";
import { avatars, categories, playerColors } from "./lib/constants";
import { socket } from "./lib/socket";

const categoryMeta = {
  Fruits: ["Fruit Bank", "Apples, citrus, berries"],
  Countries: ["World Grid", "Nations and maps"],
  Foods: ["Food Vault", "Lunches and dishes"],
  Animals: ["Wild Index", "Creatures and habitats"],
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

const getColor = (player) =>
  playerColors[(player?.avatarId || 0) % playerColors.length];
const roomModeLabel = (mode) =>
  mode === "offline" ? "Face-to-Face" : "Remote Online";

function AppFrame({ state, isConnected, children }) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#050508] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#161622_1px,transparent_1px),linear-gradient(to_bottom,#161622_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-full max-w-4xl -translate-x-1/2 bg-[radial-gradient(circle_at_50%_0%,rgba(163,230,53,0.08),transparent_70%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col">
        <div className="relative z-50 flex h-16 items-center justify-between rounded-b-2xl border-b border-white/10 bg-[#0a0a0f] px-4 shadow-lg sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-400 text-black shadow-[0_0_15px_rgba(163,230,53,0.3)]">
              <Gamepad2 size={19} strokeWidth={2.7} />
            </div>
            <h1 className="neon-text text-lg font-black uppercase italic tracking-tighter text-lime-400 sm:text-xl">
              Imposter{" "}
              <span className="font-extrabold not-italic text-slate-100">
                Word
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-1">
              <div
                className={`h-1.5 w-1.5 rounded-full ${isConnected ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" : "bg-violet-400"} animate-pulse`}
              />
              <span className="hidden text-[9px] font-bold uppercase tracking-widest text-violet-300 sm:inline">
                {isConnected ? "Socket Active" : "Local Sync"}
              </span>
            </div>
            {state?.room && (
              <div className="rounded-md border border-lime-400/20 bg-lime-400/10 px-2 py-0.5 font-mono text-xs font-bold text-lime-400">
                ROOM: {state.room.code}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-center py-4">
          {children}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-8 right-8 hidden rotate-12 select-none text-[96px] font-black uppercase leading-none tracking-tighter text-white opacity-5 md:block">
        SUSPECT
        <br />
        REVEALED
      </div>
    </main>
  );
}

function HomeScreen({ profile, setProfile, onJoin, onCreate }) {
  return (
    <div className="relative z-10 mx-auto flex min-h-[80vh] w-full max-w-md flex-col items-center justify-center p-4 text-slate-100">
      <div className="pointer-events-none absolute left-1/2 top-20 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-lime-400/10 blur-3xl" />

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-8 text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime-400/20 bg-lime-400/10 px-3.5 py-1.5 font-mono text-[10px] tracking-wider text-lime-400">
          <Sparkles size={12} className="animate-spin" />
          MULTIPLAYER SOCIAL DEDUCTION
        </div>
        <h2 className="text-5xl font-black uppercase italic tracking-tighter text-lime-400 drop-shadow-[0_2px_15px_rgba(163,230,53,0.2)]">
          Imposter
        </h2>
        <h2 className="mt-1 text-4xl font-extrabold tracking-widest text-white">
          WORD
        </h2>
        <p className="mt-3 px-4 text-xs font-medium text-white/50 sm:text-sm">
          A modern party game of secret words, subtle clues, and absolute
          deception.
        </p>
      </motion.div>

      <div className="w-full space-y-5">
        <motion.button
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={onCreate}
          className="group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-5 text-left shadow-2xl transition-all hover:bg-white/[0.08]"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-lime-400 bg-lime-400 p-3 text-black shadow-[0_0_10px_rgba(163,230,53,0.3)] transition-transform group-hover:scale-105">
              <Gamepad2 size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Create a New Room
              </h3>
              <p className="text-xs text-white/50">
                Host a lobby, choose category and game mode
              </p>
            </div>
          </div>
          <div className="rounded-lg bg-white/10 p-2 transition-all group-hover:bg-lime-400 group-hover:text-[#050508]">
            <ArrowRight size={16} />
          </div>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl"
        >
          <div className="absolute right-0 top-0 h-full w-[4px] bg-lime-400/50 shadow-[0_0_15px_rgba(163,230,53,0.5)]" />
          <h3 className="mb-4 flex items-center gap-2 text-sm font-black uppercase italic tracking-wider text-lime-400">
            <span className="inline-block h-2 w-2 animate-ping rounded-full bg-lime-400" />
            Join Existing Room
          </h3>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
                Your Player Alias
              </span>
              <input
                value={profile.name}
                onChange={(event) =>
                  setProfile((prev) => ({ ...prev, name: event.target.value }))
                }
                maxLength={40}
                placeholder="e.g. CyberNinja"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white outline-none transition focus:border-lime-400 focus:ring-1 focus:ring-lime-400/40"
              />
            </label>

            <AvatarPicker
              value={profile.avatarId}
              onChange={(avatarId) =>
                setProfile((prev) => ({ ...prev, avatarId }))
              }
            />

            <label className="block">
              <span className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
                4-Digit Room Code
              </span>
              <input
                value={profile.roomCode}
                onChange={(event) =>
                  setProfile((prev) => ({
                    ...prev,
                    roomCode: event.target.value.toUpperCase(),
                  }))
                }
                maxLength={4}
                placeholder="0000"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center font-mono text-lg font-bold tracking-widest text-lime-400 outline-none transition focus:border-lime-400 focus:ring-1 focus:ring-lime-400/40"
              />
            </label>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={onJoin}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-white font-black uppercase tracking-widest text-black shadow-[0_0_20px_rgba(255,255,255,0.15)] transition hover:bg-neutral-200"
            >
              Join Station <LogIn size={18} />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function CreateRoomScreen({
  profile,
  setProfile,
  options,
  setOptions,
  onBack,
  onSubmit,
}) {
  return (
    <div className="relative z-10 mx-auto flex min-h-[90vh] w-full max-w-md flex-col p-4 text-slate-100">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-white/60 transition hover:text-white"
        >
          <ArrowLeft size={18} />
        </button>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-lime-400">
          Lobby Generator
        </span>
        <div className="w-9" />
      </div>

      <h2 className="mb-5 text-3xl font-black uppercase italic tracking-tighter text-lime-400">
        Lobby Settings
      </h2>

      <div className="flex-1 space-y-5 pb-4">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <label className="block">
            <span className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
              Host Alias Name
            </span>
            <input
              value={profile.name}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, name: event.target.value }))
              }
              maxLength={40}
              placeholder="e.g. MasterImposter"
              className="w-full rounded-xl border border-white/10 bg-[#0a0a0f]/50 px-4 py-3 text-sm font-medium text-white outline-none transition focus:border-lime-400 focus:ring-1 focus:ring-lime-400/40"
            />
          </label>
          <AvatarPicker
            value={profile.avatarId}
            onChange={(avatarId) =>
              setProfile((prev) => ({ ...prev, avatarId }))
            }
          />
        </div>

        <div>
          <span className="mb-2.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
            Select Word Category
          </span>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category) => {
              const selected = options.category === category;
              return (
                <motion.button
                  key={category}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setOptions((prev) => ({ ...prev, category }))}
                  className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? "border-2 border-lime-400 bg-lime-400 text-black shadow-[0_0_15px_rgba(163,230,53,0.3)]"
                      : "border-white/10 bg-white/5 text-white/60 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  <span className="mb-2 block text-2xl">
                    {categoryMeta[category][0].split(" ")[0]}
                  </span>
                  <span className="mb-1 block text-xs font-extrabold uppercase tracking-wider">
                    {categoryMeta[category][0].split(" ").slice(1).join(" ")}
                  </span>
                  <span
                    className={`block text-[10px] font-mono leading-tight ${selected ? "text-black/60" : "text-white/40"}`}
                  >
                    {categoryMeta[category][1]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
              <Users size={14} className="text-lime-400" /> Player Limit
            </span>
            <span className="rounded border border-lime-400/20 bg-lime-400/10 px-2 py-0.5 font-mono text-xs font-bold text-lime-400">
              {options.maxPlayers} Max
            </span>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="3"
              max="10"
              value={options.maxPlayers}
              onChange={(event) =>
                setOptions((prev) => ({
                  ...prev,
                  maxPlayers: Number(event.target.value),
                }))
              }
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-lime-400"
            />
            <span className="font-mono text-xs text-white/30">3-10</span>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="block border-b border-white/10 pb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
            Game Mode
          </span>
          {[
            [
              "online",
              "Online Remote",
              "Typed clues and chat debate for remote play.",
            ],
            [
              "offline",
              "Offline Face-to-Face",
              "Speak clues aloud; phones only show turns and voting.",
            ],
          ].map(([mode, title, copy]) => (
            <button
              key={mode}
              onClick={() => setOptions((prev) => ({ ...prev, mode }))}
              className={`flex w-full items-start justify-between gap-4 rounded-xl border p-3 text-left transition ${
                options.mode === mode
                  ? "border-lime-400/35 bg-lime-400/10"
                  : "border-white/10 bg-[#0a0a0f]/40"
              }`}
            >
              <span>
                <span className="block text-sm font-extrabold text-white">
                  {title}
                </span>
                <span className="mt-0.5 block text-xs leading-normal text-white/45">
                  {copy}
                </span>
              </span>
              <span
                className={`mt-1 h-5 w-10 rounded-full transition ${options.mode === mode ? "bg-lime-400" : "bg-white/20"}`}
              >
                <span
                  className={`block h-4 w-4 translate-y-0.5 rounded-full bg-white transition ${options.mode === mode ? "translate-x-5 bg-black" : "translate-x-0.5"}`}
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onSubmit}
        className="flex h-16 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-violet-900 bg-violet-600 text-lg font-black uppercase italic tracking-tighter text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 active:translate-y-1 active:border-b-0"
      >
        <Sparkles size={18} /> Generate Station Lobby
      </button>
    </div>
  );
}

function LobbyScreen({ state, onStart, onChat }) {
  const [copied, setCopied] = useState(false);
  const currentParticipants = state.players.length;
  const startDisabled = currentParticipants < 3;

  const copyInvite = () => {
    navigator.clipboard?.writeText(
      `Join my Imposter Word lobby. Code: ${state.room.code}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-[90vh] w-full max-w-md flex-col p-4 text-slate-100">
      {state.room.mode === "online" && (
        <ChatPanel
          messages={state.chat}
          onSend={onChat}
          me={state.me}
          players={state.players}
        />
      )}

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-lime-400 shadow-[0_0_8px_#a3e635]" />
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-lime-400/85">
            {roomModeLabel(state.room.mode)} Terminal
          </span>
        </div>
        <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-xs font-bold text-violet-300">
          {state.room.category}
        </span>
      </div>

      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 text-center shadow-xl"
      >
        <div className="absolute left-0 top-0 h-[3px] w-full bg-lime-400" />
        <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-lime-400">
          Lobby Entrance Authorization
        </span>
        <h3 className="select-all font-mono text-4xl font-black tracking-widest text-white">
          {state.room.code}
        </h3>
        <p className="mt-1.5 text-xs font-medium text-white/55">
          Mode:{" "}
          <span className="font-extrabold uppercase text-lime-400">
            {roomModeLabel(state.room.mode)}
          </span>
        </p>
        <div className="mt-4 flex justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={copyInvite}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${copied ? "bg-lime-400 text-black shadow-[0_0_15px_rgba(163,230,53,0.4)]" : "border border-white/10 bg-[#0a0a0f] text-white/70 hover:border-white/30"}`}
          >
            {copied ? <Check size={13} /> : <Clipboard size={13} />}
            {copied ? "COPIED INVITE DETAILS" : "COPY INVITE DETAILS"}
          </motion.button>
        </div>
      </motion.div>

      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between px-1">
          <h4 className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
            <Users size={14} className="text-lime-400" />
            Joined Crew ({currentParticipants} / {state.room.maxPlayers})
          </h4>
          <span className="font-mono text-[10px] font-bold text-white/30">
            Min 3 players
          </span>
        </div>

        <div className="max-h-[45vh] space-y-2.5 overflow-y-auto pr-1">
          {state.players.map((player, index) => {
            const isLocal = player.id === state.me?.id;
            const color = getColor(player);
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className={`flex items-center justify-between rounded-xl border p-3.5 transition-all ${isLocal ? "border-lime-400/30 bg-lime-400/10" : "border-white/10 bg-white/5"}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl border text-xl"
                    style={{
                      borderColor: color,
                      backgroundColor: `${color}22`,
                    }}
                  >
                    {avatars[player.avatarId] || avatars[0]}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-white">
                        {player.name}
                      </span>
                      {player.isHost && (
                        <span className="flex items-center gap-0.5 rounded border border-lime-400/30 bg-lime-400/20 px-1 py-0.5 font-mono text-[9px] font-bold uppercase text-lime-400">
                          <Crown size={9} /> Host
                        </span>
                      )}
                    </div>
                    <span className="block font-mono text-[10px] text-white/40">
                      {isLocal ? "YOU - Connected" : "Status: Active"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime-400 shadow-[0_0_8px_rgba(163,230,53,0.5)]" />
                  <span className="font-mono text-[10px] font-black uppercase text-lime-400">
                    Ready
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 pt-6">
        {state.me?.isHost ? (
          <button
            onClick={onStart}
            disabled={startDisabled}
            className={`flex h-16 w-full items-center justify-center gap-2 rounded-2xl text-lg font-black uppercase italic tracking-tighter transition-all ${startDisabled ? "cursor-not-allowed border border-white/10 bg-white/5 text-white/20" : "border-b-4 border-violet-900 bg-violet-600 text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500 active:translate-y-1 active:border-b-0"}`}
          >
            <Play size={18} />{" "}
            {startDisabled ? "Need 3 Players" : "Launch Round"}{" "}
            {!startDisabled && <ArrowRight size={18} />}
          </button>
        ) : (
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-lime-400/35 bg-lime-400/10 font-mono text-xs text-lime-400">
              ...
            </div>
            <div>
              <span className="block text-sm font-extrabold text-white/95">
                Waiting for Captain...
              </span>
              <span className="text-xs leading-normal text-white/40">
                The room is syncing. Host will launch the round.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RevealScreen({ state, onReady }) {
  const [revealed, setRevealed] = useState(false);
  const [ready, setReady] = useState(false);
  const isImposter = state.me?.role === "imposter";

  const confirm = () => {
    setReady(true);
    onReady();
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-[85vh] w-full max-w-md flex-col items-center justify-center p-4 text-slate-100">
      <div className="mb-6 text-center">
        <span className="rounded-full border border-lime-400/20 bg-lime-400/10 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-lime-400">
          Decryption Stage 1: Identity Extraction
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="hidden"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full"
          >
            <div className="relative flex flex-col items-center space-y-6 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-8 text-center shadow-2xl">
              <div className="absolute left-0 top-0 w-full border-b border-amber-400/20 bg-amber-400/10 py-2.5 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                CONFIDENTIAL - PRIVATE SCREEN
              </div>
              <div className="mt-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-black text-lime-400 shadow-2xl">
                <Eye size={36} className="animate-pulse" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-black uppercase italic tracking-tighter text-white">
                  Decrypt Entry Card
                </h3>
                <p className="px-4 text-xs leading-normal text-white/50">
                  Your encrypted profile holds your secret role assignment.
                </p>
              </div>
              <button
                onClick={() => setRevealed(true)}
                className="flex h-16 w-full items-center justify-center rounded-2xl border-b-4 border-violet-900 bg-violet-600 text-lg font-black uppercase italic tracking-tighter text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 active:translate-y-1 active:border-b-0"
              >
                Decrypt Assignment
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="shown"
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full"
          >
            <div
              className={`relative flex flex-col items-center space-y-7 overflow-hidden rounded-[42px] border p-8 text-center shadow-2xl ${isImposter ? "border-red-500/20 bg-gradient-to-br from-red-950/20 via-black to-black" : "border-lime-400/20 bg-gradient-to-br from-violet-900/10 via-black to-black"}`}
            >
              <div className="absolute left-0 top-0 w-full border-b border-lime-400/15 bg-lime-400/10 py-2 font-mono text-[9px] font-black uppercase tracking-widest text-lime-400">
                Identity Decrypted Successfully
              </div>
              <div className="mt-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-black shadow-2xl">
                <Shield
                  className={
                    isImposter
                      ? "animate-bounce text-red-500"
                      : "animate-pulse text-lime-400"
                  }
                  size={44}
                />
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/30">
                  Profile Status
                </span>
                <h3
                  className={`text-4xl font-black uppercase italic tracking-tighter ${isImposter ? "text-red-500" : "text-lime-400"}`}
                >
                  {state.me?.role}
                </h3>
              </div>
              <div className="relative w-full rounded-2xl border border-white/10 bg-black p-5">
                <span className="mb-1 block font-mono text-[9px] font-bold uppercase tracking-wider text-white/40">
                  {isImposter
                    ? "CLASSIFIED IMPOSTER HINT"
                    : "CLASSIFIED SECRET WORD"}
                </span>
                <h4 className="font-mono text-3xl font-black uppercase tracking-widest text-lime-400 drop-shadow-[0_0_8px_rgba(163,230,53,0.3)]">
                  {state.me?.secretWord}
                </h4>
              </div>
              <div className="rounded-xl border border-white/5 bg-[#0a0a0f]/60 p-4 px-2 text-xs leading-relaxed text-white/50">
                <span className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-white">
                  Mission Directive:
                </span>
                {isImposter
                  ? "Blend in using the hint. Figure out the crew word and avoid suspicion."
                  : "Give one careful clue that proves you know the word without making it obvious."}
              </div>
              <button
                disabled={ready}
                onClick={confirm}
                className={`flex h-16 w-full items-center justify-center gap-2 rounded-2xl text-lg font-black uppercase italic tracking-tighter transition-all ${ready ? "cursor-not-allowed border border-white/10 bg-white/5 text-white/20" : "bg-lime-400 text-black shadow-[0_0_20px_rgba(163,230,53,0.25)] hover:bg-lime-300"}`}
              >
                {ready ? (
                  <>
                    <CheckCircle size={16} /> Marked Ready
                  </>
                ) : (
                  "Proceed to Cabin"
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SyncedTimer({ startedAt, duration }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = startedAt
    ? Math.max(0, duration - Math.floor((now - startedAt) / 1000))
    : duration;
  return (
    <span className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0a0a0f] px-3 py-1 font-mono text-sm font-black text-lime-400 shadow-[0_0_10px_rgba(163,230,53,0.15)]">
      <TimerIcon size={14} />
      {String(Math.floor(left / 60)).padStart(2, "0")}:
      {String(left % 60).padStart(2, "0")}
    </span>
  );
}

function GameScreen({ state, onChat, onClue, onNextTurn, onVoting, onVote }) {
  const [clue, setClue] = useState("");
  const online = state.room.mode === "online";
  const isVoting = state.room.status === "voting";
  const activePlayer = state.players.find(
    (player) => player.id === state.game.activePlayerId,
  );
  const myVote = state.me?.id ? state.game.votes?.[state.me.id] : null;

  const submitClue = (event) => {
    event.preventDefault();
    if (!clue.trim()) return;
    onClue(clue.trim());
    setClue("");
  };

  return (
    <div className="relative z-10 mx-auto flex min-h-[90vh] w-full max-w-md flex-col p-4 text-slate-100">
      {online && (
        <ChatPanel
          messages={state.chat}
          onSend={onChat}
          me={state.me}
          players={state.players}
        />
      )}

      <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5 shadow-md">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/30">
            ROUND {state.room.currentRound} OF 5 - CATEGORY
          </span>
          <h4 className="text-base font-black uppercase italic tracking-tighter text-lime-400">
            {state.room.category}
          </h4>
        </div>
        <SyncedTimer
          startedAt={state.game.timerStartedAt}
          duration={state.game.timerDuration}
        />
      </div>

      <div className="mb-4 text-center">
        {isVoting ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 font-mono text-[10px] text-red-400">
            <AlertCircle size={13} />{" "}
            <span className="font-black uppercase tracking-widest">
              Vote Session: Cast Secret Ballots
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-lime-400/20 bg-lime-400/5 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-lime-400">
            {online ? <MessageSquare size={13} /> : <Mic size={13} />}{" "}
            {online
              ? "Examination: Transmit 1 Clue"
              : `Now Speaking: ${activePlayer?.name || "Player"}`}
          </div>
        )}
      </div>

      {!online && !isVoting && (
        <div className="mb-4 rounded-[28px] border border-lime-400/20 bg-white/5 p-6 text-center shadow-2xl">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-lime-400">
            Offline Turn Indicator
          </p>
          <h2 className="mt-3 text-4xl font-black uppercase italic tracking-tighter text-white">
            {activePlayer?.name || "Player"}
          </h2>
          <p className="mt-2 text-xs text-white/45">
            Speak the clue out loud. No typed clues or chat in this mode.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={onNextTurn}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-lime-400 font-black uppercase tracking-wider text-black"
            >
              <ArrowRight size={15} /> Next Turn
            </button>
            {state.me?.isHost && (
              <button
                onClick={onVoting}
                className="h-12 rounded-xl border border-red-500/25 bg-red-500/10 font-black uppercase tracking-wider text-red-400"
              >
                Go to Voting
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mb-4 max-h-[48vh] flex-1 space-y-3.5 overflow-y-auto pr-1">
        {state.players.map((player) => {
          const color = getColor(player);
          const isLocal = player.id === state.me?.id;
          const playerClue = state.game.clues?.[player.id];
          const voteCount = Object.values(state.game.votes || {}).filter(
            (targetId) => targetId === player.id,
          ).length;
          return (
            <div
              key={player.id}
              className={`relative overflow-hidden rounded-2xl border bg-white/5 p-4 transition-all ${isLocal ? "border-lime-400/30 bg-lime-400/[0.03]" : "border-white/10"}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg border text-lg"
                    style={{
                      borderColor: color,
                      backgroundColor: `${color}22`,
                    }}
                  >
                    {avatars[player.avatarId] || avatars[0]}
                  </div>
                  <div>
                    <h5 className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-white">
                      {player.name}
                      {isLocal && (
                        <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-lime-400">
                          (YOU)
                        </span>
                      )}
                    </h5>
                    {isLocal && (
                      <span className="block font-mono text-[10px] font-black uppercase tracking-wider text-lime-400">
                        Your Secret: {state.me?.secretWord}
                      </span>
                    )}
                  </div>
                </div>

                {isVoting && (
                  <div className="flex items-center gap-2">
                    {voteCount > 0 && (
                      <span className="rounded-lg border border-red-500/25 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] font-black text-red-400">
                        {voteCount} v
                      </span>
                    )}
                    {!isLocal && (
                      <button
                        disabled={Boolean(myVote)}
                        onClick={() => onVote(player.id)}
                        className={`rounded-xl px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest transition ${
                          myVote === player.id
                            ? "bg-red-500 text-black"
                            : myVote
                              ? "cursor-not-allowed border border-white/5 bg-white/5 text-white/10"
                              : "border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-black"
                        }`}
                      >
                        {myVote === player.id ? "Voted" : "Cast Vote"}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {online ? (
                playerClue ? (
                  <div className="rounded-xl border border-l-2 border-white/5 border-l-lime-400 bg-[#0a0a0f]/80 p-3 pl-4 text-xs font-medium leading-normal text-white/85">
                    "{playerClue}"
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-2 py-2 font-mono text-xs text-white/30">
                    <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-lime-400/40" />
                    Encrypted transmission pending...
                  </div>
                )
              ) : (
                <div className="rounded-xl border border-white/5 bg-[#0a0a0f]/70 p-3 font-mono text-[10px] uppercase tracking-wider text-white/35">
                  Offline clue spoken aloud
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {!isVoting && online && !state.game.clues?.[state.me?.id] && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="relative z-20 rounded-2xl border border-lime-400/20 bg-white/5 p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-lime-400">
                Secret:{" "}
                <span className="underline">{state.me?.secretWord}</span>
              </span>
            </div>
            <form onSubmit={submitClue} className="space-y-3">
              <input
                value={clue}
                onChange={(event) => setClue(event.target.value)}
                maxLength={160}
                placeholder="Write exactly 1 sentence clue"
                className="w-full rounded-xl border border-white/10 bg-[#0a0a0f]/80 px-4 py-3 text-sm font-medium text-white outline-none transition focus:border-lime-400 focus:ring-1 focus:ring-lime-400/40"
              />
              <button
                type="submit"
                className="flex h-14 w-full items-center justify-center gap-1.5 rounded-xl bg-lime-400 text-xs font-black uppercase tracking-widest text-black shadow-[0_0_15px_rgba(163,230,53,0.2)] transition hover:bg-lime-300"
              >
                Submit Assigned Clue <ArrowRight size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {!isVoting && online && state.game.clues?.[state.me?.id] && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400 shadow-[0_0_8px_#a3e635]" />
          <span className="font-mono text-xs text-white/50">
            Clue submitted. Waiting for remaining records...
          </span>
        </div>
      )}

      {isVoting && myVote && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
          <span className="font-mono text-xs text-white/50">
            Ballot recorded. Waiting for remaining votes...
          </span>
        </div>
      )}
    </div>
  );
}

function ScoreboardScreen({ state, onAgain, onLobby }) {
  const verdict = state.game.verdict;
  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  const imposter = state.players.find(
    (player) => player.id === verdict?.imposterId,
  );
  const crewWon = verdict?.winnerRole === "crewmates";

  return (
    <div className="relative z-10 mx-auto flex min-h-[92vh] w-full max-w-md flex-col p-4 text-slate-100">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-6 text-center"
      >
        <span className="rounded-full border border-lime-400/20 bg-lime-400/10 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-lime-400">
          Operation Completed - Decrypt Log
        </span>
        <div
          className={`relative mt-5 overflow-hidden rounded-[32px] border p-6 shadow-2xl ${crewWon ? "border-lime-400/20 bg-gradient-to-br from-violet-900/10 via-black to-black" : "border-red-500/20 bg-gradient-to-br from-red-950/10 via-black to-black"}`}
        >
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-white/30">
            Voting Verdict Confession
          </span>
          <h2 className="mt-1.5 text-base font-extrabold leading-tight text-white">
            "{imposter?.name || "Unknown"}" was the{" "}
            <span className="font-black uppercase italic tracking-tighter text-red-500">
              Imposter
            </span>
          </h2>
          <div className="mt-4 text-3xl font-black italic tracking-tighter">
            {crewWon ? (
              <span className="block text-lime-400 drop-shadow-[0_0_8px_rgba(163,230,53,0.3)]">
                CREW VICTORY
              </span>
            ) : (
              <span className="block text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">
                IMPOSTER EVADED
              </span>
            )}
          </div>
          <p className="mx-auto mt-2 max-w-xs px-1 text-xs leading-relaxed text-white/40">
            {crewWon
              ? "The crew localized and ejected the suspicious signal."
              : "The imposter deceived the room and survived the override."}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/5 pt-3 font-mono text-xs">
            <div className="rounded-xl border border-white/10 bg-black p-2.5 text-left">
              <span className="mb-0.5 block text-[9px] font-bold uppercase text-white/30">
                Crew Word
              </span>
              <span className="text-sm font-extrabold uppercase tracking-widest text-lime-400">
                {verdict?.targetWord}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-black p-2.5 text-left">
              <span className="mb-0.5 block text-[9px] font-bold uppercase text-white/30">
                Imposter Hint
              </span>
              <span className="text-sm font-extrabold uppercase tracking-widest text-red-400">
                {verdict?.imposterWord}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between px-1">
          <h4 className="flex items-center gap-1.5 font-mono text-[9px] font-black uppercase tracking-widest text-white/40">
            <Trophy size={13} className="text-lime-400" /> Agent Scoreboard
          </h4>
          <span className="font-mono text-[9px] font-bold text-white/30">
            Total scores accumulated
          </span>
        </div>
        <div className="max-h-[40vh] space-y-2 overflow-y-auto pr-1">
          {sorted.map((player, index) => {
            const isLocal = player.id === state.me?.id;
            const color = getColor(player);
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className={`flex items-center justify-between rounded-xl border p-3.5 transition-all ${isLocal ? "border-lime-400/30 bg-white/5" : "border-white/10 bg-[#0a0a0f]"}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 text-center font-mono text-xs font-bold ${index === 0 ? "text-lime-400" : "text-white/30"}`}
                  >
                    {index === 0 ? "TOP" : `#${index + 1}`}
                  </div>
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg border text-lg"
                    style={{
                      borderColor: color,
                      backgroundColor: `${color}22`,
                    }}
                  >
                    {avatars[player.avatarId] || avatars[0]}
                  </div>
                  <div>
                    <h5 className="flex items-center gap-1 text-sm font-bold text-white">
                      {player.name}
                      {isLocal && (
                        <span className="font-mono text-[8px] text-white/45">
                          (YOU)
                        </span>
                      )}
                    </h5>
                    <span className="block font-mono text-[9px] text-white/40">
                      {player.isHost ? "Class: Host" : "Class: Player"}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-sm font-black text-white">
                  {player.score} pts
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {state.me?.isHost ? (
        <div className="grid grid-cols-2 gap-3 pt-6">
          <button
            onClick={onAgain}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl border-b-4 border-violet-900 bg-violet-600 text-base font-black uppercase italic tracking-tighter text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 active:translate-y-1 active:border-b-0"
          >
            <RotateCcw size={16} /> Play Next
          </button>
          <button
            onClick={onLobby}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black text-[10px] font-extrabold uppercase tracking-widest text-white/65 transition hover:bg-white/5"
          >
            <HomeIcon size={15} /> Lobby
          </button>
        </div>
      ) : (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="inline-block h-2 w-2 animate-ping rounded-full bg-lime-400 shadow-[0_0_8px_#a3e635]" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/40">
            Scoreboard synced. Waiting for host commands.
          </span>
        </div>
      )}
    </div>
  );
}

function GameOverScreen({ state, onRestart, onExit }) {
  const sortedPlayers = [...state.players].sort((a, b) => b.score - a.score);

  return (
    <div className="relative z-10 mx-auto flex min-h-[90vh] w-full max-w-md flex-col items-center justify-center p-4 text-slate-100">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full space-y-5 rounded-[32px] border border-white/10 bg-white/5 p-6 text-center shadow-2xl"
      >
        <div>
          <h2 className="text-4xl font-black uppercase italic tracking-tighter text-lime-400">
            Game Over
          </h2>
          <p className="mt-2 text-sm text-white/60">Final Scores:</p>
        </div>

        <div className="max-h-[40vh] space-y-2 overflow-y-auto pr-1">
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className={`flex items-center justify-between rounded-xl border p-3.5 ${
                index === 0
                  ? "border-lime-400/30 bg-lime-400/[0.03]"
                  : "border-white/10 bg-[#0a0a0f]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 text-center font-mono text-xs font-bold ${
                    index === 0 ? "text-lime-400" : "text-white/30"
                  }`}
                >
                  {`#${index + 1}`}
                </div>
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg border text-lg"
                  style={{
                    borderColor: getColor(player),
                    backgroundColor: `${getColor(player)}22`,
                  }}
                >
                  {avatars[player.avatarId] || avatars[0]}
                </div>
                <span className="text-sm font-bold text-white">
                  {player.name}
                </span>
              </div>
              <span className="font-mono text-sm font-black text-white">
                {player.score} pts
              </span>
            </div>
          ))}
        </div>

        {state.me?.isHost ? (
          <div className="flex gap-3 pt-4">
            <button
              onClick={onRestart}
              className="flex-1 rounded-xl bg-lime-500 py-3 font-bold text-black"
            >
              Restart Game
            </button>
            <button
              onClick={onExit}
              className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white"
            >
              Exit Room
            </button>
          </div>
        ) : (
          <p className="pt-4 text-sm text-white/60">
            Waiting for the host to restart or exit the room...
          </p>
        )}
      </motion.div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [profile, setProfile] = useState({
    name: "",
    roomCode: "",
    avatarId: 0,
  });
  const [options, setOptions] = useState({
    category: "Fruits",
    maxPlayers: 5,
    mode: "online",
  });
  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    const onState = (nextState) => {
      setState(nextState);
      if (nextState?.room?.status)
        setScreen(
          nextState.room.status === "lobby" ? "lobby" : nextState.room.status,
        );
    };
    const onCreated = ({ roomCode }) =>
      setProfile((prev) => ({ ...prev, roomCode }));
    const onError = ({ message }) => setError(message);
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    const onRoomClosed = () => {
      setState(null);
      setScreen("home");
      alert("The host has closed the room.");
    };

    socket.on("room_state", onState);
    socket.on("room_created", onCreated);
    socket.on("server_error", onError);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("room_closed", onRoomClosed);
    return () => {
      socket.off("room_state", onState);
      socket.off("room_created", onCreated);
      socket.off("server_error", onError);
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("room_closed", onRoomClosed);
    };
  }, []);

  const roomCode = useMemo(
    () => state?.room?.code || profile.roomCode,
    [state?.room?.code, profile.roomCode],
  );
  const emit = (event, payload = {}) =>
    socket.emit(event, { roomCode, ...payload });
  const createRoom = () =>
    socket.emit("room_create", {
      name: profile.name,
      avatarId: profile.avatarId,
      ...options,
    });
  const joinRoom = () =>
    socket.emit("room_join", {
      roomCode: profile.roomCode,
      name: profile.name,
      avatarId: profile.avatarId,
    });

  return (
    <AppFrame state={state} isConnected={isConnected}>
      <AnimatePresence>
        {error && (
          <motion.button
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onClick={() => setError("")}
            className="fixed left-1/2 top-4 z-[60] w-[min(92vw,520px)] -translate-x-1/2 rounded-xl border border-red-500/30 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200 shadow-2xl"
          >
            {error}
          </motion.button>
        )}
      </AnimatePresence>

      {screen === "home" && (
        <HomeScreen
          profile={profile}
          setProfile={setProfile}
          onJoin={joinRoom}
          onCreate={() => setScreen("create")}
        />
      )}
      {screen === "create" && (
        <CreateRoomScreen
          profile={profile}
          setProfile={setProfile}
          options={options}
          setOptions={setOptions}
          onBack={() => setScreen("home")}
          onSubmit={createRoom}
        />
      )}
      {screen === "lobby" && state && (
        <LobbyScreen
          state={state}
          onStart={() => emit("start_game")}
          onChat={(message) => emit("chat_message", { message })}
        />
      )}
      {screen === "reveal" && state && (
        <RevealScreen state={state} onReady={() => emit("begin_clues")} />
      )}
      {(screen === "clues" || screen === "voting") && state && (
        <GameScreen
          state={state}
          onChat={(message) => emit("chat_message", { message })}
          onClue={(clue) => emit("submit_clue", { clue })}
          onNextTurn={() => emit("next_turn")}
          onVoting={() => emit("go_to_voting")}
          onVote={(targetPlayerId) => emit("submit_vote", { targetPlayerId })}
        />
      )}
      {screen === "results" && state && (
        <ScoreboardScreen
          state={state}
          onAgain={() => emit("play_again")}
          onLobby={() => emit("return_lobby")}
        />
      )}
      {screen === "game_over" && state && (
        <GameOverScreen
          state={state}
          onRestart={() => {
            const newCategory = window.prompt(
              "Enter new category (Fruits, Animals, Countries, Foods):",
              state.room.category,
            );
            if (newCategory && categoryMeta[newCategory]) {
              emit("restart_game", { category: newCategory });
            }
          }}
          onExit={() => {
            if (
              window.confirm(
                "Are you sure you want to exit and close the room?",
              )
            ) {
              emit("exit_room");
              setScreen("home");
              setState(null);
            }
          }}
        />
      )}
    </AppFrame>
  );
}
