import React from 'react';

const Header = () => {
  return (
    <header 
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #FFC0CB, #FFB6C1, #FF69B4)',
        borderBottom: '4px solid #FF69B4',
        boxShadow: '0 4px 6px rgba(255, 105, 180, 0.2)'
      }}
    >
      {/* Animated background pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.5) 35px, rgba(255,255,255,.5) 70px)',
          animation: 'slide 20s linear infinite'
        }}
      />
      
      <div className="w-full px-6 relative z-10">
        <div className="flex justify-between items-center py-5">
          <div className="flex items-center space-x-4">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg float"
              style={{
                background: 'linear-gradient(135deg, #FF69B4, #DDA0DD)',
                color: '#FFFFE0',
                border: '3px solid rgba(255, 255, 255, 0.5)'
              }}
            >
              <span className="text-3xl sparkle" aria-label="logo">🪜</span>
            </div>
            <button onClick={() => window.location.reload()} className="text-left group">
              <h1 
                className="text-3xl font-black tracking-tight transition-all duration-300 group-hover:scale-105"
                style={{
                  color: '#111827',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                Word Ladder 
                <span className="inline-block ml-2 text-2xl">✨</span>
              </h1>
              <p 
                className="text-sm font-semibold mt-1"
                style={{color: '#7c6f3b'}}
              >
                Transform words, one letter at a time 🎯
              </p>
            </button>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary"
            style={{
              background: 'linear-gradient(135deg, #FFFFE0, #FAFAD2)',
              border: '2px solid #FFFACD',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
          >
            🏠 Home
          </button>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes slide {
          0% { transform: translateX(0); }
          100% { transform: translateX(70px); }
        }
      `}</style>
    </header>
  );
};

export default Header;
