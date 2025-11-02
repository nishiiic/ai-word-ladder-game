import React from 'react';
import { motion } from 'framer-motion';

const GameStats = ({ elapsedTime, playerPath, aiPath, optimalLength }) => {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // efficiency removed

  const cardVariants = {
    hidden: { opacity: 0, y: -20, scale: 0.9 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        type: "spring",
        stiffness: 100
      }
    })
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="grid md:grid-cols-3 gap-6"
    >
      {/* Timer */}
      <motion.div 
        custom={0}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="stat-card"
        whileHover={{ y: -8, scale: 1.02 }}
      >
        <div className="stat-icon float">⏱️</div>
        <div className="stat-value timer-display">
          {formatTime(elapsedTime)}
        </div>
        <div className="text-sm font-semibold mt-2" style={{color: 'var(--muted)'}}>
          Elapsed Time
        </div>
        <div className="mt-3">
          <div className="progress-wrap">
            <motion.div 
              className="progress-bar"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (elapsedTime / 300) * 100)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="text-xs mt-1" style={{color: 'var(--muted)'}}>
            Keep going! ⚡
          </div>
        </div>
      </motion.div>

      {/* Player Progress */}
      <motion.div 
        custom={1}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="stat-card"
        whileHover={{ y: -8, scale: 1.02 }}
      >
        <div className="stat-icon float">👤</div>
        <div className="stat-value">
          {playerPath.length}
        </div>
        <div className="text-sm font-semibold mt-2" style={{color: 'var(--muted)'}}>
          Your Steps
        </div>
        {/* efficiency removed */}
      </motion.div>

      {/* AI Shortest Path */}
      <motion.div 
        custom={2}
        initial="hidden"
        animate="visible"
        variants={cardVariants}
        className="stat-card"
        whileHover={{ y: -8, scale: 1.02 }}
      >
        <div className="stat-icon sparkle">🤖</div>
        <div className="stat-value">
          {optimalLength}
        </div>
        <div className="text-sm font-semibold mt-2" style={{color: 'var(--muted)'}}>
          AI Shortest Path
        </div>
        {/* helper text removed */}
      </motion.div>
    </motion.div>
  );
};

export default GameStats;
