// Sets the theme before first paint (loaded blocking in <head>, so there is no flash).
// shortcut: no "follow the system" state is stored once the visitor clicks the toggle; clearing site data resets it.
(function () {
  var t = null;
  try { t = localStorage.getItem('arsenal.theme'); } catch (e) { /* storage blocked: fall through to the system setting */ }
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  window.__momentsManual = true; // app.js mounts the kit's moments once the catalogue words exist
})();
