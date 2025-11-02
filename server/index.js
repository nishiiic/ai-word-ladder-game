const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors());
app.use(express.json());

// Load word dictionaries by level (3/4/5 letters)
function loadWords(file) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', file), 'utf8'));
    return new Set(data.words.map(w => w.toLowerCase()));
  } catch (e) {
    console.error('Failed to load word list', file, e.message);
    return new Set();
  }
}

// Load word dictionaries by level (3/4/5 letters)
const wordsByLevel = {
  easy: loadWords('words-3.json'),
  medium: loadWords('words-4.json'),
  hard: loadWords('words-5.json')
};

// Verify word lists loaded correctly
console.log('Word counts by level:');
console.log(`- Easy (3-letter words): ${wordsByLevel.easy.size} words`);
console.log(`- Medium (4-letter words): ${wordsByLevel.medium.size} words`);
console.log(`- Hard (5-letter words): ${wordsByLevel.hard.size} words`);

// Add some validation
Object.entries(wordsByLevel).forEach(([level, words]) => {
  if (words.size === 0) {
    console.error(`ERROR: No words loaded for level: ${level}`);
  }
});

// Add some common words to ensure valid ladders
const additionalWords = {
  easy: ['cat', 'cot', 'cog', 'dog', 'dig', 'big', 'pig', 'fig', 'fin', 'fun', 'sun', 'run'],
  medium: ['love', 'hate', 'live', 'give', 'have', 'hive', 'dive', 'dove', 'move', 'mole', 'mold', 'gold', 'cold'],
  hard: ['start', 'smart', 'swarm', 'sword', 'sworn', 'swoon', 'scoop', 'scoot', 'shoot', 'shout', 'stout', 'stunt', 'stint', 'sting', 'sling', 'fling', 'flint', 'flirt', 'flirt', 'flirt']
};

// Add additional words to each level
Object.entries(additionalWords).forEach(([level, words]) => {
  words.forEach(word => wordsByLevel[level].add(word));
});

// Re-export the updated word lists
module.exports = { wordsByLevel };

// Game state storage (in production, use Redis or database)
const gameStates = new Map();
const leaderboards = {
  easy: [],
  medium: [],
  hard: []
};

/**
 * Word Ladder Algorithm using BFS
 * Finds the shortest path between two words
 */
class WordLadderSolver {
  constructor(wordSet) {
    this.wordSet = wordSet;
  }

  // Check if two words differ by exactly one character
  isOneLetterDifferent(word1, word2) {
    if (typeof word1 !== 'string' || typeof word2 !== 'string') return false;
    if (word1.length !== word2.length) return false;
    if (word1 === word2) return false;
    
    let differences = 0;
    for (let i = 0; i < word1.length; i++) {
      if (word1[i] !== word2[i]) {
        differences++;
        if (differences > 1) return false;
      }
    }
    
    // Additional check: ensure at least one character is different
    return differences === 1;
  }

  // Get all valid neighbors (one-letter changes that are in our dictionary)
  getNeighbors(word) {
    const neighbors = [];
    const wordLength = word.length;
    
    // For each character position in the word
    for (let i = 0; i < wordLength; i++) {
      // Try every possible letter in this position
      for (let j = 0; j < 26; j++) {
        const char = String.fromCharCode(97 + j); // 'a' to 'z'
        // Skip if the character is the same as current
        if (char === word[i]) continue;
        
        // Create new word by changing one character
        const newWord = word.substring(0, i) + char + word.substring(i + 1);
        
        // Add to neighbors if it's a valid word in our dictionary
        if (this.wordSet.has(newWord)) {
          neighbors.push(newWord);
        }
      }
    }
    
    return neighbors;
  }

  // Simple BFS to find shortest path with validation
  findShortestPath(start, end) {
    // Input validation
    if (typeof start !== 'string' || typeof end !== 'string' || 
        start.length !== end.length || !this.wordSet.has(start) || !this.wordSet.has(end)) {
      console.error(`Invalid start or end word: ${start} -> ${end}`);
      return [];
    }

    // If words are the same, return single-element array
    if (start === end) {
      return [start];
    }

    // Use a queue for BFS, storing both the word and its path
    const queue = [{ word: start, path: [start] }];
    const visited = new Set([start]);
    
    while (queue.length > 0) {
      const { word: currentWord, path } = queue.shift();
      
      // Get all valid neighbors (one-letter changes that are in our dictionary)
      const neighbors = this.getNeighbors(currentWord);
      
      for (const neighbor of neighbors) {
        // Skip if we've already visited this word
        if (visited.has(neighbor)) continue;
        
        // Create new path with this neighbor
        const newPath = [...path, neighbor];
        
        // If we've reached the end, return the path
        if (neighbor === end) {
          return newPath;
        }
        
        // Mark as visited and add to queue
        visited.add(neighbor);
        queue.push({ word: neighbor, path: newPath });
      }
    }
    
    console.error(`No valid path found from ${start} to ${end}`);
    return [];
  }
  
  // Use the same BFS for both regular and bidirectional search for now
  // to ensure consistency
  findShortestPathBidirectional(start, end) {
    return this.findShortestPath(start, end);
  }
  
  // Simple path reconstruction for backward compatibility
  reconstructPath(word, parents) {
    const path = [word];
    let current = word;
    const safetyLimit = 10000;
    let steps = 0;
    
    while (parents.has(current) && steps < safetyLimit) {
      current = parents.get(current);
      if (current) path.unshift(current);
      steps++;
    }
    
    if (steps >= safetyLimit) {
      console.error('Path reconstruction exceeded safety limit');
      return [];
    }
    
    return path;
  }
}

/**
 * AI Opponent Logic
 */
class AIOpponent {
  constructor(solver, difficulty = 'medium') {
    this.solver = solver;
    this.difficulty = difficulty;
    this.delay = this.getDelayForDifficulty(difficulty);
  }

  getDelayForDifficulty(difficulty) {
    switch (difficulty) {
      case 'easy': return 3000;    // 3 seconds
      case 'medium': return 2000;  // 2 seconds
      case 'hard': return 1000;    // 1 second
      default: return 2000;
    }
  }

  getNextMove(currentWord, targetWord, gameState) {
    if (!currentWord || !targetWord || currentWord === targetWord) {
      return null;
    }

    // First, check if we have a precomputed optimal path in game state
    if (gameState?.optimalPath) {
      const currentIndex = gameState.optimalPath.indexOf(currentWord);
      if (currentIndex >= 0 && currentIndex < gameState.optimalPath.length - 1) {
        return gameState.optimalPath[currentIndex + 1];
      }
    }

    // Fallback to path finding if no precomputed path
    const path = this.solver.findShortestPathBidirectional(currentWord, targetWord);
    if (path && path.length > 1) {
      return path[1]; // Next word in the path
    }

    // If no path found, try to get any valid move
    const neighbors = this.solver.getNeighbors(currentWord);
    if (neighbors.includes(targetWord)) {
      return targetWord;
    }

    // As a last resort, pick a random valid move
    return neighbors.length > 0 
      ? neighbors[Math.floor(Math.random() * neighbors.length)]
      : null;
  }

  // Get hint for player (next optimal word)
  getHint(currentWord, targetWord, gameState) {
    // First try to use the precomputed optimal path
    if (gameState?.optimalPath) {
      const currentIndex = gameState.optimalPath.indexOf(currentWord);
      if (currentIndex >= 0 && currentIndex < gameState.optimalPath.length - 1) {
        return gameState.optimalPath[currentIndex + 1];
      }
    }
    
    // Fallback to path finding if no precomputed path
    const path = this.solver.findShortestPathBidirectional(currentWord, targetWord);
    return path && path.length > 1 ? path[1] : null;
  }
}

function getSolverForLevel(level) {
  const set = wordsByLevel[level] || wordsByLevel.medium;
  return new WordLadderSolver(set);
}

function getAIOpponentForLevel(level) {
  return new AIOpponent(getSolverForLevel(level));
}

// API Routes

// Get a random word pair with a known path
function getRandomWordPair(wordSet, solver) {
  const words = Array.from(wordSet);
  const maxAttempts = 50;
  let attempts = 0;
  
  // First, try to find a pair with a path of length 3-5
  while (attempts < maxAttempts) {
    const start = words[Math.floor(Math.random() * words.length)];
    const possibleEnds = Array.from(wordSet).filter(w => 
      w !== start && w.length === start.length
    );
    
    // Try up to 10 random end words for each start word
    for (let i = 0; i < Math.min(10, possibleEnds.length); i++) {
      const end = possibleEnds[Math.floor(Math.random() * possibleEnds.length)];
      const path = solver.findShortestPathBidirectional(start, end);
      if (path && path.length >= 3 && path.length <= 6) {
        return { start, end, path };
      }
    }
    attempts++;
  }
  
  // Fallback to any valid path if no short path found
  for (let i = 0; i < words.length; i++) {
    for (let j = 0; j < words.length; j++) {
      if (i !== j && words[i].length === words[j].length) {
        const path = solver.findShortestPathBidirectional(words[i], words[j]);
        if (path) {
          return { 
            start: words[i], 
            end: words[j], 
            path 
          };
        }
      }
    }
  }
  
  return null;
}

// Initialize new game
app.post('/ladder/start', (req, res) => {
  try {
    const { startWord: userStart, endWord: userEnd, level = 'easy', difficulty = 'medium' } = req.body;
    const wordSet = wordsByLevel[level] || wordsByLevel.easy;
    const solver = new WordLadderSolver(wordSet);
    
    let startWord = userStart;
    let endWord = userEnd;
    let optimalPath = null;

    // If words are provided, validate them
    if (startWord && endWord) {
      startWord = startWord.toLowerCase();
      endWord = endWord.toLowerCase();
      
      if (!wordSet.has(startWord) || !wordSet.has(endWord)) {
        return res.status(400).json({ error: 'One or both words are not in the dictionary' });
      }
      if (startWord.length !== endWord.length) {
        return res.status(400).json({ error: 'Words must be the same length' });
      }
      if (startWord === endWord) {
        return res.status(400).json({ error: 'Start and end words must be different' });
      }
      
      // Find the optimal path for user-provided words
      optimalPath = solver.findShortestPathBidirectional(startWord, endWord);
      if (!optimalPath) {
        return res.status(400).json({ error: 'No valid path exists between these words' });
      }
    } else {
      // Get a random valid word pair with a known path
      const pair = getRandomWordPair(wordSet, solver);
      if (!pair) {
        console.error('Failed to find any valid word pair with a path');
        return res.status(500).json({ 
          error: 'Failed to generate a valid word ladder. Please try again.' 
        });
      }
      
      startWord = pair.start;
      endWord = pair.end;
      optimalPath = pair.path;
    }

    const gameId = Date.now().toString();
    const gameState = {
      id: gameId,
      startWord: startWord,
      endWord: endWord,
      optimalPath: optimalPath,
      optimalLength: optimalPath.length,
      level,
      playerPath: [startWord],
      aiPath: [startWord],
      playerCurrent: startWord,
      aiCurrent: startWord,
      difficulty,
      startTime: Date.now(),
      playerWon: false,
      aiWon: false,
      gameOver: false,
      playerOptimal: false
    };

    // Store game state
    gameStates.set(gameId, gameState);

    // Return game data to client
    res.json({
      gameId,
      startWord,
      endWord,
      difficulty,
      level,
      optimalPath,
      optimalLength: optimalPath.length
    });
  } catch (error) {
    console.error('Error in /ladder/start:', error);
    res.status(500).json({ 
      error: 'An error occurred while starting the game',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Validate player's next move
app.post('/ladder/next', (req, res) => {
  const { gameId, nextWord } = req.body;

  if (!gameId || !nextWord) {
    return res.status(400).json({ error: 'Game ID and next word are required' });
  }

  const gameState = gameStates.get(gameId);
  if (!gameState) {
    return res.status(404).json({ error: 'Game not found' });
  }

  if (gameState.gameOver) {
    return res.status(400).json({ error: 'Game is already over' });
  }

  const next = nextWord.toLowerCase();
  const current = gameState.playerCurrent;

  // Validate the move against the current level dictionary
  const set = wordsByLevel[gameState.level] || wordsByLevel.easy;
  const solver = getSolverForLevel(gameState.level);

  if (!set.has(next)) {
    return res.status(400).json({ 
      valid: false, 
      error: 'Word not in dictionary' 
    });
  }

  if (!solver.isOneLetterDifferent(current, next)) {
    return res.status(400).json({ 
      valid: false, 
      error: 'Word must differ by exactly one letter' 
    });
  }

  // Update player's path
  gameState.playerPath.push(next);
  gameState.playerCurrent = next;

  // Check if player won
  if (next === gameState.endWord) {
    gameState.playerWon = true;
    gameState.gameOver = true;
    gameState.endTime = Date.now();
    // Evaluate optimality
    gameState.playerOptimal = (gameState.playerPath.length === gameState.optimalLength);
  }

  res.json({
    valid: true,
    playerCurrent: next,
    playerWon: gameState.playerWon,
    gameOver: gameState.gameOver,
    playerPath: gameState.playerPath,
    playerOptimal: gameState.playerOptimal,
    optimalLength: gameState.optimalLength
  });
});

// Get AI's next move
app.post('/ladder/ai', (req, res) => {
  const { gameId } = req.body;
  if (!gameId) {
    return res.status(400).json({ error: 'Game ID is required' });
  }

  const gameState = gameStates.get(gameId);
  if (!gameState) {
    return res.status(404).json({ error: 'Game not found' });
  }
  if (gameState.gameOver) {
    return res.status(400).json({ error: 'Game is already over' });
  }

  const { playerCurrent, endWord } = gameState;
  const solver = getSolverForLevel(gameState.level);
  
  // First, try to use the precomputed optimal path from game state
  if (Array.isArray(gameState.optimalPath)) {
    const currentIndex = gameState.optimalPath.indexOf(playerCurrent);
    if (currentIndex !== -1 && currentIndex < gameState.optimalPath.length - 1) {
      const nextWord = gameState.optimalPath[currentIndex + 1];
      if (nextWord) {
        console.log(`Using precomputed path for hint: ${playerCurrent} -> ${nextWord} (target: ${endWord})`);
        return res.json({ hint: nextWord });
      }
    }
  }
  
  // Fall back to path finding if no precomputed path available
  console.log(`Finding path from ${playerCurrent} to ${endWord} for hint`);
  const path = solver.findShortestPathBidirectional(playerCurrent, endWord) || 
              solver.findShortestPath(playerCurrent, endWord);
  
  if (path && path.length > 1) {
    console.log(`Found path: ${path.join(' -> ')}`);
    return res.json({ hint: path[1] });
  }
  
  // As a last resort, try to find any valid move toward the target
  const neighbors = solver.getNeighbors(playerCurrent);
  if (neighbors.includes(endWord)) {
    return res.json({ hint: endWord });
  }
  
  // Try to find a neighbor that gets us closer to the target
  const getHammingDistance = (a, b) => {
    if (!a || !b || a.length !== b.length) return Infinity;
    let distance = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) distance++;
    }
    return distance;
  };
  
  let bestNeighbor = null;
  let minDistance = Infinity;
  
  for (const neighbor of neighbors) {
    const distance = getHammingDistance(neighbor, endWord);
    if (distance < minDistance) {
      minDistance = distance;
      bestNeighbor = neighbor;
    }
  }
  
  if (bestNeighbor) {
    console.log(`Using best neighbor for hint: ${bestNeighbor} (distance to target: ${minDistance})`);
    return res.json({ hint: bestNeighbor });
  }
  
  // If all else fails, return a random valid move
  if (neighbors.length > 0) {
    const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
    console.log(`Using random neighbor for hint: ${randomNeighbor}`);
    return res.json({ hint: randomNeighbor });
  }
  
  console.error(`No valid hint found from ${playerCurrent} to ${endWord}`);
  return res.status(400).json({ error: 'No hint available' });
});

// Solve shortest path for given words or current game
app.post('/ladder/solve', (req, res) => {
  try {
    console.log('AI Resolve request received:', req.body);
    const { gameId, startWord, endWord, level } = req.body || {};

    let start;
    let end;
    let lvl;
    let gameState = null;

    if (gameId) {
      console.log(`Looking up game state for ID: ${gameId}`);
      gameState = gameStates.get(gameId);
      if (!gameState) {
        console.error(`Game not found: ${gameId}`);
        return res.status(404).json({ error: 'Game not found' });
      }
      start = gameState.playerCurrent || gameState.startWord;
      end = gameState.endWord;
      lvl = gameState.level;
      console.log(`Solving from current position: ${start} -> ${end} (level: ${lvl})`);
    } else {
      if (!startWord || !endWord) {
        console.error('Missing startWord or endWord in request');
        return res.status(400).json({ error: 'startWord and endWord are required' });
      }
      start = String(startWord).toLowerCase().trim();
      end = String(endWord).toLowerCase().trim();
      lvl = (level || 'easy').toLowerCase();
      console.log(`Solving for custom words: ${start} -> ${end} (level: ${lvl})`);
    }

    // Validate words exist in dictionary
    const wordSet = wordsByLevel[lvl] || wordsByLevel.easy;
    if (!wordSet.has(start)) {
      console.error(`Start word not in dictionary: ${start}`);
      return res.status(400).json({ error: `"${start}" is not a valid word in the ${lvl} dictionary` });
    }
    if (!wordSet.has(end)) {
      console.error(`End word not in dictionary: ${end}`);
      return res.status(400).json({ error: `"${end}" is not a valid word in the ${lvl} dictionary` });
    }
    if (start === end) {
      return res.json({ 
        path: [start], 
        length: 0, 
        level: lvl,
        method: 'none',
        message: 'You\'re already at the target word!'
      });
    }

    const solver = getSolverForLevel(lvl);
    
    // Try to use precomputed optimal path if available
    if (gameState?.optimalPath) {
      const currentIndex = gameState.optimalPath.indexOf(start);
      if (currentIndex !== -1) {
        const optimalPath = gameState.optimalPath.slice(currentIndex);
        console.log(`Using precomputed optimal path (${optimalPath.length} steps)`);
        return res.json({
          path: optimalPath,
          length: optimalPath.length - 1, // Number of steps, not including start
          level: lvl,
          method: 'precomputed',
          isOptimal: true
        });
      }
    }
    
    // Try bidirectional BFS first
    console.log('Attempting to find path...');
    let path = solver.findShortestPathBidirectional(start, end);
    let method = 'bidirectional';
    
    // Fall back to regular BFS if needed
    if (!path || path.length === 0) {
      console.log('Bidirectional search failed, trying regular BFS...');
      path = solver.findShortestPath(start, end);
      method = 'regular';
    }
    
    if (!path || path.length === 0) {
      console.error(`No path found from ${start} to ${end} using ${method} search`);
      return res.status(400).json({ 
        error: `No valid path found from "${start}" to "${end}"`,
        suggestions: {
          similarStart: findSimilarWords(start, wordSet, 3),
          similarEnd: findSimilarWords(end, wordSet, 3)
        }
      });
    }
    
    console.log(`Found path (${path.length} steps) using ${method} search`);
    res.json({ 
      path,
      length: path.length - 1, // Number of steps, not including start
      level: lvl,
      method,
      isOptimal: method === 'precomputed' || (gameState?.optimalPath?.length === path.length)
    });
    
  } catch (error) {
    console.error('Error in /ladder/solve:', error);
    res.status(500).json({ 
      error: 'An error occurred while finding the solution',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Helper function to find similar words
function findSimilarWords(word, wordSet, count = 3) {
  const words = Array.from(wordSet);
  const scores = words
    .filter(w => w !== word && w.length === word.length)
    .map(w => ({
      word: w,
      score: w.split('').filter((c, i) => word[i] === c).length
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(item => item.word);
  
  return scores;
}

// Get game state
app.get('/ladder/game/:gameId', (req, res) => {
  const { gameId } = req.params;
  const gameState = gameStates.get(gameId);

  if (!gameState) {
    return res.status(404).json({ error: 'Game not found' });
  }

  res.json(gameState);
});

// Get random word pair for new game
app.get('/ladder/random', (req, res) => {
  const { level = 'easy' } = req.query;
  const set = wordsByLevel[level] || wordsByLevel.easy;
  const solver = getSolverForLevel(level);
  const wordArray = Array.from(set);
  const startWord = wordArray[Math.floor(Math.random() * wordArray.length)];
  
  // Find a word that has a valid path
  let endWord;
  let attempts = 0;
  const maxAttempts = 50;
  
  do {
    endWord = wordArray[Math.floor(Math.random() * wordArray.length)];
    attempts++;
    if (startWord === endWord) continue;
    let p = solver.findShortestPathBidirectional(startWord, endWord) || solver.findShortestPath(startWord, endWord);
    if (level === 'easy' && p && p.length < 4) {
      continue;
    }
    if (p) { break; }
  } while (attempts < maxAttempts);

  if (attempts >= maxAttempts) {
    return res.status(500).json({ error: 'Could not generate valid word pair' });
  }

  res.json({ startWord, endWord, level });
});

// Leaderboard APIs
app.get('/ladder/leaderboard', (req, res) => {
  const { level = 'easy' } = req.query;
  const board = leaderboards[level] || [];
  res.json({ level, leaderboard: board.slice(0, 20) });
});

app.post('/ladder/leaderboard', (req, res) => {
  const { gameId, playerName = 'Player' } = req.body;
  const gameState = gameStates.get(gameId);
  if (!gameState) {
    return res.status(404).json({ error: 'Game not found' });
  }
  if (!gameState.gameOver) {
    return res.status(400).json({ error: 'Game not finished' });
  }

  const level = gameState.level || 'easy';
  const durationMs = (gameState.endTime || Date.now()) - gameState.startTime;
  const score = Math.max(1, Math.floor((gameState.optimalLength || 1) * 1000 / (gameState.playerPath.length || 1)));

  leaderboards[level] = leaderboards[level] || [];
  leaderboards[level].push({
    playerName,
    score,
    steps: gameState.playerPath.length,
    optimal: gameState.optimalLength,
    durationMs,
    playerWon: !!gameState.playerWon,
    timestamp: Date.now()
  });

  // Sort by score desc, then duration asc
  leaderboards[level].sort((a, b) => b.score - a.score || a.durationMs - b.durationMs);
  // Keep top 50
  leaderboards[level] = leaderboards[level].slice(0, 50);

  res.json({ success: true, level, entryCount: leaderboards[level].length });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Dictionaries loaded:', {
    easy: wordsByLevel.easy.size,
    medium: wordsByLevel.medium.size,
    hard: wordsByLevel.hard.size
  });
});
