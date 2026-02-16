'use client';

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';

export interface SimulationParams {
  dropSize: number;       // 1–10
  dropSpeed: number;      // 1–20
  rainAngle: number;      // -45 to 45 degrees
  liquidViscosity: number;// 0.1–1.0
  rainDensity: number;    // 1–50 (drops per frame)
  surfaceTension: number; // 0.1–1.0
}

export interface SimulationState {
  params: SimulationParams;
  isPlaying: boolean;
  playbackSpeed: number;
  resetKey: number;
  isMuted: boolean;
  activeTab: '2D' | '3D';
}

type Action =
  | { type: 'SET_PARAM'; key: keyof SimulationParams; value: number }
  | { type: 'SET_PLAYING'; value: boolean }
  | { type: 'TOGGLE_PLAYING' }
  | { type: 'SET_SPEED'; value: number }
  | { type: 'RESET' }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'SET_TAB'; value: '2D' | '3D' };

const defaultParams: SimulationParams = {
  dropSize: 3,
  dropSpeed: 8,
  rainAngle: 0,
  liquidViscosity: 0.5,
  rainDensity: 15,
  surfaceTension: 0.5,
};

const initialState: SimulationState = {
  params: defaultParams,
  isPlaying: true,
  playbackSpeed: 1,
  resetKey: 0,
  isMuted: false,
  activeTab: '2D',
};

function reducer(state: SimulationState, action: Action): SimulationState {
  switch (action.type) {
    case 'SET_PARAM':
      return { ...state, params: { ...state.params, [action.key]: action.value } };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.value };
    case 'TOGGLE_PLAYING':
      return { ...state, isPlaying: !state.isPlaying };
    case 'SET_SPEED':
      return { ...state, playbackSpeed: action.value };
    case 'RESET':
      return { ...state, resetKey: state.resetKey + 1, params: defaultParams };
    case 'TOGGLE_MUTE':
      return { ...state, isMuted: !state.isMuted };
    case 'SET_TAB':
      return { ...state, activeTab: action.value };
    default:
      return state;
  }
}

interface SimContextType {
  state: SimulationState;
  dispatch: React.Dispatch<Action>;
  setParam: (key: keyof SimulationParams, value: number) => void;
  togglePlay: () => void;
  reset: () => void;
  toggleMute: () => void;
  setTab: (tab: '2D' | '3D') => void;
  setSpeed: (speed: number) => void;
}

const SimulationContext = createContext<SimContextType | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setParam = useCallback((key: keyof SimulationParams, value: number) => {
    dispatch({ type: 'SET_PARAM', key, value });
  }, []);

  const togglePlay = useCallback(() => dispatch({ type: 'TOGGLE_PLAYING' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  const toggleMute = useCallback(() => dispatch({ type: 'TOGGLE_MUTE' }), []);
  const setTab = useCallback((tab: '2D' | '3D') => dispatch({ type: 'SET_TAB', value: tab }), []);
  const setSpeed = useCallback((speed: number) => dispatch({ type: 'SET_SPEED', value: speed }), []);

  return (
    <SimulationContext.Provider value={{ state, dispatch, setParam, togglePlay, reset, toggleMute, setTab, setSpeed }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
