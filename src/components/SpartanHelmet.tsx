import React from 'react';

interface SpartanHelmetProps {
  className?: string;
  size?: number;
}

export const SpartanHelmet: React.FC<SpartanHelmetProps> = ({ className = 'w-6 h-6', size }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Spartan Helmet Logo"
    >
      {/* Spartan Helmet Crest & Face Mask */}
      <path
        d="M 50 4 
           C 62 4, 76 10, 84 22 
           C 87 27, 88 35, 87 42 
           C 85 54, 78 68, 72 75 
           L 70 82 
           L 62 82 
           L 62 68 
           C 62 64, 60 62, 56 62 
           L 44 62 
           C 40 62, 38 64, 38 68 
           L 38 82 
           L 30 82 
           L 28 75 
           C 22 68, 15 54, 13 42 
           C 12 35, 13 27, 16 22 
           C 24 10, 38 4, 50 4 Z"
        className="text-[#18453B]"
        fill="#18453B"
      />
      {/* Crest Plumage Top Arc */}
      <path
        d="M 46 2 
           C 48 0, 52 0, 54 2 
           L 58 14 
           C 53 13, 47 13, 42 14 
           Z"
        fill="#D4AF37"
      />
      {/* T-shaped Face Eye Visor Cutout */}
      <path
        d="M 28 36 
           L 44 36 
           L 46 54 
           L 54 54 
           L 56 36 
           L 72 36 
           L 74 44 
           L 57 45 
           L 55 60 
           L 45 60 
           L 43 45 
           L 26 44 
           Z"
        fill="#FFFFFF"
      />
      {/* Cheek Guards Cheek Contour */}
      <path
        d="M 20 45 C 24 60, 32 70, 38 74 L 38 62 C 34 58, 28 50, 26 45 Z"
        fill="#13362E"
      />
      <path
        d="M 80 45 C 76 60, 68 70, 62 74 L 62 62 C 66 58, 72 50, 74 45 Z"
        fill="#13362E"
      />
    </svg>
  );
};
