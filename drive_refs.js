// Reference database loader.
// Fetches references.json (the canonical database committed to the repo) and
// exposes it on window.DRIVE_REFS / window.DRIVE_SYNC for the app.
//
// The map app waits on window.__refsReady before its first render, so the
// references are always present by the time nodes are drawn.

(function(){
  window.__refsReady = (async function(){
    try {
      const res = await fetch('references.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const db = await res.json();
      const nodes = db.nodes || {};
      const m = db.meta || {};
      window.DRIVE_REFS = nodes;
      window.DRIVE_SYNC = {
        lastSyncedAt: m.lastSyncedAt,
        intervalDays: m.intervalDays || 3,
        scheduleAnchor: m.scheduleAnchor,
        scheduleLabel: m.scheduleLabel,
        folderUrl: m.folderUrl,
        totalFiles: (m.totalFiles != null)
          ? m.totalFiles
          : Object.values(nodes).reduce((a, arr) => a + arr.length, 0),
        totalNodes: (m.totalNodes != null) ? m.totalNodes : Object.keys(nodes).length,
      };
    } catch (e) {
      console.warn('[references] could not load references.json —', e.message);
      window.DRIVE_REFS = window.DRIVE_REFS || {};
      window.DRIVE_SYNC = window.DRIVE_SYNC || { intervalDays: 3 };
    }
  })();
})();
