import React from 'react';
import './AMBuildersLogo.css';

const AMBuildersLogo = ({ size = 'medium', className = '' }) => {
  const sizes = {
    small: { width: 60, height: 60 },
    medium: { width: 100, height: 100 },
    large: { width: 150, height: 150 }
  };

  // Use the new clean logo based on size
  const logoSrc = `/images/am-builders-${size}-logo.png`;

  return (
    <img 
      src={logoSrc}
      alt="A.M Builders - Build Your Dream Homes"
      style={sizes[size]}
      className={`am-builders-logo ${size} ${className}`}
      onError={(e) => {
        console.error('Logo failed to load:', logoSrc);
        // Fallback to final logo if specific size fails
        e.target.src = '/images/am-builders-final-logo.png';
      }}
    />
  );
};

export default AMBuildersLogo;