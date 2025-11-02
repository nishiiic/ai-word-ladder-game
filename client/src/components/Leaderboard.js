import React, { useEffect, useState } from 'react';
import { fetchJson } from '../utils/api';

const Leaderboard = ({ level }) => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const { ok, data, error } = await fetchJson(`/ladder/leaderboard?level=${level}`);
      if (!ok) throw new Error(error || 'Failed to load leaderboard');
      setEntries((data && data.leaderboard) || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  return (
    <div className="game-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">Leaderboard — {level.charAt(0).toUpperCase() + level.slice(1)}</h3>
        <button className="btn-secondary" onClick={fetchLeaderboard}>Refresh</button>
      </div>
      {loading && <div className="text-sm text-gray-600">Loading...</div>}
      {error && <div className="text-sm text-pink-700">{error}</div>}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b border-yellow-200">
              <th className="py-2 pr-4">Rank</th>
              <th className="py-2 pr-4">Player</th>
              <th className="py-2 pr-4">Score</th>
              <th className="py-2 pr-4">Steps</th>
              <th className="py-2 pr-4">Optimal</th>
              <th className="py-2 pr-4">Time (s)</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 && (
              <tr>
                <td colSpan="6" className="py-3 text-gray-500">No entries yet — be the first!</td>
              </tr>
            )}
            {entries.map((e, idx) => (
              <tr key={idx} className="border-b border-yellow-100">
                <td className="py-2 pr-4">{idx + 1}</td>
                <td className="py-2 pr-4">{e.playerName}</td>
                <td className="py-2 pr-4 font-semibold">{e.score}</td>
                <td className="py-2 pr-4">{e.steps}</td>
                <td className="py-2 pr-4">{e.optimal}</td>
                <td className="py-2 pr-4">{Math.round((e.durationMs || 0) / 1000)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Leaderboard;

