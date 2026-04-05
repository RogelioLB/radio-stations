import { PassThrough, ChildProcessWithoutNullStreams } from 'stream';
import path from 'path';
import fs from 'fs';
import { createFfmpegStream, getAudioInfo } from './audio';

export interface NowPlayingInfo {
  song: string;
  elapsed: number;
  duration: number;
}

export class Station {
  readonly name: string;
  private dir: string;
  private clients = new Map<string, PassThrough>();
  private currentSong = '';
  private elapsed = 0;
  private duration = 0;
  private history: string[] = [];
  private ffmpegProc: ChildProcessWithoutNullStreams | null = null;
  private timer: NodeJS.Timeout | undefined;

  constructor(name: string, dir: string) {
    this.name = name;
    this.dir = dir;
    this.boot();
  }

  get clientCount() {
    return this.clients.size;
  }

  addClient(id: string, stream: PassThrough) {
    this.clients.set(id, stream);
    console.log(`[${this.name}] +1 oyente (total: ${this.clients.size})`);
  }

  removeClient(id: string) {
    this.clients.delete(id);
    console.log(`[${this.name}] -1 oyente (total: ${this.clients.size})`);
  }

  getNowPlaying(): NowPlayingInfo {
    return {
      song: path.basename(this.currentSong, path.extname(this.currentSong)),
      elapsed: this.elapsed,
      duration: this.duration,
    };
  }

  private getFiles(): string[] {
    try {
      return fs.readdirSync(this.dir)
        .filter(f => /\.(mp3|flac|wav|ogg|m4a)$/i.test(f))
        .map(f => path.join(this.dir, f));
    } catch {
      return [];
    }
  }

  private pick(): string | null {
    const files = this.getFiles();
    if (files.length === 0) return null;

    const maxHistory = Math.max(1, files.length - 1);
    const fresh = files.filter(f => !this.history.includes(f));
    const pool = fresh.length > 0 ? fresh : files;

    const picked = pool[Math.floor(Math.random() * pool.length)];
    this.history.push(picked);
    if (this.history.length > maxHistory) this.history.shift();

    return picked;
  }

  private async boot() {
    const file = this.pick();
    if (!file) {
      console.log(`[${this.name}] Sin música, reintentando en 10s...`);
      setTimeout(() => this.boot(), 10_000);
      return;
    }
    await this.play(file);
  }

  private async play(file: string) {
    try {
      const info = await getAudioInfo(file);
      this.currentSong = file;
      this.elapsed = 0;
      this.duration = info.duration;

      if (this.ffmpegProc) {
        this.ffmpegProc.stdout.removeAllListeners();
        this.ffmpegProc.kill();
        this.ffmpegProc = null;
      }
      clearInterval(this.timer);

      console.log(`[${this.name}] ▶ ${path.basename(file)}`);

      const proc = createFfmpegStream(file, 128);
      this.ffmpegProc = proc;

      proc.stdout.on('data', (chunk: Buffer) => {
        for (const [, stream] of this.clients) {
          stream.write(chunk);
        }
      });

      proc.stdout.on('end', () => {
        clearInterval(this.timer);
        const next = this.pick();
        if (next) this.play(next);
        else setTimeout(() => this.boot(), 5_000);
      });

      proc.on('error', (err: Error) => {
        console.error(`[${this.name}] Error ffmpeg: ${err.message}`);
        clearInterval(this.timer);
        setTimeout(() => this.boot(), 3_000);
      });

      this.timer = setInterval(() => { this.elapsed++; }, 1_000);

    } catch (err) {
      console.error(`[${this.name}] Error reproduciendo ${path.basename(file)}:`, err);
      clearInterval(this.timer);
      setTimeout(() => this.boot(), 3_000);
    }
  }
}
