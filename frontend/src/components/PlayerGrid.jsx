import { Crown, Vote } from 'lucide-react';
import { avatars } from '../lib/constants';

export default function PlayerGrid({ players, me, status, votes, onVote }) {
  const canVote = status === 'voting';
  const myVote = me?.id ? votes?.[me.id] : null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {players.map((player) => {
        const selected = myVote === player.id;
        return (
          <div key={player.id} className="glass rounded-lg p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/10 text-2xl">
                {avatars[player.avatarId] || avatars[0]}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="truncate font-semibold">{player.name}</p>
                  {player.isHost && <Crown size={14} className="text-acid" />}
                </div>
                <p className="text-xs text-white/50">{player.score} pts</p>
              </div>
            </div>
            {canVote && player.id !== me?.id && (
              <button
                onClick={() => onVote(player.id)}
                disabled={Boolean(myVote)}
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold text-white transition ${
                  selected
                    ? 'border-acid bg-acid/15'
                    : 'border-toxic/50 bg-toxic/10 hover:bg-toxic/20 disabled:opacity-45'
                }`}
              >
                <Vote size={16} /> {selected ? 'Vote Sent' : 'Vote'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
