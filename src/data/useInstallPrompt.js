import { useState, useEffect } from 'react';

let deferredPrompt = null;
const listeners = new Set();

function notify() {
  listeners.forEach(fn => {
    try { fn(); } catch {}
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
    if (typeof fetch !== 'undefined') {
      fetch('/api/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'install' })
      }).catch(() => {});
    }
  });
}

export function isStandaloneApp() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );
}

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

export function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function useInstallPrompt() {
  const [, setTick] = useState(0);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const fn = () => setTick(t => t + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);

  const installed = isStandaloneApp();
  const ios = isIOSDevice();
  const hasNativePrompt = Boolean(deferredPrompt);

  const triggerInstall = async () => {
    if (installed) return;
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } catch {}
      deferredPrompt = null;
      notify();
      return;
    }
    setShowGuide(true);
  };

  return {
    installed,
    ios,
    hasNativePrompt,
    showGuide,
    closeGuide: () => setShowGuide(false),
    triggerInstall
  };
}
