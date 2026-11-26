import React from 'react';

interface PathoraLogoProps {
  className?: string;
}

export const PathoraLogo: React.FC<PathoraLogoProps> = ({ className = '' }) => (
  <img
    src="/pathora-logo.png"
    alt=""
    aria-hidden="true"
    className={`block object-contain ${className}`}
  />
);
