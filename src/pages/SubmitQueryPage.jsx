import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const QUERIES_STORAGE_KEY = 'crave_user_queries_v1';

export default function SubmitQueryPage() {
  const [queryType, setQueryType] = useState('Correction / Mistake');
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [submittedList, setSubmittedList] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(QUERIES_STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setSubmittedList(saved);
    } catch {
      // ignore
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newEntry = {
      id: `q-${Date.now()}`,
      type: queryType,
      name: name.trim() || 'Anonymous BLINK',
      topic: topic.trim() || 'General',
      message: message.trim(),
      submittedAt: new Date().toISOString()
    };

    const updated = [newEntry, ...submittedList];
    setSubmittedList(updated);
    try {
      localStorage.setItem(QUERIES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setName('');
    setTopic('');
    setMessage('');
    setSuccessMsg('Your query has been submitted. Thank you!');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  return (
    <div style={{ padding: '60px 8.5% 100px', maxWidth: '860px', margin: '0 auto' }}>
      <Link to="/about" className="text-link" style={{ display: 'inline-block', marginBottom: '24px', fontSize: '11px', color: '#c9bfc6' }}>
        ← Back to About
      </Link>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(34px, 4.5vw, 48px)', margin: '0 0 10px', color: '#ffffff' }}>
          Submit a <em>Query.</em>
        </h1>
        <p style={{ fontSize: '14px', color: '#c9bfc6', margin: 0, lineHeight: '1.6' }}>
          Spotted a mistake, broken link, missing song, or have a feature request or general question? Let us know below.
        </p>
      </div>

      {successMsg && (
        <div style={{
          backgroundColor: 'rgba(30, 215, 96, 0.12)',
          border: '1px solid #1ed760',
          color: '#1ed760',
          padding: '14px 18px',
          borderRadius: '6px',
          fontSize: '13px',
          fontWeight: 600,
          marginBottom: '24px'
        }}>
          {successMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: '#141115',
          border: '1px solid var(--line)',
          borderRadius: '8px',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '11px', color: 'var(--pink)', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Query Type
          </label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['Correction / Mistake', 'Feature Request / Add-on', 'Problem / Bug Report', 'General Query'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setQueryType(t)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  backgroundColor: queryType === t ? 'var(--pink)' : '#1c171c',
                  color: queryType === t ? '#141115' : '#ffffff',
                  border: queryType === t ? '1px solid var(--pink)' : '1px solid #352a34'
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', color: '#c9bfc6', fontWeight: 600, marginBottom: '6px' }}>
              Your Name / Handle (Optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="@blink"
              style={{
                width: '100%',
                backgroundColor: '#1b161c',
                border: '1px solid #352a34',
                color: '#ffffff',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', color: '#c9bfc6', fontWeight: 600, marginBottom: '6px' }}>
              Page or Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Charts, Jisoo profile, Music..."
              style={{
                width: '100%',
                backgroundColor: '#1b161c',
                border: '1px solid #352a34',
                color: '#ffffff',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '11px', color: '#c9bfc6', fontWeight: 600, marginBottom: '6px' }}>
            Details *
          </label>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the mistake, problem, request, or suggestion..."
            style={{
              width: '100%',
              backgroundColor: '#1b161c',
              border: '1px solid #352a34',
              color: '#ffffff',
              padding: '12px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              outline: 'none',
              resize: 'vertical',
              fontFamily: 'inherit'
            }}
          />
        </div>

        <div>
          <button type="submit" className="button button-pink">
            Submit Query <span>↗</span>
          </button>
        </div>
      </form>
    </div>
  );
}
