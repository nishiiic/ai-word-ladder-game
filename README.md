# AI Word Ladder Game (with Levels, Leaderboards, and dwyl/english-words)

A complete web-based Word Ladder Game featuring React frontend and Node.js backend with AI opponent using advanced Data Structures & Algorithms.

## 🎮 Game Features

- **Human vs AI Racing**: Race against an AI opponent to reach the target word first
- **Advanced Algorithms**: Uses BFS and Bidirectional BFS for optimal path finding
- **AI Difficulty Modes**: Easy (3s), Medium (2s), Hard (1s) response times
- **Real-time Progress**: Live tracking of both player and AI progress
- **Hint System**: Get AI-generated hints for your next move
- **Performance Analytics**: Efficiency metrics and optimal path comparison
- **Responsive Design**: Works on desktop and mobile devices
- **Smooth Animations**: Framer Motion animations for enhanced UX

## 🏗️ Architecture

### Frontend (React)
- **Framework**: React 18 with functional components and hooks
- **Styling**: Tailwind CSS with custom animations and strict palette (#FFFACD, #FAFAD2, #FFFFE0, #FFC0CB, #FFB6C1, #FF69B4, #DDA0DD)
- **Animations**: Framer Motion for smooth transitions
- **State Management**: React useState and useEffect hooks
- **HTTP Client**: Fetch API for backend communication

### Backend (Node.js/Express)
- **Framework**: Express.js with CORS support
- **Algorithms**: 
  - BFS (Breadth-First Search) for shortest path finding
  - Bidirectional BFS for optimized performance
- **AI Logic**: Optimal path finding with difficulty-based delays
- **Data Storage**: In-memory game state (production-ready for Redis/DB)
- **Leaderboards**: Per-level in-memory leaderboards (easy/medium/hard)
- **Dataset**: dwyl/english-words filtered into 3/4/5-letter lists

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone and navigate to the project:**
   ```bash
   cd ai-word-ladder-game
   ```

2. **Install all dependencies:**
   ```bash
   npm run install-all
   ```

3. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend React app on `http://localhost:3000`

### Alternative Manual Setup

If you prefer to set up manually:

1. **Install root dependencies:**
   ```bash
   npm install
   ```

2. **Install server dependencies:**
   ```bash
   cd server
   npm install
   cd ..
   ```

3. **Install client dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Start servers separately:**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev

   # Terminal 2 - Frontend  
   cd client
   npm start
   ```

## 🎯 How to Play

1. **Setup Game**: Select level and difficulty; start/end words are chosen automatically
2. **Make Moves**: Change exactly one letter to create a valid existing word
3. **Race AI**: Try to reach the target word before the AI does
4. **Use Hints**: Get AI-generated suggestions for your next move
5. **Win**: Reach the target word first to win!

### Example Game
```
Start: cat → End: dog
Player: cat → cot → dot → dog (4 steps)
AI: cat → bat → bag → bog → dog (5 steps)
Result: Player wins! 🎉
```

## 🔧 API Endpoints

### Game Management
- `POST /ladder/start` - Initialize new game
- `GET /ladder/random?level=easy|medium|hard` - Get random word pair for level
- `GET /ladder/game/:gameId` - Get game state

### Gameplay
- `POST /ladder/next` - Validate player's move
- `POST /ladder/ai` - Get AI's next move
- `POST /ladder/hint` - Get hint for player

### Leaderboards
- `GET /ladder/leaderboard?level=easy|medium|hard` - Get leaderboard
- `POST /ladder/leaderboard` - Submit score `{ gameId, playerName }`

### System
- `GET /health` - Health check

## 🧠 Algorithm Details

### BFS Implementation
```javascript
// Standard BFS for shortest path
findShortestPath(start, end) {
  // Uses queue and visited set
  // Returns shortest path or null
}
```

### Bidirectional BFS
```javascript
// Optimized bidirectional search
findShortestPathBidirectional(start, end) {
  // Expands from both start and end
  // Finds intersection for optimal path
}
```

### AI Opponent Logic
- Always takes the optimal next step
- Difficulty-based response delays
- Uses same algorithms as path finding

## 📁 Project Structure

```
ai-word-ladder-game/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── GameSetup.js
│   │   │   ├── GameBoard.js
│   │   │   ├── GameOver.js
│   │   │   ├── Leaderboard.js
│   │   │   ├── InstructionModal.js
│   │   │   ├── WordLadderPath.js
│   │   │   ├── GameControls.js
│   │   │   ├── GameStats.js
│   │   │   ├── AIPlayer.js
│   │   │   └── Header.js
│   │   ├── App.js          # Main app component
│   │   ├── index.js        # React entry point
│   │   └── index.css       # Tailwind styles
│   ├── public/
│   └── package.json
├── server/                 # Node.js backend
│   ├── data/
│   │   ├── words-3.json    # 3-letter words (easy)
│   │   ├── words-4.json    # 4-letter words (medium)
│   │   └── words-5.json    # 5-letter words (hard)
│   ├── index.js           # Express server
│   └── package.json
├── package.json           # Root package.json
└── README.md
```

## 🎨 UI Components

### GameSetup
- Word input forms
- Difficulty selection
- Random word generator
- Game rules and examples

### GameBoard
- Real-time word ladder display
- Player and AI progress tracking
- Move validation and submission
- Hint system integration

### GameOver
- Win/loss/tie detection
- Performance analytics
- Path comparison
- New game options

## 🔧 Configuration

### Environment Variables
Create `.env` file in server directory:
```env
PORT=5000
NODE_ENV=development
```

### Tailwind Configuration
Custom animations and components in `client/tailwind.config.js`:
- Bounce animations
- Fade transitions
- Highlight effects
- Responsive breakpoints

## 🚀 Production Deployment

### Build for Production
```bash
# Build React app
cd client
npm run build

# Start production server
cd ../server
npm start
```

### Environment Setup
- Set `NODE_ENV=production`
- Configure database for game state persistence
- Set up Redis for session management
- Configure CORS for production domain

## 🧪 Testing

### Manual Testing
1. Start both servers
2. Open `http://localhost:3000`
3. Test different word combinations
4. Try all difficulty levels
5. Test hint system
6. Verify responsive design

### API Testing
```bash
# Test game start
curl -X POST http://localhost:5000/ladder/start \
  -H "Content-Type: application/json" \
  -d '{"startWord":"cat","endWord":"dog","difficulty":"medium"}'

# Test move validation
curl -X POST http://localhost:5000/ladder/next \
  -H "Content-Type: application/json" \
  -d '{"gameId":"123","nextWord":"cot"}'
```

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Kill process on port 5000
   lsof -ti:5000 | xargs kill -9
   ```

2. **CORS errors**
   - Ensure backend is running on port 5000
   - Check proxy configuration in client/package.json

3. **Word not found**
   - Check if word exists in words.json
   - Ensure proper case (lowercase)

4. **AI not responding**
   - Check server logs for errors
   - Verify game state persistence

## 📈 Performance Features

- **Bidirectional BFS**: Faster path finding for large word sets
- **Efficient Data Structures**: Set-based word lookup O(1)
- **Memory Management**: Automatic cleanup of completed games
- **Optimized Rendering**: React.memo for performance
- **Lazy Loading**: Component-based code splitting

## 🎓 Educational Value

This project demonstrates:
- **Graph Algorithms**: BFS implementation
- **Data Structures**: Sets, Queues, Maps
- **AI Concepts**: Optimal path finding
- **Web Development**: Full-stack React/Node.js
- **Game Development**: Real-time multiplayer logic
- **UI/UX Design**: Responsive animations

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details

## 🎉 Acknowledgments

- Word dictionary sourced from common English words
- Algorithm inspiration from competitive programming
- UI design inspired by modern game interfaces
- React patterns from official documentation

---

**Happy Word Ladder Gaming! 🎮✨**
