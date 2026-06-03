import { MessageSquare, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { avatars, playerColors } from '../lib/constants';

export default function ChatPanel({ messages, onSend, me, players = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const endRef = useRef(null);
  const previousLength = useRef(0);

  useEffect(() => {
    if (messages.length > previousLength.current) {
      if (!isOpen) {
        setUnreadCount((count) => count + messages.length - previousLength.current);
      } else {
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
    previousLength.current = messages.length;
  }, [messages, isOpen]);

  const toggle = () => {
    setIsOpen((value) => !value);
    if (!isOpen) {
      setUnreadCount(0);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  const getSender = (message) => players.find((player) => player.name === message.senderName);

  return (
    <>
      <button
        onClick={toggle}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-violet-500/25 bg-violet-600 text-white shadow-[0_4px_20px_rgba(139,92,246,0.4)] transition-all hover:bg-violet-500 active:scale-95"
        aria-label="Toggle chat"
      >
        <MessageSquare size={24} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full border-2 border-black bg-lime-400 px-1.5 text-[10px] font-black text-black">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-white/10 bg-black/90 shadow-2xl backdrop-blur-md sm:max-w-md">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="text-lime-400" size={18} />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">Lobby Comm-Link</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-white/60 transition hover:text-white">
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-2 p-6 text-center font-mono text-white/35">
                <span className="text-sm">NO ENCRYPTED SIGNALS</span>
                <p className="max-w-[220px] text-[10px] leading-relaxed">Real-time communications are operational for this online room.</p>
              </div>
            ) : (
              messages.map((message, index) => {
                const sender = getSender(message);
                const isMe = message.senderName === me?.name;
                const color = playerColors[(sender?.avatarId ?? index) % playerColors.length];
                return (
                  <div key={message.id} className={`flex max-w-[85%] gap-2 ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
                    <div
                      className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center self-end rounded-lg border text-base"
                      style={{ borderColor: `${color}55`, backgroundColor: `${color}22` }}
                    >
                      {avatars[sender?.avatarId || 0]}
                    </div>
                    <div className="space-y-0.5">
                      {!isMe && <span className="block px-1 font-mono text-[9px] font-bold tracking-wide" style={{ color }}>{message.senderName}</span>}
                      <div className={`rounded-2xl p-3 text-xs leading-normal ${isMe ? 'rounded-br-none bg-violet-600 text-white' : 'rounded-bl-none border border-white/10 bg-white/5 text-white/90'}`}>
                        <p className="break-words">{message.message}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={submit} className="flex gap-2 border-t border-white/10 bg-[#0a0a0f] p-3">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={500}
              placeholder="Transmit signal code..."
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white outline-none transition focus:border-lime-400 focus:ring-1 focus:ring-lime-400/40"
            />
            <button type="submit" className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-black shadow-md shadow-lime-400/20 transition hover:bg-lime-300">
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
