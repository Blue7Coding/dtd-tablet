// ============================================================================
//  FIREBASE CONFIG  —  Project: doortodarts
// ----------------------------------------------------------------------------
//  Values below are from your Firebase console.
//
//  ⚠ ONE THING LEFT: databaseURL. It only appears after you create the
//  Realtime Database. Steps:
//    Firebase console → Build → Realtime Database → Create Database
//    → pick location → Start in TEST MODE → Enable.
//  When you pick the US (default) location the URL is the one below already.
//  If Firebase gives you a DIFFERENT url on the DB page (e.g. ...-rtdb.<region>.
//  firebasedatabase.app), paste THAT here instead.
// ============================================================================

window.FIREBASE_CONFIG = {
  apiKey:            "AIzaSyBn3ITz-hW6WKP6apCjOKbBvZetu1vbqa4",
  authDomain:        "doortodarts.firebaseapp.com",
  databaseURL:       "https://doortodarts-default-rtdb.firebaseio.com",
  projectId:         "doortodarts",
  storageBucket:     "doortodarts.firebasestorage.app",
  messagingSenderId: "90369647623",
  appId:             "1:90369647623:web:33dcdcf7fa63d4de9376a2",
  measurementId:     "G-LJ4613RQB0",
};

// Flip to true AFTER you've created the Realtime Database (above) and
// deployed to GitHub Pages. Leave false to keep testing locally.
window.USE_FIREBASE = true;
