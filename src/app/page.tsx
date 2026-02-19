'use client';

import dynamic from 'next/dynamic';
import { SimulationProvider, useSimulation } from '@/context/SimulationContext';
import ControlPanel from '@/components/ControlPanel';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useRainAudio } from '@/hooks/useRainAudio';
import { useEffect, useRef } from 'react';

const Simulation2D = dynamic(() => import('@/components/Simulation2D'), { ssr: false });
const Simulation3D = dynamic(() => import('@/components/Simulation3D'), { ssr: false });

function SimulationApp() {
  const { state } = useSimulation();
  const { initAudio, playImpact } = useRainAudio();
  const audioInitRef = useRef(false);
  useKeyboardShortcuts();

  // Auto-init audio on first user interaction (no overlay needed)
  useEffect(() => {
    const handleInteraction = () => {
      if (!audioInitRef.current) {
        initAudio();
        audioInitRef.current = true;
      }
    };

    window.addEventListener('pointerdown', handleInteraction, { once: true });
    window.addEventListener('keydown', handleInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [initAudio]);

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#0a0e1a]">
      {/* Simulation viewport */}
      <div className="absolute inset-0">
        {state.activeTab === '2D' ? (
          <Simulation2D onImpact={playImpact} />
        ) : (
          <Simulation3D />
        )}
      </div>

      <ControlPanel />
    </div>
  );
}

export default function Home() {
  return (
    <SimulationProvider>
      <SimulationApp />
    </SimulationProvider>
  );
}
