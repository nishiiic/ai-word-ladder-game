import React from 'react';
import { motion } from 'framer-motion';

const GameControls = ({ 
  playerInput, 
  setPlayerInput, 
  onSubmit, 
  isValidating, 
  gameOver,
  onSolve,
  currentWord,
  targetWord
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
      className="game-card text-center relative overflow-visible"
    >
      {/* Decorative corner elements */}
      <div className="absolute -top-4 -left-4 text-4xl sparkle">🌟</div>
      <div className="absolute -top-4 -right-4 text-4xl sparkle" style={{animationDelay: '0.5s'}}>✨</div>
      
      <div className="mb-6">
        <h3 className="text-2xl font-black mb-2" style={{
          background: 'linear-gradient(135deg, var(--pink-3), var(--plum))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          🎮 Your Move
        </h3>
        <p className="text-sm font-semibold" style={{color: 'var(--muted)'}}>
          Type your next word and press Enter or click Submit
        </p>
        {(currentWord || targetWord) && (
          <div className="mt-4 flex items-center justify-center gap-4 flex-wrap">
            {currentWord && (
              <div className="pill text-sm font-bold">
                <span className="text-xl">🧩</span> Current: <span style={{color: 'var(--pink-3)'}}>{String(currentWord).toUpperCase()}</span>
              </div>
            )}
            {targetWord && (
              <div className="pill text-sm font-bold">
                <span className="text-xl">🎯</span> Target: <span style={{color: 'var(--pink-3)'}}>{String(targetWord).toUpperCase()}</span>
              </div>
            )}
          </div>
        )}
      </div>
      
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="flex items-center justify-center gap-4 flex-wrap md:flex-nowrap">
          <motion.div 
            className="w-full max-w-md"
            whileHover={{ scale: 1.02 }}
            whileFocus={{ scale: 1.02 }}
          >
            <input
              type="text"
              value={playerInput}
              onChange={(e) => setPlayerInput(e.target.value.toLowerCase())}
              placeholder="✏️ Type your word here..."
              className="input-field text-center text-lg"
              disabled={gameOver}
              maxLength={10}
              autoComplete="off"
              autoFocus
            />
          </motion.div>
          
          <motion.button
            type="submit"
            disabled={isValidating || !playerInput.trim() || gameOver}
            className="btn-primary min-w-[140px]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isValidating ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  ⚡
                </motion.span>
                Checking...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Submit 🚀
              </span>
            )}
          </motion.button>
        </div>
      </form>
      
      <motion.div 
        className="mt-6 pt-6 border-t-2"
        style={{borderColor: 'var(--pink-1)'}}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <div className="pill text-sm">
            💡 <strong>Tip:</strong> Change exactly one letter
          </div>
          <div className="pill text-sm">
            🎯 <strong>Goal:</strong> Reach the target word!
          </div>
        </div>
        <div className="flex justify-center">
          {typeof onSolve === 'function' && (
            <motion.button
              type="button"
              onClick={onSolve}
              disabled={isValidating}
              className="btn-primary min-w-[200px] solve-btn text-lg py-3"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isValidating ? 'Solving...' : 'Show Solution 🧠'}
            </motion.button>
          )}
        </div>
        
        <motion.div
          className="mt-4 text-xs font-semibold"
          style={{color: 'var(--muted)'}}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Press Enter to submit quickly ⌨️
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default GameControls;
