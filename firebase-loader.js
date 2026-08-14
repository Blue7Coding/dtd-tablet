// ============================================================================
//  FIREBASE LOADER
//  Loads the Firebase compat SDK ONLY when USE_FIREBASE === true.
//  Keeps LOCAL DEMO MODE fully offline (no external scripts, no CSP/network hit)
//  until you actually go live.
//
//  Load order in each HTML page:  firebase-config.js → firebase-loader.js → sync.js
//  We use document.write so the SDK <script> tags execute synchronously and
//  `firebase` is defined before sync.js runs. On real hosting (Firebase Hosting,
//  GitHub Pages, Netlify, etc.) the gstatic.com scripts load normally.
// ============================================================================
(function () {
  if (window.USE_FIREBASE === true) {
    var v = "10.12.2";
    var base = "https://www.gstatic.com/firebasejs/" + v + "/";
    document.write('<script src="' + base + 'firebase-app-compat.js"><\/script>');
    document.write('<script src="' + base + 'firebase-database-compat.js"><\/script>');
  }
})();
