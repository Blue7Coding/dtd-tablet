// ============================================================================
//  SYNC LAYER  —  one interface, two backends
//  - LOCAL DEMO MODE: syncs across tabs/windows on ONE machine (BroadcastChannel
//    + localStorage). Great for testing all screens right now.
//  - FIREBASE MODE: syncs across REAL tablets over the internet, in real time.
//
//  The rest of the app only ever calls: Sync.ready(cb), Sync.onLanes(cb),
//  Sync.setLane(id, data), Sync.getLanes(). It never touches Firebase directly.
// ============================================================================

(function () {
  const USE_FB = window.USE_FIREBASE === true;
  const STORAGE_KEY = "dartLoungeLanes";

  // ---- shared default lane shape -------------------------------------------
  // status: "locked" | "unlocked"
  // phase (when locked): "notice" (first 5 min: go to front desk) | "menu" (after: food slideshow)
  // endsAt: epoch ms the current unlocked session ends (null when locked)
  // lockedAt: epoch ms the lane was locked (drives the 5-min notice window)
  function defaultLane(id) {
    return {
      id,
      name: "Lane " + id,
      status: "locked",
      phase: "notice",
      endsAt: null,
      lockedAt: Date.now(),
      party: "",        // optional party/guest name shown on the lane
    };
  }

  let lanes = {};       // { [id]: laneObj }
  let listeners = [];
  let readyCbs = [];
  let isReady = false;

  function emit() { listeners.forEach((cb) => cb(lanes)); }
  function fireReady() { isReady = true; readyCbs.forEach((cb) => cb()); readyCbs = []; }

  // =====================================================================
  //  FIREBASE BACKEND
  // =====================================================================
  function initFirebase() {
    // Firebase compat SDK is loaded via <script> tags in the HTML.
    firebase.initializeApp(window.FIREBASE_CONFIG);
    const db = firebase.database();
    const ref = db.ref("lanes");

    ref.on("value", (snap) => {
      lanes = snap.val() || {};
      // Seed with default lanes if the DB is empty on first run.
      if (Object.keys(lanes).length === 0) {
        const seed = {};
        for (let i = 1; i <= 4; i++) seed[i] = defaultLane(i);
        ref.set(seed);
        return; // the .set triggers another "value" event
      }
      emit();
      if (!isReady) fireReady();
    });

    window.__laneWrite = (id, data) => db.ref("lanes/" + id).set(data);
    window.__laneRemove = (id) => db.ref("lanes/" + id).remove();
  }

  // =====================================================================
  //  LOCAL DEMO BACKEND
  // =====================================================================
  function initLocal() {
    const chan = ("BroadcastChannel" in window) ? new BroadcastChannel("dart_lounge") : null;

    function load() {
      try { lanes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
      catch (e) { lanes = {}; }
      if (Object.keys(lanes).length === 0) {
        for (let i = 1; i <= 4; i++) lanes[i] = defaultLane(i);
        save(false);
      }
    }
    function save(broadcast) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lanes));
      if (broadcast && chan) chan.postMessage({ type: "sync", lanes });
    }

    load();

    if (chan) chan.onmessage = (e) => {
      if (e.data && e.data.type === "sync") { lanes = e.data.lanes; emit(); }
    };
    // Cross-tab fallback for browsers without BroadcastChannel.
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) { lanes = JSON.parse(e.newValue); emit(); }
    });

    window.__laneWrite = (id, data) => { lanes[id] = data; save(true); emit(); };
    window.__laneRemove = (id) => { delete lanes[id]; save(true); emit(); };

    setTimeout(() => { emit(); fireReady(); }, 0);
  }

  // =====================================================================
  //  PUBLIC API
  // =====================================================================
  window.Sync = {
    mode: USE_FB ? "firebase" : "local",
    ready(cb) { if (isReady) cb(); else readyCbs.push(cb); },
    onLanes(cb) { listeners.push(cb); if (isReady) cb(lanes); },
    getLanes() { return lanes; },
    getLane(id) { return lanes[id]; },
    setLane(id, data) { window.__laneWrite(id, data); },
    removeLane(id) { window.__laneRemove(id); },
    defaultLane,
    nextLaneId() {
      const ids = Object.keys(lanes).map(Number);
      return ids.length ? Math.max(...ids) + 1 : 1;
    },
  };

  if (USE_FB) {
    if (typeof firebase === "undefined") {
      console.error("USE_FIREBASE is true but the Firebase SDK failed to load. Falling back to local mode.");
      window.Sync.mode = "local";
      initLocal();
    } else {
      initFirebase();
    }
  } else {
    initLocal();
  }
})();
