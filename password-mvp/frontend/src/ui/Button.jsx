import React from 'react';
import '../styles/button.css';

export default function Button({
  children,
  onClick = () => {},
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      onClick={onClick}
      className={`neon-button ${variant} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
