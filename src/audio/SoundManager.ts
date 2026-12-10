import { Howl, Howler } from 'howler';

function encodeWavDataUri(samples: Float32Array, sampleRate = 22050): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function synthTone(
  notes: { freq: number; start: number; dur: number; amp?: number; type?: 'sine' | 'triangle' | 'noise' }[],
  totalSec: number,
  sampleRate = 22050
): string {
  const len = Math.floor(totalSec * sampleRate);
  const out = new Float32Array(len);

  for (const n of notes) {
    const sIdx = Math.floor(n.start * sampleRate);
    const dLen = Math.floor(n.dur * sampleRate);
    const amp = n.amp ?? 0.25;
    for (let i = 0; i < dLen && sIdx + i < len; i++) {
      const t = i / sampleRate;
      const env = Math.min(1, t / 0.015) * Math.exp(-t / Math.max(0.08, n.dur * 0.42));
      let wave = 0;
      if (n.type === 'noise') {
        wave = (Math.random() * 2 - 1) * 0.5;
      } else if (n.type === 'triangle') {
        const phase = (t * n.freq) % 1;
        wave = 4 * Math.abs(phase - 0.5) - 1;
      } else {
        wave = Math.sin(2 * Math.PI * n.freq * t) + 0.25 * Math.sin(4 * Math.PI * n.freq * t);
      }
      out[sIdx + i] += wave * env * amp;
    }
  }

  return encodeWavDataUri(out, sampleRate);
}

class GameSoundManager {
  private initialized = false;
  private musicStarted = false;
  private bgm: Howl | null = null;
  private sfx: Record<string, Howl> = {};
  private musicVol = 0.35;
  private sfxVol = 0.55;
  private muted = false;

  public init() {
    if (this.initialized) return;
    this.initialized = true;

    // Gentle 8-second winter music-box loop (D major pentatonic cozy waltz)
    const melody = [
      { freq: 587.33, start: 0.0, dur: 0.9, amp: 0.16 },   // D5
      { freq: 440.0, start: 0.0, dur: 1.6, amp: 0.08, type: 'triangle' as const },
      { freq: 659.25, start: 0.65, dur: 0.8, amp: 0.14 },  // E5
      { freq: 739.99, start: 1.3, dur: 1.1, amp: 0.16 },   // F#5
      { freq: 880.0, start: 2.0, dur: 1.2, amp: 0.15 },    // A5
      { freq: 493.88, start: 2.0, dur: 1.6, amp: 0.08, type: 'triangle' as const },
      { freq: 739.99, start: 2.7, dur: 0.85, amp: 0.14 },  // F#5
      { freq: 659.25, start: 3.35, dur: 1.0, amp: 0.14 },  // E5
      { freq: 587.33, start: 4.0, dur: 1.1, amp: 0.16 },   // D5
      { freq: 392.0, start: 4.0, dur: 1.6, amp: 0.08, type: 'triangle' as const },
      { freq: 493.88, start: 4.7, dur: 0.8, amp: 0.13 },   // B4
      { freq: 587.33, start: 5.35, dur: 0.9, amp: 0.15 },  // D5
      { freq: 659.25, start: 6.0, dur: 1.2, amp: 0.15 },   // E5
      { freq: 440.0, start: 6.0, dur: 1.7, amp: 0.08, type: 'triangle' as const },
      { freq: 587.33, start: 6.8, dur: 1.2, amp: 0.14 },   // D5
    ];

    this.bgm = new Howl({
      src: [synthTone(melody, 8.0)],
      loop: true,
      volume: this.musicVol,
    });

    this.sfx = {
      step: new Howl({
        src: [synthTone([{ freq: 220, start: 0, dur: 0.09, amp: 0.12, type: 'noise' }], 0.1)],
        volume: this.sfxVol * 0.45,
      }),
      bell: new Howl({
        src: [
          synthTone(
            [
              { freq: 1046.5, start: 0, dur: 0.45, amp: 0.22 },
              { freq: 1567.98, start: 0.06, dur: 0.5, amp: 0.16 },
            ],
            0.6
          ),
        ],
        volume: this.sfxVol,
      }),
      talk: new Howl({
        src: [synthTone([{ freq: 520, start: 0, dur: 0.07, amp: 0.15, type: 'triangle' }], 0.08)],
        volume: this.sfxVol * 0.55,
      }),
      pickup: new Howl({
        src: [
          synthTone(
            [
              { freq: 587.33, start: 0, dur: 0.18, amp: 0.2 },
              { freq: 880.0, start: 0.09, dur: 0.28, amp: 0.2 },
            ],
            0.4
          ),
        ],
        volume: this.sfxVol,
      }),
      puzzle: new Howl({
        src: [
          synthTone(
            [
              { freq: 523.25, start: 0, dur: 0.3, amp: 0.2 },
              { freq: 659.25, start: 0.12, dur: 0.35, amp: 0.2 },
              { freq: 783.99, start: 0.24, dur: 0.4, amp: 0.2 },
              { freq: 1046.5, start: 0.36, dur: 0.6, amp: 0.24 },
            ],
            1.0
          ),
        ],
        volume: this.sfxVol,
      }),
      splash: new Howl({
        src: [
          synthTone(
            [
              { freq: 340, start: 0, dur: 0.18, amp: 0.16, type: 'noise' },
              { freq: 620, start: 0.05, dur: 0.22, amp: 0.12 },
            ],
            0.3
          ),
        ],
        volume: this.sfxVol,
      }),
      note_blue: new Howl({
        src: [synthTone([{ freq: 523.25, start: 0, dur: 0.35, amp: 0.24 }], 0.38)],
        volume: this.sfxVol,
      }),
      note_red: new Howl({
        src: [synthTone([{ freq: 587.33, start: 0, dur: 0.35, amp: 0.24 }], 0.38)],
        volume: this.sfxVol,
      }),
      note_gold: new Howl({
        src: [synthTone([{ freq: 659.25, start: 0, dur: 0.35, amp: 0.24 }], 0.38)],
        volume: this.sfxVol,
      }),
      note_violet: new Howl({
        src: [synthTone([{ freq: 783.99, start: 0, dur: 0.4, amp: 0.24 }], 0.42)],
        volume: this.sfxVol,
      }),
    };
  }

  public startMusic() {
    this.init();
    if (!this.musicStarted && this.bgm) {
      this.musicStarted = true;
      this.bgm.play();
    }
  }

  public play(name: keyof typeof this.sfx | string) {
    this.init();
    const sound = this.sfx[name];
    if (sound && !this.muted) {
      sound.play();
    }
  }

  public setVolumes(music: number, sfx: number, muted: boolean) {
    this.musicVol = music;
    this.sfxVol = sfx;
    this.muted = muted;
    Howler.mute(muted);
    if (this.bgm) this.bgm.volume(music);
    Object.entries(this.sfx).forEach(([k, howl]) => {
      howl.volume(k === 'step' ? sfx * 0.45 : k === 'talk' ? sfx * 0.55 : sfx);
    });
  }
}

export const soundManager = new GameSoundManager();
