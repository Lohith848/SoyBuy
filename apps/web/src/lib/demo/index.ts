'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'soybuy_workspace_mode';

/**
 * Returns true if the client is currently in Demo Workspace mode.
 * Checks localStorage first, then falls back to NEXT_PUBLIC_DEMO_MODE env var.
 */
export function isDemoMode(): boolean {
  if (typeof window === 'undefined') {
    return process.env.NEXT_PUBLIC_DEMO_MODE?.toLowerCase() === 'true';
  }
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'real') return false;
  if (stored === 'demo') return true;
  return process.env.NEXT_PUBLIC_DEMO_MODE?.toLowerCase() === 'true';
}

/**
 * Backward-compatible boolean property.
 * Evaluates dynamically where possible.
 */
export const IS_DEMO_MODE = isDemoMode();

/**
 * Switch workspace mode between 'real' and 'demo'.
 */
export function setWorkspaceMode(mode: 'real' | 'demo') {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent('soybuy_workspace_change', { detail: { mode } }));
  }
}

/**
 * React hook to read and switch the active workspace (Real vs Demo).
 */
export function useWorkspaceMode() {
  const [mode, setModeState] = useState<'real' | 'demo'>('demo');

  useEffect(() => {
    setModeState(isDemoMode() ? 'demo' : 'real');

    const handleStorage = (e: any) => {
      const newMode = e.detail?.mode || (isDemoMode() ? 'demo' : 'real');
      setModeState(newMode);
    };

    window.addEventListener('soybuy_workspace_change', handleStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('soybuy_workspace_change', handleStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const switchMode = (newMode: 'real' | 'demo') => {
    setWorkspaceMode(newMode);
    setModeState(newMode);
    window.location.reload();
  };

  return {
    isDemo: mode === 'demo',
    mode,
    switchMode,
    toggleMode: () => switchMode(mode === 'demo' ? 'real' : 'demo'),
  };
}
