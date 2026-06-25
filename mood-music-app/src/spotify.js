// src/spotify.js
const CLIENT_ID = process.env.REACT_APP_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = process.env.REACT_APP_SPOTIFY_REDIRECT_URI || 'http://127.0.0.1:3000/callback';

// Only request scopes we actually need — fewer scopes = less chance of rejection
const SCOPES = 'user-read-private user-read-email';

// --- PKCE Helpers ---
function generateRandomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  const values = crypto.getRandomValues(new Uint8Array(length));
  values.forEach(v => (result += chars[v % chars.length]));
  return result;
}

async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export async function redirectToSpotifyLogin() {
  const verifier = generateRandomString(64);
  const challenge = await generateCodeChallenge(verifier);
  localStorage.setItem('spotify_verifier', verifier);
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
  });
  window.location.href = `https://accounts.spotify.com/authorize?${params}`;
}

export async function exchangeCodeForToken(code) {
  const verifier = localStorage.getItem('spotify_verifier');
  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  });
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json();
  if (data.access_token) {
    localStorage.setItem('spotify_token', data.access_token);
    localStorage.setItem('spotify_refresh_token', data.refresh_token);
    localStorage.setItem('spotify_token_expiry', Date.now() + data.expires_in * 1000);
  }
  return data;
}

export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('spotify_refresh_token');
  if (!refreshToken) return null;
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: CLIENT_ID,
  });
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json();
  if (data.access_token) {
    localStorage.setItem('spotify_token', data.access_token);
    localStorage.setItem('spotify_token_expiry', Date.now() + data.expires_in * 1000);
    return data.access_token;
  }
  return null;
}

export async function getValidToken() {
  const expiry = localStorage.getItem('spotify_token_expiry');
  const token = localStorage.getItem('spotify_token');
  if (!token) return null;
  if (Date.now() > Number(expiry) - 60000) {
    return await refreshAccessToken();
  }
  return token;
}

export function logout() {
  localStorage.removeItem('spotify_token');
  localStorage.removeItem('spotify_refresh_token');
  localStorage.removeItem('spotify_token_expiry');
  localStorage.removeItem('spotify_verifier');
}

// --- Core API call ---
async function apiCall(endpoint, token) {
  const res = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    const msg = `${res.status}: ${e?.error?.message || 'API Error'}`;
    console.error('Spotify API Error:', msg, endpoint);
    throw new Error(msg);
  }
  return res.json();
}

export async function getCurrentUser(token) {
  return apiCall('/me', token);
}

// --- Mood config (UI only, no API params needed) ---
export const MOOD_CONFIG = {
  happy:     { label: 'Happy',     emoji: '😄', color: '#FFD93D', glow: '#FFD93D44', description: 'Upbeat & joyful tracks' },
  sad:       { label: 'Sad',       emoji: '😢', color: '#6C9BCF', glow: '#6C9BCF44', description: 'Melancholic & emotional' },
  energetic: { label: 'Energetic', emoji: '⚡', color: '#FF6B35', glow: '#FF6B3544', description: 'High-energy workout vibes' },
  romantic:  { label: 'Romantic',  emoji: '💕', color: '#FF6B9D', glow: '#FF6B9D44', description: 'Love songs & slow dances' },
  calm:      { label: 'Calm',      emoji: '🌿', color: '#52C5A1', glow: '#52C5A144', description: 'Peaceful & relaxing tunes' },
  angry:     { label: 'Angry',     emoji: '😤', color: '#E84040', glow: '#E8404044', description: 'Intense & powerful beats' },
  focused:   { label: 'Focused',   emoji: '🎯', color: '#9B59B6', glow: '#9B59B644', description: 'Study & deep work music' },
  party:     { label: 'Party',     emoji: '🎉', color: '#F39C12', glow: '#F39C1244', description: 'Dance floor bangers' },
};

export const GENRE_OPTIONS = [
  { id: 'all',     label: '🌍 All Genres' },
  { id: 'hindi',   label: '🇮🇳 Hindi / Bollywood' },
  { id: 'english', label: '🇺🇸 English' },
  { id: 'kpop',    label: '🇰🇷 K-Pop' },
  { id: 'latin',   label: '💃 Latin' },
];

// Mood + Genre → search queries
const MOOD_QUERIES = {
  happy: {
    all:     ['happy hits 2024', 'feel good songs', 'upbeat popular'],
    hindi:   ['Bollywood happy songs', 'Badshah party', 'Neha Kakkar upbeat'],
    english: ['happy pop 2024', 'Bruno Mars upbeat', 'feel good pop'],
    kpop:    ['BTS happy', 'BLACKPINK upbeat', 'kpop feel good'],
    latin:   ['Bad Bunny happy', 'reggaeton feliz', 'latin pop hits'],
  },
  sad: {
    all:     ['sad songs 2024', 'heartbreak playlist', 'emotional hits'],
    hindi:   ['Arijit Singh sad', 'Bollywood sad songs', 'hindi breakup songs'],
    english: ['Adele sad songs', 'heartbreak songs', 'emotional ballads 2024'],
    kpop:    ['kpop sad songs', 'BTS emotional', 'kpop ballad'],
    latin:   ['baladas romanticas', 'latin sad songs', 'reggaeton triste'],
  },
  energetic: {
    all:     ['workout music 2024', 'energetic hits', 'gym playlist'],
    hindi:   ['Punjabi bhangra hits', 'Diljit Dosanjh', 'Bollywood gym songs'],
    english: ['EDM hits 2024', 'workout songs', 'hip hop energy'],
    kpop:    ['kpop workout', 'BTS energetic', 'kpop dance hits'],
    latin:   ['reggaeton workout', 'latin EDM', 'Bad Bunny energy'],
  },
  romantic: {
    all:     ['romantic songs 2024', 'love songs', 'valentines music'],
    hindi:   ['Arijit Singh romantic', 'Bollywood love songs', 'Atif Aslam love'],
    english: ['Ed Sheeran romantic', 'love songs 2024', 'R&B love'],
    kpop:    ['kpop love songs', 'BTS romantic', 'kpop cute love'],
    latin:   ['bachata romantic', 'latin love songs', 'reggaeton amor'],
  },
  calm: {
    all:     ['lofi chill beats', 'relaxing music', 'calm playlist 2024'],
    hindi:   ['Indian classical music', 'peaceful Bollywood', 'hindi meditation'],
    english: ['lofi hip hop', 'acoustic calm', 'ambient relaxing'],
    kpop:    ['IU soft songs', 'kpop chill', 'korean indie calm'],
    latin:   ['bossa nova calm', 'latin acoustic', 'guitar relax'],
  },
  angry: {
    all:     ['rap hits 2024', 'hard rock', 'intense beats'],
    hindi:   ['Raftaar rap', 'Punjabi rap songs', 'desi hip hop'],
    english: ['Eminem rap', 'metal hits', 'aggressive rap 2024'],
    kpop:    ['kpop hiphop', 'aggressive kpop', 'kpop rap intense'],
    latin:   ['latin trap', 'trap latino', 'reggaeton intense'],
  },
  focused: {
    all:     ['lofi study beats', 'focus music', 'concentration playlist'],
    hindi:   ['Indian classical study', 'raga music', 'tabla instrumental'],
    english: ['piano study music', 'classical focus', 'lofi study 2024'],
    kpop:    ['korean drama ost', 'kpop instrumental', 'kpop study music'],
    latin:   ['bossa nova study', 'latin instrumental', 'guitar focus'],
  },
  party: {
    all:     ['party songs 2024', 'dance hits', 'club music'],
    hindi:   ['Bollywood dance party', 'Punjabi party songs', 'item songs'],
    english: ['EDM party 2024', 'dance pop hits', 'DJ club music'],
    kpop:    ['BLACKPINK party', 'kpop dance party', 'kpop banger'],
    latin:   ['reggaeton party', 'latin dance hits', 'Bad Bunny party'],
  },
};

export async function getRecommendations(token, mood, genre = 'all', limit = 24) {
  const queryList = MOOD_QUERIES[mood]?.[genre] || MOOD_QUERIES[mood]?.all || ['top hits 2024'];

  // Try each query until we get results
  for (const q of queryList) {
    try {
      const params = new URLSearchParams({ q, type: 'track', limit: String(limit) });
      const data = await apiCall(`/search?${params}`, token);
      const tracks = data.tracks?.items?.filter(t => t && t.id) || [];
      if (tracks.length > 0) {
        return tracks.sort(() => Math.random() - 0.5);
      }
    } catch (e) {
      console.warn('Query failed, trying next:', q, e.message);
    }
  }
  throw new Error('No tracks found. Please try a different mood or genre.');
}

export async function searchTracks(token, query, limit = 24) {
  const params = new URLSearchParams({ q: query, type: 'track', limit: String(limit) });
  const data = await apiCall(`/search?${params}`, token);
  return data.tracks?.items?.filter(t => t && t.id) || [];
}

export async function playTrack(token, trackUri, deviceId) {
  try {
    await fetch(`https://api.spotify.com/v1/me/player/play${deviceId ? `?device_id=${deviceId}` : ''}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ uris: [trackUri] }),
    });
  } catch (e) {
    console.log('Playback requires active Spotify device:', e.message);
  }
}

export async function pausePlayback(token) {
  try {
    await fetch('https://api.spotify.com/v1/me/player/pause', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (e) {}
}
