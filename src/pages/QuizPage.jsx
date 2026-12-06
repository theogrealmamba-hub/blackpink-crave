import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QUIZ_LEVELS, QUIZ_QUESTIONS, seededShuffle, shuffleQuestionOptions } from '../data/quizData.js';
import { useYoutubeLiveData, useQuizAudioData } from '../data/liveData.js';
import {
  subscribeQuizSync,
  createRoom,
  joinRoom,
  fetchRoom,
  startRoomGame,
  submitRoomProgress,
  fetchLeaderboard,
  saveLeaderboardEntry,
  sortScores
} from '../data/quizTransport.js';

function formatSeconds(ms) {
  return `${(Number(ms || 0) / 1000).toFixed(1)}s`;
}

const KAHOOT_OPTIONS = [
  { bg: '#e21b3c', border: '#ff4d6d', symbol: '▲' },
  { bg: '#1368ce', border: '#3b8bff', symbol: '◆' },
  { bg: '#d89e00', border: '#ffc425', symbol: '●' },
  { bg: '#26890c', border: '#38c714', symbol: '■' }
];

const LEVEL_COLORS = {
  easy: '#26890c',
  medium: '#1368ce',
  hard: '#e21b3c'
};

const CLIP_START_BY_LEVEL = {
  easy: 0,
  medium: 7,
  hard: 14
};

function FiveSecondAudioPlayer({ previewUrl, startSec = 0, questionKey }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setElapsed(0);
  }, [questionKey, previewUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      const rel = Math.max(0, audio.currentTime - startSec);
      setElapsed(Math.min(5, rel));
      if (rel >= 5) {
        audio.pause();
        setIsPlaying(false);
        setElapsed(5);
      }
    };

    const onEnded = () => {
      setIsPlaying(false);
      setElapsed(0);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [startSec]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      audio.currentTime = startSec;
    } catch {}
    setElapsed(0);
    audio.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  return (
    <div style={{
      backgroundColor: 'rgba(0,0,0,0.34)',
      border: '1px solid rgba(255,255,255,0.18)',
      borderRadius: '12px',
      padding: '16px 20px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap'
    }}>
      <audio ref={audioRef} src={previewUrl} preload="auto" />
      <button
        type="button"
        onClick={togglePlay}
        style={{
          width: '46px',
          height: '46px',
          borderRadius: '999px',
          backgroundColor: '#ffd166',
          color: '#140b1c',
          fontWeight: 900,
          fontSize: '16px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          border: 0
        }}
        aria-label={isPlaying ? 'Pause 5s clip' : 'Play 5s clip'}
      >
        {isPlaying ? '❚❚' : '▶'}
      </button>

      <div style={{ flex: '1 1 200px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#e5dde2', marginBottom: '6px', fontWeight: 700 }}>
          <span>{isPlaying ? 'Playing 5s Clip...' : 'Tap ▶ to play 5-second clip'}</span>
          <span style={{ color: '#ffd166' }}>0:0{Math.min(5, Math.floor(elapsed))} / 0:05</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '24px' }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const pct = (i / 24) * 5;
            const active = elapsed > pct;
            const heights = [10, 18, 14, 22, 16, 12, 24, 15, 20, 11, 19, 14];
            return (
              <span
                key={i}
                style={{
                  flex: 1,
                  height: `${heights[i % heights.length]}px`,
                  borderRadius: '3px',
                  backgroundColor: active ? '#ffd166' : 'rgba(255,255,255,0.2)',
                  transition: 'background-color 0.15s ease'
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

const SEEN_IDS_KEY = 'crave_quiz_seen_ids_v1';

function readSeenIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_IDS_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

function recordSeenIds(ids, poolIds) {
  try {
    const current = readSeenIds();
    const unseenLeft = poolIds.filter(id => !current.has(id) && !ids.includes(id));
    if (unseenLeft.length === 0) {
      poolIds.forEach(id => current.delete(id));
    }
    ids.forEach(id => current.add(id));
    localStorage.setItem(SEEN_IDS_KEY, JSON.stringify(Array.from(current).slice(-400)));
  } catch {}
}

function pickFreshBatch(pool, count, seedStr) {
  const seen = readSeenIds();
  const unseen = pool.filter(q => !seen.has(q.id));
  const used = pool.filter(q => seen.has(q.id));
  const picked = [
    ...seededShuffle(unseen, seedStr),
    ...seededShuffle(used, `${seedStr}-used`)
  ].slice(0, count);
  recordSeenIds(picked.map(q => q.id), pool.map(q => q.id));
  return picked;
}

export default function QuizPage() {
  const [searchParams] = useSearchParams();
  const initialRoomCode = searchParams.get('room') || '';

  const ytLive = useYoutubeLiveData();
  const audioLive = useQuizAudioData();

  const [modeTab, setModeTab] = useState(initialRoomCode ? 'join' : 'solo');
  const [quizType, setQuizType] = useState('classic');
  const [playerName, setPlayerName] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('easy');
  const [joinCodeInput, setJoinCodeInput] = useState(initialRoomCode.toUpperCase());
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedMsg, setCopiedMsg] = useState('');

  const [stage, setStage] = useState('setup');
  const [room, setRoom] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [isMultiplayer, setIsMultiplayer] = useState(false);

  const [activeQuestions, setActiveQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const questionStartRef = useRef(Date.now());

  const [lbFilter, setLbFilter] = useState('all');
  const [lbType, setLbType] = useState('classic');
  const [lbMode, setLbMode] = useState('all');
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }, [stage]);

  const mvFrameQuestionsByLevel = useMemo(() => {
    const seenIds = new Set();
    const cleanVideos = (ytLive?.mediaItems || []).filter(m => {
      if (!m?.thumbnailUrl || !m?.youtubeId || seenIds.has(m.youtubeId)) return false;
      if (m.category !== 'Music Video' && m.category !== 'Dance Practice') return false;
      const t = (m.title || '').trim();
      if (/^JENNIE - DANCE PRACTICE VIDEO$/i.test(t)) return false;
      if (/#|\bshorts?\b|teaser|behind|out now|official audio|\(audio\)|lyric video|recap|trailer|unboxing|christmas|q&a|special stage|\blive\b|victoria|coachella|zepeto|highlight clip|hits .* views|coming soon|jp ver|special video/i.test(t)) {
        return false;
      }
      const isMV = m.category === 'Music Video' && /(\bM\/V\b|Music Video|Official Video|Official MV|Performance Video)/i.test(t);
      const isDP = m.category === 'Dance Practice' && /(Dance Practice|Dance Performance|Choreography)/i.test(t);
      if (!isMV && !isDP) return false;
      seenIds.add(m.youtubeId);
      return true;
    });
    if (cleanVideos.length < 8) return { easy: [], medium: [], hard: [] };

    const makeFrameQs = (subset, levelId, blurMax) => {
      if (subset.length < 4) return [];
      return subset.slice(0, 20).map((mv, idx) => {
        const distractors = seededShuffle(subset.filter(o => o.youtubeId !== mv.youtubeId && o.title !== mv.title), `${levelId}-${mv.youtubeId}`).slice(0, 3);
        const options = [mv.title, ...distractors.map(d => d.title)];
        const isDance = mv.category === 'Dance Practice' || /dance practice|dance performance|choreography/i.test(mv.title || '');
        return {
          id: `mvframe-${levelId}-${idx}-${mv.youtubeId}`,
          level: levelId,
          blurMax,
          category: isDance ? 'Blurred Dance Practice' : 'Blurred MV Frame',
          prompt: `Identify this ${isDance ? 'Dance Practice' : 'Music Video'} from the blurred frame:`,
          imageUrl: mv.thumbnailUrl,
          options,
          answerIndex: 0,
          fact: `${mv.artistName} — ${mv.title}`
        };
      });
    };

    const mvsOnly = cleanVideos.filter(m => !/dance practice|dance performance|choreography/i.test(m.title || '') && m.category === 'Music Video');
    const dpAndOlder = cleanVideos.filter(m => m.category === 'Dance Practice' || /dance practice|dance performance|choreography/i.test(m.title || '') || Number((m.publishedAt || '2024').slice(0, 4)) <= 2021);

    return {
      easy: makeFrameQs(mvsOnly.slice(0, 14), 'easy', 10),
      medium: makeFrameQs(mvsOnly.slice(8, 32), 'medium', 14),
      hard: makeFrameQs(dpAndOlder.length >= 6 ? dpAndOlder.slice(0, 24) : mvsOnly.slice(18, 42), 'hard', 18)
    };
  }, [ytLive]);

  const audioQuestionsPool = useMemo(() => {
    const tracks = audioLive?.tracks || [];
    if (tracks.length < 4) return [];
    return tracks.map(t => {
      const sameOrOther = seededShuffle(tracks.filter(o => o.id !== t.id), t.id).slice(0, 3);
      const choiceObjs = [t, ...sameOrOther];
      return {
        id: t.id,
        category: '5-Second Audio Clip',
        prompt: 'Play the 5-second clip and pick the matching song:',
        previewUrl: t.previewUrl,
        options: choiceObjs.map(c => c.title),
        optionCards: choiceObjs.map(c => ({ title: c.title, artist: c.artistName, artworkUrl: c.artworkUrl })),
        answerIndex: 0,
        fact: `${t.artistName} — ${t.title}`
      };
    });
  }, [audioLive]);

  const allQuestionsMap = useMemo(() => {
    const map = new Map();
    const dynamicAll = [
      ...mvFrameQuestionsByLevel.easy,
      ...mvFrameQuestionsByLevel.medium,
      ...mvFrameQuestionsByLevel.hard,
      ...audioQuestionsPool
    ];
    for (const q of [...QUIZ_QUESTIONS, ...dynamicAll]) {
      map.set(q.id, q);
    }
    return map;
  }, [mvFrameQuestionsByLevel, audioQuestionsPool]);

  const materializeQuestion = (q, seedStr) => {
    if (q.optionCards) {
      const correctTitle = q.options[q.answerIndex];
      const shuffledCards = seededShuffle(q.optionCards, `${seedStr}-${q.id}`);
      return {
        ...q,
        optionCards: shuffledCards,
        options: shuffledCards.map(c => c.title),
        answerIndex: shuffledCards.findIndex(c => c.title === correctTitle)
      };
    }
    return shuffleQuestionOptions(q, seedStr);
  };

  const refreshLeaderboard = async (lvl = lbFilter, t = lbType, m = lbMode) => {
    const entries = await fetchLeaderboard({ levelId: lvl, quizType: t, mode: m });
    setLeaderboard(entries);
  };

  useEffect(() => {
    refreshLeaderboard(lbFilter, lbType, lbMode);
  }, [lbFilter, lbType, lbMode]);

  useEffect(() => {
    const unsub = subscribeQuizSync((key) => {
      if (key === 'leaderboard') {
        refreshLeaderboard(lbFilter, lbType, lbMode);
      } else if (room?.code && key === room.code) {
        fetchRoom(room.code).then(updated => {
          if (updated) setRoom(updated);
        });
      }
    });
    return unsub;
  }, [room?.code, lbFilter, lbType, lbMode]);

  useEffect(() => {
    if (!isMultiplayer || !room?.code || (stage !== 'lobby' && stage !== 'playing' && stage !== 'results')) return;
    const interval = setInterval(async () => {
      const updated = await fetchRoom(room.code);
      if (updated) {
        setRoom(updated);
        if (stage === 'lobby' && updated.status === 'playing') {
          const qs = (updated.questionIds || [])
            .map(id => allQuestionsMap.get(id))
            .filter(Boolean)
            .map(q => materializeQuestion(q, updated.code));
          const lvlObj = QUIZ_LEVELS.find(l => l.id === updated.levelId) || QUIZ_LEVELS[0];
          setActiveQuestions(qs);
          setQIndex(0);
          setSelectedOption(null);
          setScore(0);
          setCorrectCount(0);
          setTotalTimeMs(0);
          setTimeLeft(lvlObj.timePerQ);
          questionStartRef.current = Date.now();
          setStage('playing');
        }
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [isMultiplayer, room?.code, stage, allQuestionsMap]);

  const buildQuestionsForLevel = (levelId, type = quizType, seedStr = String(Math.random())) => {
    if (type === 'audio' && audioQuestionsPool.length >= 4) {
      const chosen = pickFreshBatch(audioQuestionsPool, 10, seedStr);
      return chosen.map(q => materializeQuestion({ ...q, level: levelId }, seedStr));
    }
    const pool = QUIZ_QUESTIONS.filter(q => q.level === levelId);
    const framePool = mvFrameQuestionsByLevel[levelId] || [];
    const chosen = pickFreshBatch([...pool, ...framePool], 10, seedStr);
    return chosen.map(q => materializeQuestion(q, seedStr));
  };

  const handleStartSolo = (e) => {
    e.preventDefault();
    if (!playerName.trim()) {
      setErrorMsg('Please enter your name first.');
      return;
    }
    setErrorMsg('');
    const qs = buildQuestionsForLevel(selectedLevel, quizType, `${Date.now()}-${Math.random()}`);
    const lvlObj = QUIZ_LEVELS.find(l => l.id === selectedLevel) || QUIZ_LEVELS[0];
    setIsMultiplayer(false);
    setRoom(null);
    setActiveQuestions(qs);
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setTotalTimeMs(0);
    setTimeLeft(lvlObj.timePerQ);
    questionStartRef.current = Date.now();
    setStage('playing');
  };

  const handleHostRoom = async (e) => {
    e.preventDefault();
    if (!playerName.trim()) {
      setErrorMsg('Please enter your name first.');
      return;
    }
    setErrorMsg('');
    const tempSeed = `${Date.now()}-${Math.random()}`;
    const rawQs = buildQuestionsForLevel(selectedLevel, quizType, tempSeed);
    const created = await createRoom({
      hostName: playerName.trim(),
      levelId: selectedLevel,
      quizType,
      questionIds: rawQs.map(q => q.id)
    });
    const syncedQs = rawQs.map(q => materializeQuestion(q, created.room.code));
    setIsMultiplayer(true);
    setRoom({ ...created.room, quizType });
    setPlayerId(created.playerId);
    setActiveQuestions(syncedQs);
    setStage('lobby');
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!playerName.trim() || !joinCodeInput.trim()) {
      setErrorMsg('Enter both your name and the room code.');
      return;
    }
    setErrorMsg('');
    try {
      const joined = await joinRoom({ code: joinCodeInput.trim(), playerName: playerName.trim() });
      const qs = (joined.room.questionIds || [])
        .map(id => allQuestionsMap.get(id))
        .filter(Boolean)
        .map(q => materializeQuestion(q, joined.room.code));
      setIsMultiplayer(true);
      setSelectedLevel(joined.room.levelId || 'easy');
      setRoom(joined.room);
      setPlayerId(joined.playerId);
      setActiveQuestions(qs.length ? qs : buildQuestionsForLevel(joined.room.levelId || 'easy', 'classic', joined.room.code));
      setStage('lobby');
    } catch (err) {
      setErrorMsg(err.message || 'Could not join room.');
    }
  };

  const handleHostStartMatch = async () => {
    if (!room?.code) return;
    const updated = await startRoomGame(room.code);
    if (updated) setRoom(updated);
    const lvlObj = QUIZ_LEVELS.find(l => l.id === (updated?.levelId || selectedLevel)) || QUIZ_LEVELS[0];
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setTotalTimeMs(0);
    setTimeLeft(lvlObj.timePerQ);
    questionStartRef.current = Date.now();
    setStage('playing');
  };

  const currentQuestion = activeQuestions[qIndex] || null;
  const currentLevelObj = QUIZ_LEVELS.find(l => l.id === (room?.levelId || selectedLevel)) || QUIZ_LEVELS[0];

  useEffect(() => {
    if (stage !== 'playing' || selectedOption !== null || !currentQuestion) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [stage, timeLeft, selectedOption, currentQuestion]);

  const handleAnswer = async (optIdx) => {
    if (selectedOption !== null || !currentQuestion) return;
    const elapsedMs = Math.max(200, Math.min(currentLevelObj.timePerQ * 1000, Date.now() - questionStartRef.current));
    const isCorrect = optIdx === currentQuestion.answerIndex;
    const speedBonus = isCorrect ? Math.round((timeLeft / currentLevelObj.timePerQ) * 50) : 0;
    const gained = isCorrect ? currentLevelObj.basePoints + speedBonus : 0;

    const nextScore = score + gained;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);
    const nextTimeMs = totalTimeMs + elapsedMs;
    const isLast = qIndex + 1 >= activeQuestions.length;

    setSelectedOption(optIdx);
    setScore(nextScore);
    setCorrectCount(nextCorrect);
    setTotalTimeMs(nextTimeMs);

    if (isMultiplayer && room?.code && playerId) {
      const updated = await submitRoomProgress({
        code: room.code,
        playerId,
        score: nextScore,
        correctCount: nextCorrect,
        answeredCount: qIndex + 1,
        totalTimeMs: nextTimeMs,
        finished: isLast
      });
      if (updated) setRoom(updated);
    }

    if (isLast) {
      const usedType = room?.quizType || quizType;
      await saveLeaderboardEntry({
        name: playerName.trim(),
        levelId: currentLevelObj.id,
        quizType: usedType,
        mode: isMultiplayer ? 'multiplayer' : 'solo',
        score: nextScore,
        correctCount: nextCorrect,
        totalQuestions: activeQuestions.length,
        totalTimeMs: nextTimeMs
      });
      setLbType(usedType);
      refreshLeaderboard(lbFilter, usedType, lbMode);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= activeQuestions.length) {
      setStage('results');
      return;
    }
    setQIndex(i => i + 1);
    setSelectedOption(null);
    setTimeLeft(currentLevelObj.timePerQ);
    questionStartRef.current = Date.now();
  };

  const handleReset = () => {
    setStage('setup');
    setRoom(null);
    setPlayerId(null);
    setIsMultiplayer(false);
    setSelectedOption(null);
    setErrorMsg('');
  };

  const copyInviteLink = () => {
    if (!room?.code) return;
    navigator.clipboard?.writeText(room.code).catch(() => {});
    setCopiedMsg('Code copied!');
    setTimeout(() => setCopiedMsg(''), 2500);
  };

  const getShareMessage = () => {
    return `I scored ${score} pts (${correctCount}/${activeQuestions.length} in ${formatSeconds(totalTimeMs)}) on ${currentLevelObj.label} in the BLACKPINK Quiz Arena! Think you can beat me? Play at https://blackpinkcrave.com/quiz`;
  };

  const handleCopyShareMessage = () => {
    navigator.clipboard?.writeText(getShareMessage()).catch(() => {});
    setCopiedMsg('Result message copied!');
    setTimeout(() => setCopiedMsg(''), 2500);
  };

  const handleDownloadScoreCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#090809';
    ctx.fillRect(0, 0, 1080, 600);

    ctx.strokeStyle = '#f4a7bb';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 1032, 552);

    ctx.fillStyle = '#f4a7bb';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('BLACKPINK CRAVE · QUIZ ARENA', 64, 88);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(playerName || 'BLINK', 64, 168);

    ctx.fillStyle = '#c9bfc6';
    ctx.font = '24px sans-serif';
    ctx.fillText(currentLevelObj.label, 64, 214);

    ctx.fillStyle = '#181319';
    ctx.fillRect(64, 260, 952, 180);
    ctx.strokeStyle = '#382c36';
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 260, 952, 180);

    const stats = [
      { label: 'SCORE', val: `${score} pts` },
      { label: 'ACCURACY', val: `${correctCount} / ${activeQuestions.length}` },
      { label: 'TIME', val: formatSeconds(totalTimeMs) }
    ];
    stats.forEach((st, idx) => {
      const x = 104 + idx * 310;
      ctx.fillStyle = '#9a8e96';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(st.label, x, 315);
      ctx.fillStyle = '#f4a7bb';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.fillText(st.val, x, 382);
    });

    ctx.fillStyle = '#9a8e96';
    ctx.font = '20px sans-serif';
    ctx.fillText('Play the BLACKPINK Quiz Arena at blackpinkcrave.com/quiz', 64, 520);

    const link = document.createElement('a');
    link.download = `blackpink-crave-quiz-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const sortedRoomPlayers = room?.players ? sortScores(room.players) : [];

  return (
    <div style={{
      padding: stage === 'playing' ? '24px 5% 64px' : '60px 8.5% 100px',
      maxWidth: '1180px',
      margin: '0 auto'
    }}>
      {stage !== 'playing' && (
        <div style={{ marginBottom: '32px' }}>
          <span style={{ fontSize: '10px', letterSpacing: '.18em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            SOLO &amp; REAL-TIME MULTIPLAYER ARENA
          </span>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(36px, 5vw, 54px)', margin: '0 0 10px', color: '#ffffff' }}>
            BLINK <em>Quiz Arena.</em>
          </h1>
          <p style={{ fontSize: '14px', color: '#c9bfc6', margin: 0, maxWidth: '660px', lineHeight: '1.6' }}>
            Play Trivia, Blurred MV Frames &amp; 5-Second Guess the Song across 3 levels — solo or in a live multiplayer room with friends.
          </p>
        </div>
      )}

      {stage === 'setup' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', alignItems: 'start', marginBottom: '48px' }}>
          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '10px', padding: '26px' }}>
            <div className="filter-tabs" style={{ marginBottom: '20px' }}>
              <button type="button" className={`filter-tab ${modeTab === 'solo' ? 'selected' : ''}`} onClick={() => { setModeTab('solo'); setErrorMsg(''); }}>
                Single Player
              </button>
              <button type="button" className={`filter-tab ${modeTab === 'host' ? 'selected' : ''}`} onClick={() => { setModeTab('host'); setErrorMsg(''); }}>
                Multiplayer
              </button>
              <button type="button" className={`filter-tab ${modeTab === 'join' ? 'selected' : ''}`} onClick={() => { setModeTab('join'); setErrorMsg(''); }}>
                Join with Code
              </button>
            </div>

            {errorMsg && (
              <div style={{ padding: '10px 12px', backgroundColor: 'rgba(239,68,68,0.14)', border: '1px solid #f87171', color: '#f87171', borderRadius: '6px', fontSize: '12px', marginBottom: '16px' }}>
                {errorMsg}
              </div>
            )}

            <form
              onSubmit={modeTab === 'solo' ? handleStartSolo : modeTab === 'host' ? handleHostRoom : handleJoinRoom}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: 'var(--pink)', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={28}
                  value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  placeholder="Enter your name for the scoreboard"
                  style={{ width: '100%', padding: '10px 12px', backgroundColor: '#1b161d', border: '1px solid #382c36', borderRadius: '6px', color: '#ffffff', fontSize: '13px', outline: 'none' }}
                />
              </div>

              {modeTab === 'join' ? (
                <div>
                  <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: 'var(--pink)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Room Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={8}
                    value={joinCodeInput}
                    onChange={e => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. BP4829"
                    style={{ width: '100%', padding: '10px 12px', backgroundColor: '#1b161d', border: '1px solid #382c36', borderRadius: '6px', color: '#ffffff', fontSize: '15px', letterSpacing: '.15em', fontWeight: 700, textTransform: 'uppercase', outline: 'none' }}
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: 'var(--pink)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Quiz Mode
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setQuizType('classic')}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '2px solid',
                          borderColor: quizType === 'classic' ? '#e21b3c' : '#30262e',
                          backgroundColor: quizType === 'classic' ? 'rgba(226,27,60,0.16)' : '#181319',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Trivia &amp; MV Frames
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizType('audio')}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '2px solid',
                          borderColor: quizType === 'audio' ? '#ffd166' : '#30262e',
                          backgroundColor: quizType === 'audio' ? 'rgba(255,209,102,0.16)' : '#181319',
                          color: quizType === 'audio' ? '#ffd166' : '#ffffff',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        ▶ Guess the Song (5s)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, letterSpacing: '.12em', color: 'var(--pink)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Select Difficulty Level
                    </label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {QUIZ_LEVELS.map(lvl => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setSelectedLevel(lvl.id)}
                          style={{
                            textAlign: 'left',
                            padding: '12px 14px',
                            borderRadius: '8px',
                            border: '2px solid',
                            borderColor: selectedLevel === lvl.id ? LEVEL_COLORS[lvl.id] : '#30262e',
                            backgroundColor: selectedLevel === lvl.id ? `${LEVEL_COLORS[lvl.id]}22` : '#181319',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{ fontSize: '13px', fontWeight: 700, color: selectedLevel === lvl.id ? '#ffffff' : '#e5dde2' }}>
                            {lvl.label}
                          </div>
                          <div style={{ fontSize: '11px', color: '#b9aeb5', marginTop: '2px' }}>
                            {lvl.subtitle} · {lvl.timePerQ}s per question
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <button type="submit" className="button button-pink" style={{ justifyContent: 'center', marginTop: '4px' }}>
                {modeTab === 'solo' ? 'Start Solo Quiz →' : modeTab === 'host' ? 'Create Multiplayer Room →' : 'Join Match →'}
              </button>
            </form>
          </div>

          <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '10px', padding: '26px' }}>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '24px', color: '#ffffff', margin: '0 0 14px' }}>
              How to Play
            </h2>
            <ol style={{ margin: '0 0 18px', paddingLeft: '18px', color: '#c9bfc6', fontSize: '13px', lineHeight: '1.85', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>
                <strong style={{ color: '#ffffff' }}>Single Player:</strong> Enter your name, choose <strong style={{ color: '#ffffff' }}>Trivia &amp; MV Frames</strong> or <strong style={{ color: '#ffd166' }}>Guess the Song (5s)</strong>, pick Level 1, 2, or 3, and play solo.
              </li>
              <li>
                <strong style={{ color: '#ffffff' }}>Multiplayer (Generate Code):</strong> Select <strong style={{ color: '#ffffff' }}>Multiplayer</strong> and create a room to generate a 6-letter <strong style={{ color: '#ffd166' }}>Room Code</strong>, then tap <strong style={{ color: '#ffffff' }}>Copy Code</strong> and send it to friends.
              </li>
              <li>
                <strong style={{ color: '#ffffff' }}>Join with Code:</strong> Friends tap <strong style={{ color: '#ffffff' }}>Join with Code</strong>, enter their name, and paste your Room Code to enter the live lobby before you hit Start.
              </li>
              <li>
                <strong style={{ color: '#ffffff' }}>Leaderboard:</strong> Scores rank automatically by <strong style={{ color: 'var(--pink)' }}>Highest Score</strong> and <strong style={{ color: 'var(--pink)' }}>Fastest Time</strong>, with separate boards for Trivia vs. 5s Song Guess, Level, and Solo/Multiplayer.
              </li>
            </ol>
            <div style={{ padding: '12px 14px', backgroundColor: '#1a151b', border: '1px solid #30262e', borderRadius: '6px', fontSize: '12px', color: '#c9bfc6' }}>
              Download your custom score card or share your score on X after any match!
            </div>
          </div>
        </div>
      )}

      {stage === 'lobby' && room && (
        <div style={{ background: 'linear-gradient(145deg, #1b0d24 0%, #2b1029 100%)', border: '2px solid rgba(244,167,187,0.4)', borderRadius: '12px', padding: '28px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
            <div>
              <span style={{ fontSize: '10px', letterSpacing: '.16em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase' }}>
                LIVE MULTIPLAYER LOBBY · {currentLevelObj.label}
              </span>
              <h2 style={{ fontFamily: 'var(--serif)', fontSize: '32px', color: '#ffffff', margin: '4px 0 0' }}>
                Room Code: <span style={{ color: '#ffd166', letterSpacing: '.08em' }}>{room.code}</span>
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" onClick={copyInviteLink} className="button button-outline" style={{ padding: '8px 14px', fontSize: '11px' }}>
                {copiedMsg || 'Copy Code'}
              </button>
              <button type="button" onClick={handleReset} className="button button-outline" style={{ padding: '8px 14px', fontSize: '11px' }}>
                Leave
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <span style={{ fontSize: '11px', color: '#c9bfc6', display: 'block', marginBottom: '10px' }}>
              Players Joined ({room.players?.length || 0}):
            </span>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {(room.players || []).map(p => (
                <div key={p.id} style={{ padding: '8px 14px', backgroundColor: '#1d171f', border: '1px solid #ffd166', borderRadius: '999px', fontSize: '13px', color: '#ffffff', fontWeight: 600 }}>
                  {p.name} {p.id === room.hostId ? '(Host)' : ''}
                </div>
              ))}
            </div>
          </div>

          {playerId === room.hostId ? (
            <button type="button" onClick={handleHostStartMatch} className="button button-pink">
              Start Match for Everyone →
            </button>
          ) : (
            <div style={{ fontSize: '13px', color: '#ffd166', fontWeight: 600 }}>
              Waiting for host to start the match...
            </div>
          )}
        </div>
      )}

      {stage === 'playing' && currentQuestion && (
        <div style={{ display: 'grid', gridTemplateColumns: isMultiplayer ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr', gap: '24px', alignItems: 'start', marginBottom: '40px' }}>
          <div style={{
            gridColumn: isMultiplayer ? 'span 2' : 'auto',
            background: 'linear-gradient(145deg, #1b0d24 0%, #2b1029 52%, #130b1c 100%)',
            border: '2px solid rgba(244, 167, 187, 0.45)',
            borderRadius: '14px',
            padding: '28px',
            minWidth: 0,
            boxShadow: '0 18px 48px rgba(0, 0, 0, 0.45)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '10px',
                letterSpacing: '.14em',
                backgroundColor: LEVEL_COLORS[currentLevelObj.id] || '#e21b3c',
                color: '#ffffff',
                padding: '5px 10px',
                borderRadius: '999px',
                fontWeight: 700,
                textTransform: 'uppercase'
              }}>
                Q{qIndex + 1}/{activeQuestions.length} · {currentQuestion.category}
              </span>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ color: '#e5dde2', backgroundColor: 'rgba(255,255,255,0.08)', padding: '5px 12px', borderRadius: '999px' }}>
                  Score: <strong style={{ color: '#ffd166' }}>{score}</strong>
                </span>
                <span style={{
                  color: '#ffffff',
                  backgroundColor: timeLeft <= 3 ? '#e21b3c' : '#46178f',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  fontWeight: 800
                }}>
                  ⏱ {timeLeft}s
                </span>
              </div>
            </div>

            <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: '999px', overflow: 'hidden', marginBottom: '20px' }}>
              <div style={{
                width: `${(timeLeft / currentLevelObj.timePerQ) * 100}%`,
                height: '100%',
                backgroundColor: timeLeft <= 3 ? '#ff4d6d' : '#ffd166',
                transition: 'width 0.3s linear'
              }} />
            </div>

            <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(22px, 3vw, 28px)', color: '#ffffff', margin: '0 0 18px', lineHeight: '1.35' }}>
              {currentQuestion.prompt}
            </h2>

            {currentQuestion.previewUrl && (
              <FiveSecondAudioPlayer
                previewUrl={currentQuestion.previewUrl}
                startSec={CLIP_START_BY_LEVEL[currentLevelObj.id] || 0}
                questionKey={currentQuestion.id}
              />
            )}

            {currentQuestion.imageUrl && (
              <div style={{ marginBottom: '18px', borderRadius: '10px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.2)', maxWidth: '460px' }}>
                <img
                  src={currentQuestion.imageUrl}
                  alt="MV Clue"
                  style={{
                    width: '100%',
                    display: 'block',
                    filter: selectedOption !== null ? 'blur(0px)' : `blur(${Math.max(2, Math.round((timeLeft / currentLevelObj.timePerQ) * (currentQuestion.blurMax || 14)))}px)`,
                    transition: 'filter 0.4s ease'
                  }}
                />
              </div>
            )}

            {currentQuestion.optionCards ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px', marginBottom: '16px' }}>
                {currentQuestion.optionCards.map((card, idx) => {
                  const palette = KAHOOT_OPTIONS[idx % 4];
                  const isChosen = selectedOption === idx;
                  const isAnswer = idx === currentQuestion.answerIndex;
                  let opacity = 1;
                  let boxShadow = '0 4px 0 rgba(0,0,0,0.35)';
                  let border = `2px solid ${palette.border}`;
                  if (selectedOption !== null) {
                    if (isAnswer) {
                      border = '3px solid #ffffff';
                      boxShadow = '0 0 0 3px #1ed760';
                    } else if (isChosen) {
                      opacity = 0.72;
                      border = '2px solid #ffffff';
                    } else {
                      opacity = 0.38;
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOption !== null}
                      onClick={() => handleAnswer(idx)}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        border,
                        backgroundColor: palette.bg,
                        color: '#ffffff',
                        opacity,
                        boxShadow,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        minWidth: 0,
                        cursor: selectedOption === null ? 'pointer' : 'default'
                      }}
                    >
                      <img src={card.artworkUrl} alt={card.title} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, lineHeight: '1.25', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{card.title}</div>
                        <div style={{ fontSize: '10px', opacity: 0.9, marginTop: '2px' }}>{card.artist}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '18px' }}>
                {currentQuestion.options.map((opt, idx) => {
                  const palette = KAHOOT_OPTIONS[idx % 4];
                  const isChosen = selectedOption === idx;
                  const isAnswer = idx === currentQuestion.answerIndex;
                  let opacity = 1;
                  let boxShadow = '0 4px 0 rgba(0,0,0,0.35)';
                  let border = `2px solid ${palette.border}`;
                  if (selectedOption !== null) {
                    if (isAnswer) {
                      border = '3px solid #ffffff';
                      boxShadow = '0 0 0 3px #1ed760';
                    } else if (isChosen) {
                      opacity = 0.72;
                      border = '2px solid #ffffff';
                    } else {
                      opacity = 0.38;
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOption !== null}
                      onClick={() => handleAnswer(idx)}
                      style={{
                        textAlign: 'left',
                        padding: '15px 16px',
                        borderRadius: '10px',
                        border,
                        backgroundColor: palette.bg,
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: 700,
                        opacity,
                        boxShadow,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: selectedOption === null ? 'pointer' : 'default',
                        transition: 'transform 0.12s ease, opacity 0.2s ease'
                      }}
                    >
                      <span style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(0,0,0,0.22)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        flexShrink: 0
                      }}>
                        {palette.symbol}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedOption !== null && (
              <div style={{ padding: '14px 16px', backgroundColor: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '12px', color: '#e5dde2', flex: '1 1 240px' }}>
                  <strong style={{ color: selectedOption === currentQuestion.answerIndex ? '#1ed760' : '#ff6b81' }}>
                    {selectedOption === currentQuestion.answerIndex ? 'Correct!' : 'Not quite!'}
                  </strong>{' '}
                  {currentQuestion.fact}
                </div>
                <button type="button" onClick={handleNextQuestion} className="button button-pink" style={{ padding: '8px 16px', fontSize: '11px' }}>
                  {qIndex + 1 >= activeQuestions.length ? 'See Results →' : 'Next Question →'}
                </button>
              </div>
            )}
          </div>

          {isMultiplayer && room && (
            <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '10px', padding: '20px' }}>
              <span style={{ fontSize: '10px', letterSpacing: '.14em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>
                LIVE ROOM SCORES · {room.code}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {sortedRoomPlayers.map((p, idx) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#1a151b', border: '1px solid #2b222b', borderRadius: '6px', fontSize: '12px' }}>
                    <span style={{ color: '#ffffff', fontWeight: 600 }}>
                      #{idx + 1} {p.name}
                    </span>
                    <span style={{ color: '#ffd166', fontWeight: 700 }}>
                      {p.score} pts · {formatSeconds(p.totalTimeMs)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {stage === 'results' && (
        <div style={{ background: 'linear-gradient(145deg, #1b0d24 0%, #2b1029 100%)', border: '2px solid rgba(244,167,187,0.4)', borderRadius: '12px', padding: '28px', marginBottom: '44px' }}>
          <span style={{ fontSize: '10px', letterSpacing: '.16em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase' }}>
            MATCH COMPLETE · {currentLevelObj.label}
          </span>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: '34px', color: '#ffffff', margin: '6px 0 12px' }}>
            {playerName} — <span style={{ color: '#ffd166' }}>{score} pts</span>
          </h2>
          <p style={{ fontSize: '14px', color: '#c9bfc6', margin: '0 0 22px' }}>
            Accuracy: <strong style={{ color: '#ffffff' }}>{correctCount} / {activeQuestions.length}</strong> · Total Time: <strong style={{ color: '#ffffff' }}>{formatSeconds(totalTimeMs)}</strong>
          </p>

          {isMultiplayer && room && (
            <div style={{ marginBottom: '22px' }}>
              <h3 style={{ fontSize: '13px', color: 'var(--pink)', letterSpacing: '.1em', textTransform: 'uppercase', margin: '0 0 10px' }}>
                Live Room Podium ({room.code})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {sortedRoomPlayers.map((p, idx) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#1a151b', border: idx === 0 ? '1px solid #ffd166' : '1px solid #2b222b', borderRadius: '6px' }}>
                    <strong style={{ color: '#ffffff', fontSize: '14px' }}>#{idx + 1} {p.name}</strong>
                    <span style={{ color: '#ffd166', fontSize: '13px', fontWeight: 700 }}>
                      {p.score} pts · {p.correctCount}/{activeQuestions.length} · {formatSeconds(p.totalTimeMs)} {p.finished ? '' : '(Playing...)'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" onClick={handleReset} className="button button-pink">
              Play Again / New Room →
            </button>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareMessage())}`}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-outline"
            >
              Share on X <span>↗</span>
            </a>
            <button type="button" onClick={handleCopyShareMessage} className="button button-outline">
              {copiedMsg || 'Copy Share Message'}
            </button>
            <button type="button" onClick={handleDownloadScoreCard} className="button button-outline">
              Download Score Card ↓
            </button>
          </div>
        </div>
      )}

      <div style={{ backgroundColor: '#141115', border: '1px solid var(--line)', borderRadius: '10px', padding: '26px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <div>
            <span style={{ fontSize: '10px', letterSpacing: '.16em', color: 'var(--pink)', fontWeight: 700, textTransform: 'uppercase' }}>
              RANKED BY HIGHEST SCORE &amp; FASTEST TIME
            </span>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: '26px', color: '#ffffff', margin: '4px 0 0' }}>
              Quiz Leaderboard
            </h2>
          </div>

          <div className="filter-tabs">
            {[
              { id: 'classic', label: 'Trivia & MV Frames' },
              { id: 'audio', label: 'Guess the Song (5s)' }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                className={`filter-tab ${lbType === t.id ? 'selected' : ''}`}
                onClick={() => setLbType(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <div className="filter-tabs">
            {[
              { id: 'all', label: 'All Levels' },
              { id: 'easy', label: 'Level 1' },
              { id: 'medium', label: 'Level 2' },
              { id: 'hard', label: 'Level 3' }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                className={`filter-tab ${lbFilter === t.id ? 'selected' : ''}`}
                onClick={() => setLbFilter(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="filter-tabs">
            {[
              { id: 'all', label: 'All Modes' },
              { id: 'solo', label: 'Single Player' },
              { id: 'multiplayer', label: 'Multiplayer' }
            ].map(m => (
              <button
                key={m.id}
                type="button"
                className={`filter-tab ${lbMode === m.id ? 'selected' : ''}`}
                onClick={() => setLbMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#9a8e96', margin: 0 }}>
            No scores recorded for this level yet — be the first on the board!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {leaderboard.slice(0, 15).map((entry, idx) => (
              <div
                key={entry.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  backgroundColor: '#181319',
                  border: idx === 0 ? '1px solid rgba(255,209,102,0.6)' : '1px solid #282128',
                  borderRadius: '6px',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ color: idx < 3 ? '#ffd166' : '#9a8e96', fontWeight: 700, fontSize: '13px', minWidth: '28px' }}>
                    #{idx + 1}
                  </span>
                  <strong style={{ color: '#ffffff', fontSize: '13px' }}>{entry.name}</strong>
                  <span style={{ fontSize: '10px', color: '#9a8e96', textTransform: 'uppercase' }}>
                    {entry.levelId} · {entry.mode}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#c9bfc6' }}>
                  <strong style={{ color: 'var(--pink)' }}>{entry.score} pts</strong> · {entry.correctCount}/{entry.totalQuestions} · {formatSeconds(entry.totalTimeMs)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
