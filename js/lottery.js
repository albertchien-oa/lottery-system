/**
 * js/lottery.js
 * Pure lottery logic — no DOM, no side-effects.
 */

const Lottery = (() => {
  return {
    /**
     * Randomly draw `count` names from `participants`.
     * @returns {{ drawn: string[], remaining: string[] }}
     */
    draw(participants, count) {
      const pool = [...participants];
      const drawn = [];
      const n = Math.min(count, pool.length);

      for (let i = 0; i < n; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        drawn.push(pool.splice(idx, 1)[0]);
      }

      return { drawn, remaining: pool };
    },

    /**
     * Parse a raw text string (newline-separated or simple CSV)
     * into a deduplicated array of trimmed names.
     */
    parseText(text) {
      const lines = text.split(/[\r\n]+/);
      const seen  = new Set();
      const names = [];

      for (const line of lines) {
        // For CSVs, take first column; strip surrounding quotes
        const name = line.split(',')[0].trim().replace(/^"+|"+$/g, '');
        if (!name) continue;
        if (seen.has(name)) continue;
        seen.add(name);
        names.push(name);
      }
      return names;
    },

    /**
     * Merge `incoming` names into `existing`, skipping duplicates.
     * @returns {{ merged: string[], added: number, skipped: number }}
     */
    mergeNames(existing, incoming) {
      const seen   = new Set(existing);
      const merged = [...existing];
      let added = 0, skipped = 0;

      for (const name of incoming) {
        if (seen.has(name)) {
          skipped++;
        } else {
          seen.add(name);
          merged.push(name);
          added++;
        }
      }
      return { merged, added, skipped };
    },
  };
})();
