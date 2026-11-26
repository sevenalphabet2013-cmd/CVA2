import React from 'react';

interface KiaLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * Official KIA ACADEMY Geometric Brand Mark (Brand Guideline Vol. 2).
 * - dark: For dark charcoal surfaces (#3D3E40) with white IA & ACADEMY
 * - light: For white paper / PDF headers with #808285 gray IA & ACADEMY
 */
export const KiaLogo: React.FC<KiaLogoProps> = ({
  variant = 'dark',
  className = 'h-9 w-auto',
}) => {
  const secondaryFill = variant === 'dark' ? '#FFFFFF' : '#808285';
  const academyFill = variant === 'dark' ? '#E6E7E8' : '#808285';

  return (
    <svg
      className={className}
      viewBox="0 0 154 80"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="KIA ACADEMY"
    >
      <polygon points="0,30 30,0 58,0" fill="#FFE26A" />
      <polygon points="0,30 58,0 28,30 58,60 30,60" fill="#FFCC00" />
      <rect x="64" y="0" width="20" height="60" fill={secondaryFill} />
      <polygon points="120,0 90,30 90,60 120,30 150,60 150,30" fill={secondaryFill} />
      <text
        x="64"
        y="76"
        textLength="86"
        lengthAdjust="spacing"
        fontFamily="Estedad, Arial, sans-serif"
        fontSize="13"
        fontWeight="700"
        fill={academyFill}
      >
        ACADEMY
      </text>
    </svg>
  );
};
