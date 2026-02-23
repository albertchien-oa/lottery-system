/**
 * js/storage.js
 * Handles all localStorage read/write operations.
 * Keys are versioned to avoid collisions with other projects.
 */

const Storage = (() => {
  const KEYS = {
    PARTICIPANTS: 'elottery_v1_participants',
    WINNERS:      'elottery_v1_winners',
  };

  const safeGet = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  return {
    getParticipants: ()     => safeGet(KEYS.PARTICIPANTS, []),
    saveParticipants: (arr) => localStorage.setItem(KEYS.PARTICIPANTS, JSON.stringify(arr)),

    getWinners: ()     => safeGet(KEYS.WINNERS, []),
    saveWinners: (arr) => localStorage.setItem(KEYS.WINNERS, JSON.stringify(arr)),

    clearAll: () => {
      localStorage.removeItem(KEYS.PARTICIPANTS);
      localStorage.removeItem(KEYS.WINNERS);
    },
  };
})();
