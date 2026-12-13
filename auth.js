/* سوقنا — تسجيل الدخول (Firebase Auth: زائر + جوجل)
   بيستخدم SDK فايربيز الرسمي من CDN وقت الحاجة بس، عشان التطبيق يفضل خفيف. */
(function () {
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.5/';
  let mods = null;
  let loading = null;
  let listeners = [];

  async function load() {
    if (mods) return mods;
    if (loading) return loading;
    loading = (async () => {
      const [appMod, authMod] = await Promise.all([
        import(SDK + 'firebase-app.js'),
        import(SDK + 'firebase-auth.js')
      ]);
      const c = window.SOUQ_CONFIG.firebase;
      const appInst = appMod.initializeApp({
        apiKey: c.apiKey, authDomain: c.authDomain, projectId: c.projectId,
        storageBucket: c.storageBucket, messagingSenderId: c.messagingSenderId, appId: c.appId
      });
      const authInst = authMod.getAuth(appInst);
      try { await authMod.setPersistence(authInst, authMod.browserLocalPersistence); } catch (e) {}
      mods = { appMod: appMod, authMod: authMod, auth: authInst };
      authMod.onAuthStateChanged(authInst, (u) => { listeners.forEach((f) => { try { f(u); } catch (e) {} }); });
      return mods;
    })();
    return loading;
  }

  async function init() {
    const m = await load();
    if (!m.auth.currentUser) {
      try { await m.authMod.signInAnonymously(m.auth); } catch (e) {}
    }
    await m.auth.authStateReady();
    return m.auth.currentUser;
  }

  async function token() {
    const u = await init();
    if (!u) throw new Error('مش عارف أفتح جلسة');
    return u.getIdToken();
  }

  async function signInWithGoogle() {
    const m = await load();
    await m.auth.authStateReady();
    const provider = new m.authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cur = m.auth.currentUser;
    try {
      let res;
      if (cur && cur.isAnonymous) {
        // نربط حساب الزائر بجوجل عشان إعلاناته تفضل معاه
        res = await m.authMod.linkWithPopup(cur, provider);
      } else {
        res = await m.authMod.signInWithPopup(m.auth, provider);
      }
      await ensureProfile(m, res);
      return m.auth.currentUser;
    } catch (e) {
      if (e && e.code === 'auth/credential-already-in-use') {
        // الحساب مربوط بجلسة تانية: ندخل بيه عادي
        await m.authMod.signInWithPopup(m.auth, provider);
        return m.auth.currentUser;
      }
      throw e;
    }
  }

  async function ensureProfile(m, res) {
    const u = m.auth.currentUser;
    if (!u) return;
    if (u.displayName && u.photoURL) return;
    const tr = (res && res._tokenResponse) || {};
    const prof = (res && res.user) || {};
    const name = prof.displayName || tr.fullName || tr.displayName || u.displayName || '';
    const photo = prof.photoURL || tr.photoUrl || u.photoURL || '';
    if (!name && !photo) return;
    try {
      await m.authMod.updateProfile(u, { displayName: name || null, photoURL: photo || null });
      await u.reload();
    } catch (e) {}
  }

  async function signOutToGuest() {
    const m = await load();
    try { await m.authMod.signOut(m.auth); } catch (e) {}
    try { await m.authMod.signInAnonymously(m.auth); } catch (e) {}
    return m.auth.currentUser;
  }

  window.SouqAuth = {
    init: init,
    load: load,
    token: token,
    signInWithGoogle: signInWithGoogle,
    signOut: signOutToGuest,
    user: () => (mods ? mods.auth.currentUser : null),
    isGuest: () => {
      const u = mods ? mods.auth.currentUser : null;
      return !u || u.isAnonymous;
    },
    onChange: (f) => { listeners.push(f); }
  };
})();
