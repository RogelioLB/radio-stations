import type { Station } from './RadioApp';

interface GenreStyle {
  gradient: string;
  emoji: string;
}

const GENRE_STYLES: Record<string, GenreStyle> = {
  rock:        { gradient: 'from-red-600 to-orange-500',    emoji: '🎸' },
  pop:         { gradient: 'from-pink-500 to-purple-600',   emoji: '🎵' },
  jazz:        { gradient: 'from-yellow-500 to-amber-600',  emoji: '🎷' },
  electronica: { gradient: 'from-blue-500 to-cyan-400',     emoji: '⚡' },
  electronic:  { gradient: 'from-blue-500 to-cyan-400',     emoji: '⚡' },
  clasica:     { gradient: 'from-emerald-500 to-teal-600',  emoji: '🎻' },
  classical:   { gradient: 'from-emerald-500 to-teal-600',  emoji: '🎻' },
  reggaeton:   { gradient: 'from-green-500 to-lime-400',    emoji: '🔥' },
  hiphop:      { gradient: 'from-zinc-500 to-gray-700',     emoji: '🎤' },
  metal:       { gradient: 'from-gray-600 to-zinc-900',     emoji: '🤘' },
  salsa:       { gradient: 'from-orange-500 to-red-600',    emoji: '💃' },
  cumbia:      { gradient: 'from-yellow-400 to-orange-500', emoji: '🪗' },
};

function getStyle(slug: string): GenreStyle {
  const key = slug.toLowerCase().replace(/[\s\-_]/g, '');
  return GENRE_STYLES[key] ?? { gradient: 'from-violet-600 to-indigo-600', emoji: '🎶' };
}

function formatName(name: string): string {
  return name
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

interface Props {
  station: Station;
  isActive: boolean;
  onSelect: () => void;
}

export default function StationCard({ station, isActive, onSelect }: Props) {
  const { gradient, emoji } = getStyle(station.slug);

  return (
    <button
      onClick={onSelect}
      className={`
        group relative w-full text-left rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer
        ${isActive
          ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-950 scale-[1.03]'
          : 'hover:scale-[1.03] hover:ring-1 hover:ring-white/20 hover:ring-offset-2 hover:ring-offset-gray-950'}
      `}
    >
      <div className={`bg-gradient-to-br ${gradient} p-6 h-52 flex flex-col justify-between`}>
        <div className="text-5xl">{emoji}</div>

        <div>
          <h2 className="text-xl font-bold text-white leading-tight">
            {formatName(station.name)}
          </h2>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-white/60 text-sm">
              {station.listeners} {station.listeners === 1 ? 'oyente' : 'oyentes'}
            </span>
            {isActive && (
              <span className="flex items-center gap-1.5 text-white text-xs bg-black/30 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Escuchando
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
