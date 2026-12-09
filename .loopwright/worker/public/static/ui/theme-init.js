/* Runs before the stylesheet paints so a chosen theme never flashes the wrong colours. */
try { var t = localStorage.getItem('loopwright_theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch (e) {}

/* Choose a low-cost first paint before expensive effects are created. */
try {
  var lwMode = localStorage.getItem('loopwright_power');
  var lwPerf = JSON.parse(localStorage.getItem('loopwright_perf') || 'null');
  var lwWeak = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (lwMode === 'lite' || lwWeak || (lwPerf?.lite && lwPerf.until > Date.now())) document.documentElement.classList.add('lite');
} catch (e) {}
