'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useSimulation } from '@/context/SimulationContext';

export function useRainAudio() {
  const { state } = useSimulation();
  const { isPlaying, isMuted, params } = state;
  const ctxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const startedRef = useRef(false);

  const initAudio = useCallback(() => {
    if (ctxRef.current) return;
    const ac = new AudioContext();
    ctxRef.current = ac;

    // Create noise buffer (2 seconds of brown-ish noise for rain ambience)
    const bufferSize = ac.sampleRate * 2;
    const buffer = ac.createBuffer(2, bufferSize, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Brown noise approximation
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.5;
      }
    }

    const noise = ac.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    noiseNodeRef.current = noise;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.5;
    filterRef.current = filter;

    const gain = ac.createGain();
    gain.gain.value = 0;
    gainRef.current = gain;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    noise.start();
    startedRef.current = true;
  }, []);

  // Play impact blip
  const playImpact = useCallback(() => {
    const ac = ctxRef.current;
    if (!ac || isMuted || !isPlaying) return;

    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600 + Math.random() * 400, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ac.currentTime + 0.08);
    g.gain.setValueAtTime(0.03, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.1);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.1);
  }, [isMuted, isPlaying]);

  // Control volume based on state
  useEffect(() => {
    if (!gainRef.current || !ctxRef.current) return;
    const ac = ctxRef.current;
    const target = (!isPlaying || isMuted) ? 0 : Math.min(0.15, params.rainDensity / 50 * 0.2);
    gainRef.current.gain.linearRampToValueAtTime(target, ac.currentTime + 0.3);

    if (filterRef.current) {
      // Adjust filter based on viscosity — thicker liquid = lower frequencies
      filterRef.current.frequency.value = 400 + (1 - params.liquidViscosity) * 800;
    }
  }, [isPlaying, isMuted, params.rainDensity, params.liquidViscosity]);

  // Resume/suspend audio context
  useEffect(() => {
    const ac = ctxRef.current;
    if (!ac) return;
    if (isPlaying && !isMuted) {
      ac.resume();
    } else if (!isPlaying) {
      // Let gain ramp to 0 then suspend
      setTimeout(() => {
        if (!ctxRef.current) return;
        if (!state.isPlaying) ctxRef.current.suspend();
      }, 350);
    }
  }, [isPlaying, isMuted, state.isPlaying]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  return { initAudio, playImpact, isStarted: startedRef.current };
}
