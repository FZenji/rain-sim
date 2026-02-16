'use client';

import { useEffect } from 'react';
import { useSimulation } from '@/context/SimulationContext';

const SPEED_STEPS = [0.25, 0.5, 1, 1.5, 2, 4];

export function useKeyboardShortcuts() {
  const { state, togglePlay, reset, toggleMute, setTab, setSpeed } = useSimulation();

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      // Ignore when user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'r':
          reset();
          break;
        case 'm':
          toggleMute();
          break;
        case '[': {
          const idx = SPEED_STEPS.indexOf(state.playbackSpeed);
          if (idx > 0) setSpeed(SPEED_STEPS[idx - 1]);
          break;
        }
        case ']': {
          const idx = SPEED_STEPS.indexOf(state.playbackSpeed);
          if (idx < SPEED_STEPS.length - 1) setSpeed(SPEED_STEPS[idx + 1]);
          break;
        }
        case '1':
          setTab('2D');
          break;
        case '2':
          setTab('3D');
          break;
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.playbackSpeed, togglePlay, reset, toggleMute, setTab, setSpeed]);
}
