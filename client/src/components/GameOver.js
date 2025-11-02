import { fetchJson } from '../utils/api';
import React from 'react';
import WordLadderPath from './WordLadderPath';
import { motion } from 'framer-motion';

const GameOver = ({ gameState, onNewGame }) => {
  const isPlayerWinner = !!gameState.playerWon;

  const getResultMessage = () => ({
    title: isPlayerWinner ? "🎉 Congratulations!" : "Finished",
    subtitle: isPlayerWinner ? "You completed the ladder!" : "Game completed",
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200"
  });

  const result = getResultMessage();
  const playerSteps = gameState.playerPath.length;
  // AI removed from summary
  const optimalSteps = gameState.optimalLength;
  const playerOptimal = gameState.playerOptimal;

  const ratio = (opt, steps) => {
    const s = Math.max(steps || 0, 1);
    const o = Math.max(opt || 0, 1);
    return Math.min(100, Math.round((o / s) * 100));
  };
  const playerEfficiencyPct = ratio(optimalSteps, playerSteps);
  // AI removed from summary
  const submitScore = async () => {
    try {
      const name = prompt('Enter your name for the leaderboard:', 'Player');
      if (!name) return;
      const { ok, error } = await fetchJson('/ladder/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: gameState.gameId, playerName: name })
      });
      alert(ok ? 'Score submitted!' : (error || 'Failed to submit score'));
    } catch (e) {
      alert('Failed to submit score');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        {/* Result Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className={`${result.bgColor} ${result.borderColor} border-2 rounded-xl p-8 mb-8`}
        >
          <h1 className={`text-4xl font-bold ${result.color} mb-4`}>
            {result.title}
          </h1>
          <p className="text-xl text-gray-700 mb-6">
            {result.subtitle}
          </p>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {playerSteps}
              </div>
              <div className="text-sm text-gray-600">Your Steps</div>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {optimalSteps}
              </div>
              <div className="text-sm text-gray-600">AI Shortest Path</div>
            </div>
          </div>
        </motion.div>

        {/* Game Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid md:grid-cols-2 gap-8 mb-8"
        >
          {/* Player Path */}
          <div className="game-card">
            <h3 className="text-xl font-bold text-green-700 mb-4">Your Path</h3>
            <div className="flex flex-wrap gap-2">
              {gameState.playerPath.map((word, index) => (
                <motion.div
                  key={`player-${word}-${index}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="word-ladder-step completed"
                >
                  {word}
                </motion.div>
              ))}
            </div>
            
          </div>

          <div className="game-card">
            <h3 className="text-xl font-bold text-purple-700 mb-4">AI Shortest Path</h3>
            <div className="bg-gradient-to-r from-butter-3 to-butter-1 rounded-xl p-4 min-h-[100px] flex items-center justify-center">
              <WordLadderPath 
                path={gameState.optimalPath || []}
                current={undefined}
                isPlayer={false}
              />
            </div>
          </div>
        </motion.div>

        {/* Performance Analysis removed */}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="flex justify-center space-x-4"
        >
          <button
            onClick={onNewGame}
            className="btn-primary text-lg px-8 py-3"
          >
            🎮 Play Again
          </button>
          
          <button onClick={submitScore} className="btn-success text-lg px-8 py-3">🏆 Submit Score</button>
          
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary text-lg px-8 py-3"
          >
            🏠 New Game Setup
          </button>
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary text-lg px-8 py-3"
          >
            ⬅️ Home
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default GameOver;
