'use client';

import { useSimulation, SimulationParams } from '@/context/SimulationContext';
import { useState } from 'react';

const SPEED_STEPS = [0.25, 0.5, 1, 1.5, 2, 4];

interface SliderConfig {
  key: keyof SimulationParams;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

const SLIDERS: SliderConfig[] = [
  { key: 'dropSize', label: 'Drop Size', min: 1, max: 10, step: 0.5 },
  { key: 'dropSpeed', label: 'Drop Speed', min: 1, max: 20, step: 0.5 },
  { key: 'rainAngle', label: 'Wind Angle', min: -45, max: 45, step: 1, unit: '°' },
  { key: 'rainDensity', label: 'Rain Density', min: 1, max: 50, step: 1 },
  { key: 'liquidViscosity', label: 'Viscosity', min: 0.1, max: 1, step: 0.05 },
  { key: 'surfaceTension', label: 'Surface Tension', min: 0.1, max: 1, step: 0.05 },
];

export default function ControlPanel() {
  const { state, setParam, togglePlay, reset, toggleMute, setTab, setSpeed } = useSimulation();
  const [collapsed, setCollapsed] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  return (
    <>
      {/* Tab bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex gap-1 p-1 rounded-xl
        bg-white/10 backdrop-blur-xl border border-white/15 shadow-lg shadow-black/20">
        {(['2D', '3D'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer
              ${state.activeTab === tab
                ? 'bg-white/20 text-white shadow-md'
                : 'text-white/60 hover:text-white/90 hover:bg-white/5'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Control panel */}
      <div className={`absolute z-20 transition-all duration-300 ease-out
        ${collapsed ? 'bottom-4 right-4' : 'bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80'}`}
      >
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="p-3 rounded-xl bg-white/10 backdrop-blur-xl border border-white/15 
              text-white/80 hover:text-white hover:bg-white/15 transition-all shadow-lg shadow-black/20 cursor-pointer"
            aria-label="Open controls"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        ) : (
          <div className="rounded-2xl bg-black/30 backdrop-blur-2xl border border-white/10 
            shadow-2xl shadow-black/30 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">Controls</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowShortcuts(!showShortcuts)}
                  className="text-xs text-white/40 hover:text-white/70 transition-colors px-2 py-1 
                    rounded-md hover:bg-white/5 cursor-pointer"
                  aria-label="Toggle keyboard shortcuts"
                >
                  ⌨
                </button>
                <button
                  onClick={() => setCollapsed(true)}
                  className="text-white/40 hover:text-white/70 transition-colors cursor-pointer"
                  aria-label="Collapse controls"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Shortcuts popover */}
            {showShortcuts && (
              <div className="px-4 py-3 border-b border-white/5 bg-white/5">
                <p className="text-xs font-medium text-white/60 mb-2">Keyboard Shortcuts</p>
                <div className="grid grid-cols-2 gap-1 text-xs text-white/50">
                  <span><kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">Space</kbd> Play/Pause</span>
                  <span><kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">R</kbd> Reset</span>
                  <span><kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">M</kbd> Mute</span>
                  <span><kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">1</kbd> / <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">2</kbd> 2D/3D</span>
                  <span><kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">[</kbd> / <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/70">]</kbd> Speed</span>
                </div>
              </div>
            )}

            {/* Sliders */}
            <div className="px-4 py-3 space-y-3 max-h-[40vh] overflow-y-auto overscroll-contain
              scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {SLIDERS.map((s) => (
                <div key={s.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/60">{s.label}</span>
                    <span className="text-white/40 tabular-nums">
                      {state.params[s.key].toFixed(s.step < 1 ? 2 : 0)}{s.unit ?? ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={state.params[s.key]}
                    onChange={(e) => setParam(s.key, parseFloat(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer
                      [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 
                      [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full 
                      [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:shadow-lg
                      [&::-webkit-slider-thumb]:shadow-cyan-400/30
                      [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3
                      [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-cyan-400
                      [&::-moz-range-thumb]:border-0"
                  />
                </div>
              ))}
            </div>

            {/* Playback controls */}
            <div className="px-4 py-3 border-t border-white/5 flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 
                  hover:bg-white/15 text-white transition-all cursor-pointer"
                aria-label={state.isPlaying ? 'Pause' : 'Play'}
              >
                {state.isPlaying ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <button
                onClick={reset}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 
                  hover:bg-white/15 text-white/70 transition-all cursor-pointer"
                aria-label="Reset simulation"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              <button
                onClick={toggleMute}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 
                  hover:bg-white/15 text-white/70 transition-all cursor-pointer"
                aria-label={state.isMuted ? 'Unmute' : 'Mute'}
              >
                {state.isMuted ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>

              {/* Speed selector */}
              <div className="flex-1 flex items-center justify-end gap-1.5">
                <span className="text-xs text-white/40">Speed</span>
                <select
                  value={state.playbackSpeed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="bg-white/10 text-white/80 text-xs rounded-lg px-2 py-1.5 border border-white/10
                    focus:outline-none focus:border-cyan-400/30 cursor-pointer appearance-none"
                >
                  {SPEED_STEPS.map((s) => (
                    <option key={s} value={s} className="bg-gray-900">
                      {s}×
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer credit */}
            <div className="px-4 py-2 border-t border-white/5 text-center">
              <p className="text-[10px] text-white/20 tracking-wider">
                Developed by Henry Tolenaar
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
