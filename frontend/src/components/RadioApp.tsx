import { useState, useEffect } from 'react';
import StationCard from './StationCard';
import Player from './Player';

export interface Station {
  slug: string;
  name: string;
  listeners: number;
}

const API = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:8080';

export default function RadioApp() {
  const [stations, setStations] = useState<Station[]>([]);
  const [active, setActive] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStations = async () => {
    try {
      const res = await fetch(`${API}/stations`);
      const data: Station[] = await res.json();
      setStations(data);
    } catch (err) {
      console.error('Error al cargar estaciones:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStations();
    const interval = setInterval(fetchStations, 15_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <header className="px-6 py-10 border-b border-gray-800/60">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-semibold text-red-400 uppercase tracking-widest">En vivo</span>
          </div>
          <h1 className="text-5xl font-bold tracking-tight">Radio Stream</h1>
          <p className="text-gray-400 mt-2 text-lg">Elige tu estación y escucha en tiempo real</p>
        </div>
      </header>

      <main className="flex-1 px-6 py-10 pb-36 max-w-6xl mx-auto w-full">
        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        )}

        {!loading && stations.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center gap-3">
            <span className="text-6xl">📻</span>
            <p className="text-xl font-semibold text-gray-200">Sin estaciones disponibles</p>
            <p className="text-gray-500 max-w-sm">
              Abre MeTube en{' '}
              <a href="http://localhost:8081" target="_blank" className="text-blue-400 hover:underline">
                localhost:8081
              </a>{' '}
              y descarga música para crear estaciones
            </p>
          </div>
        )}

        {!loading && stations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {stations.map(station => (
              <StationCard
                key={station.slug}
                station={station}
                isActive={active?.slug === station.slug}
                onSelect={() => setActive(station)}
              />
            ))}
          </div>
        )}
      </main>

      {active && (
        <Player
          station={active}
          apiUrl={API}
          onStop={() => setActive(null)}
        />
      )}
    </div>
  );
}
