// src/components/MoodSelector.js
import React from 'react';
import './MoodSelector.css';

export default function MoodSelector({ moods, selected, onSelect }) {
  return (
    <div className="mood-selector">
      <h3 className="section-label">Choose Your Mood</h3>
      <div className="mood-grid">
        {Object.entries(moods).map(([key, mood]) => (
          <button
            key={key}
            className={`mood-card ${selected === key ? 'active' : ''}`}
            style={{ '--c': mood.color, '--g': mood.glow }}
            onClick={() => onSelect(key)}
          >
            <span className="mood-card-emoji">{mood.emoji}</span>
            <span className="mood-card-label">{mood.label}</span>
            <span className="mood-card-desc">{mood.description}</span>
            {selected === key && <div className="mood-card-active-ring" />}
          </button>
        ))}
      </div>
    </div>
  );
}
