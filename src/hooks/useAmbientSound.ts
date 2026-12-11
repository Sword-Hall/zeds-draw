import { useCallback, useEffect, useRef, useState } from 'react';

export interface BambooSoundLayers {
  wind: number;
  rain: number;
  flute: number;
}

export type BambooLayerKey = keyof BambooSoundLayers;

export const DEFAULT_BAMBOO_LAYERS: BambooSoundLayers = {
  wind: 0.7,
  rain: 0.45,
  flute: 0.35,
};

const STORAGE_KEY = 'kathchorki_bamboo_layers_v1';

// D major pentatonic frequencies matching the warm D-fifth evening pad
const FLUTE_SCALE_HZ = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];

function clampLevel(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function loadSavedLayers(): BambooSoundLayers {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BAMBOO_LAYERS;
    const parsed = JSON.parse(raw) as Partial<BambooSoundLayers>;
    return {
      wind: typeof parsed.wind === 'number' ? clampLevel(parsed.wind) : DEFAULT_BAMBOO_LAYERS.wind,
      rain: typeof parsed.rain === 'number' ? clampLevel(parsed.rain) : DEFAULT_BAMBOO_LAYERS.rain,
      flute:
        typeof parsed.flute === 'number' ? clampLevel(parsed.flute) : DEFAULT_BAMBOO_LAYERS.flute,
    };
  } catch {
    return DEFAULT_BAMBOO_LAYERS;
  }
}

interface BreezeNodes {
  gain: GainNode;
  sources: Array<{ stop: () => void }>;
}

interface BambooNodes {
  masterGain: GainNode;
  windSubGain: GainNode;
  rainSubGain: GainNode;
  fluteSubGain: GainNode;
  sources: Array<{ stop: () => void }>;
  timers: number[];
  stopped: boolean;
}

export function useAmbientSound() {
  const [isAmbientOn, setIsAmbientOn] = useState(false);
  const [isBambooWindOn, setIsBambooWindOn] = useState(true);
  const [bambooLayers, setBambooLayersState] = useState<BambooSoundLayers>(() =>
    loadSavedLayers()
  );

  const isBambooWindOnRef = useRef(isBambooWindOn);
  isBambooWindOnRef.current = isBambooWindOn;

  const levelsRef = useRef<BambooSoundLayers>(bambooLayers);
  const ctxRef = useRef<AudioContext | null>(null);
  const brownBufferRef = useRef<AudioBuffer | null>(null);
  const rainBufferRef = useRef<AudioBuffer | null>(null);
  const breezeNodesRef = useRef<BreezeNodes | null>(null);
  const bambooNodesRef = useRef<BambooNodes | null>(null);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (ctxRef.current) {
      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;

    // 4-second warm brown/pink noise loop for courtyard breeze & bamboo wind
    const bufferSize = ctx.sampleRate * 4;
    const brownBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const brownData = brownBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      brownData[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = brownData[i];
      brownData[i] *= 2.2;
    }
    brownBufferRef.current = brownBuffer;

    // 4-second crisp pink-ish noise loop for rain shower over bamboo canopy
    const rainBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const rainData = rainBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      rainData[i] = (b0 + b1 + b2 + white * 0.14) * 1.15;
    }
    rainBufferRef.current = rainBuffer;

    return ctx;
  }, []);

  const maybeCloseContext = useCallback((breezeActive: boolean, bambooActive: boolean) => {
    if (breezeActive || bambooActive) return;
    const ctx = ctxRef.current;
    if (!ctx) return;
    window.setTimeout(() => {
      if (!breezeNodesRef.current && !bambooNodesRef.current && ctxRef.current === ctx) {
        ctx.close().catch(() => {});
        ctxRef.current = null;
        brownBufferRef.current = null;
        rainBufferRef.current = null;
      }
    }, 480);
  }, []);

  const stopBreeze = useCallback(() => {
    const ctx = ctxRef.current;
    const nodes = breezeNodesRef.current;
    breezeNodesRef.current = null;
    setIsAmbientOn(false);

    if (ctx && nodes) {
      try {
        nodes.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.22);
        window.setTimeout(() => {
          nodes.sources.forEach((src) => {
            try {
              src.stop();
            } catch {
              // ignore
            }
          });
        }, 380);
      } catch {
        // ignore
      }
    }
    maybeCloseContext(false, Boolean(bambooNodesRef.current));
  }, [maybeCloseContext]);

  const startBreeze = useCallback(() => {
    const ctx = ensureContext();
    const buffer = brownBufferRef.current;
    if (!ctx || !buffer || breezeNodesRef.current) return;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.value = 340;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.14;

    noiseSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);
    noiseSource.start();

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 146.83;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 220.0;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.032;

    osc1.connect(padGain);
    osc2.connect(padGain);
    padGain.connect(masterGain);
    osc1.start();
    osc2.start();

    masterGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.5);

    breezeNodesRef.current = {
      gain: masterGain,
      sources: [noiseSource, osc1, osc2],
    };
    setIsAmbientOn(true);
  }, [ensureContext]);

  const stopBambooWind = useCallback(() => {
    const ctx = ctxRef.current;
    const nodes = bambooNodesRef.current;
    bambooNodesRef.current = null;
    setIsBambooWindOn(false);

    if (nodes) {
      nodes.stopped = true;
      nodes.timers.forEach((tid) => window.clearTimeout(tid));
    }

    if (ctx && nodes) {
      try {
        nodes.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        window.setTimeout(() => {
          nodes.sources.forEach((src) => {
            try {
              src.stop();
            } catch {
              // ignore
            }
          });
        }, 440);
      } catch {
        // ignore
      }
    }
    maybeCloseContext(Boolean(breezeNodesRef.current), false);
  }, [maybeCloseContext]);

  const startBambooWind = useCallback(() => {
    const ctx = ensureContext();
    const brownBuffer = brownBufferRef.current;
    const rainBuffer = rainBufferRef.current;
    if (!ctx || !brownBuffer || !rainBuffer || bambooNodesRef.current) return;

    // Ensure at least one audible layer if user previously muted all sliders
    const currentLevels = levelsRef.current;
    if (currentLevels.wind <= 0.01 && currentLevels.rain <= 0.01 && currentLevels.flute <= 0.01) {
      const restored = { ...currentLevels, wind: DEFAULT_BAMBOO_LAYERS.wind };
      levelsRef.current = restored;
      setBambooLayersState(restored);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
      } catch {
        // ignore
      }
    }

    const bambooMaster = ctx.createGain();
    bambooMaster.gain.value = 0.0001;
    bambooMaster.connect(ctx.destination);

    // ------------------------------------------------------------------
    // Layer 1: Wind through bamboo leaves & distant culm sigh
    // ------------------------------------------------------------------
    const windSubGain = ctx.createGain();
    windSubGain.gain.value = levelsRef.current.wind;
    windSubGain.connect(bambooMaster);

    const leafNoise = ctx.createBufferSource();
    leafNoise.buffer = brownBuffer;
    leafNoise.loop = true;

    const leafFilter = ctx.createBiquadFilter();
    leafFilter.type = 'bandpass';
    leafFilter.frequency.value = 1120;
    leafFilter.Q.value = 1.5;

    const leafGain = ctx.createGain();
    leafGain.gain.value = 0.105;

    const gustLfo = ctx.createOscillator();
    gustLfo.type = 'sine';
    gustLfo.frequency.value = 0.11;

    const gustFreqDepth = ctx.createGain();
    gustFreqDepth.gain.value = 340;
    gustLfo.connect(gustFreqDepth);
    gustFreqDepth.connect(leafFilter.frequency);

    const gustAmpDepth = ctx.createGain();
    gustAmpDepth.gain.value = 0.044;
    gustLfo.connect(gustAmpDepth);
    gustAmpDepth.connect(leafGain.gain);

    leafNoise.connect(leafFilter);
    leafFilter.connect(leafGain);
    leafGain.connect(windSubGain);

    const culmNoise = ctx.createBufferSource();
    culmNoise.buffer = brownBuffer;
    culmNoise.loop = true;
    culmNoise.playbackRate.value = 0.87;

    const culmFilter = ctx.createBiquadFilter();
    culmFilter.type = 'bandpass';
    culmFilter.frequency.value = 310;
    culmFilter.Q.value = 4.2;

    const culmGain = ctx.createGain();
    culmGain.gain.value = 0.06;

    const culmLfo = ctx.createOscillator();
    culmLfo.type = 'sine';
    culmLfo.frequency.value = 0.07;
    const culmAmpDepth = ctx.createGain();
    culmAmpDepth.gain.value = 0.025;
    culmLfo.connect(culmAmpDepth);
    culmAmpDepth.connect(culmGain.gain);

    culmNoise.connect(culmFilter);
    culmFilter.connect(culmGain);
    culmGain.connect(windSubGain);

    // ------------------------------------------------------------------
    // Layer 2: Rain on bamboo leaves (misty canopy wash + water droplets)
    // ------------------------------------------------------------------
    const rainSubGain = ctx.createGain();
    rainSubGain.gain.value = levelsRef.current.rain;
    rainSubGain.connect(bambooMaster);

    const rainBedNoise = ctx.createBufferSource();
    rainBedNoise.buffer = rainBuffer;
    rainBedNoise.loop = true;

    const rainHighpass = ctx.createBiquadFilter();
    rainHighpass.type = 'highpass';
    rainHighpass.frequency.value = 920;

    const rainBandpass = ctx.createBiquadFilter();
    rainBandpass.type = 'bandpass';
    rainBandpass.frequency.value = 2350;
    rainBandpass.Q.value = 0.75;

    const rainBedGain = ctx.createGain();
    rainBedGain.gain.value = 0.09;

    const rainSwellLfo = ctx.createOscillator();
    rainSwellLfo.type = 'sine';
    rainSwellLfo.frequency.value = 0.085;
    const rainSwellDepth = ctx.createGain();
    rainSwellDepth.gain.value = 0.024;
    rainSwellLfo.connect(rainSwellDepth);
    rainSwellDepth.connect(rainBedGain.gain);

    rainBedNoise.connect(rainHighpass);
    rainHighpass.connect(rainBandpass);
    rainBandpass.connect(rainBedGain);
    rainBedGain.connect(rainSubGain);

    // ------------------------------------------------------------------
    // Layer 3: Distant bamboo flute melodies (D pentatonic + misty echo)
    // ------------------------------------------------------------------
    const fluteSubGain = ctx.createGain();
    fluteSubGain.gain.value = levelsRef.current.flute;
    fluteSubGain.connect(bambooMaster);

    const fluteBus = ctx.createGain();
    fluteBus.gain.value = 1;

    const fluteDry = ctx.createGain();
    fluteDry.gain.value = 0.42;
    fluteBus.connect(fluteDry);
    fluteDry.connect(fluteSubGain);

    const fluteDelay = ctx.createDelay(1.0);
    fluteDelay.delayTime.value = 0.44;

    const fluteEchoFilter = ctx.createBiquadFilter();
    fluteEchoFilter.type = 'lowpass';
    fluteEchoFilter.frequency.value = 1320;

    const fluteFeedback = ctx.createGain();
    fluteFeedback.gain.value = 0.36;

    const fluteWet = ctx.createGain();
    fluteWet.gain.value = 0.6;

    fluteBus.connect(fluteDelay);
    fluteDelay.connect(fluteEchoFilter);
    fluteEchoFilter.connect(fluteWet);
    fluteWet.connect(fluteSubGain);
    fluteEchoFilter.connect(fluteFeedback);
    fluteFeedback.connect(fluteDelay);

    leafNoise.start();
    culmNoise.start();
    gustLfo.start();
    culmLfo.start();
    rainBedNoise.start();
    rainSwellLfo.start();

    bambooMaster.gain.setTargetAtTime(0.55, ctx.currentTime, 0.55);

    const nodes: BambooNodes = {
      masterGain: bambooMaster,
      windSubGain,
      rainSubGain,
      fluteSubGain,
      sources: [leafNoise, culmNoise, gustLfo, culmLfo, rainBedNoise, rainSwellLfo],
      timers: [],
      stopped: false,
    };
    bambooNodesRef.current = nodes;
    setIsBambooWindOn(true);

    // Procedural rain droplet generator on bamboo leaves & hollow stalks
    const triggerBambooDroplet = () => {
      if (nodes.stopped || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const isHollowCulmTap = Math.random() < 0.28;

      const dropOsc = ctx.createOscillator();
      const dropGain = ctx.createGain();

      if (isHollowCulmTap) {
        // Warm hollow bamboo stalk tap
        const pitch = 330 + Math.random() * 190;
        dropOsc.type = 'triangle';
        dropOsc.frequency.setValueAtTime(pitch, now);
        dropOsc.frequency.exponentialRampToValueAtTime(pitch * 0.78, now + 0.075);

        const amp = 0.025 + Math.random() * 0.025;
        dropGain.gain.setValueAtTime(0.0001, now);
        dropGain.gain.linearRampToValueAtTime(amp, now + 0.006);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

        dropOsc.connect(dropGain);
        dropGain.connect(rainSubGain);
        dropOsc.start(now);
        dropOsc.stop(now + 0.095);
      } else {
        // Delicate raindrop plip on taut bamboo leaf
        const basePitch = 780 + Math.random() * 920;
        dropOsc.type = 'sine';
        dropOsc.frequency.setValueAtTime(basePitch, now);
        dropOsc.frequency.exponentialRampToValueAtTime(basePitch * 1.28, now + 0.042);

        const amp = 0.02 + Math.random() * 0.032;
        dropGain.gain.setValueAtTime(0.0001, now);
        dropGain.gain.linearRampToValueAtTime(amp, now + 0.004);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

        dropOsc.connect(dropGain);
        dropGain.connect(rainSubGain);
        dropOsc.start(now);
        dropOsc.stop(now + 0.065);
      }
    };

    const scheduleNextDroplet = () => {
      if (nodes.stopped) return;
      const rainAmt = levelsRef.current.rain;
      if (rainAmt > 0.02) {
        triggerBambooDroplet();
        // Occasional double drop during heavier rain
        if (rainAmt > 0.55 && Math.random() < 0.45) {
          const doubleTid = window.setTimeout(() => {
            if (!nodes.stopped) triggerBambooDroplet();
          }, 55 + Math.random() * 85);
          nodes.timers.push(doubleTid);
        }
      }
      const densityFactor = Math.max(0.25, 1.35 - rainAmt * 0.9);
      const nextDelay = (145 + Math.random() * 290) * densityFactor;
      const tid = window.setTimeout(scheduleNextDroplet, nextDelay);
      nodes.timers.push(tid);
    };

    const initialRainTid = window.setTimeout(scheduleNextDroplet, 220);
    nodes.timers.push(initialRainTid);

    // Distant bamboo flute note synthesizer + quiet phrase scheduler
    const playFluteNote = (freqHz: number, startOffsetSec: number, durationSec: number) => {
      if (nodes.stopped || ctx.state !== 'running') return;
      const startTime = ctx.currentTime + startOffsetSec;
      const endTime = startTime + durationSec;

      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(0.095, startTime + Math.min(0.28, durationSec * 0.25));
      noteGain.gain.setValueAtTime(0.085, Math.max(startTime + 0.3, endTime - 0.55));
      noteGain.gain.exponentialRampToValueAtTime(0.0001, endTime);

      const mainOsc = ctx.createOscillator();
      mainOsc.type = 'sine';
      mainOsc.frequency.setValueAtTime(freqHz * 0.985, startTime);
      mainOsc.frequency.exponentialRampToValueAtTime(freqHz, startTime + 0.14);

      const overtoneOsc = ctx.createOscillator();
      overtoneOsc.type = 'triangle';
      overtoneOsc.frequency.setValueAtTime(freqHz * 2, startTime);
      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.09;

      // Gentle breath vibrato
      const vibratoOsc = ctx.createOscillator();
      vibratoOsc.type = 'sine';
      vibratoOsc.frequency.value = 4.4;
      const vibratoGain = ctx.createGain();
      vibratoGain.gain.setValueAtTime(0.5, startTime);
      vibratoGain.gain.linearRampToValueAtTime(3.2, startTime + 0.45);
      vibratoOsc.connect(vibratoGain);
      vibratoGain.connect(mainOsc.frequency);

      // Soft airy bamboo embouchure breath noise
      const breathNoise = ctx.createBufferSource();
      breathNoise.buffer = rainBuffer;
      const breathFilter = ctx.createBiquadFilter();
      breathFilter.type = 'bandpass';
      breathFilter.frequency.value = freqHz * 1.5;
      breathFilter.Q.value = 3.2;
      const breathGain = ctx.createGain();
      breathGain.gain.value = 0.045;

      mainOsc.connect(noteGain);
      overtoneOsc.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      breathNoise.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(noteGain);

      noteGain.connect(fluteBus);

      mainOsc.start(startTime);
      overtoneOsc.start(startTime);
      vibratoOsc.start(startTime);
      breathNoise.start(startTime);

      mainOsc.stop(endTime + 0.05);
      overtoneOsc.stop(endTime + 0.05);
      vibratoOsc.stop(endTime + 0.05);
      breathNoise.stop(endTime + 0.05);
    };

    let scaleCursor = 3; // Start calmly around A4
    const scheduleNextFlutePhrase = () => {
      if (nodes.stopped) return;
      const fluteAmt = levelsRef.current.flute;
      let phraseDurationMs = 2800;

      if (fluteAmt > 0.02) {
        const noteCount = 2 + Math.floor(Math.random() * 3); // 2 to 4 meditative notes
        let cursorOffset = 0.05;
        for (let i = 0; i < noteCount; i++) {
          const step = [-2, -1, 0, 1, 2][Math.floor(Math.random() * 5)];
          scaleCursor = Math.max(0, Math.min(FLUTE_SCALE_HZ.length - 1, scaleCursor + step));
          const freq = FLUTE_SCALE_HZ[scaleCursor];
          const isFinalNote = i === noteCount - 1;
          const dur = isFinalNote ? 1.8 + Math.random() * 1.0 : 0.95 + Math.random() * 0.65;
          playFluteNote(freq, cursorOffset, dur);
          cursorOffset += dur * 0.88;
        }
        phraseDurationMs = cursorOffset * 1000;
      }

      const restPauseMs = 2400 + Math.random() * 2800;
      const tid = window.setTimeout(scheduleNextFlutePhrase, phraseDurationMs + restPauseMs);
      nodes.timers.push(tid);
    };

    const initialFluteTid = window.setTimeout(scheduleNextFlutePhrase, 650);
    nodes.timers.push(initialFluteTid);
  }, [ensureContext]);

  const setBambooLayer = useCallback((layer: BambooLayerKey, value: number) => {
    const nextVal = clampLevel(value);
    const updated = { ...levelsRef.current, [layer]: nextVal };
    levelsRef.current = updated;
    setBambooLayersState(updated);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    const ctx = ctxRef.current;
    const nodes = bambooNodesRef.current;
    if (ctx && nodes) {
      const targetNode =
        layer === 'wind'
          ? nodes.windSubGain
          : layer === 'rain'
          ? nodes.rainSubGain
          : nodes.fluteSubGain;
      try {
        targetNode.gain.setTargetAtTime(nextVal, ctx.currentTime, 0.08);
      } catch {
        // ignore
      }
    }
  }, []);

  const applyBambooPreset = useCallback(
    (preset: BambooSoundLayers) => {
      const next: BambooSoundLayers = {
        wind: clampLevel(preset.wind),
        rain: clampLevel(preset.rain),
        flute: clampLevel(preset.flute),
      };
      levelsRef.current = next;
      setBambooLayersState(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }

      const ctx = ctxRef.current;
      const nodes = bambooNodesRef.current;
      if (ctx && nodes) {
        try {
          nodes.windSubGain.gain.setTargetAtTime(next.wind, ctx.currentTime, 0.1);
          nodes.rainSubGain.gain.setTargetAtTime(next.rain, ctx.currentTime, 0.1);
          nodes.fluteSubGain.gain.setTargetAtTime(next.flute, ctx.currentTime, 0.1);
        } catch {
          // ignore
        }
      } else {
        startBambooWind();
      }
    },
    [startBambooWind]
  );

  const toggleAmbient = useCallback(() => {
    if (isAmbientOn) {
      stopBreeze();
    } else {
      startBreeze();
    }
  }, [isAmbientOn, startBreeze, stopBreeze]);

  const toggleBambooWind = useCallback(() => {
    if (isBambooWindOn) {
      stopBambooWind();
    } else {
      startBambooWind();
    }
  }, [isBambooWindOn, startBambooWind, stopBambooWind]);

  useEffect(() => {
    if (isBambooWindOnRef.current && !bambooNodesRef.current) {
      startBambooWind();
    }

    const unlockAudio = () => {
      if (!isBambooWindOnRef.current) return;
      if (!bambooNodesRef.current) {
        startBambooWind();
      }
      const ctx = ctxRef.current;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      if (bambooNodesRef.current) {
        bambooNodesRef.current.stopped = true;
        bambooNodesRef.current.timers.forEach((tid) => window.clearTimeout(tid));
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, [startBambooWind]);

  return {
    isAmbientOn,
    toggleAmbient,
    isBambooWindOn,
    toggleBambooWind,
    bambooLayers,
    setBambooLayer,
    applyBambooPreset,
  };
}
