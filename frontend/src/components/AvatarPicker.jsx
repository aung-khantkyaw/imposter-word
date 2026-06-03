import { avatars } from '../lib/constants';

export default function AvatarPicker({ value, onChange, className = '' }) {
  return (
    <div className={`space-y-2.5 ${className}`}>
      <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-white/40">
        Select Entity Profile Avatar
      </span>
      <div className="grid grid-cols-6 gap-2">
        {avatars.map((avatar, index) => (
          <button
            key={`${avatar}-${index}`}
            type="button"
            onClick={() => onChange(index)}
            className={`flex h-11 w-11 items-center justify-center rounded-xl border text-xl transition-all ${
              value === index
                ? 'scale-110 border-lime-400 bg-lime-400 text-black shadow-[0_0_12px_rgba(163,230,53,0.35)]'
                : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/[0.08]'
            }`}
            aria-label={`Avatar ${index + 1}`}
          >
            {avatar}
          </button>
        ))}
      </div>
    </div>
  );
}
