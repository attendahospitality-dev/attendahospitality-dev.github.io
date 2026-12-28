// Runs before the page paints. The site follows the computer's light or dark setting unless the visitor chose one with the button;
// that choice is kept in this browser's local storage only and is never sent anywhere.
(function () {
  try { var t = localStorage.getItem('attenda-theme'); if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t) } catch (e) {}
  document.documentElement.classList.add('js')
})()
