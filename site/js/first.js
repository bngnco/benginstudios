// Runs before the first paint: marks the page as scripted and decides whether the opening plays.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    if (root.classList.contains('p-home') && !location.hash && !sessionStorage.getItem('opening') && !matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('opening');
    sessionStorage.setItem('opening', '1');
  } catch (e) { /* storage may be closed: then there is simply no opening */ }
})();
