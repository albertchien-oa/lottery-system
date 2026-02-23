/**
 * js/app.js
 * Main application controller.
 * Wires together Storage ↔ Lottery ↔ UI and owns all event listeners.
 */

(() => {
  'use strict';

  /* ── State ─────────────────────────────────────────────────────── */
  let participants = [];   // current pool (strings)
  let winners      = [];   // winner records { id, name, prize, time }

  /* ── Persistence helpers ────────────────────────────────────────── */
  const persist = () => {
    Storage.saveParticipants(participants);
    Storage.saveWinners(winners);
  };

  const refresh = () => {
    UI.updateStats(participants.length, winners.length);
    UI.renderWinners(winners, handleVoid);
  };

  /* ── Confetti ───────────────────────────────────────────────────── */
  const CONFETTI_COLORS = [
    '#ffa300', '#ffbe4d', '#ffe0a0',   // brand orange
    '#ff5859', '#ff8a8b',               // brand coral
    '#00c4b3', '#66ddd5',               // brand teal
    '#ffffff',                          // white
  ];

  const fireConfetti = () => {
    // Immediate burst
    confetti({
      particleCount: 90,
      spread: 130,
      origin: { y: 0.58 },
      colors: CONFETTI_COLORS,
    });

    // Sustained side streams for 4 s
    const end = Date.now() + 4000;
    const frame = () => {
      if (Date.now() > end) return;
      confetti({ particleCount: 5, angle:  62, spread: 52,
                 origin: { x: 0, y: 0.75 }, colors: CONFETTI_COLORS });
      confetti({ particleCount: 5, angle: 118, spread: 52,
                 origin: { x: 1, y: 0.75 }, colors: CONFETTI_COLORS });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  /* ── Void Handler ───────────────────────────────────────────────── */
  const handleVoid = (winnerId) => {
    const w = winners.find(x => x.id === winnerId);
    if (!w) return;

    winners      = winners.filter(x => x.id !== winnerId);
    participants = [...participants, w.name];   // return to pool

    persist();
    refresh();
  };

  /* ── File Import ────────────────────────────────────────────────── */
  const processFile = async (file) => {
    if (!file) return;

    const ext  = file.name.split('.').pop().toLowerCase();
    const text = await file.text();
    let rawNames = [];

    if (ext === 'csv') {
      // PapaParse handles quoted fields, BOM, various line endings
      const result = Papa.parse(text, { skipEmptyLines: true });
      rawNames = result.data
        .map(row => String(row[0] ?? '').trim())
        .filter(Boolean);
    } else {
      // Plain text: one name per line
      rawNames = text.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean);
    }

    const { merged, added, skipped } = Lottery.mergeNames(participants, rawNames);
    participants = merged;
    persist();
    refresh();

    const msg = skipped > 0
      ? `已載入 ${added} 人（略過 ${skipped} 筆重複），名單共 ${participants.length} 人`
      : `成功載入 ${added} 人，名單共 ${participants.length} 人`;
    UI.setImportStatus(msg, skipped > 0 ? 'warn' : 'ok');
  };

  /* ── Draw ───────────────────────────────────────────────────────── */
  const handleDraw = () => {
    if (participants.length === 0) {
      alert('❌ 名單為空！請先匯入參加者名單。');
      return;
    }

    const prizeName  = (document.getElementById('prize-name').value.trim() || '獎項');
    const prizeCount = Math.max(1, parseInt(document.getElementById('prize-count').value, 10) || 1);

    if (participants.length < prizeCount) {
      const ok = confirm(
        `⚠️ 剩餘人數（${participants.length} 人）少於設定人數（${prizeCount} 人）。\n` +
        `將抽出全部剩餘者，確定繼續？`
      );
      if (!ok) return;
    }

    UI.startRolling(prizeName, participants, 3000, () => {
      /* ─ This callback runs after the 3-second animation ─ */
      const { drawn, remaining } = Lottery.draw(participants, prizeCount);
      participants = remaining;

      const now = new Date().toLocaleString('zh-TW', { hour12: false });
      const ts  = Date.now();
      const newRecords = drawn.map((name, i) => ({
        id:    `${ts}_${i}`,
        name,
        prize: prizeName,
        time:  now,
      }));

      winners = [...winners, ...newRecords];
      persist();
      refresh();

      UI.showResults(prizeName, drawn);
      fireConfetti();
    });
  };

  /* ── Export CSV ─────────────────────────────────────────────────── */
  const handleExport = () => {
    if (winners.length === 0) {
      alert('尚無中獎紀錄可匯出。');
      return;
    }

    const rows = [
      ['序號', '獎項', '姓名', '抽出時間'],
      ...winners.map((w, i) => [i + 1, w.prize, w.name, w.time]),
    ];

    const csv = rows
      .map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const dateStr = new Date()
      .toLocaleDateString('zh-TW')
      .replace(/\//g, '');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), {
      href:     url,
      download: `尾牙中獎名單_${dateStr}.csv`,
    });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /* ── Event Bindings ─────────────────────────────────────────────── */

  // File input (click)
  const fileInput  = document.getElementById('file-input');
  const uploadZone = document.getElementById('upload-zone');

  fileInput.addEventListener('change', (e) => {
    processFile(e.target.files[0]);
    e.target.value = '';   // allow re-importing the same file
  });

  // Drag & Drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });
  uploadZone.addEventListener('dragleave',  () => uploadZone.classList.remove('drag-over'));
  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  });

  // Draw
  document.getElementById('draw-btn').addEventListener('click', handleDraw);

  // Export
  document.getElementById('export-btn').addEventListener('click', handleExport);

  // Clear all
  document.getElementById('clear-btn').addEventListener('click', () => {
    if (!confirm('⚠️ 確定要清除所有名單與中獎紀錄？\n此動作無法復原！')) return;
    Storage.clearAll();
    participants = [];
    winners      = [];
    refresh();
    UI.showIdle();
    UI.setImportStatus('已清除所有資料');
  });

  /* ── Boot ───────────────────────────────────────────────────────── */
  participants = Storage.getParticipants();
  winners      = Storage.getWinners();
  refresh();
  UI.showIdle();

  if (participants.length > 0) {
    UI.setImportStatus(
      `已從快取還原 ${participants.length} 人的名單`,
      'ok'
    );
  }
})();
