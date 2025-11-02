import React from 'react';
import { motion } from 'framer-motion';

const WordLadderPath = ({ path, current, isPlayer, lastMove, aiThinking }) => {
  const getStepClass = (word, index) => {
    let baseClass = isPlayer ? 'word-ladder-step' : 'word-ladder-step ai';
    
    if (word === current) {
      baseClass += ' current';
    } else if (index < path.indexOf(current)) {
      baseClass += ' completed';
    }
    
    return baseClass;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  // highlight variants removed (palette only)

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-wrap gap-2 min-h-[60px] items-center justify-center"
    >
      {path.map((word, index) => (
        <motion.div
          key={`${word}-${index}`}
          variants={itemVariants}
          animate={word === lastMove ? "highlight" : ""}
          className={getStepClass(word, index)}
        >
          {word}
        </motion.div>
      ))}
      
      {/* AI Thinking Indicator */}
      {aiThinking && !isPlayer && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="word-ladder-step ai"
        >
          <motion.span
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            ...
          </motion.span>
        </motion.div>
      )}
      
      {/* Empty state */}
      {path.length === 0 && (
        <div className="text-gray-400 italic">
          {isPlayer ? 'Your path will appear here' : 'AI path will appear here'}
        </div>
      )}
    </motion.div>
  );
};

export default WordLadderPath;

