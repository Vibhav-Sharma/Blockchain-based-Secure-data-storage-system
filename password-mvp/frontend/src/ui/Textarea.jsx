import React from 'react';
import '../styles/input.css';

export default function Textarea({
  placeholder = '',
  value = '',
  onChange = () => {},
  className = '',
  rows = 4
}) {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`neon-input textarea ${className}`}
      rows={rows}
    />
  );
}
