// src/components/GenreSelector.js
import React from 'react';
import './GenreSelector.css';

export default function GenreSelector({ options, selected, onChange }) {
  return (
    <div className="genre-selector">
      <h3 className="section-label">Genre / Language</h3>
      <div className="genre-tabs">
        {options.map(opt => (
          <button
            key={opt.id}
            className={`genre-tab ${selected === opt.id ? 'active' : ''}`}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
