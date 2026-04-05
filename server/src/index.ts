import express from 'express';
import fs from 'fs';
import path from 'path';
import { PassThrough } from 'stream';
import { Station } from './station';

const app = express();
const PORT = parseInt(process.env.PORT ?? '8080');
const MUSIC_DIR = process.env.MUSIC_DIR ?? path.resolve(process.cwd(), '../music');

const stations = new Map<string, Station>();

function ensureMusicDir() {
  if (!fs.existsSync(MUSIC_DIR)) {
    fs.mkdirSync(MUSIC_DIR, { recursive: true });
  }
}

function syncStations() {
  ensureMusicDir();
  const dirs = fs.readdirSync(MUSIC_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  for (const dir of dirs) {
    if (!stations.has(dir)) {
      stations.set(dir, new Station(dir, path.join(MUSIC_DIR, dir)));
      console.log(`[server] Estación cargada: ${dir}`);
    }
  }
}

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.get('/stations', (req, res) => {
  syncStations();
  const list = Array.from(stations.entries()).map(([slug, station]) => ({
    slug,
    name: slug,
    listeners: station.clientCount,
  }));
  res.json(list);
});

app.get('/nowplaying/:station', (req, res) => {
  const station = stations.get(req.params.station);
  if (!station) {
    res.status(404).json({ error: 'Estación no encontrada' });
    return;
  }
  res.json(station.getNowPlaying());
});

app.get('/stream/:station', (req, res) => {
  syncStations();
  const station = stations.get(req.params.station);
  if (!station) {
    res.status(404).json({ error: 'Estación no encontrada' });
    return;
  }

  const id = Math.random().toString(36).slice(2);
  const stream = new PassThrough();

  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'no-cache, no-store');
  res.setHeader('Transfer-Encoding', 'chunked');
  res.setHeader('Connection', 'keep-alive');

  station.addClient(id, stream);
  stream.pipe(res);

  req.on('close', () => {
    station.removeClient(id);
    stream.destroy();
  });
});

syncStations();
app.listen(PORT, () => {
  console.log(`[server] Radio corriendo en http://localhost:${PORT}`);
});
