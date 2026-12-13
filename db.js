/* سوقنا — طبقة البيانات.
   الواجهة بتتعامل مع SouqDB.create() ومش فارق معاها الإعلانات متخزنة فين:
   - LocalAdapter: على تليفون المستخدم (شغال من غير نت ومن غير أي حساب).
   - FirestoreAdapter: قاعدة بيانات مشتركة بين كل الناس (محتاجة مشروع Firebase).
   الاتنين ليهم نفس الدوال بالظبط، فتبديل التخزين سطر واحد في config.js. */
(function () {
  'use strict';

  const LS_LISTINGS = 'souq:listings:v1';
  const LS_FAVS = 'souq:favs:v1';

  const uid = () => 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function catName(id) {
    const c = (window.SOUQ_CONFIG.categories || []).find((x) => x.id === id);
    return c ? c.name : '';
  }

  function normalize(d) {
    const price = d.price === '' || d.price === null || d.price === undefined ? null : Number(d.price);
    return {
      id: String(d.id || uid()),
      title: String(d.title || '').trim(),
      desc: String(d.desc || '').trim(),
      price: price === null || isNaN(price) ? null : price,
      category: String(d.category || 'other'),
      city: String(d.city || ''),
      area: String(d.area || '').trim(),
      phone: String(d.phone || '').replace(/[^\d+]/g, ''),
      whatsapp: !!d.whatsapp,
      images: Array.isArray(d.images) ? d.images.slice(0, 6) : [],
      createdAt: Number(d.createdAt) || Date.now(),
      updatedAt: Number(d.updatedAt) || Date.now(),
      owner: String(d.owner || 'me'),
      ownerUid: String(d.ownerUid || ''),
      sellerName: String(d.sellerName || '').trim(),
      isMerchant: !!d.isMerchant,
      storeName: String(d.storeName || '').trim(),
      views: Number(d.views) || 0
    };
  }

  // فلترة وترتيب مشتركين بين أي تخزين
  function applyQuery(items, q) {
    q = q || {};
    let out = items.slice();
    if (q.category) out = out.filter((i) => i.category === q.category);
    if (q.city) out = out.filter((i) => i.city === q.city);
    if (q.minPrice !== undefined && q.minPrice !== null && q.minPrice !== '')
      out = out.filter((i) => i.price !== null && i.price >= Number(q.minPrice));
    if (q.maxPrice !== undefined && q.maxPrice !== null && q.maxPrice !== '')
      out = out.filter((i) => i.price !== null && i.price <= Number(q.maxPrice));
    const text = String(q.q || '').trim().toLowerCase();
    if (text) {
      const words = text.split(/\s+/).filter(Boolean);
      out = out.filter((i) => {
        const hay = [i.title, i.desc, i.city, i.area, catName(i.category)].join(' ').toLowerCase();
        return words.every((w) => hay.indexOf(w) !== -1);
      });
    }
    const sort = q.sort || 'new';
    out.sort((a, b) => {
      if (sort === 'cheap') return (a.price === null ? 1e15 : a.price) - (b.price === null ? 1e15 : b.price);
      if (sort === 'expensive') return (b.price === null ? -1 : b.price) - (a.price === null ? -1 : a.price);
      return b.createdAt - a.createdAt;
    });
    if (q.limit) out = out.slice(0, q.limit);
    return out;
  }

  /* ---------------- تخزين على التليفون ---------------- */
  function LocalAdapter() {
    const read = () => {
      try {
        const raw = localStorage.getItem(LS_LISTINGS);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.map(normalize) : [];
      } catch (e) {
        return [];
      }
    };
    const write = (arr) => {
      try {
        localStorage.setItem(LS_LISTINGS, JSON.stringify(arr));
      } catch (e) {
        const err = new Error('مساحة التليفون اتملت. امسح إعلان قديم أو قلّل عدد الصور وحاول تاني.');
        err.code = 'QUOTA';
        throw err;
      }
    };
    const readFavs = () => {
      try {
        const f = JSON.parse(localStorage.getItem(LS_FAVS) || '[]');
        return Array.isArray(f) ? f : [];
      } catch (e) {
        return [];
      }
    };

    return {
      mode: 'local',
      async list(q) { return applyQuery(read(), q); },
      async get(id) { return read().find((i) => i.id === id) || null; },
      async create(data) {
        const all = read();
        const item = normalize(Object.assign({}, data, {
          id: uid(), createdAt: Date.now(), updatedAt: Date.now(), owner: 'me', ownerUid: 'local-me'
        }));
        all.unshift(item);
        write(all);
        return item;
      },
      async update(id, patch) {
        const all = read();
        const idx = all.findIndex((x) => x.id === id);
        if (idx < 0) throw new Error('الإعلان مش موجود');
        all[idx] = normalize(Object.assign({}, all[idx], patch, { id, updatedAt: Date.now() }));
        write(all);
        return all[idx];
      },
      async remove(id) {
        write(read().filter((x) => x.id !== id));
      },
      async favs() { return readFavs(); },
      async setFav(id, on) {
        const set = new Set(readFavs());
        if (on) set.add(id); else set.delete(id);
        const list = Array.from(set);
        try { localStorage.setItem(LS_FAVS, JSON.stringify(list)); } catch (e) {}
        return list;
      },
      async bumpView(id) {
        const all = read();
        const idx = all.findIndex((x) => x.id === id);
        if (idx >= 0) { all[idx].views = (all[idx].views || 0) + 1; try { write(all); } catch (e) {} }
      }
    };
  }

  /* ---------------- قاعدة بيانات مشتركة (Firestore REST) ----------------
     من غير أي مكتبة خارجية: كلام مباشر مع Firestore REST + تسجيل زائر مجهول،
     فكل واحد يقدر يعدّل/يمسح إعلاناته هو بس (قواعد الأمان في firestore.rules). */
  function FirestoreAdapter(cfg) {
    const projectId = cfg.projectId;
    const apiKey = cfg.apiKey;
    const collection = cfg.collection || 'listings';
    const base = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(projectId) +
      '/databases/(default)/documents/' + encodeURIComponent(collection);
    const AUTH_KEY = 'souq:auth:v1';
    let session = null;

    function loadSession() {
      if (session) return session;
      try {
        const raw = localStorage.getItem(AUTH_KEY);
        session = raw ? JSON.parse(raw) : null;
      } catch (e) { session = null; }
      return session;
    }
    function saveSession(s) {
      session = s;
      try { localStorage.setItem(AUTH_KEY, JSON.stringify(s)); } catch (e) {}
    }

    async function signUp() {
      const res = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true })
      });
      if (!res.ok) throw new Error('مش عارف أوصل لقاعدة البيانات. جرّب تاني بعد شوية.');
      const d = await res.json();
      const s = {
        idToken: d.idToken,
        refreshToken: d.refreshToken,
        uid: d.localId,
        exp: Date.now() + (Number(d.expiresIn || 3600) * 1000)
      };
      saveSession(s);
      return s;
    }

    async function refresh(s) {
      try {
        const res = await fetch('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(apiKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refreshToken)
        });
        if (!res.ok) return signUp();
        const d = await res.json();
        const ns = {
          idToken: d.id_token,
          refreshToken: d.refresh_token,
          uid: d.user_id,
          exp: Date.now() + (Number(d.expires_in || 3600) * 1000)
        };
        saveSession(ns);
        return ns;
      } catch (e) {
        return signUp();
      }
    }

    async function auth() {
      const s = loadSession();
      if (!s || !s.refreshToken) return signUp();
      if (s.exp - 60000 > Date.now()) return s;
      return refresh(s);
    }

    function enc(v) {
      if (v === null || v === undefined) return { nullValue: null };
      if (typeof v === 'boolean') return { booleanValue: v };
      if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
      if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
      return { stringValue: String(v) };
    }
    function encFields(obj) {
      const out = {};
      Object.keys(obj).forEach((k) => { if (obj[k] !== undefined) out[k] = enc(obj[k]); });
      return out;
    }
    function dec(v) {
      if (!v) return null;
      if ('nullValue' in v) return null;
      if ('booleanValue' in v) return v.booleanValue;
      if ('integerValue' in v) return Number(v.integerValue);
      if ('doubleValue' in v) return Number(v.doubleValue);
      if ('stringValue' in v) return v.stringValue;
      if ('timestampValue' in v) return Date.parse(v.timestampValue);
      if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
      return null;
    }
    function decDoc(doc, uid) {
      const f = doc.fields || {};
      const obj = {};
      Object.keys(f).forEach((k) => { obj[k] = dec(f[k]); });
      obj.id = String(doc.name || '').split('/').pop();
      const item = normalize(obj);
      item.owner = obj.ownerUid && uid && obj.ownerUid === uid ? 'me' : 'other';
      item.ownerUid = obj.ownerUid || '';
      return item;
    }

    async function req(url, opts, retried) {
      const s = await auth();
      opts = opts || {};
      opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {}, {
        Authorization: 'Bearer ' + s.idToken
      });
      const res = await fetch(url, opts);
      if (res.status === 401 && !retried) {
        await refresh(s);
        return req(url, opts, true);
      }
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        const err = new Error(res.status === 403
          ? 'مش مسموح بالعملية دي على قاعدة البيانات'
          : 'قاعدة البيانات مش راضية تستجيب (' + res.status + ')');
        err.detail = body.slice(0, 300);
        throw err;
      }
      if (res.status === 204) return {};
      return res.json();
    }

    return {
      mode: 'firestore',
      async me() { return (await auth()).uid; },
      async list(q) {
        const s = await auth();
        const data = await req(base + '?pageSize=300');
        const items = (data.documents || []).map((d) => decDoc(d, s.uid));
        return applyQuery(items, q);
      },
      async get(id) {
        const s = await auth();
        try { return decDoc(await req(base + '/' + encodeURIComponent(id)), s.uid); }
        catch (e) { return null; }
      },
      async create(data) {
        const s = await auth();
        const item = normalize(Object.assign({}, data, {
          createdAt: Date.now(), updatedAt: Date.now(), owner: 'me'
        }));
        item.ownerUid = s.uid;
        const doc = await req(base + '?documentId=' + encodeURIComponent(item.id), {
          method: 'POST',
          body: JSON.stringify({ fields: encFields(item) })
        });
        return decDoc(doc, s.uid);
      },
      async update(id, patch) {
        const s = await auth();
        const body = Object.assign({}, patch, { updatedAt: Date.now() });
        const paths = Object.keys(body);
        const mask = paths.map((p) => 'updateMask.fieldPaths=' + encodeURIComponent(p)).join('&');
        const doc = await req(base + '/' + encodeURIComponent(id) + '?' + mask, {
          method: 'PATCH',
          body: JSON.stringify({ fields: encFields(body) })
        });
        return decDoc(doc, s.uid);
      },
      async remove(id) {
        await req(base + '/' + encodeURIComponent(id), { method: 'DELETE' });
      },
      async favs() {
        try { return JSON.parse(localStorage.getItem(LS_FAVS) || '[]'); } catch (e) { return []; }
      },
      async setFav(id, on) {
        const set = new Set(await this.favs());
        if (on) set.add(id); else set.delete(id);
        const list = Array.from(set);
        try { localStorage.setItem(LS_FAVS, JSON.stringify(list)); } catch (e) {}
        return list;
      },
      async bumpView() { /* المشاهدات في الوضع المشترك تحتاج دالة سيرفر، مش مهمة دلوقتي */ }
    };
  }

  window.SouqDB = {
    create(config) {
      const cfg = config || window.SOUQ_CONFIG;
      if (cfg.dataMode === 'firestore' && cfg.firebase && cfg.firebase.projectId && cfg.firebase.apiKey) {
        return FirestoreAdapter(cfg.firebase);
      }
      return LocalAdapter();
    },
    // للاختبار
    _internal: { applyQuery, normalize, uid }
  };
})();
