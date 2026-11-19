import { useCallback, useEffect, useRef, useState } from 'react';

export function useAmbientSound() {
  const [isAmbientOn, setIsAmbientOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const stopAudio = useCallback(() => {
    if (ctxRef.current && masterGainRef.current) {
      const ctx = ctxRef.current;
      const gain = masterGainRef.current;
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        window.setTimeout(() => {
          ctx.close().catch(() => {});
          if (ctxRef.current === ctx) {
            ctxRef.current = null;
            masterGainRef.current = null;
          }
        }, 400);
      } catch {
        ctx.close().catch(() => {});
        ctxRef.current = null;
        masterGainRef.current = null;
      }
    }
    setIsAmbientOn(false);
  }, []);

  const startAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // Gentle filtered courtyard breeze
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 1.8;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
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

    // Soft warm harmonic fifth pad (D3 + A3) for peaceful bedtime stillness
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

    ctxRef.current = ctx;
    masterGainRef.current = masterGain;
    setIsAmbientOn(true);
  }, []);

  const toggleAmbient = useCallback(() => {
    if (isAmbientOn) {
      stopAudio();
    } else {
      startAudio();
    }
  }, [isAmbientOn, startAudio, stopAudio]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { isAmbientOn, toggleAmbient };
}
