import { useState, useEffect, useRef } from 'react';
import type { Station } from './RadioApp';

interface NowPlaying {
  song: string;
  elapsed: number;
  duration: number;
}

interface Props {
  station: Station;
  apiUrl: string;
  onStop: () => void;
}

const GENRE_EMOJI: Record<string, string> = {
  rock: '🎸', pop: '🎵', jazz: '🎷', electronica: '⚡',
  electronic: '⚡', clasica: '🎻', classical: '🎻',
  reggaeton: '🔥', hiphop: '🎤', metal: '🤘', salsa: '💃', cumbia: '🪗',
};

function getEmoji(slug: string) {
  return GENRE_EMOJI[slug.toLowerCase()] ?? '🎶';
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function formatName(name: string) {
  return name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export default function Player({ station, apiUrl, onStop }: Props) {
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.src = `${apiUrl}/stream/${station.slug}`;
    audio.play().catch(console.error);

    const poll = async () => {
      try {
        const res = await fetch(`${apiUrl}/nowplaying/${station.slug}`);
        const data: NowPlaying = await res.json();
        setNowPlaying(data);
      } catch {}
    };

    poll();
    const interval = setInterval(poll, 1_000);

    return () => {
      clearInterval(interval);
      audio.pause();
      audio.src = '';
      setNowPlaying(null);
    };
  }, [station.slug, apiUrl]);

  const progress =
    nowPlaying && nowPlaying.duration > 0
      ? Math.min(100, (nowPlaying.elapsed / nowPlaying.duration) * 100)
      : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-t border-gray-800">
      {/* Barra de progreso */}
      <div className="h-1 bg-gray-800">
        <div
          className="h-full bg-white transition-all duration-1000 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
        {/* Ícono y nombre de estación */}
        <div className="text-2xl shrink-0">{getEmoji(station.slug)}</div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-sm">
            {formatName(station.name)}
          </p>
          <p className="text-gray-400 text-sm truncate">
            {nowPlaying ? nowPlaying.song : 'Conectando...'}
          </p>
        </div>

        {/* Tiempo */}
        {nowPlaying && nowPlaying.duration > 0 && (
          <span className="text-xs text-gray-500 tabular-nums hidden sm:block shrink-0">
            {formatTime(nowPlaying.elapsed)} / {formatTime(nowPlaying.duration)}
          </span>
        )}

        {/* Indicador en vivo */}
        <div className="flex items-center gap-1.5 text-red-400 text-sm shrink-0">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="hidden sm:inline text-xs font-medium">En vivo</span>
        </div>

        {/* Botón detener */}
        <button
          onClick={onStop}
          className="shrink-0 px-4 py-2 rounded-full bg-white text-gray-950 hover:bg-gray-200 transition-colors text-sm font-semibold"
        >
          ■ Detener
        </button>
      </div>

      <audio ref={audioRef} />
    </div>
  );
}
