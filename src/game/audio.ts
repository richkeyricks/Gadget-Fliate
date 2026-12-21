// Cheerful multi-track Web Audio API synthesizer: punchy SFX + 4 lively 64-step kids' BGM tracks
import { MusicTrackId } from './types';

export interface MusicStep {
  lead: number | null;
  harmony?: number | null;
  bass: number | null;
  hat?: boolean;
  kick?: boolean;
}

export interface MusicTrackSpec {
  id: MusicTrackId;
  title: string;
  vibe: string;
  stepDurationSec: number;
  leadWave: OscillatorType;
  harmonyWave: OscillatorType;
  steps: MusicStep[];
}

// Note frequency helpers
const N = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, G6: 1567.98,
};

// Track 1: Pesta Marimba Ceria (C Major tropical bounce - 64 steps / 8 bars)
const TRACK_MARIMBA: MusicStep[] = [
  // Bar 1 (C)
  { lead: N.C5, harmony: N.E4, bass: N.C3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.G5, harmony: N.C5, bass: N.G3 },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.C3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.E5, harmony: N.G4, bass: N.G3 },
  { lead: N.C5, bass: null, hat: true },
  // Bar 2 (F -> G)
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.G3 },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.D5, harmony: N.G4, bass: N.G3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.D3 },
  { lead: null, bass: N.G3, hat: true },
  // Bar 3 (C playful syncopation)
  { lead: N.C5, harmony: N.E4, bass: N.C3, kick: true },
  { lead: N.D5, bass: null, hat: true },
  { lead: N.E5, harmony: N.G4, bass: N.G3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.C3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.C5, bass: N.E3 },
  { lead: N.E5, bass: null, hat: true },
  // Bar 4 (F -> G7)
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.D5, harmony: N.F4, bass: N.D3 },
  { lead: N.C5, bass: null, hat: true },
  { lead: N.D5, harmony: N.G4, bass: N.G3, kick: true },
  { lead: null, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.G3 },
  { lead: N.A5, bass: null, hat: true },
  // Bar 5 (Am -> F cheerful bridge)
  { lead: N.A5, harmony: N.C5, bass: N.A3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.E3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.C3 },
  { lead: N.F5, bass: null, hat: true },
  // Bar 6 (C -> G)
  { lead: N.E5, harmony: N.G4, bass: N.C3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.G3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.D5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.D5, harmony: N.G4, bass: N.D3 },
  { lead: N.B4, bass: null, hat: true },
  // Bar 7 (F -> G -> Em -> Am)
  { lead: N.C5, harmony: N.E4, bass: N.C3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.E3 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.C5, bass: N.F3, kick: true },
  { lead: N.F5, bass: null, hat: true },
  { lead: N.E5, harmony: N.G4, bass: N.C3 },
  { lead: N.D5, bass: null, hat: true },
  // Bar 8 (Turnaround)
  { lead: N.C5, harmony: N.E4, bass: N.C3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.E5, harmony: N.C5, bass: N.G3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.C3, kick: true },
  { lead: null, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.G3 },
  { lead: null, bass: null, hat: true },
];

// Track 2: Taman Bermain Arcade (F Major carnival bounce - 64 steps)
const TRACK_ARCADE: MusicStep[] = [
  // Bar 1 (F)
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.C6, harmony: N.F5, bass: N.C3 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.Bb5, harmony: N.D5, bass: N.F3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.C5, bass: N.C3 },
  { lead: N.F5, bass: null, hat: true },
  // Bar 2 (Bb -> C)
  { lead: N.D5, harmony: N.F4, bass: N.Bb4 * 0.5, kick: true },
  { lead: N.F5, bass: null, hat: true },
  { lead: N.Bb5, harmony: N.D5, bass: N.F3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.E5, harmony: N.G4, bass: N.C3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.G3 },
  { lead: null, bass: N.C3, hat: true },
  // Bar 3 (F -> Dm)
  { lead: N.A5, harmony: N.C5, bass: N.F3, kick: true },
  { lead: N.F5, bass: null, hat: true },
  { lead: N.C5, harmony: N.A4, bass: N.C3 },
  { lead: N.F5, bass: null, hat: true },
  { lead: N.D5, harmony: N.F4, bass: N.D3, kick: true },
  { lead: N.F5, bass: null, hat: true },
  { lead: N.A5, harmony: N.D5, bass: N.A3 },
  { lead: N.F5, bass: null, hat: true },
  // Bar 4 (Gm -> C7)
  { lead: N.G5, harmony: N.Bb4, bass: N.G3, kick: true },
  { lead: N.F5, bass: null, hat: true },
  { lead: N.E5, harmony: N.G4, bass: N.C3 },
  { lead: N.D5, bass: null, hat: true },
  { lead: N.C5, harmony: N.E4, bass: N.C3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.G5, harmony: N.Bb4, bass: N.G3 },
  { lead: N.Bb5, bass: null, hat: true },
  // Bar 5 (C -> F cheerful hop)
  { lead: N.C6, harmony: N.E5, bass: N.C3, kick: true },
  { lead: N.Bb5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.F3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.C3 },
  { lead: N.C6, bass: null, hat: true },
  // Bar 6 (Bb -> F)
  { lead: N.D6, harmony: N.F5, bass: N.Bb4 * 0.5, kick: true },
  { lead: N.C6, bass: null, hat: true },
  { lead: N.Bb5, harmony: N.D5, bass: N.F3 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.Bb4, bass: N.G3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.F5, harmony: N.A4, bass: N.F3 },
  { lead: null, bass: N.C3, hat: true },
  // Bar 7 (Dm -> Bb -> C)
  { lead: N.F5, harmony: N.A4, bass: N.D3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.A5, harmony: N.D5, bass: N.A3 },
  { lead: N.Bb5, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.C3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.Bb4, bass: N.G3 },
  { lead: N.E5, bass: null, hat: true },
  // Bar 8 (F finale turnaround)
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: N.C6, bass: null, hat: true },
  { lead: N.A5, harmony: N.F5, bass: N.C3 },
  { lead: N.C6, bass: null, hat: true },
  { lead: N.F5, harmony: N.A4, bass: N.F3, kick: true },
  { lead: null, bass: null, hat: true },
  { lead: N.C5, harmony: N.G4, bass: N.C3 },
  { lead: null, bass: null, hat: true },
];

// Track 3: Pesta Disko Anak (G Major energetic dance groove - 64 steps)
const TRACK_DISKO: MusicStep[] = [
  // Bar 1 (G)
  { lead: N.G5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: null, bass: N.G4 * 0.5, hat: true },
  { lead: N.B5, harmony: N.D5, bass: N.G3 },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.B5, harmony: N.G5, bass: N.D3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.G3 },
  { lead: N.E5, bass: null, hat: true },
  // Bar 2 (C -> D)
  { lead: N.E5, harmony: N.G4, bass: N.C3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.C4 * 0.5 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.A4, bass: N.D3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.D6, harmony: N.Fs5, bass: N.A3 },
  { lead: null, bass: N.D3, hat: true },
  // Bar 3 (G -> Em)
  { lead: N.G5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.B5, harmony: N.D5, bass: N.D3 },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.E6, harmony: N.G5, bass: N.E3, kick: true },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.B5, harmony: N.E5, bass: N.B3 },
  { lead: N.G5, bass: null, hat: true },
  // Bar 4 (Am -> D7)
  { lead: N.A5, harmony: N.C5, bass: N.A3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.A4, bass: N.D3 },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.D5, harmony: N.Fs4, bass: N.D3, kick: true },
  { lead: N.Fs5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.A3 },
  { lead: N.C6, bass: null, hat: true },
  // Bar 5 (C -> D -> G high chorus)
  { lead: N.E6, harmony: N.G5, bass: N.C3, kick: true },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.C6, harmony: N.E5, bass: N.G3 },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.A5, harmony: N.D5, bass: N.D3, kick: true },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.D6, harmony: N.Fs5, bass: N.A3 },
  { lead: N.B5, bass: null, hat: true },
  // Bar 6 (G -> Em)
  { lead: N.G5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.D6, harmony: N.G5, bass: N.D3 },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.E5, harmony: N.G4, bass: N.E3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.B5, harmony: N.E5, bass: N.B3 },
  { lead: null, bass: N.E3, hat: true },
  // Bar 7 (C -> D)
  { lead: N.C6, harmony: N.E5, bass: N.C3, kick: true },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.A5, harmony: N.C5, bass: N.A3 },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.A4, bass: N.D3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.A5, harmony: N.D5, bass: N.A3 },
  { lead: N.D6, bass: null, hat: true },
  // Bar 8 (G punchy turnaround)
  { lead: N.G5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.B5, harmony: N.G5, bass: N.D3 },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.G6, harmony: N.B5, bass: N.G3, kick: true },
  { lead: null, bass: null, hat: true },
  { lead: N.D5, harmony: N.A4, bass: N.D3 },
  { lead: null, bass: null, hat: true },
];

// Track 4: Bintang Juara (D Major triumphant fast carnival - 64 steps)
const TRACK_JUARA: MusicStep[] = [
  // Bar 1 (D)
  { lead: N.D5, harmony: N.Fs4, bass: N.D3, kick: true },
  { lead: N.Fs5, bass: null, hat: true },
  { lead: N.A5, harmony: N.D5, bass: N.A3 },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.A5, harmony: N.Fs5, bass: N.D3, kick: true },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.A5, harmony: N.D5, bass: N.A3 },
  { lead: N.Fs5, bass: null, hat: true },
  // Bar 2 (G -> A)
  { lead: N.G5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.D6, harmony: N.G5, bass: N.D3 },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.A5, harmony: N.E5, bass: N.A3, kick: true },
  { lead: N.G5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.D5, bass: N.E3 },
  { lead: N.E5, bass: null, hat: true },
  // Bar 3 (D -> Bm)
  { lead: N.D5, harmony: N.Fs4, bass: N.D3, kick: true },
  { lead: N.E5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.A4, bass: N.A3 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.B5, harmony: N.D5, bass: N.B3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.B4, bass: N.Fs4 * 0.5 },
  { lead: N.D5, bass: null, hat: true },
  // Bar 4 (G -> A7)
  { lead: N.G5, harmony: N.B4, bass: N.G3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.B5, harmony: N.D5, bass: N.G3 },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.E6, harmony: N.A5, bass: N.A3, kick: true },
  { lead: null, bass: null, hat: true },
  { lead: N.A5, harmony: N.E5, bass: N.A3 },
  { lead: null, bass: null, hat: true },
  // Bar 5 (Celebration fanfare)
  { lead: N.D6, harmony: N.Fs5, bass: N.D3, kick: true },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.B5, harmony: N.G5, bass: N.G3 },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.E6, harmony: N.A5, bass: N.A3, kick: true },
  { lead: N.D6, bass: null, hat: true },
  { lead: N.B5, harmony: N.G5, bass: N.G3 },
  { lead: N.A5, bass: null, hat: true },
  // Bar 6 (D -> G)
  { lead: N.Fs5, harmony: N.A4, bass: N.D3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.D6, harmony: N.Fs5, bass: N.A3 },
  { lead: N.Fs6, bass: null, hat: true },
  { lead: N.D6, harmony: N.B5, bass: N.G3, kick: true },
  { lead: N.B5, bass: null, hat: true },
  { lead: N.G5, harmony: N.D5, bass: N.D3 },
  { lead: null, bass: N.G3, hat: true },
  // Bar 7 (A -> D)
  { lead: N.E5, harmony: N.A4, bass: N.A3, kick: true },
  { lead: N.Fs5, bass: null, hat: true },
  { lead: N.G5, harmony: N.B4, bass: N.E3 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.B5, harmony: N.D5, bass: N.G3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.A4, bass: N.A3 },
  { lead: N.E5, bass: null, hat: true },
  // Bar 8 (Victory turnaround)
  { lead: N.D5, harmony: N.Fs4, bass: N.D3, kick: true },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.Fs5, harmony: N.D5, bass: N.A3 },
  { lead: N.A5, bass: null, hat: true },
  { lead: N.D6, harmony: N.Fs5, bass: N.D3, kick: true },
  { lead: null, bass: null, hat: true },
  { lead: N.A5, harmony: N.E5, bass: N.A3 },
  { lead: null, bass: null, hat: true },
];

export const MUSIC_TRACKS: MusicTrackSpec[] = [
  {
    id: 'pesta_marimba',
    title: 'Lofi Tropika',
    vibe: 'Hangat & Mengalir',
    stepDurationSec: 0.215,
    leadWave: 'sine',
    harmonyWave: 'triangle',
    steps: TRACK_MARIMBA,
  },
  {
    id: 'taman_arcade',
    title: 'Neon Groove',
    vibe: 'Bouncy & Seru',
    stepDurationSec: 0.195,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    steps: TRACK_ARCADE,
  },
  {
    id: 'disko_anak',
    title: 'Synth Santai',
    vibe: 'Groove Hipnotis',
    stepDurationSec: 0.182,
    leadWave: 'sine',
    harmonyWave: 'sine',
    steps: TRACK_DISKO,
  },
  {
    id: 'bintang_juara',
    title: 'Euphoria Juara',
    vibe: 'Meriah & Juara',
    stepDurationSec: 0.172,
    leadWave: 'triangle',
    harmonyWave: 'sine',
    steps: TRACK_JUARA,
  },
];

export function getMusicTrackSpec(id: MusicTrackId): MusicTrackSpec {
  return MUSIC_TRACKS.find((t) => t.id === id) || MUSIC_TRACKS[0];
}

// Rotates through all 4 tracks starting from the player's chosen start track as tier or game level advances
export function getTrackForLevel(
  tierLevel: number,
  startTrack: MusicTrackId,
  autoByLevel: boolean,
  gameLevel = 1
): MusicTrackId {
  if (!autoByLevel) return startTrack;
  const startIdx = Math.max(
    0,
    MUSIC_TRACKS.findIndex((t) => t.id === startTrack)
  );
  let tierOffset = 0;
  if (tierLevel >= 9) tierOffset = 3;
  else if (tierLevel >= 7) tierOffset = 2;
  else if (tierLevel >= 4) tierOffset = 1;
  const stageOffset = Math.floor(Math.max(0, gameLevel - 1) / 3);
  const combinedOffset = Math.max(tierOffset, stageOffset);
  return MUSIC_TRACKS[(startIdx + combinedOffset) % MUSIC_TRACKS.length].id;
}

class CheerfulAudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicWarmFilter: BiquadFilterNode | null = null;
  private delaySendGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private soundEnabled = true;
  private musicEnabled = true;
  private shouldPlayMusic = false;
  private musicContextMode: 'off' | 'lobby' | 'playing' = 'off';
  private currentTrackId: MusicTrackId = 'pesta_marimba';

  private isFeverFlow = false;
  private flowCombo = 0;
  private dangerPulse = 0;

  private lastBounceTime = 0;
  private musicTimerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      this.compressor.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.soundEnabled ? 0.92 : 0, this.ctx.currentTime);
      this.sfxGain.connect(this.compressor);

      // Warm lowpass master filter for music so oscillators never sound harsh or stiff
      this.musicWarmFilter = this.ctx.createBiquadFilter();
      this.musicWarmFilter.type = 'lowpass';
      this.musicWarmFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);
      this.musicWarmFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(
        this.soundEnabled && this.musicEnabled ? 0.34 : 0,
        this.ctx.currentTime
      );
      this.musicWarmFilter.connect(this.musicGain);
      this.musicGain.connect(this.compressor);

      // Subtle dreamy echo delay send for lush hypnotic atmosphere
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.setValueAtTime(0.24, this.ctx.currentTime);
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(1950, this.ctx.currentTime);
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.24, this.ctx.currentTime);
      const delayWet = this.ctx.createGain();
      delayWet.gain.setValueAtTime(0.22, this.ctx.currentTime);

      this.delaySendGain = this.ctx.createGain();
      this.delaySendGain.gain.setValueAtTime(0.26, this.ctx.currentTime);

      this.delaySendGain.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(delayWet);
      delayWet.connect(this.musicGain);

      // Pre-compute soft white-noise buffer for organic shakers & hi-hats
      const bufSize = Math.floor(this.ctx.sampleRate * 0.35);
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }

    return this.ctx;
  }

  unlock(): void {
    const ctx = this.ensureGraph();
    if (ctx && this.shouldPlayMusic && this.soundEnabled && this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  setFlowState(params: { isFever: boolean; combo: number; danger: number }): void {
    this.isFeverFlow = params.isFever;
    this.flowCombo = params.combo;
    this.dangerPulse = params.danger;

    if (this.ctx && this.musicWarmFilter) {
      const targetCutoff =
        this.musicContextMode === 'lobby'
          ? 2100
          : params.isFever
            ? 5600
            : 3150 + Math.min(1500, params.combo * 340);
      this.musicWarmFilter.frequency.setTargetAtTime(
        targetCutoff,
        this.ctx.currentTime,
        0.18
      );
    }
    this.updateGainNodes();
  }

  setEnabled(value: boolean): void {
    this.soundEnabled = value;
    this.updateGainNodes();
    if (!value) {
      this.stopMusicLoop();
    } else if (this.shouldPlayMusic && this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  setMusicEnabled(value: boolean): void {
    this.musicEnabled = value;
    this.updateGainNodes();
    if (!value) {
      this.stopMusicLoop();
    } else if (this.shouldPlayMusic && this.soundEnabled) {
      this.startMusicLoop();
    }
  }

  setMusicContext(mode: 'off' | 'lobby' | 'playing'): void {
    this.musicContextMode = mode;
    const active = mode !== 'off';
    this.shouldPlayMusic = active;
    this.updateGainNodes();
    if (active && this.soundEnabled && this.musicEnabled) {
      if (this.ctx && this.ctx.state === 'running') {
        this.startMusicLoop();
      }
    } else {
      this.stopMusicLoop();
    }
  }

  setPlayingMusic(active: boolean): void {
    this.setMusicContext(active ? 'playing' : 'off');
  }

  getCurrentTrackId(): MusicTrackId {
    return this.currentTrackId;
  }

  setTrack(trackId: MusicTrackId, resetPhrase = false): void {
    if (this.currentTrackId === trackId && !resetPhrase) return;
    this.currentTrackId = trackId;
    if (resetPhrase) {
      this.currentStep = 0;
    }
  }

  previewTrack(trackId: MusicTrackId): void {
    this.currentTrackId = trackId;
    this.currentStep = 0;
    if (!this.soundEnabled) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.musicWarmFilter) return;

    const spec = getMusicTrackSpec(trackId);
    const baseTime = ctx.currentTime + 0.02;
    for (let i = 0; i < 4; i++) {
      const step = spec.steps[i];
      const swing = i % 2 === 1 ? 0.018 : 0;
      const t = baseTime + i * Math.min(0.14, spec.stepDurationSec * 0.72) + swing;
      if (step.lead) {
        this.schedulePluckNote(step.lead, t, 0.22, spec.leadWave, 0.28, true);
      }
      if (step.harmony) {
        this.schedulePluckNote(step.harmony, t, 0.2, spec.harmonyWave, 0.12, false);
      }
      if (step.bass) {
        this.scheduleBassNote(step.bass, t, 0.24, 0.22);
      }
    }
  }

  private updateGainNodes(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.soundEnabled ? 0.92 : 0, now, 0.03);
    }
    if (this.musicGain) {
      const targetMusicVol = !this.soundEnabled || !this.musicEnabled || this.musicContextMode === 'off'
        ? 0
        : this.musicContextMode === 'lobby'
          ? 0.14
          : this.isFeverFlow
            ? 0.38
            : 0.33;
      this.musicGain.gain.setTargetAtTime(targetMusicVol, now, 0.08);
    }
  }

  private startMusicLoop(): void {
    const ctx = this.ensureGraph();
    if (!ctx || this.musicTimerId !== null) return;

    this.nextStepTime = ctx.currentTime + 0.06;

    this.musicTimerId = window.setInterval(() => {
      if (
        !this.ctx ||
        !this.musicWarmFilter ||
        !this.soundEnabled ||
        !this.musicEnabled ||
        !this.shouldPlayMusic
      ) {
        return;
      }
      if (this.ctx.state === 'suspended') return;

      const isLobby = this.musicContextMode === 'lobby';

      while (this.nextStepTime < this.ctx.currentTime + 0.2) {
        const spec = getMusicTrackSpec(this.currentTrackId);
        const stepIdx = this.currentStep % spec.steps.length;
        const step = spec.steps[stepIdx];

        const tempoMult = isLobby
          ? 1.08
          : this.isFeverFlow
            ? 0.91
            : this.dangerPulse > 0.55
              ? 0.95
              : 1.0;
        const stepDur = spec.stepDurationSec * tempoMult;

        // Subtle swing timing on off-beat eighth notes so groove bounces naturally
        const swingOffset = stepIdx % 2 === 1 ? stepDur * 0.13 : 0;
        const noteTime = this.nextStepTime + swingOffset;

        // Layer 1: Warm chord pad on every half-bar (always soothing)
        if (stepIdx % 4 === 0 && step.bass) {
          this.scheduleWarmPad(step.bass * 2, noteTime, stepDur * 3.9, isLobby ? 0.075 : 0.065);
        }

        if (step.lead && (!isLobby || stepIdx % 2 === 0)) {
          this.schedulePluckNote(
            step.lead,
            noteTime,
            stepDur * (isLobby ? 1.7 : 1.45),
            spec.leadWave,
            isLobby ? 0.16 : this.isFeverFlow ? 0.28 : 0.24,
            true
          );

          // Layer 3: Fever Euphoria octave shimmer on half-beats
          if (!isLobby && this.isFeverFlow && stepIdx % 2 === 0) {
            this.schedulePluckNote(
              step.lead * 2,
              noteTime + 0.014,
              stepDur * 1.1,
              'sine',
              stepIdx % 4 === 0 ? 0.11 : 0.07,
              true
            );
          } else if (!isLobby && this.flowCombo >= 2 && stepIdx % 4 === 0) {
            // Layer 2: Combo Groove octave counter-sparkle
            this.schedulePluckNote(step.lead * 2, noteTime + 0.015, stepDur * 1.05, 'sine', 0.08, true);
          }
        }

        if (step.harmony && !isLobby) {
          this.schedulePluckNote(
            step.harmony,
            noteTime,
            stepDur * 1.35,
            spec.harmonyWave,
            this.flowCombo >= 2 ? 0.13 : 0.095,
            false
          );
        }

        if (step.bass) {
          this.scheduleBassNote(step.bass, noteTime, stepDur * 1.65, isLobby ? 0.15 : 0.23);
        }

        if (!isLobby) {
          if (step.kick) {
            this.scheduleMusicKick(noteTime);
          } else if (step.hat || (this.flowCombo >= 2 && stepIdx % 2 === 1)) {
            this.scheduleMusicShaker(noteTime, stepIdx % 4 === 3 ? 0.075 : 0.05);
          }

          // Near-Miss soft rhythmic tension pulse when jar stack is close to overflow
          if (this.dangerPulse > 0.42 && stepIdx % 4 === 2 && step.lead) {
            this.schedulePluckNote(step.lead * 1.5, noteTime, stepDur * 0.85, 'sine', 0.06, false);
          }
        }

        this.nextStepTime += stepDur;
        this.currentStep = (this.currentStep + 1) % spec.steps.length;
      }
    }, 50);
  }

  private stopMusicLoop(): void {
    if (this.musicTimerId !== null) {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }

  // Expressive Rhodes/Kalimba pluck with harmonic overtone + lowpass envelope
  private schedulePluckNote(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    sendToEcho: boolean
  ): void {
    if (!this.ctx || !this.musicWarmFilter) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, startTime);
    osc2Gain.gain.exponentialRampToValueAtTime(0.01, startTime + Math.min(0.12, duration * 0.45));

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 5.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.6), startTime + duration);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicWarmFilter);

    if (sendToEcho && this.delaySendGain) {
      gain.connect(this.delaySendGain);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
  }

  private scheduleWarmPad(
    rootFreq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    if (!this.ctx || !this.musicWarmFilter) return;
    const ratios = [1, 1.25, 1.5];
    for (const r of ratios) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(rootFreq * r, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(volume / 3, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.musicWarmFilter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.04);
    }
  }

  private scheduleBassNote(
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    if (!this.ctx || !this.musicWarmFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicWarmFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private scheduleMusicKick(startTime: number): void {
    if (!this.ctx || !this.musicWarmFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, startTime);
    osc.frequency.exponentialRampToValueAtTime(44, startTime + 0.095);
    gain.gain.setValueAtTime(0.24, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.11);
    osc.connect(gain);
    gain.connect(this.musicWarmFilter);
    osc.start(startTime);
    osc.stop(startTime + 0.12);
  }

  private scheduleMusicShaker(startTime: number, volume = 0.06): void {
    if (!this.ctx || !this.musicWarmFilter || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(6800, startTime);
    filter.Q.setValueAtTime(1.8, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.048);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicWarmFilter);
    src.start(startTime);
    src.stop(startTime + 0.055);
  }

  private playSfxTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.26,
    delay = 0,
    slideToFreq?: number
  ): void {
    if (!this.soundEnabled) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDrop(): void {
    this.playSfxTone(540, 0.11, 'sine', 0.24, 0, 290);
    this.playSfxTone(780, 0.075, 'triangle', 0.14, 0.025, 1020);
  }

  playBounce(intensity: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastBounceTime < 85 || intensity < 120) {
      return;
    }
    this.lastBounceTime = nowMs;
    const vol = Math.min(0.2, Math.max(0.07, (intensity / 720) * 0.18));
    this.playSfxTone(165, 0.085, 'sine', vol, 0, 250);
  }

  playMerge(newTier: number, combo: number): void {
    // 10-step Major-9th pentatonic sparkle staircase so combo chains feel addictive!
    const scale = [
      523.25, 587.33, 659.25, 783.99, 880.0,
      987.77, 1046.5, 1174.66, 1318.51, 1567.98,
    ];
    const baseIdx = Math.min(scale.length - 1, Math.max(0, combo - 1));
    const rootFreq = scale[baseIdx] * (1 + Math.max(0, 6 - newTier) * 0.02);

    this.playSfxTone(150 + newTier * 11, 0.14, 'sine', 0.34, 0, 62);
    this.playSfxTone(rootFreq, 0.22, 'triangle', 0.28, 0);
    this.playSfxTone(rootFreq * 1.25, 0.24, 'sine', 0.24, 0.04);
    this.playSfxTone(rootFreq * 1.5, 0.26, 'sine', 0.2, 0.08);

    if (combo >= 2 || newTier >= 6) {
      this.playSfxTone(rootFreq * 2, 0.28, 'sine', 0.18, 0.115);
    }
  }

  playChestSparkle(): void {
    const notes = [659.25, 880.0, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.22, 'sine', 0.22, idx * 0.05);
    });
  }

  playReviveFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.26, 'triangle', 0.24, idx * 0.055);
    });
  }

  playFeverStart(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.24, 'triangle', 0.22, idx * 0.042);
    });
  }

  playVipUnlock(): void {
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.28, 'sine', 0.25, idx * 0.055);
    });
  }

  playNewDiscovery(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.24, 'sine', 0.26, idx * 0.06);
    });
  }

  playButton(): void {
    this.playSfxTone(540, 0.07, 'sine', 0.18, 0, 760);
  }

  playStickerVoice(pitchHz: number): void {
    this.playSfxTone(pitchHz, 0.14, 'triangle', 0.26, 0, pitchHz * 1.22);
    this.playSfxTone(pitchHz * 1.5, 0.16, 'sine', 0.22, 0.065);
  }

  playBombBlast(): void {
    this.playSfxTone(140, 0.35, 'sawtooth', 0.22, 0, 42);
    this.playSfxTone(190, 0.28, 'triangle', 0.3, 0, 55);
    const sparkleNotes = [659.25, 783.99, 987.77, 1174.66, 1567.98];
    sparkleNotes.forEach((n, idx) => {
      this.playSfxTone(n, 0.2, 'sine', 0.18, 0.04 + idx * 0.04);
    });
  }

  playZapMerge(): void {
    this.playSfxTone(440, 0.12, 'triangle', 0.22, 0, 880);
    this.playSfxTone(880, 0.16, 'sine', 0.2, 0.06, 1318.5);
  }

  playGameOver(): void {
    const notes = [523.25, 493.88, 440.0, 392.0, 523.25];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.24, 'triangle', 0.2, idx * 0.11);
    });
  }

  playLaser(): void {
    this.playSfxTone(860, 0.085, 'triangle', 0.16, 0, 290);
    this.playSfxTone(1240, 0.06, 'sine', 0.09, 0, 520);
  }

  playJump(): void {
    this.playSfxTone(260, 0.14, 'sine', 0.2, 0, 620);
  }

  playDash(): void {
    this.playSfxTone(380, 0.16, 'sawtooth', 0.1, 0, 120);
    this.playSfxTone(580, 0.12, 'triangle', 0.14, 0.02, 920);
  }

  playConsoleButton(): void {
    this.playSfxTone(220, 0.12, 'square', 0.14, 0, 150);
    const chime = [523.25, 659.25, 783.99, 1046.5];
    chime.forEach((n, idx) => {
      this.playSfxTone(n, 0.22, 'triangle', 0.2, 0.06 + idx * 0.055);
    });
  }

  playDroneHit(): void {
    this.playSfxTone(340, 0.065, 'square', 0.1, 0, 180);
  }

  playDroneBoom(): void {
    this.playSfxTone(145, 0.28, 'sawtooth', 0.2, 0, 40);
    this.playSfxTone(210, 0.22, 'triangle', 0.22, 0.02, 65);
    this.playSfxTone(987.77, 0.18, 'sine', 0.14, 0.06);
  }

  playCoinPickup(): void {
    this.playSfxTone(987.77, 0.08, 'sine', 0.16, 0, 1318.5);
    this.playSfxTone(1318.51, 0.12, 'sine', 0.14, 0.045);
  }

  playCrateOpen(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playSfxTone(n, 0.2, 'triangle', 0.2, idx * 0.045);
    });
  }

  playBouncePad(): void {
    this.playSfxTone(210, 0.22, 'sine', 0.22, 0, 880);
    this.playSfxTone(440, 0.16, 'triangle', 0.12, 0.04, 1120);
  }

  playPlayerHurt(): void {
    this.playSfxTone(190, 0.18, 'sawtooth', 0.16, 0, 75);
  }

  playBossVictory(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51, 1567.98];
    fanfare.forEach((n, idx) => {
      this.playSfxTone(n, 0.26, idx % 2 === 0 ? 'triangle' : 'sine', 0.24, idx * 0.075);
    });
  }
}

export const soundEngine = new CheerfulAudioEngine();

