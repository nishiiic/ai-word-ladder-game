import React from 'react';
import { motion } from 'framer-motion';

const AIPlayer = ({ aiCurrent, aiPath, aiThinking, difficulty }) => {
  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'easy': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getDifficultyIcon = (diff) => {
    switch (diff) {
      case 'easy': return '🟢';
      case 'medium': return '🟡';
      case 'hard': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="game-card"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">🤖</div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">AI Opponent</h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Difficulty:</span>
              <span className={`text-sm font-semibold ${getDifficultyColor(difficulty)}`}>
                {getDifficultyIcon(difficulty)} {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-lg font-bold text-red-600">
            {aiCurrent}
          </div>
          <div className="text-sm text-gray-600">
            Current Word
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Status:</span>
          {aiThinking ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center space-x-2 text-blue-600"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"
              />
              <span className="text-sm font-medium">Thinking...</span>
            </motion.div>
          ) : (
            <span className="text-sm font-medium text-green-600">Ready</span>
          )}
        </div>
        
        <div className="text-sm text-gray-600">
          {aiPath.length} steps taken
        </div>
      </div>

      {aiThinking && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 p-3 bg-blue-50 rounded-lg"
        >
          <div className="flex items-center space-x-2 text-blue-700">
            <span className="text-sm">🧠 AI is calculating the optimal next move...</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default AIPlayer;


