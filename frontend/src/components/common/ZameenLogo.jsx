import React from 'react';

const ZameenLogo = ({ className = 'h-12 sm:h-14 w-auto', onDarkBg = false }) => {
  const handleImgError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = '1';
    e.currentTarget.src = '/zameen-logo.svg';
  };

  const imgEl = (
    <img
      src="/images/app-logo.png"
      onError={handleImgError}
      alt="Zameen Par — Har Property Zameen Par"
      className={`${className} object-contain select-none`}
    />
  );

  if (onDarkBg) {
    return (
      <span className="inline-flex items-center justify-center bg-white rounded-2xl px-3.5 py-2 shadow-sm border border-[#E6E6E6]">
        {imgEl}
      </span>
    );
  }

  return imgEl;
};

export default ZameenLogo;
