// src/components/TrackList.js
import React from 'react';
import { playTrack } from '../spotify';
import './TrackList.css';

function msToTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function TrackList({ tracks, currentTrack, onPlay, token }) {
  const handlePlay = async (track) => {
    onPlay(track);
    try {
      await playTrack(token, track.uri);
    } catch (e) {
      // Playback requires an active Spotify device — preview still works
      console.log('Playback note:', e.message);
    }
  };

  return (
    <div className="track-list">
      <h3 className="section-label">{tracks.length} Tracks Found</h3>
      <div className="track-grid">
        {tracks.map((track, i) => {
          const isActive = currentTrack?.id === track.id;
          const art = track.album?.images?.[0]?.url;
          const artists = track.artists?.map(a => a.name).join(', ');

          return (
            <div
              key={track.id}
              className={`track-item ${isActive ? 'active' : ''}`}
              onClick={() => handlePlay(track)}
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <div className="track-art">
                {art ? (
                  <img src={art} alt={track.name} />
                ) : (
                  <div className="track-art-placeholder">🎵</div>
                )}
                <div className="track-play-overlay">
                  {isActive ? (
                    <div className="track-playing-bars">
                      <span /><span /><span />
                    </div>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5,3 19,12 5,21"/>
                    </svg>
                  )}
                </div>
              </div>

              <div className="track-info">
                <p className="track-name">{track.name}</p>
                <p className="track-artist">{artists}</p>
                <p className="track-album">{track.album?.name}</p>
              </div>

              <div className="track-meta">
                {track.explicit && <span className="track-explicit">E</span>}
                <span className="track-duration">{msToTime(track.duration_ms)}</span>
                {track.preview_url && (
                  <span className="track-preview-badge" title="Preview available">▶</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
