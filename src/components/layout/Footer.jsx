import React from 'react';
import { Link } from 'react-router-dom';
import { useInstallPrompt } from '../../data/useInstallPrompt.js';
import { InstallGuideModal } from '../common/InstallAppBanner.jsx';

export default function Footer() {
  const { installed, ios, showGuide, closeGuide, triggerInstall } = useInstallPrompt();

  return (
    <footer id="footer">
      <div className="footer-main">
        <Link className="wordmark" to="/">
          BLACKPINK CRAVE
        </Link>
        <p>
          An independent digital platform made for BLINKs.<br />
          Not affiliated with YG Entertainment, THEBLACKLABEL, OA, LLOUD, or BLISSOO.
        </p>
        <div className="footer-links">
          <Link to="/explore">Explore</Link>
          <Link to="/music">Music</Link>
          <Link to="/media">Media</Link>
          <Link to="/charts">Charts</Link>
          <Link to="/records">Records</Link>
          <Link to="/magazines">Magazines &amp; Brands</Link>
          <Link to="/tour">Tour Map</Link>
          <Link to="/quiz">Quiz</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/about">About</Link>
          <Link to="/admin">Admin</Link>
          {!installed && (
            <button
              type="button"
              onClick={triggerInstall}
              style={{
                color: 'var(--pink)',
                fontSize: 'inherit',
                fontFamily: 'inherit',
                letterSpacing: 'inherit',
                textTransform: 'inherit',
                cursor: 'pointer'
              }}
            >
              Install App ↓
            </button>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 BLACKPINK CRAVE · INDEPENDENT FAN ARCHIVE</span>
        <span>ALL TRADEMARKS AND PHOTOGRAPHY BELONG TO THEIR RESPECTIVE OWNERS</span>
      </div>
      <InstallGuideModal isOpen={showGuide} onClose={closeGuide} ios={ios} />
    </footer>
  );
}
