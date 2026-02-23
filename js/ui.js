/**
 * js/ui.js
 * All DOM manipulation, animation, and rendering logic.
 * Exposes a single `UI` object consumed by app.js.
 */

const UI = (() => {
  /* ── DOM References ─────────────────────────────────────────── */
  const get = (id) => document.getElementById(id);

  const el = {
    remainingCount: get('remaining-count'),
    winnerCount:    get('winner-count'),
    importStatus:   get('import-status'),

    idleState:    get('idle-state'),
    rollingState: get('rolling-state'),
    rollingPrize: get('rolling-prize'),
    rollingName:  get('rolling-name'),

    resultState: get('result-state'),
    resultPrize: get('result-prize'),
    resultNames: get('result-names'),

    winnersList: get('winners-list'),
    winnersMeta: get('winners-meta'),
    drawBtn:     get('draw-btn'),
  };

  /* ── Private Helpers ────────────────────────────────────────── */
  let rollingTimer  = null;
  let bumpTimers    = {};

  // Show exactly one display state
  const showState = (activeId) => {
    el.idleState.classList.toggle   ('hidden', activeId !== 'idle-state');
    el.rollingState.classList.toggle('hidden', activeId !== 'rolling-state');
    el.resultState.classList.toggle ('hidden', activeId !== 'result-state');
  };

  // Briefly scale a stat value for feedback
  const bump = (domEl, key) => {
    domEl.classList.add('bump');
    clearTimeout(bumpTimers[key]);
    bumpTimers[key] = setTimeout(() => domEl.classList.remove('bump'), 280);
  };

  /* ── Public API ─────────────────────────────────────────────── */
  return {

    /* Stats bar */
    updateStats(remaining, total) {
      el.remainingCount.textContent = remaining;
      el.winnerCount.textContent    = total;
      bump(el.remainingCount, 'rem');
      bump(el.winnerCount,    'win');
    },

    /* Import status message */
    setImportStatus(text, type = '') {
      el.importStatus.textContent = text;
      el.importStatus.className   = 'import-status' + (type ? ` ${type}` : '');
    },

    /* Show idle screen */
    showIdle() { showState('idle-state'); },

    /**
     * Run the slot-machine rolling animation.
     * Speed eases from fast (45 ms) → slow (280 ms) over `duration` ms.
     * Calls `onDone()` when the animation ends.
     */
    startRolling(prizeName, participants, duration, onDone) {
      if (rollingTimer) clearTimeout(rollingTimer);

      el.rollingPrize.textContent = `[ ${prizeName} ]`;
      showState('rolling-state');
      el.drawBtn.disabled = true;

      const start = Date.now();

      const tick = () => {
        const elapsed  = Date.now() - start;
        if (elapsed >= duration) { onDone(); return; }

        // Random name from pool
        el.rollingName.textContent =
          participants[Math.floor(Math.random() * participants.length)];

        // Ease-out: 45 ms → 280 ms
        const t     = elapsed / duration;          // 0 → 1
        const delay = 45 + Math.pow(t, 1.85) * 235;
        rollingTimer = setTimeout(tick, delay);
      };

      tick();
    },

    /**
     * Show the winner result screen with staggered chip animations.
     */
    showResults(prizeName, winners) {
      el.resultPrize.textContent = `[ ${prizeName} ]`;
      el.resultNames.innerHTML   = '';

      winners.forEach((name, i) => {
        const chip = document.createElement('div');
        chip.className            = 'result-chip';
        chip.textContent          = name;
        chip.style.animationDelay = `${i * 0.13}s`;
        el.resultNames.appendChild(chip);
      });

      showState('result-state');
      el.drawBtn.disabled = false;
    },

    /**
     * Render the full winners list, grouped by prize name.
     * `onVoidClick(winnerId)` is called when "不在場作廢" is pressed.
     */
    renderWinners(winners, onVoidClick) {
      el.winnersMeta.textContent = `共 ${winners.length} 位得獎者`;

      if (winners.length === 0) {
        el.winnersList.innerHTML =
          '<div class="empty-placeholder">尚無中獎紀錄</div>';
        return;
      }

      // Group by prize
      const groups = {};
      for (const w of winners) {
        if (!groups[w.prize]) groups[w.prize] = [];
        groups[w.prize].push(w);
      }

      el.winnersList.innerHTML = '';

      Object.entries(groups).forEach(([prize, list]) => {
        const group = document.createElement('div');
        group.className = 'winner-group';

        const label = document.createElement('div');
        label.className   = 'winner-group-label';
        label.textContent = `✦  ${prize}`;
        group.appendChild(label);

        list.forEach((w) => {
          const item = document.createElement('div');
          item.className = 'winner-item';
          // Sanitise name for innerHTML (prevent XSS)
          const safeName  = w.name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const safePrize = w.prize.replace(/</g, '&lt;').replace(/>/g, '&gt;');
          item.innerHTML = `
            <span class="winner-badge">${safePrize}</span>
            <span class="winner-name">${safeName}</span>
            <span class="winner-time">${w.time}</span>
            <button class="btn-void" data-id="${w.id}">不在場作廢</button>
          `;
          item.querySelector('.btn-void').addEventListener('click', () => {
            if (confirm(`確定將「${w.name}」的【${w.prize}】資格作廢，並退回名單池進行遞補重抽？`)) {
              onVoidClick(w.id);
            }
          });
          group.appendChild(item);
        });

        el.winnersList.appendChild(group);
      });
    },

    enableDraw()  { el.drawBtn.disabled = false; },
    disableDraw() { el.drawBtn.disabled = true;  },
  };
})();
