'use strict';

// Vortex 2.12.0: the cache notification may precede FlagService.init().
// Re-read through the preload bridge, then replay the unmodified current
// snapshot in this renderer only. No network, disk, or settings changes.
function init(context) {
  context.once(() => {
    const { log } = require('vortex-api');
    const note = msg => log('info', '[BrowseFix] ' + msg);
    if (context.api.store.getState().app?.appVersion !== '2.12.0') {
      note('inactive: requires 2.12.0');
      return;
    }
    const ipc = require('electron').ipcRenderer;
    const bridge = window.api?.featureFlags;
    if (typeof bridge?.onSynchronize !== 'function' ||
        typeof ipc?.emit !== 'function' || typeof ipc?.listenerCount !== 'function') {
      note('inactive: incompatible host');
      return;
    }
    const selector = '#tablist-browse-sections-mods';
    const populated = () => !!document.querySelector(selector + ' .nxm-tab-button-count');
    const delays = [350, 600, 1000, 1800, 3000, 5000, 8000, 12000, 15000];
    let timer, cancel, disposed = false, busy = false, last = 0;
    function check(n) {
      if (disposed) return;
      if (populated()) { note('already populated'); return; }
      busy = true;
      let off, timeout, finished = false;
      const release = () => {
        finished = true;
        busy = false;
        clearTimeout(timeout);
        cancel = undefined;
        if (typeof off === 'function') off();
      };
      cancel = release;
      const receive = flags => {
        if (finished || disposed) return;
        release();
        if (populated()) return;
        if (!Array.isArray(flags) || !flags.length) {
          if (n + 1 < delays.length) timer = setTimeout(() => check(n + 1), delays[n + 1]);
          else note('no current flags; click Mods to retry');
          return;
        }
        if (!flags.every(f => typeof f?.name === 'string') ||
            !flags.some(f => f.name === 'laz-vortex-browse-mods' && f.enabled !== false)) {
          note('browse not supplied by host');
          return;
        }
        try {
          if (ipc.listenerCount('flags:synchronize') < 1) return;
          ipc.emit('flags:synchronize', {}, flags);
          note('current snapshot replayed');
        } catch { note('host replay unavailable'); }
      };
      try {
        timeout = setTimeout(() => receive(null), 1500);
        off = bridge.onSynchronize(flags => {
          // Let any simultaneous native push finish first.
          if (!finished) queueMicrotask(() => receive(flags));
        });
      } catch { release(); note('host read unavailable'); }
    }
    function retry(event) {
      if (!event.target?.closest?.(selector) || busy || disposed || populated() ||
          Date.now() - last < 3000) return;
      last = Date.now();
      clearTimeout(timer);
      timer = setTimeout(() => check(0), 220);
    }
    document.addEventListener('click', retry, true);
    window.addEventListener('beforeunload', () => {
      disposed = true;
      clearTimeout(timer);
      cancel?.();
      document.removeEventListener('click', retry, true);
    }, {once: true});
    timer = setTimeout(() => check(0), delays[0]);
  });
  return true;
}
module.exports = { default: init };
