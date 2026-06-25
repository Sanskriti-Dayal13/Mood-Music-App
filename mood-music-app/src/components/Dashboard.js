// src/components/Dashboard.js
import React, { useState, useCallback } from 'react';
import { getRecommendations, searchTracks, MOOD_CONFIG, GENRE_OPTIONS, logout } from '../spotify';
import MoodSelector from './MoodSelector';
import GenreSelector from './GenreSelector';
import TrackList from './TrackList';
import NowPlaying from './NowPlaying';
import SearchBar from './SearchBar';
import ApiTester from './ApiTester';
import './Dashboard.css';

export default function Dashboard({ token, user, onLogout }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState('mood');
  const [debugInfo, setDebugInfo] = useState(null);

  const handleMoodSelect = useCallback(async (mood) => {
    setSelectedMood(mood);
    setMode('mood');
    setSearchQuery('');
    setLoading(true);
    setError(null);
    setTracks([]);
    setDebugInfo(null);
    try {
      const result = await getRecommendations(token, mood, selectedGenre, 24);
      setTracks(result);
    } catch (e) {
      console.error('Mood error:', e);
      setError(e.message);
      setDebugInfo('Token starts with: ' + (token ? token.substring(0, 20) + '...' : 'NO TOKEN'));
    } finally {
      setLoading(false);
    }
  }, [token, selectedGenre]);

  const handleGenreChange = useCallback(async (genre) => {
    setSelectedGenre(genre);
    if (selectedMood && mode === 'mood') {
      setLoading(true);
      setError(null);
      setTracks([]);
      try {
        const result = await getRecommendations(token, selectedMood, genre, 24);
        setTracks(result);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
  }, [token, selectedMood, mode]);

  const handleSearch = useCallback(async (query) => {
    if (!query.trim()) return;
    setSearchQuery(query);
    setMode('search');
    setSelectedMood(null);
    setLoading(true);
    setError(null);
    setTracks([]);
    setDebugInfo(null);
    try {
      const result = await searchTracks(token, query, 24);
      if (result.length === 0) {
        setError('No songs found for "' + query + '"');
        setDebugInfo('Token starts with: ' + (token ? token.substring(0, 20) + '...' : 'NO TOKEN'));
      } else {
        setTracks(result);
      }
    } catch (e) {
      console.error('Search error:', e);
      setError(e.message);
      setDebugInfo('Token starts with: ' + (token ? token.substring(0, 20) + '...' : 'NO TOKEN'));
    } finally {
      setLoading(false);
    }
  }, [token]);

  const handleForceLogout = () => {
    logout();
    onLogout();
  };

  const activeMood = selectedMood ? MOOD_CONFIG[selectedMood] : null;

  return (
    <div className="dashboard" style={activeMood ? { '--mood-color': activeMood.color, '--mood-glow': activeMood.glow } : {}}>
      {activeMood && <div className="mood-glow-bg" />}

      <header className="dash-header">
        <div className="dash-logo">
          <span>🎵</span>
          <span className="dash-logo-text">MoodTunes</span>
        </div>
        <div className="dash-user">
          {user?.images?.[0]?.url && (
            <img src={user.images[0].url} alt={user.display_name} className="user-avatar" />
          )}
          <span className="user-name">{user?.display_name || 'Listener'}</span>
          <button className="logout-btn" onClick={handleForceLogout} title="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
            </svg>
          </button>
        </div>
      </header>

      <main className="dash-main">
        <div className="dash-hero">
          <h2 className="dash-headline">
            {activeMood
              ? <><span className="mood-em">{activeMood.emoji}</span> {activeMood.label} Vibes</>
              : mode === 'search' && searchQuery
              ? <>Results for <span className="mood-em">"{searchQuery}"</span></>
              : <>How are you <span className="mood-em">feeling</span> today?</>
            }
          </h2>
          {activeMood && <p className="dash-subline">{activeMood.description}</p>}
        </div>

        <SearchBar onSearch={handleSearch} />
        <ApiTester token={token} />
        <GenreSelector options={GENRE_OPTIONS} selected={selectedGenre} onChange={handleGenreChange} />
        <MoodSelector moods={MOOD_CONFIG} selected={selectedMood} onSelect={handleMoodSelect} />

        <div className="tracks-section">
          {loading && (
            <div className="tracks-loading">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="track-skeleton" style={{ animationDelay: `${i * 0.05}s` }} />
              ))}
            </div>
          )}

          {error && (
            <div className="tracks-error">
              <span>⚠️</span> {error}
              {debugInfo && <div className="debug-info">{debugInfo}</div>}
              <button className="relogin-btn" onClick={handleForceLogout}>
                🔄 Log out &amp; try again
              </button>
            </div>
          )}

          {!loading && !error && tracks.length > 0 && (
            <TrackList
              tracks={tracks}
              currentTrack={currentTrack}
              onPlay={setCurrentTrack}
              token={token}
            />
          )}

          {!loading && !error && tracks.length === 0 && !selectedMood && mode !== 'search' && (
            <div className="tracks-empty">
              <p>Pick a mood or search for a song to get started 🎶</p>
            </div>
          )}
        </div>
      </main>

      {currentTrack && (
        <NowPlaying track={currentTrack} token={token} onClose={() => setCurrentTrack(null)} />
      )}
    </div>
  );
}
