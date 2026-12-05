import { useState, useEffect } from 'react';

let cachedYoutubeLive = null;
let pendingYtPromise = null;

let cachedSpotifyLive = null;
let pendingSpPromise = null;

let cachedAppleLive = null;
let pendingApPromise = null;

let cachedMelonLive = null;
let pendingMePromise = null;

let cachedArchiveLive = null;
let pendingArPromise = null;

let cachedMagazinesLive = null;
let pendingMagPromise = null;

let cachedQuizAudio = null;
let pendingQuizAudioPromise = null;

export const OFFICIAL_SPOTIFY_PLAYLISTS = [
  { key: 'group', name: 'BLACKPINK', subtitle: 'This Is BLACKPINK', playlistId: '37i9dQZF1DX8kP0ioXjxIA', image: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/c3/ee/be/c3eebebf-5dd1-b96c-b586-32df3ae454a3/8809519881153.jpg/600x600bb.jpg' },
  { key: 'jisoo', name: 'JISOO', subtitle: 'JISOO Official Playlist', playlistId: '4klBnQcZlJ0vzDuGdbbQ5K', image: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1c/5e/4a/1c5e4a1b-96bf-9df9-d468-aeccc45e2e3e/093624833550.jpg/600x600bb.jpg' },
  { key: 'jennie', name: 'JENNIE', subtitle: 'This Is JENNIE', playlistId: '37i9dQZF1DWT43b6u5hZFk', image: 'https://dbkpop.com/wp-content/uploads/2024/03/blackpink_jennie_spring_2024_UHD_1-768x481.jpg' },
  { key: 'rose', name: 'ROSÉ', subtitle: 'This Is ROSÉ', playlistId: '37i9dQZF1DZ06evO1Sq3v3', image: 'https://dbkpop.com/wp-content/uploads/2021/04/blackpink_rose_vogue_korea_yves_saint_laurent_2021_April_1-768x962.jpg' },
  { key: 'lisa', name: 'LISA', subtitle: 'This Is LISA', playlistId: '37i9dQZF1DX6Qxp9oxHPEB', image: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ac/c8/12/acc8124b-db53-b4a2-d322-4ea517fc2ecf/196874920299.jpg/600x600bb.jpg' }
];

export function fetchYoutubeLiveData() {
  if (cachedYoutubeLive) return Promise.resolve(cachedYoutubeLive);
  if (pendingYtPromise) return pendingYtPromise;
  pendingYtPromise = fetch('/data/youtube-live.json')
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      cachedYoutubeLive = data;
      return data;
    })
    .catch(() => null);
  return pendingYtPromise;
}

export function useYoutubeLiveData() {
  const [data, setData] = useState(cachedYoutubeLive);
  useEffect(() => {
    let active = true;
    if (!cachedYoutubeLive) {
      fetchYoutubeLiveData().then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function fetchSpotifyLiveData() {
  if (cachedSpotifyLive) return Promise.resolve(cachedSpotifyLive);
  if (pendingSpPromise) return pendingSpPromise;
  pendingSpPromise = fetch('/data/spotify-live.json')
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      cachedSpotifyLive = data;
      return data;
    })
    .catch(() => null);
  return pendingSpPromise;
}

export function useSpotifyLiveData() {
  const [data, setData] = useState(cachedSpotifyLive);
  useEffect(() => {
    let active = true;
    if (!cachedSpotifyLive) {
      fetchSpotifyLiveData().then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function useAppleLiveData() {
  const [data, setData] = useState(cachedAppleLive);
  useEffect(() => {
    let active = true;
    if (!cachedAppleLive) {
      if (!pendingApPromise) {
        pendingApPromise = fetch('/data/apple-live.json')
          .then(res => (res.ok ? res.json() : null))
          .then(d => { cachedAppleLive = d; return d; })
          .catch(() => null);
      }
      pendingApPromise.then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function useMelonLiveData() {
  const [data, setData] = useState(cachedMelonLive);
  useEffect(() => {
    let active = true;
    if (!cachedMelonLive) {
      if (!pendingMePromise) {
        pendingMePromise = fetch('/data/melon-live.json')
          .then(res => (res.ok ? res.json() : null))
          .then(d => { cachedMelonLive = d; return d; })
          .catch(() => null);
      }
      pendingMePromise.then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function useArchiveLiveData() {
  const [data, setData] = useState(cachedArchiveLive);
  useEffect(() => {
    let active = true;
    if (!cachedArchiveLive) {
      if (!pendingArPromise) {
        pendingArPromise = fetch('/data/archive-live.json')
          .then(res => (res.ok ? res.json() : null))
          .then(d => { cachedArchiveLive = d; return d; })
          .catch(() => null);
      }
      pendingArPromise.then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function useMagazinesLiveData() {
  const [data, setData] = useState(cachedMagazinesLive);
  useEffect(() => {
    let active = true;
    if (!cachedMagazinesLive) {
      if (!pendingMagPromise) {
        pendingMagPromise = fetch('/data/magazines-live.json')
          .then(res => (res.ok ? res.json() : null))
          .then(d => { cachedMagazinesLive = d; return d; })
          .catch(() => null);
      }
      pendingMagPromise.then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function useQuizAudioData() {
  const [data, setData] = useState(cachedQuizAudio);
  useEffect(() => {
    let active = true;
    if (!cachedQuizAudio) {
      if (!pendingQuizAudioPromise) {
        pendingQuizAudioPromise = fetch('/data/quiz-audio.json')
          .then(res => (res.ok ? res.json() : null))
          .then(d => { cachedQuizAudio = d; return d; })
          .catch(() => null);
      }
      pendingQuizAudioPromise.then(res => {
        if (active && res) setData(res);
      });
    }
    return () => { active = false; };
  }, []);
  return data;
}

export function formatCompactNumber(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '0';
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toLocaleString('en-US');
}
