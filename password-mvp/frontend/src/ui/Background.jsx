import React from 'react';
import '../styles/background.css';

export default function Background({ children }) {
  return (
    <div className="background-wrapper">
      <div className="background-container">
        <div className="floating-blob"></div>
      </div>
      <div className="background-content">
        {children}
      </div>
    </div>
  );
}
