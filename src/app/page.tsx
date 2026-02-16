'use client';

import dynamic from 'next/dynamic';
import { SimulationProvider, useSimulation } from '@/context/SimulationContext';
import ControlPanel from '@/components/ControlPanel';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useRainAudio } from '@/hooks/useRainAudio';
import { useEffect, useRef, useState } from 'react';

const Simulation2D = dynamic(() => import('@/components/Simulation2D'), { ssr: false });
const Simulation3D = dynamic(() => import('@/components/Simulation3D'), { ssr: false });

function AudioInitOverlay({ onInit }: { onInit: () => void }) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm cursor-pointer"
      onClick={() => {
        onInit();
        setVisible(false);
      }}
    >
      <div className="text-center space-y-3 animate-pulse">
        <div className="w-16 h-16 mx-auto rounded-full bg-white/10 backdrop-blur-xl border border-white/20 
          flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-cyan-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
        <p className="text-white/70 text-sm font-medium">Click to Start</p>
        <p className="text-white/30 text-xs">Enables audio & simulation</p>
      </div>
    </div>
  );
}

function SimulationApp() {
  const { state } = useSimulation();
  const { initAudio, playImpact } = useRainAudio();
  const [audioReady, setAudioReady] = useState(false);
  useKeyboardShortcuts();

  const handleInit = () => {
    initAudio();
    setAudioReady(true);
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#0a0e1a]">
      {!audioReady && <AudioInitOverlay onInit={handleInit} />}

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
