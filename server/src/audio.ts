import ffmpegStatic from 'ffmpeg-static';
import { spawn } from 'child_process';
import { parseFile } from 'music-metadata';

export function createFfmpegStream(filePath: string, bitrate: number) {
  const ffmpeg = ffmpegStatic;
  if (!ffmpeg) throw new Error('ffmpeg binary no encontrado');

  return spawn(ffmpeg, [
    '-re',           // Lee el input a velocidad de reproducción real
    '-i', filePath,
    '-f', 'mp3',
    '-ab', `${bitrate}k`,
    '-ar', '44100',
    '-ac', '2',
    '-map_metadata', '-1',
    'pipe:1',
  ], { stdio: ['ignore', 'pipe', 'ignore'] });
}

export async function getAudioInfo(filePath: string) {
  const info = await parseFile(filePath);
  return {
    duration: Math.floor(info.format.duration ?? 0),
  };
}
