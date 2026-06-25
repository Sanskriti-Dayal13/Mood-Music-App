import React, { useState } from 'react';
import { getValidToken, redirectToSpotifyLogin } from '../spotify';

export default function ApiTester({ token }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testApi = async () => {
    setLoading(true);
    setResult(null);
    try {
      // First check what token we actually have
      const freshToken = await getValidToken();
      const tokenInfo = {
        propToken: token ? token.substring(0, 15) + '...' : 'MISSING',
        freshToken: freshToken ? freshToken.substring(0, 15) + '...' : 'MISSING',
        stored: localStorage.getItem('spotify_token') ? 'YES' : 'NO',
        expiry: localStorage.getItem('spotify_token_expiry'),
      };

      // Use the freshToken for the actual call
      const useToken = freshToken || token;
      if (!useToken) {
        setResult({ tokenInfo, status: '❌ NO TOKEN', error: 'Not logged in properly' });
        setLoading(false);
        return;
      }

      const res = await fetch('https://api.spotify.com/v1/search?q=happy&type=track&limit=2', {
        headers: { Authorization: `Bearer ${useToken}` }
      });

      const rawText = await res.text();
      let data;
      try { data = JSON.parse(rawText); } catch { data = null; }

      if (res.ok && data?.tracks?.items?.length > 0) {
        setResult({
          tokenInfo,
          status: '✅ SUCCESS - API is working!',
          tracks: data.tracks.items.map(t => t.name + ' — ' + t.artists[0]?.name)
        });
      } else {
        setResult({
          tokenInfo,
          status: '❌ ERROR ' + res.status,
          rawResponse: rawText.substring(0, 200),
          error: data?.error?.message || 'Unknown error'
        });
      }
    } catch (e) {
      setResult({ status: '❌ EXCEPTION', error: e.message });
    } finally {
      setLoading(false);
    }
  };

  const forceRelogin = () => {
    localStorage.clear();
    redirectToSpotifyLogin();
  };

  return (
    <div style={{
      background: '#1a1a2e', border: '1px solid #444', borderRadius: 12,
      padding: 16, marginBottom: 20, fontSize: 12, fontFamily: 'monospace'
    }}>
      <div style={{ color: '#aaa', marginBottom: 10 }}>🔧 API Debug Tester</div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button onClick={testApi} disabled={loading} style={{
          background: '#7C5CFC', color: '#fff', border: 'none',
          padding: '8px 16px', borderRadius: 8, cursor: 'pointer'
        }}>
          {loading ? 'Testing...' : 'Test Spotify API'}
        </button>
        <button onClick={forceRelogin} style={{
          background: '#E84040', color: '#fff', border: 'none',
          padding: '8px 16px', borderRadius: 8, cursor: 'pointer'
        }}>
          Force Fresh Login
        </button>
      </div>

      {result && (
        <div>
          <div style={{ color: result.status.includes('✅') ? '#1DB954' : '#E84040', fontWeight: 700, marginBottom: 8 }}>
            {result.status}
          </div>
          {result.tokenInfo && (
            <div style={{ color: '#888', marginBottom: 8 }}>
              <div>Token (prop): {result.tokenInfo.propToken}</div>
              <div>Token (fresh): {result.tokenInfo.freshToken}</div>
              <div>Stored: {result.tokenInfo.stored}</div>
            </div>
          )}
          {result.rawResponse && (
            <div style={{ color: '#ffaa00', marginBottom: 8 }}>
              Raw: {result.rawResponse}
            </div>
          )}
          {result.error && <div style={{ color: '#E84040' }}>{result.error}</div>}
          {result.tracks && result.tracks.map((t, i) => (
            <div key={i} style={{ color: '#1DB954' }}>✓ {t}</div>
          ))}
        </div>
      )}
    </div>
  );
}
