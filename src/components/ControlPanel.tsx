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

  const speedIdx = SPEED_STEPS.indexOf(state.playbackSpeed);

  return (
    <>
      {/* Tab bar */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30">
        <div className="flex items-center gap-0.5 bg-black/50 backdrop-blur-2xl border border-white/[0.08] rounded-lg p-0.5">
          {(['2D', '3D'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setTab(tab)}
              className={`relative px-4 py-1.5 text-xs font-medium tracking-wide transition-all duration-200 rounded-md cursor-pointer
                ${state.activeTab === tab
                  ? 'bg-white/[0.12] text-white'
                  : 'text-white/40 hover:text-white/70'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Control panel */}
      <div className={`absolute z-20 transition-all duration-300 ease-out
        ${collapsed ? 'bottom-3 right-3' : 'bottom-3 left-3 right-3 md:left-auto md:right-3 md:w-72'}`}
      >
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="group p-2.5 rounded-lg bg-black/50 backdrop-blur-2xl border border-white/[0.08]
              text-white/50 hover:text-white/80 transition-all cursor-pointer"
            aria-label="Open controls"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        ) : (
          <div className="bg-black/50 backdrop-blur-2xl border border-white/[0.08] rounded-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <span className="text-[11px] font-medium text-white/50 uppercase tracking-widest">Controls</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowShortcuts(!showShortcuts)}
                  className={`text-[10px] px-1.5 py-0.5 rounded transition-colors cursor-pointer
                    ${showShortcuts ? 'bg-white/[0.08] text-white/60' : 'text-white/30 hover:text-white/50'}`}
                  aria-label="Toggle keyboard shortcuts"
                >
                  ⌨
                </button>
                <button
                  onClick={() => setCollapsed(true)}
                  className="text-white/30 hover:text-white/50 transition-colors cursor-pointer p-0.5"
                  aria-label="Collapse controls"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Shortcuts */}
            {showShortcuts && (
              <div className="mx-4 mb-2 p-2.5 rounded-lg bg-white/[0.04] border border-white/[0.05]">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px]">
                  {[
                    ['Space', 'Play / Pause'],
                    ['R', 'Reset'],
                    ['M', 'Mute'],
                    ['1 / 2', '2D / 3D'],
                    ['[ / ]', 'Speed ∓'],
                  ].map(([key, desc]) => (
                    <div key={key} className="flex items-center gap-1.5">
                      <kbd className="px-1 py-px bg-white/[0.08] rounded text-[9px] text-white/60 font-mono">{key}</kbd>
                      <span className="text-white/35">{desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sliders */}
            <div className="px-4 pb-2 space-y-2.5 max-h-[35vh] overflow-y-auto overscroll-contain
              scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {SLIDERS.map((s) => (
                <div key={s.key}>
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="text-[11px] text-white/45">{s.label}</span>
                    <span className="text-[10px] text-white/30 tabular-nums font-mono">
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
                    className="w-full h-[3px] bg-white/[0.08] rounded-full appearance-none cursor-pointer
                      [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5
                      [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full
                      [&::-webkit-slider-thumb]:bg-cyan-400/80 [&::-webkit-slider-thumb]:shadow-sm
                      [&::-webkit-slider-thumb]:shadow-cyan-400/20 [&::-webkit-slider-thumb]:transition-transform
                      [&::-webkit-slider-thumb]:hover:scale-125
                      [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:h-2.5
                      [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-cyan-400/80
                      [&::-moz-range-thumb]:border-0"
                  />
                </div>
              ))}
            </div>

            {/* Playback controls */}
            <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center gap-1.5">
              {/* Play / Pause */}
              <button
                onClick={togglePlay}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.08]
                  hover:bg-white/[0.12] text-white/80 transition-all cursor-pointer"
                aria-label={state.isPlaying ? 'Pause' : 'Play'}
              >
                {state.isPlaying ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              {/* Reset */}
              <button
                onClick={reset}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.08]
                  hover:bg-white/[0.12] text-white/50 transition-all cursor-pointer"
                aria-label="Reset simulation"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              {/* Mute */}
              <button
                onClick={toggleMute}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.08]
                  hover:bg-white/[0.12] text-white/50 transition-all cursor-pointer"
                aria-label={state.isMuted ? 'Unmute' : 'Mute'}
              >
                {state.isMuted ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>

              {/* Speed — stepper buttons */}
              <div className="flex-1 flex items-center justify-end gap-1">
                <button
                  onClick={() => speedIdx > 0 && setSpeed(SPEED_STEPS[speedIdx - 1])}
                  disabled={speedIdx <= 0}
                  className="flex items-center justify-center w-6 h-6 rounded bg-white/[0.06]
                    hover:bg-white/[0.10] text-white/40 hover:text-white/60 transition-all cursor-pointer
                    disabled:opacity-25 disabled:cursor-default text-xs font-mono"
                  aria-label="Decrease speed"
                >
                  −
                </button>
                <span className="text-[11px] text-white/50 tabular-nums font-mono min-w-[32px] text-center">
                  {state.playbackSpeed}×
                </span>
                <button
                  onClick={() => speedIdx < SPEED_STEPS.length - 1 && setSpeed(SPEED_STEPS[speedIdx + 1])}
                  disabled={speedIdx >= SPEED_STEPS.length - 1}
                  className="flex items-center justify-center w-6 h-6 rounded bg-white/[0.06]
                    hover:bg-white/[0.10] text-white/40 hover:text-white/60 transition-all cursor-pointer
                    disabled:opacity-25 disabled:cursor-default text-xs font-mono"
                  aria-label="Increase speed"
                >
                  +
                </button>
              </div>
            </div>

            {/* Credit */}
            <div className="px-4 pb-2.5 pt-0.5">
              <p className="text-[9px] text-white/15 tracking-wider text-right">
                by Henry Tolenaar
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
