# 🎵 MoodTunes – Mood-Based Music Recommendation App

A beautiful React app that recommends music based on your mood using the Spotify Web API.
Supports Hindi/Bollywood, English, K-Pop, Latin, and more genres.

---

## ✅ Prerequisites

- Node.js v16 or higher → https://nodejs.org
- A free or premium Spotify account → https://spotify.com
- A Spotify Developer App (free) → https://developer.spotify.com/dashboard

---

## 🚀 Setup Steps

### Step 1: Create a Spotify Developer App

1. Go to https://developer.spotify.com/dashboard
2. Log in with your Spotify account
3. Click **"Create App"**
4. Fill in:
   - **App Name**: MoodTunes (or anything you like)
   - **App Description**: Mood-based music app
   - **Redirect URI**: `http://localhost:3000/callback`
   - Check the **"Web API"** checkbox
5. Click **Save**
6. On the app dashboard, copy your **Client ID**

---

### Step 2: Configure the App

1. In the project folder, copy the env example:
   ```
   cp .env.example .env
   ```
2. Open `.env` and replace the placeholder:
   ```
   REACT_APP_SPOTIFY_CLIENT_ID=your_actual_client_id_here
   REACT_APP_SPOTIFY_REDIRECT_URI=http://localhost:3000/callback
   ```

---

### Step 3: Install Dependencies

Open a terminal in the project folder and run:
```bash
npm install
```

---

### Step 4: Start the App

```bash
npm start
```

The app will open at **http://localhost:3000**

---

### Step 5: Use the App

1. Click **"Connect with Spotify"**
2. Log in with your Spotify account and authorize the app
3. You'll be redirected back to the app
4. **Pick a mood** (Happy, Sad, Energetic, Romantic, etc.)
5. **Select a genre/language** (All, Hindi/Bollywood, English, K-Pop, Latin)
6. Browse and click any track to:
   - Play the **30-second preview** directly in the browser
   - OR open in Spotify for full playback (requires Spotify app/browser)
7. Use the **Search bar** to find any specific song, artist, or album

---

## 🎯 Features

| Feature | Details |
|--------|---------|
| 8 Mood Presets | Happy, Sad, Energetic, Romantic, Calm, Angry, Focused, Party |
| Multi-Genre | Hindi, English, K-Pop, Latin, All |
| Spotify Search | Search any song/artist worldwide |
| Preview Playback | 30s audio preview built into the browser |
| Full Playback | Opens in Spotify app/web (Premium recommended) |
| Auth | Secure PKCE OAuth — no backend needed |

---

## 🔒 Privacy

- No data is stored on any server
- Your Spotify token is only stored in your browser's localStorage
- Nothing is sent to any third party

---

## 🐛 Troubleshooting

**"INVALID_CLIENT" error?**
→ Double-check your Client ID in `.env` and make sure the Redirect URI in `.env` matches exactly what you added in the Spotify Dashboard.

**Songs not playing?**
→ 30s previews work for most tracks. Full playback requires Spotify Premium and an active Spotify device open.

**Blank page after login?**
→ Make sure `http://localhost:3000/callback` is added as a Redirect URI in your Spotify App settings.

**"No tracks found"?**
→ Some genre+mood combos may return fewer results depending on your region. Try "All Genres" or a different mood.
