import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useInstallPrompt, isMobileViewport } from '../../data/useInstallPrompt.js';

const DISMISS_KEY = 'crave_install_bar_dismissed_v1';

export function InstallGuideModal({ isOpen, onClose, ios }) {
  if (!isOpen) return null;

  return (
    <div
      className="search-overlay open"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="search-panel"
        style={{ maxWidth: '420px', width: '100%', padding: '24px 26px', margin: 0, maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '9px', letterSpacing: '.18em', color: 'var(--pink)', fontWeight: 700 }}>
            INSTALL APP
          </span>
          <button
            onClick={onClose}
            style={{ fontSize: '12px', color: '#c9bfc6', padding: '4px 8px', cursor: 'pointer' }}
            aria-label="Close install guide"
          >
            ✕
          </button>
        </div>

        <h3 style={{ fontFamily: 'var(--serif)', fontSize: '22px', margin: '0 0 10px', color: '#eee9eb' }}>
          Add BLACKPINK CRAVE to your Home Screen
        </h3>

        {ios ? (
          <ol style={{ margin: '0 0 18px', paddingLeft: '18px', fontSize: '13px', color: '#c9bfc6', lineHeight: '1.8' }}>
            <li>Tap the <strong style={{ color: '#ffffff' }}>Share</strong> icon (square with ↑) at the bottom of Safari.</li>
            <li>Scroll down and tap <strong style={{ color: '#ffffff' }}>Add to Home Screen</strong>.</li>
            <li>Tap <strong style={{ color: 'var(--pink)' }}>Add</strong> in the top right.</li>
          </ol>
        ) : (
          <ol style={{ margin: '0 0 18px', paddingLeft: '18px', fontSize: '13px', color: '#c9bfc6', lineHeight: '1.8' }}>
            <li>Open your browser menu (<strong style={{ color: '#ffffff' }}>⋮</strong>) or address bar install icon.</li>
            <li>Tap <strong style={{ color: 'var(--pink)' }}>Install app</strong> or <strong style={{ color: '#ffffff' }}>Add to Home screen</strong>.</li>
          </ol>
        )}

        <button
          onClick={onClose}
          className="button button-pink"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Got it
        </button>
      </div>
    </div>
  );
}

export default function InstallAppBanner() {
  const { pathname } = useLocation();
  const { installed, ios, showGuide, closeGuide, triggerInstall } = useInstallPrompt();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (installed || pathname.startsWith('/admin')) {
      setVisible(false);
      return;
    }
    try {
      if (localStorage.getItem(DISMISS_KEY)) return;
    } catch {}

    if (!isMobileViewport()) return;

    const timer = setTimeout(() => {
      if (isMobileViewport() && !installed) {
        setVisible(true);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [installed, pathname]);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, new Date().toISOString());
    } catch {}
  };

  return (
    <>
      {visible && (
        <div
          style={{
            position: 'fixed',
            left: '12px',
            right: '12px',
            bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
            zIndex: 90,
            backgroundColor: 'rgba(18, 14, 19, 0.96)',
            backdropFilter: 'blur(14px)',
            border: '1px solid rgba(244, 167, 187, 0.35)',
            borderRadius: '12px',
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.55)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <img
              src="/icon-192.png"
              alt="BLACKPINK CRAVE"
              style={{ width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0 }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                BLACKPINK CRAVE
              </div>
              <div style={{ fontSize: '10px', color: '#c9bfc6' }}>
                Install app on your home screen
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              onClick={triggerInstall}
              className="button button-pink"
              style={{ padding: '7px 14px', fontSize: '10px' }}
            >
              Install
            </button>
            <button
              onClick={handleDismiss}
              aria-label="Dismiss install banner"
              style={{
                padding: '6px 8px',
                fontSize: '12px',
                color: '#9a8e96',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <InstallGuideModal isOpen={showGuide} onClose={closeGuide} ios={ios} />
    </>
  );
}
