import React, { useState, useEffect } from 'react';
import GameSetup from './components/GameSetup';
import InstructionModal from './components/InstructionModal';
import Leaderboard from './components/Leaderboard';
import GameBoard from './components/GameBoard';
import GameOver from './components/GameOver';
import Header from './components/Header';
import './index.css';
import { fetchJson } from './utils/api';

function App() {
  const [gameState, setGameState] = useState(null);
  const [gameData, setGameData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [level, setLevel] = useState('easy');
  const [error, setError] = useState(null);

  const startNewGame = async (startWord, endWord, difficulty) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const body = {
        startWord: startWord.toLowerCase(),
        endWord: endWord.toLowerCase(),
        level
      };
      if (typeof difficulty !== 'undefined') body.difficulty = difficulty;
      const { ok, data, error: errMsg } = await fetchJson('/ladder/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!ok) { throw new Error(errMsg || 'Failed to start game'); }

      setGameData(data);
      setGameState({
        gameId: data.gameId,
        startWord: data.startWord,
        endWord: data.endWord,
        playerPath: [data.startWord],
        aiPath: [data.startWord],
        playerCurrent: data.startWord,
        aiCurrent: data.startWord,
        difficulty: data.difficulty,
        startTime: Date.now(),
        playerWon: false,
        aiWon: false,
        gameOver: false,
        optimalPath: data.optimalPath,
        optimalLength: data.optimalLength,
        level: data.level
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getRandomWords = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const { ok, data, error: errMsg } = await fetchJson(`/ladder/random?level=${level}`);
      if (!ok) { throw new Error(errMsg || 'Failed to get random words'); }

      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const resetGame = () => {
    setGameState(null);
    setGameData(null);
    setError(null);
    setShowInstructions(true);
  };

  if (gameState && gameState.gameOver) {
    return (
      <div className="min-h-screen" style={{background:'linear-gradient(135deg, #FFFACD, #FAFAD2, #FFFFE0)'}}>
        <Header />
        <GameOver 
          gameState={gameState}
          onNewGame={resetGame}
        />
      </div>
    );
  }

  if (gameState) {
    return (
      <div className="min-h-screen" style={{background:'linear-gradient(135deg, #FFFACD, #FAFAD2, #FFFFE0)'}}>
        <Header />
        <GameBoard 
          gameState={gameState}
          setGameState={setGameState}
          onGameOver={() => setGameState(prev => ({ ...prev, gameOver: true }))}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{background:'linear-gradient(135deg, #FFFACD, #FAFAD2, #FFFFE0)'}}>
      <Header />
      {showInstructions && (
        <InstructionModal onClose={() => setShowInstructions(false)} />
      )}
      <GameSetup 
        onStartGame={startNewGame}
        onGetRandomWords={getRandomWords}
        isLoading={isLoading}
        error={error}
        level={level}
        setLevel={setLevel}
      />
      <div className="w-full max-w-6xl mx-auto px-6 pb-12">
        <Leaderboard level={level} />
      </div>
    </div>
  );
}

export default App;
