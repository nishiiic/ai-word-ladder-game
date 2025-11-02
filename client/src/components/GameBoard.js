import { fetchJson } from '../utils/api';
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WordLadderPath from './WordLadderPath';
import GameControls from './GameControls';
import GameStats from './GameStats';
// AI removed

const GameBoard = ({ gameState, setGameState, onGameOver }) => {
  const [playerInput, setPlayerInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [lastMove, setLastMove] = useState(null);
  // AI removed

  // Timer state
  const [elapsedTime, setElapsedTime] = useState(0);

  // Update timer every second
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - gameState.startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.startTime]);

  // AI removed

  const handlePlayerMove = async (e) => {
    e.preventDefault();
    if (!playerInput.trim() || isValidating) return;

    setIsValidating(true);
    setLastMove(null);

    try {
      const { ok, data, status, error } = await fetchJson('/ladder/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: gameState.gameId, nextWord: playerInput.trim() })
      });

      if (ok && data.valid) {
        setGameState(prev => ({
          ...prev,
          playerCurrent: data.playerCurrent,
          playerPath: data.playerPath,
          playerWon: data.playerWon,
          gameOver: data.gameOver
        }));

        setLastMove(data.playerCurrent);
        setPlayerInput('');

        if (data.gameOver) {
          onGameOver();
        }
      } else {
        const message = (data && data.error) || error || 'Invalid move';
        if (status === 404 && /Game not found/i.test(message)) {
          alert('Your game expired (server restarted). Please start a new game.');
          // Reset to setup screen
          window.location.reload();
          return;
        }
        alert(message);
      }
    } catch (error) {
      console.error('Move validation failed:', error);
      alert('Failed to validate move');
    } finally {
      setIsValidating(false);
    }
  };

  const solvePath = async () => {
    let solveBtn, originalText, loadingIndicator;
    
    // Define closeModal function first to avoid hoisting issues
    const closeModal = (overlay, modal) => {
      if (overlay && document.body.contains(overlay)) {
        document.body.removeChild(overlay);
      }
      if (modal && document.body.contains(modal)) {
        document.body.removeChild(modal);
      }
      // Re-enable the solve button if it exists
      if (solveBtn) {
        solveBtn.disabled = false;
        solveBtn.textContent = originalText || 'Show Solution 🧠';
      }
    };

    try {
      // Show loading state
      solveBtn = document.querySelector('.solve-btn');
      if (!solveBtn) return;
      
      originalText = solveBtn.textContent;
      solveBtn.disabled = true;
      solveBtn.textContent = 'Solving...';

      // Show loading indicator
      const loadingIndicator = document.createElement('div');
      loadingIndicator.style.position = 'fixed';
      loadingIndicator.style.top = '50%';
      loadingIndicator.style.left = '50%';
      loadingIndicator.style.transform = 'translate(-50%, -50%)';
      loadingIndicator.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
      loadingIndicator.style.padding = '20px 40px';
      loadingIndicator.style.borderRadius = '8px';
      loadingIndicator.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      loadingIndicator.style.zIndex = '1000';
      loadingIndicator.style.display = 'flex';
      loadingIndicator.style.flexDirection = 'column';
      loadingIndicator.style.alignItems = 'center';
      loadingIndicator.style.gap = '15px';
      loadingIndicator.innerHTML = `
        <div class="spinner" style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <div style="font-weight: bold; font-size: 1.1em;">Finding the best solution...</div>
        <style>
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `;
      document.body.appendChild(loadingIndicator);

      try {
        const { ok, data, error } = await fetchJson('/ladder/solve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            gameId: gameState?.gameId,
            startWord: gameState?.playerCurrent || gameState?.startWord,
            endWord: gameState?.endWord,
            level: gameState?.level || 'easy'
          })
        });

        // Remove loading indicator
        if (document.body.contains(loadingIndicator)) {
          document.body.removeChild(loadingIndicator);
        }

        if (!ok || !data?.path) {
          throw new Error(error || 'Failed to find a solution');
        }

        // Ensure the path ends with the correct target word
        const targetWord = gameState?.endWord?.toLowerCase();
        if (targetWord && data.path[data.path.length - 1].toLowerCase() !== targetWord) {
          console.log('Adjusting solution path to end with target word:', targetWord);
          // If the last word in the path doesn't match the target, add the target
          if (data.path[data.path.length - 2]?.toLowerCase() === targetWord) {
            // If the second-to-last word is the target, remove the last word
            data.path.pop();
          } else {
            // Otherwise, replace the last word with the target
            data.path[data.path.length - 1] = targetWord;
          }
        }

        // Create solution modal
        const modal = document.createElement('div');
        modal.style.position = 'fixed';
        modal.style.top = '50%';
        modal.style.left = '50%';
        modal.style.transform = 'translate(-50%, -50%)';
        modal.style.backgroundColor = 'white';
        modal.style.padding = '25px';
        modal.style.borderRadius = '12px';
        modal.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
        modal.style.zIndex = '1000';
        modal.style.maxWidth = '90%';
        modal.style.width = '500px';
        modal.style.maxHeight = '90vh';
        modal.style.overflowY = 'auto';
        modal.style.fontFamily = 'system-ui, -apple-system, sans-serif';

        // Current step in the solution
        let currentStep = 0;
        const totalSteps = data.path.length - 1;

        // Format a single step
        const formatStep = (step, index, current) => {
          const isCurrent = index === currentStep;
          const isFirst = index === 0;
          const isLast = index === data.path.length - 1;

          let stepClass = 'step';
          if (isCurrent) stepClass += ' current';
          if (isFirst) stepClass += ' first';
          if (isLast) stepClass += ' last';

          return `
            <div class="${stepClass}" style="
              padding: 12px 16px;
              margin: 8px 0;
              border-radius: 8px;
              background: ${isCurrent ? '#e3f2fd' : isFirst || isLast ? '#f5f5f5' : 'white'};
              border-left: 4px solid ${isCurrent ? '#2196F3' : isFirst ? '#4CAF50' : isLast ? '#F44336' : '#9E9E9E'};
              transition: all 0.3s ease;
              position: relative;
            ">
              <div style="
                font-weight: ${isCurrent || isFirst || isLast ? 'bold' : 'normal'};
                color: ${isCurrent ? '#0d47a1' : isFirst ? '#2E7D32' : isLast ? '#C62828' : '#424242'};
                font-size: ${isCurrent ? '1.2em' : '1em'};
                margin-bottom: ${isCurrent ? '8px' : '0'};
                display: flex;
                align-items: center;
                gap: 10px;
              ">
                ${isFirst ? '🏁 Start: ' : isLast ? '🎯 Target: ' : '➜ '}
                <span style="
                  font-family: 'Courier New', monospace;
                  font-size: 1.1em;
                  letter-spacing: 1px;
                ">${step.toUpperCase()}</span>
              </div>
              ${isCurrent ? `
                <div style="
                  font-size: 0.9em;
                  color: #616161;
                  margin-top: 8px;
                  padding-top: 8px;
                  border-top: 1px dashed #e0e0e0;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                ">
                  <span>Step ${index + 1} of ${data.path.length}</span>
                  <span style="
                    background: #2196F3;
                    color: white;
                    padding: 2px 8px;
                    border-radius: 12px;
                    font-size: 0.8em;
                    font-weight: 500;
                  ">
                    ${data.method === 'precomputed' ? 'Optimal Path' : 'AI Solution'}
                  </span>
                </div>
              ` : ''}
            </div>
          `;
        };

        // Update the modal content with current step
        const updateModal = () => {
          modal.innerHTML = `
            <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e0e0e0; padding-bottom: 12px;">
              <h2 style="margin: 0; font-size: 1.5em; color: #1a237e; display: flex; align-items: center; gap: 8px;">
                🧩 Word Ladder Solution
              </h2>
              <button id="close-modal" style="
                background: none;
                border: none;
                font-size: 1.5em;
                cursor: pointer;
                color: #757575;
                padding: 0 8px;
                border-radius: 4px;
                transition: all 0.2s;
              ">×</button>
            </div>

            <div style="margin-bottom: 20px; background: #f5f5f5; padding: 12px; border-radius: 8px; border-left: 4px solid #2196F3;">
              <div style="font-weight: 500; margin-bottom: 8px; color: #1a237e;">
                ${data.path.length - 1} steps from <strong>${data.path[0].toUpperCase()}</strong> to <strong>${gameState?.endWord?.toUpperCase() || data.path[data.path.length - 1].toUpperCase()}</strong>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">
                <span style="background: #e3f2fd; color: #0d47a1; padding: 2px 8px; border-radius: 12px; font-size: 0.85em;">
                  ${data.method === 'precomputed' ? '✨ Optimal Path' : '🤖 AI Generated'}
                </span>
                <span style="background: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 12px; font-size: 0.85em;">
                  ${data.path.length - 1} Steps
                </span>
              </div>
            </div>

            <div style="margin-bottom: 20px; max-height: 50vh; overflow-y: auto; padding-right: 8px;">
              ${data.path.map((step, i) => formatStep(step, i, currentStep)).join('')}
            </div>

            <div style="display: flex; justify-content: space-between; gap: 10px; padding-top: 12px; border-top: 1px solid #e0e0e0;">
              <button id="prev-step" style="
                padding: 8px 16px;
                background: ${currentStep === 0 ? '#f5f5f5' : '#e3f2fd'};
                color: ${currentStep === 0 ? '#9e9e9e' : '#0d47a1'};
                border: none;
                border-radius: 6px;
                cursor: ${currentStep === 0 ? 'not-allowed' : 'pointer'};
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: all 0.2s;
              " ${currentStep === 0 ? 'disabled' : ''}>
                ← Previous
              </button>

              <div style="display: flex; gap: 10px;">
                <button id="copy-solution" style="
                  padding: 8px 16px;
                  background: #f5f5f5;
                  color: #616161;
                  border: 1px solid #e0e0e0;
                  border-radius: 6px;
                  cursor: pointer;
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  transition: all 0.2s;
                ">
                  📋 Copy Solution
                </button>

                <button id="copy-steps" style="
                  padding: 8px 16px;
                  background: #f5f5f5;
                  color: #616161;
                  border: 1px solid #e0e0e0;
                  border-radius: 6px;
                  cursor: pointer;
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  transition: all 0.2s;
                ">
                  📝 Copy Steps
                </button>
              </div>

              <button id="next-step" style="
                padding: 8px 16px;
                background: ${currentStep >= totalSteps ? '#f5f5f5' : '#2196F3'};
                color: ${currentStep >= totalSteps ? '#9e9e9e' : 'white'};
                border: none;
                border-radius: 6px;
                cursor: ${currentStep >= totalSteps ? 'not-allowed' : 'pointer'};
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: all 0.2s;
              " ${currentStep >= totalSteps ? 'disabled' : ''}>
                ${currentStep >= totalSteps ? 'Complete!' : 'Next Step →'}
              </button>
            </div>

            <style>
              #close-modal:hover {
                background: #f5f5f5;
                color: #424242;
              }
              button:not(:disabled):hover {
                transform: translateY(-1px);
                box-shadow: 0 2px 6px rgba(0,0,0,0.1);
              }
              button:active {
                transform: translateY(0);
              }
              ::-webkit-scrollbar {
                width: 8px;
              }
              ::-webkit-scrollbar-track {
                background: #f1f1f1;
                border-radius: 4px;
              }
              ::-webkit-scrollbar-thumb {
                background: #c1c1c1;
                border-radius: 4px;
              }
              ::-webkit-scrollbar-thumb:hover {
                background: #a8a8a8;
              }
            </style>
          `;

          // Add event listeners
          const prevBtn = modal.querySelector('#prev-step');
          const nextBtn = modal.querySelector('#next-step');
          const closeBtn = modal.querySelector('#close-modal');
          const copySolutionBtn = modal.querySelector('#copy-solution');
          const copyStepsBtn = modal.querySelector('#copy-steps');

          if (prevBtn) {
            prevBtn.onclick = () => {
              if (currentStep > 0) {
                currentStep--;
                updateModal();
              }
            };
          }

          if (nextBtn) {
            nextBtn.onclick = () => {
              if (currentStep < totalSteps) {
                currentStep++;
                updateModal();
              }
            };
          }

          if (closeBtn) {
            closeBtn.onclick = () => closeModal(overlay, modal);
          }

          if (copySolutionBtn) {
            copySolutionBtn.onclick = () => {
              const pathText = data.path.join(' → ');
              navigator.clipboard.writeText(pathText).then(() => {
                const originalText = copySolutionBtn.textContent;
                copySolutionBtn.textContent = '✓ Copied!';
                copySolutionBtn.style.background = '#e8f5e9';
                copySolutionBtn.style.color = '#2e7d32';
                copySolutionBtn.style.borderColor = '#c8e6c9';
                setTimeout(() => {
                  copySolutionBtn.textContent = originalText;
                  copySolutionBtn.style.background = '#f5f5f5';
                  copySolutionBtn.style.color = '#616161';
                  copySolutionBtn.style.borderColor = '#e0e0e0';
                }, 2000);
              });
            };
          }

          if (copyStepsBtn) {
            copyStepsBtn.onclick = () => {
              const stepsText = data.path.map((word, i) => 
                `${i + 1}. ${word}${i === 0 ? ' (Start)' : i === data.path.length - 1 ? ' (Target)' : ''}`
              ).join('\n');

              navigator.clipboard.writeText(stepsText).then(() => {
                const originalText = copyStepsBtn.textContent;
                copyStepsBtn.textContent = '✓ Copied!';
                copyStepsBtn.style.background = '#e8f5e9';
                copyStepsBtn.style.color = '#2e7d32';
                copyStepsBtn.style.borderColor = '#c8e6c9';
                setTimeout(() => {
                  copyStepsBtn.textContent = originalText;
                  copyStepsBtn.style.background = '#f5f5f5';
                  copyStepsBtn.style.color = '#616161';
                  copyStepsBtn.style.borderColor = '#e0e0e0';
                }, 2000);
              });
            };
          }
        };

        // Initial render
        updateModal();

        // Add overlay
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.right = '0';
        overlay.style.bottom = '0';
        overlay.style.backgroundColor = 'rgba(0,0,0,0.6)';
        overlay.style.backdropFilter = 'blur(3px)';
        overlay.style.zIndex = '999';

        // Close on overlay click
        overlay.onclick = (e) => {
          if (e.target === overlay) {
            closeModal(overlay, modal);
          }
        };

        // Close on Escape key
        const handleKeyDown = (e) => {
          if (e.key === 'Escape') {
            closeModal(overlay, modal);
            document.removeEventListener('keydown', handleKeyDown);
          }
        };

        document.addEventListener('keydown', handleKeyDown);

        // Add to DOM
        document.body.appendChild(overlay);
        document.body.appendChild(modal);

        // Auto-focus the modal for keyboard navigation
        modal.focus();

      } catch (error) {
        console.error('Error solving path:', error);

        // Remove loading indicator if still present
        if (document.body.contains(loadingIndicator)) {
          document.body.removeChild(loadingIndicator);
        }

        // Show error message
        const errorMessage = typeof error === 'string' ? error : 
                           error?.message || 'Failed to find a solution';

        const errorModal = document.createElement('div');
        errorModal.style.position = 'fixed';
        errorModal.style.top = '50%';
        errorModal.style.left = '50%';
        errorModal.style.transform = 'translate(-50%, -50%)';
        errorModal.style.backgroundColor = 'white';
        errorModal.style.padding = '20px';
        errorModal.style.borderRadius = '8px';
        errorModal.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        errorModal.style.zIndex = '1000';
        errorModal.style.maxWidth = '90%';
        errorModal.style.width = '400px';
        errorModal.style.textAlign = 'center';

        errorModal.innerHTML = `
          <div style="font-size: 3em; margin-bottom: 15px;">😕</div>
          <h3 style="margin: 0 0 15px; color: #d32f2f;">Solution Not Found</h3>
          <p style="margin: 0 0 20px; color: #424242; line-height: 1.5;">
            ${errorMessage}
          </p>
          <button style="
            padding: 8px 20px;
            background: #e53935;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
          ">
            Close
          </button>
        `;

        const errorOverlay = document.createElement('div');
        errorOverlay.style.position = 'fixed';
        errorOverlay.style.top = '0';
        errorOverlay.style.left = '0';
        errorOverlay.style.right = '0';
        errorOverlay.style.bottom = '0';
        errorOverlay.style.backgroundColor = 'rgba(0,0,0,0.5)';
        errorOverlay.style.zIndex = '999';

        errorModal.querySelector('button').onclick = () => {
          document.body.removeChild(errorOverlay);
          document.body.removeChild(errorModal);
        };

        document.body.appendChild(errorOverlay);
        document.body.appendChild(errorModal);
      }
    } catch (error) {
      console.error('Error in solvePath:', error);
      alert('An error occurred while finding the solution');
    } finally {
      // Make sure to clean up and re-enable the button in case of errors
      // Make sure to re-enable the button if it exists
      const solveBtn = document.querySelector('.solve-btn');
      if (solveBtn) {
        solveBtn.disabled = false;
        solveBtn.textContent = 'AI Solve 🧠';
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-8"
      >
        {/* Game Header - Enhanced */}
        <motion.div 
          className="text-center banner p-8"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
        >
          <motion.h2 
            className="text-4xl font-black mb-4"
            style={{
              background: 'linear-gradient(135deg, var(--pink-3), var(--plum), var(--pink-2))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: '2px 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            🏁 Word Ladder Challenge 🏁
          </motion.h2>
          <div className="flex justify-center items-center gap-6 flex-wrap">
            <motion.div 
              className="pill text-lg font-bold"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <span className="text-2xl">🎯</span> Start: <span style={{color: 'var(--pink-3)'}}>{gameState.startWord.toUpperCase()}</span>
            </motion.div>
            <motion.div 
              className="text-3xl float"
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ➡️
            </motion.div>
            <motion.div 
              className="pill text-lg font-bold"
              whileHover={{ scale: 1.1, rotate: -5 }}
            >
              <span className="text-2xl">🎪</span> Target: <span style={{color: 'var(--pink-3)'}}>{gameState.endWord.toUpperCase()}</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Game Stats */}
        <GameStats 
          elapsedTime={elapsedTime}
          playerPath={gameState.playerPath}
          aiPath={gameState.aiPath}
          optimalLength={gameState.optimalLength}
        />

        {/* AI removed */}

        {/* Word Ladder Paths - Enhanced */}
        <div className="grid lg:grid-cols-1 gap-8">
          {/* Player Path */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="game-card relative overflow-visible"
            whileHover={{ scale: 1.01 }}
          >
            {/* Decorative elements */}
            <div className="absolute -top-3 -right-3 text-3xl float">🌈</div>
            
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black" style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  👤 Your Path
                </h3>
                <div className="text-sm font-bold mt-1" style={{color: 'var(--muted)'}}>
                  {gameState.playerPath.length} steps taken
                </div>
              </div>
              <motion.div
                className="text-5xl"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {gameState.playerPath.length === gameState.optimalLength ? '🏆' : '🎮'}
              </motion.div>
            </div>
            
            <div className="bg-gradient-to-r from-butter-3 to-butter-1 rounded-xl p-6 min-h-[120px] flex items-center justify-center">
              <WordLadderPath 
                path={gameState.playerPath}
                current={gameState.playerCurrent}
                isPlayer={true}
                lastMove={lastMove}
              />
            </div>
          </motion.div>

          
        </div>

        {/* Game Controls */}
        <GameControls
          playerInput={playerInput}
          setPlayerInput={setPlayerInput}
          onSubmit={handlePlayerMove}
          isValidating={isValidating}
          gameOver={gameState.gameOver}
          onSolve={solvePath}
          currentWord={gameState.playerCurrent}
          targetWord={gameState.endWord}
        />
      </motion.div>
    </div>
  );
};

export default GameBoard;
