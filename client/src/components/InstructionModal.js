import React from 'react';
import { motion } from 'framer-motion';

const InstructionModal = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl shadow-xl border border-pink-200 max-w-2xl w-full p-6"
      >
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-900">How to Play</h3>
          <button onClick={onClose} className="btn-secondary">Close</button>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-pink-50 border border-pink-200">
            <h4 className="font-semibold text-pink-800 mb-2">Goal</h4>
            <p className="text-pink-900 text-sm">Transform the start word into the end word by changing exactly one letter at a time. Each intermediate word must be valid.</p>
          </div>

          <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
            <h4 className="font-semibold text-yellow-800 mb-2">Example</h4>
            <div className="font-mono text-gray-900">cat → cot → dot → dog</div>
            <p className="text-yellow-900 text-sm mt-1">Each step changes one letter and remains a valid word.</p>
          </div>

          <ul className="list-disc pl-5 space-y-2 text-sm text-gray-700">
            <li>Choose a level: Easy (3 letters), Medium (4 letters), or Hard (5 letters).</li>
            <li>Race against the AI opponent. The AI uses optimal pathfinding.</li>
            <li>Use hints if you get stuck. Hints show a valid next word.</li>
            <li>Your score is based on efficiency and time. Leaderboards are per level.</li>
          </ul>
        </div>

        <div className="mt-6 text-right">
          <button onClick={onClose} className="btn-primary">Got it!</button>
        </div>
      </motion.div>
    </div>
  );
};

export default InstructionModal;



