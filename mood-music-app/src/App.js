// src/App.js
import React, { useEffect, useState } from 'react';
import { exchangeCodeForToken, getValidToken, logout, getCurrentUser } from './spotify';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import './App.css';

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      // Handle OAuth callback
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');

      if (code) {
        window.history.replaceState({}, '', '/');
        try {
          await exchangeCodeForToken(code);
        } catch (e) {
          console.error('Token exchange failed', e);
        }
      }

      // Check stored token
      const t = await getValidToken();
      if (t) {
        setToken(t);
        try {
          const u = await getCurrentUser(t);
          setUser(u);
        } catch (e) {
          console.error('Failed to fetch user', e);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleLogout = () => {
    logout();
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-ring" />
        <p>Loading MoodTunes…</p>
      </div>
    );
  }

  return (
    <div className="app">
      {token ? (
        <Dashboard token={token} user={user} onLogout={handleLogout} />
      ) : (
        <LoginPage />
      )}
    </div>
  );
}
