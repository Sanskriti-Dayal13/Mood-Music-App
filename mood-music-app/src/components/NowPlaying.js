// src/components/NowPlaying.js
import React, { useState, useEffect, useRef } from 'react';
import { pausePlayback } from '../spotify';
import './NowPlaying.css';

export default function NowPlaying({ track, token, onClose }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);
  const intervalRef = useRef(null);

  // Use 30s preview if available
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    if (track?.preview_url) {
      audioRef.current = new Audio(track.preview_url);
      audioRef.current.volume = 0.7;
      audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));

      audioRef.current.addEventListener('ended', () => {
        setPlaying(false);
        setProgress(0);
      });

      intervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setProgress((audioRef.current.currentTime / (audioRef.current.duration || 30)) * 100);
        }
      }, 300);
    } else {
      setPlaying(false);
    }

    return () => {
      clearInterval(intervalRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [track]);

  const togglePlay = async () => {
    if (!track?.preview_url) return;
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
      try { await pausePlayback(token); } catch {}
    } else {
      audioRef.current?.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const art = track?.album?.images?.[0]?.url;
  const artists = track?.artists?.map(a => a.name).join(', ');

  return (
    <div className="now-playing">
      <div className="np-progress-bar">
        <div className="np-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="np-content">
        <div className="np-track-info">
          {art && <img src={art} alt={track.name} className="np-art" />}
          <div className="np-text">
            <p className="np-name">{track?.name}</p>
            <p className="np-artist">{artists}</p>
          </div>
        </div>

        <div className="np-controls">
          <button className="np-btn np-play" onClick={togglePlay}>
            {playing ? (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"/>
                <rect x="14" y="4" width="4" height="16"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21"/>
              </svg>
            )}
          </button>
        </div>

        <div className="np-right">
          {!track?.preview_url && (
            <a
              href={`https://open.spotify.com/track/${track?.id}`}
              target="_blank"
              rel="noreferrer"
              className="np-spotify-link"
              title="Open in Spotify"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              Open in Spotify
            </a>
          )}
          {track?.preview_url && (
            <span className="np-preview-label">30s Preview</span>
          )}
          <button className="np-close" onClick={onClose}>✕</button>
        </div>
      </div>
    </div>
  );
}
