import React from 'react';

const Loader = ({ fullPage = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      {/* Outer spinning ring */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-primary-100"></div>
        <div className="absolute inset-0 rounded-full border-2 border-t-primary-500 animate-spin"></div>
      </div>
      <span className="text-sm font-semibold tracking-wider text-dark-500 uppercase animate-pulse">
        Loading ShopNow...
      </span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 bg-dark-950/20 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-md p-8 rounded-2xl shadow-glass border border-white/50 animate-float">
          {content}
        </div>
      </div>
    );
  }

  return <div className="py-12 flex justify-center">{content}</div>;
};

export default Loader;
