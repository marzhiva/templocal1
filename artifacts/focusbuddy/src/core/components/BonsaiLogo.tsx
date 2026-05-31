import React from 'react';

export function BonsaiLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Trunk */}
      <path
        d="M20 44 C20 44 18 36 18 30 C18 26 20 24 20 24 C20 24 22 26 22 30 C22 36 20 44 20 44Z"
        fill="#8C7A6B"
      />
      {/* Left root */}
      <path d="M18 40 C15 40 12 42 10 43" stroke="#8C7A6B" strokeWidth="1.5" strokeLinecap="round" />
      {/* Right root */}
      <path d="M22 40 C25 40 28 42 30 43" stroke="#8C7A6B" strokeWidth="1.5" strokeLinecap="round" />
      {/* Left branch */}
      <path d="M19 28 C15 26 10 25 7 22" stroke="#8C7A6B" strokeWidth="1.8" strokeLinecap="round" />
      {/* Right branch */}
      <path d="M21 27 C25 24 30 23 33 20" stroke="#8C7A6B" strokeWidth="1.8" strokeLinecap="round" />
      {/* Center-left branch */}
      <path d="M19.5 25 C16 21 13 19 11 16" stroke="#8C7A6B" strokeWidth="1.5" strokeLinecap="round" />
      {/* Main canopy */}
      <ellipse cx="20" cy="13" rx="11" ry="9" fill="#A8B5A2" opacity="0.9" />
      {/* Left canopy blob */}
      <ellipse cx="10" cy="18" rx="7" ry="6" fill="#94A78D" opacity="0.85" />
      {/* Right canopy blob */}
      <ellipse cx="30" cy="17" rx="7" ry="6" fill="#94A78D" opacity="0.85" />
      {/* Top highlight */}
      <ellipse cx="19" cy="9" rx="6" ry="5" fill="#C5D1BE" opacity="0.6" />
      {/* Left leaf highlight */}
      <ellipse cx="8" cy="16" rx="3" ry="2.5" fill="#C5D1BE" opacity="0.5" />
    </svg>
  );
}
