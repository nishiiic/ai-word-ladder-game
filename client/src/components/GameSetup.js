import React, { useState } from 'react';
import { motion } from 'framer-motion';

const GameSetup = ({ onStartGame, onGetRandomWords, isLoading, error, level, setLevel }) => {
  const [startWord, setStartWord] = useState('');
  const [endWord, setEndWord] = useState('');
  const [isGettingRandom, setIsGettingRandom] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // System chooses words: pass empty to backend, it will pick valid pair for selected level
    onStartGame('', '', undefined);
  };

  const handleRandomWords = async () => {
    setIsGettingRandom(true);
    const randomData = await onGetRandomWords();
    if (randomData) {
      setStartWord(randomData.startWord);
      setEndWord(randomData.endWord);
    }
    setIsGettingRandom(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8"
      >
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Start Your Word Ladder Journey
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Transform one word into another by changing one letter at a time. 
          Race against AI to find the shortest path!
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Game Setup Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="game-card text-left"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Setup Your Game</h3>
          
          {error && (
            <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-2">
                Level
              </label>
              <select
                id="level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="input-field"
              >
                <option value="easy">Easy (3-letter words)</option>
                <option value="medium">Medium (4-letter words)</option>
                <option value="hard">Hard (5-letter words)</option>
              </select>
            </div>
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-sm text-gray-700">
              Words will be selected automatically based on the level.
            </div>

            

            <div className="flex space-x-4">
              <button type="submit" disabled={isLoading} className="btn-primary flex-1">
                {isLoading ? 'Starting...' : 'Start Game'}
              </button>
              
              <button type="button" onClick={handleRandomWords} disabled={isGettingRandom} className="btn-secondary">
                {isGettingRandom ? 'Getting...' : 'New Pair'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Game Rules (simplified, no technical mentions) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="game-card"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6">How to Play</h3>
          <div className="space-y-4 text-sm text-gray-700">
            <p>• Change exactly one letter to make a new valid word.</p>
            <p>• Reach the target word to finish the ladder.</p>
            <p>• Use hints when stuck.</p>
          </div>

          <div className="mt-6 p-4 rounded-lg" style={{background:'#FFFFE0', border:'1px solid #FAFAD2'}}>
            <h4 className="font-semibold mb-2" style={{color:'#7c6f3b'}}>Example</h4>
            <div className="font-mono" style={{color:'#111827'}}>cat → cot → dot → dog</div>
            <div className="text-xs mt-1" style={{color:'#7c6f3b'}}>Each step changes one letter</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default GameSetup;
