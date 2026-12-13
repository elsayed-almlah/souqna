/* سوقنا — الواجهة والتنقل */
(function () {
  'use strict';

  const C = window.SOUQ_CONFIG;
  let db = window.SouqDB.create(C);
  let dbFallback = false;
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  let FAVS = [];
  let lastSaved = null;   // آخر إعلان اتحفظ، عشان صفحته تفتح على طول من غير انتظار
  let CART = [];          // ids الإعلانات اللي في السلة
  let ME = null;          // حساب فايربيز الحالي (زائر أو جوجل)

  /* ---------- أيقونات SVG (مش معتمدة على إيموجي التليفون) ---------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16.2 16.2 4.3 4.3"/>',
    heart: '<path d="M12 20.3S4.6 15.7 4.6 10.5A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.4 3.1c0 5.2-7.4 9.8-7.4 9.8z"/>',
    pin: '<path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10z"/><circle cx="12" cy="11" r="2.3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    bell: '<path d="M12 4a5.5 5.5 0 0 0-5.5 5.5c0 4-1.5 5.2-1.5 5.2h14s-1.5-1.2-1.5-5.2A5.5 5.5 0 0 0 12 4z"/><path d="M10.2 18.2a1.9 1.9 0 0 0 3.6 0"/>',
    chat: '<path d="M20.5 12c0 4-3.8 7.2-8.5 7.2-1 0-2-.2-2.9-.5L4 20.5l1.5-4.1A6.9 6.9 0 0 1 3.5 12C3.5 8 7.3 4.8 12 4.8s8.5 3.2 8.5 7.2z"/>',
    cart: '<circle cx="9.5" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/><path d="M3 4h2.3l2.4 10.3h10.1L20.5 7H6.2"/>',
    box: '<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    sad: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 15.7c1-1.3 2.2-1.9 3.5-1.9s2.5.6 3.5 1.9"/><path d="M9 9.6h.01M15 9.6h.01"/>',
    warn: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 9.5v5M12 17.5h.01"/>',
    /* الأقسام */
    cars: '<path d="M4 16.2v-3.4l1.8-4A2 2 0 0 1 7.6 7.5h8.8a2 2 0 0 1 1.8 1.3l1.8 4v3.4"/><path d="M3.6 16.2h16.8"/><circle cx="7.6" cy="17.6" r="1.5"/><circle cx="16.4" cy="17.6" r="1.5"/>',
    realestate: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    phones: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 19h2"/>',
    computers: '<rect x="3.5" y="5" width="17" height="10.5" rx="2"/><path d="M2.5 19h19"/>',
    furniture: '<path d="M5 12.2V9.5A2.5 2.5 0 0 1 7.5 7h9A2.5 2.5 0 0 1 19 9.5v2.7"/><path d="M3 12.2h18v5H3z"/><path d="M6 17.2v2.5M18 17.2v2.5"/>',
    appliances: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7.2h.01M11 7.2h.01"/>',
    clothes: '<path d="M9 4.5 12 6l3-1.5 4 2.5-2 3.5-1.5-1V20h-7V9.5L7 10.5 5 7z"/>',
    kids: '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-3.5 3.5-5 7-5s6 1.5 7 5"/>',
    jobs: '<rect x="3" y="7.5" width="18" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 13h18"/>',
    services: '<path d="M14.6 3.6a5 5 0 0 0-5 6.4L4 15.6V20h4.4l5.6-5.6a5 5 0 0 0 6.4-5l-3 3-2.9-.7-.7-2.9z"/>',
    animals: '<circle cx="8" cy="8" r="2"/><circle cx="16" cy="8" r="2"/><circle cx="5.4" cy="13" r="1.8"/><circle cx="18.6" cy="13" r="1.8"/><path d="M12 11.2c2.8 0 4.6 2.2 4.6 4.2 0 1.7-1.5 2.8-4.6 2.8s-4.6-1.1-4.6-2.8c0-2 1.8-4.2 4.6-4.2z"/>',
    sports: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>',
    books: '<path d="M4 5.5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2z"/><path d="M20 5.5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z"/>',
    games: '<rect x="2.5" y="7.5" width="19" height="9" rx="4.5"/><path d="M8 10.6v3M6.5 12.1h3M15.6 11.1h.01M18 13.1h.01"/>',
    other: '<path d="M12 3.5 13.8 9l5.7.2-4.5 3.6 1.6 5.5L12 15l-4.6 3.3 1.6-5.5L4.5 9.2 10.2 9z"/>'
  };

  function icon(name, cls) {
    const d = ICONS[name] || ICONS.other;
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  /* ---------- أدوات ---------- */
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  function money(n) {
    if (n === null || n === undefined || n === '') return 'على السعر';
    const v = Number(n);
    if (v === 0) return 'ببلاش';
    return v.toLocaleString('en-US') + ' ' + C.currency;
  }

  function timeAgo(ts) {
    const diff = Math.max(0, Date.now() - Number(ts || 0));
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'لسه';
    if (m < 60) return 'من ' + m + ' دقيقة';
    const h = Math.floor(m / 60);
    if (h < 24) return 'من ' + h + ' ساعة';
    const d = Math.floor(h / 24);
    if (d === 1) return 'امبارح';
    if (d < 30) return 'من ' + d + ' يوم';
    const mo = Math.floor(d / 30);
    return 'من ' + mo + ' شهر';
  }

  const catOf = (id) => C.categories.find((c) => c.id === id) || { id: 'other', name: 'أخرى', emoji: '✨' };
  const placeOf = (i) => [i.city, i.area].filter(Boolean).join(' - ') || 'مصر';

  function intlPhone(p) {
    let d = String(p || '').replace(/[^\d]/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0')) d = '20' + d.slice(1);
    else if (d.startsWith('1') && d.length === 10) d = '20' + d;
    return d;
  }
  function waLink(p, text) {
    return 'https://wa.me/' + intlPhone(p) + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- عمليات البحث المحفوظة (محلي على التليفون) ---------- */
  function loadSearches() {
    try { return JSON.parse(localStorage.getItem('souqna_searches') || '[]'); } catch (e) { return []; }
  }
  function saveSearches(list) {
    try { localStorage.setItem('souqna_searches', JSON.stringify(list.slice(0, 12))); } catch (e) {}
  }
  function searchLabel(o) {
    const bits = [];
    if (o.q) bits.push('«' + o.q + '»');
    if (o.cat) bits.push(catOf(o.cat).name);
    if (o.city) bits.push(o.city);
    if (o.min) bits.push('من ' + o.min);
    if (o.max) bits.push('لحد ' + o.max);
    return bits.length ? bits.join(' · ') : 'كل الإعلانات';
  }
  function savedSearchesSection() {
    const list = loadSearches();
    if (!list.length) return '';
    return '<div class="section">' +
      '<div class="section-head"><h2>عمليات البحث المحفوظة</h2><button class="link-btn" type="button" data-clear-searches>امسح الكل</button></div>' +
      '<div class="saved-list">' + list.map((x) =>
        '<a class="saved-search" href="' + esc(x.hash) + '">' + icon('bell', 'ico-sm') +
        '<span>' + esc(x.label) + '</span><b>›</b></a>').join('') +
      '</div></div>';
  }

  function noteLocal() {
    if (dbFallback) {
      return '<div class="note"><span class="note-ico">' + icon('info') + '</span><div><b>مفيش اتصال بقاعدة البيانات دلوقتي.</b> ' +
        'اللي شايفه محفوظ على التليفون ده، وأي إعلان تنشره هنا مش هيظهر لغيره لحد ما النت يرجع.</div></div>';
    }
    if (db.mode !== 'local') return '';
    return '<div class="note"><span class="note-ico">' + icon('info') + '</span><div><b>إعلاناتك محفوظة على التليفون ده.</b> ' +
      'أي حد تاني يفتح التطبيق مش هيشوفها.</div></div>';
  }

  function emptyState(icn, title, text, ctaHref, ctaLabel) {
    return '<div class="empty-state"><div class="big">' + icon(icn) + '</div><h3>' + esc(title) + '</h3>' +
      '<p>' + esc(text) + '</p>' +
      (ctaHref ? '<a class="btn primary" href="' + ctaHref + '">' + esc(ctaLabel) + '</a>' : '') + '</div>';
  }

  /* ---------- كروت ---------- */
  function cardHTML(i) {
    const c = catOf(i.category);
    const img = i.images && i.images[0]
      ? '<img src="' + i.images[0] + '" alt="" loading="lazy">'
      : '<div class="noimg">' + icon(i.category) + '</div>';
    const on = FAVS.indexOf(i.id) !== -1 ? ' on' : '';
    return '<a class="card" href="#/listing/' + esc(i.id) + '">' +
      '<div class="thumb">' + img +
      '<button class="fav-btn' + on + '" data-fav="' + esc(i.id) + '" type="button" aria-label="ضيف للمفضلة">♥</button>' +
      '</div>' +
      '<div class="body">' +
      '<div class="price">' + esc(money(i.price)) + '</div>' +
      '<div class="title">' + esc(i.title) + '</div>' +
      '<div class="meta"><span>' + esc(placeOf(i)) + '</span><span>·</span><span>' + esc(timeAgo(i.createdAt)) + '</span></div>' +
      '</div></a>';
  }

  function rowHTML(i, opts) {
    opts = opts || {};
    const c = catOf(i.category);
    const img = i.images && i.images[0]
      ? '<img src="' + i.images[0] + '" alt="" loading="lazy">'
      : '<div class="noimg">' + icon(i.category) + '</div>';
    const on = FAVS.indexOf(i.id) !== -1 ? ' on' : '';
    const actions = opts.owner
      ? '<div class="actions">' +
        '<a class="btn sm" href="#/edit/' + esc(i.id) + '">تعديل</a>' +
        '<button class="btn sm danger" data-del="' + esc(i.id) + '" type="button">امسح</button>' +
        '</div>'
      : '<div class="actions">' +
        '<button class="btn sm fav-btn-row' + on + '" data-fav="' + esc(i.id) + '" type="button">' +
        (FAVS.indexOf(i.id) !== -1 ? '♥ في المفضلة' : '♡ ضيف للمفضلة') + '</button>' +
        '<button class="btn sm cart-btn' + (CART.indexOf(i.id) !== -1 ? ' primary' : '') + '" data-cart="' + esc(i.id) + '" type="button">' +
        (CART.indexOf(i.id) !== -1 ? 'في السلة ✓' : 'ضيف للسلة') + '</button></div>';
    return '<div class="row">' +
      '<a class="thumb" href="#/listing/' + esc(i.id) + '">' + img + '</a>' +
      '<div class="body">' +
      '<a class="price" href="#/listing/' + esc(i.id) + '">' + esc(money(i.price)) + '</a>' +
      '<a class="title" href="#/listing/' + esc(i.id) + '">' + esc(i.title) + '</a>' +
      '<div class="meta">' + esc(placeOf(i)) + ' · ' + esc(timeAgo(i.createdAt)) + ' · ' + esc(sellerNameOf(i)) + '</div>' +
      actions +
      '</div></div>';
  }

  /* ---------- السلة ---------- */
  const CART_KEY = 'souq:cart:v1';
  function loadCart() {
    try { const a = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); CART = Array.isArray(a) ? a : []; }
    catch (e) { CART = []; }
    updateCartBadge();
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(CART)); } catch (e) {}
    updateCartBadge();
  }
  function updateCartBadge() {
    const b = document.getElementById('cartCount');
    if (!b) return;
    b.textContent = CART.length;
    b.style.display = CART.length ? 'grid' : 'none';
  }
  function toggleCart(id) {
    const at = CART.indexOf(id);
    if (at === -1) { CART.push(id); toast('اتضاف للسلة'); }
    else { CART.splice(at, 1); toast('اتشال من السلة'); }
    saveCart();
    document.querySelectorAll('[data-cart="' + id + '"]').forEach((b) => {
      const on = CART.indexOf(id) !== -1;
      b.classList.toggle('primary', on);
      b.textContent = on ? 'في السلة ✓' : 'ضيف للسلة';
    });
  }

  /* ---------- البايع / التاجر ---------- */
  const sellerNameOf = (i) => i.storeName || i.sellerName || 'بايع';
  const sellerKeyOf = (i) => i.ownerUid || ('phone:' + (i.phone || i.id));
  function sellerInitial(i) {
    const n = sellerNameOf(i).trim();
    return n ? n.slice(0, 1) : '؟';
  }

  /* ---------- تسجيل الدخول ---------- */
  const isGuest = () => !ME || ME.isAnonymous;
  function providerField(field) {
    if (!ME || ME.isAnonymous) return '';
    if (ME[field]) return ME[field];
    const pd = ME.providerData || [];
    for (let i = 0; i < pd.length; i++) { if (pd[i] && pd[i][field]) return pd[i][field]; }
    return '';
  }
  const myName = () => providerField('displayName');
  const myPhoto = () => providerField('photoURL');

  function renderAuthBar() {
    const b = document.getElementById('authBtn');
    if (!b) return;
    if (!isGuest()) {
      b.classList.add('signed');
      b.innerHTML = myPhoto()
        ? '<img src="' + esc(myPhoto()) + '" alt="">'
        : esc((myName() || 'حسابي').trim().slice(0, 1));
      b.onclick = () => { location.hash = '#/account'; };
    } else {
      b.classList.remove('signed');
      b.textContent = 'دخول';
      b.onclick = () => doSignIn();
    }
  }

  async function doSignIn() {
    toast('بنجهّز تسجيل الدخول…');
    try {
      ME = await window.SouqAuth.signInWithGoogle();
      renderAuthBar();
      toast('أهلاً ' + (ME.displayName || 'بيك'));
      if (location.hash.indexOf('#/account') === -1) location.hash = '#/account';
      route();
    } catch (e) {
      const code = (e && e.code) || '';
      if (code === 'auth/popup-blocked') toast('المتصفح منع نافذة الدخول. جرّب تاني.');
      else if (code === 'auth/cancelled-popup-request' || code === 'auth/popup-closed-by-user') toast('الدخول اتلغى');
      else toast('تسجيل الدخول مكملش. جرّب تاني.');
    }
  }

  function loginPrompt(what) {
    return '<div class="panel login-panel">' +
      '<div class="login-ico">' + icon('user') + '</div>' +
      '<h3>' + esc(what) + '</h3>' +
      '<p class="hint">سجّل دخولك بحساب جوجل (ضغطة واحدة، مفيش باسورد) عشان تقدر تنشر وتعدّل إعلاناتك. التصفح والبحث شغالين من غير تسجيل.</p>' +
      '<button class="btn primary block" id="loginNow" type="button">تسجيل الدخول بجوجل</button>' +
      '</div>';
  }

  async function renderAccount() {
    if (isGuest()) {
      app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
        '<div class="section-head"><h2>حسابي</h2></div>' + loginPrompt('لسه مسجلتش دخول');
      const b = document.getElementById('loginNow');
      if (b) b.addEventListener('click', doSignIn);
      return;
    }
    app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
      '<div class="panel account-head">' +
        (myPhoto() ? '<img class="avatar lg" src="' + esc(myPhoto()) + '" alt="">' : '<div class="avatar lg">' + esc((myName() || '؟').slice(0, 1)) + '</div>') +
        '<div><b>' + esc(myName() || 'مستخدم') + '</b><div class="meta">' + esc(ME.email || '') + '</div></div>' +
      '</div>' +
      '<div class="section-head" style="margin-top:16px"><h2>إعلاناتي</h2></div>' +
      '<div id="accountList" class="loading">بنجيب إعلاناتك…</div>' +
      '<div class="section" style="margin-top:16px"><button class="btn danger block" id="logoutBtn" type="button">خروج من الحساب</button></div>';
    document.getElementById('logoutBtn').addEventListener('click', async () => {
      ME = await window.SouqAuth.signOut();
      renderAuthBar();
      toast('خرجت من الحساب');
      location.hash = '#/';
      route();
    });
    const all = await db.list({});
    const mine = all.filter((i) => i.owner === 'me');
    const box = document.getElementById('accountList');
    if (box) box.outerHTML = mine.length
      ? '<div class="rows">' + mine.map((i) => rowHTML(i, { owner: true })).join('') + '</div>'
      : emptyState('box', 'لسه منشرتش حاجة', 'انشر إعلانك الأول.', '#/new', 'انشر إعلان');
  }

  /* ---------- الرئيسية ---------- */
  async function renderHome() {
    app.innerHTML = '<div class="loading">بنجهّز السوق…</div>';
    const all = await db.list({});
    const latest = all.slice(0, 40);
    /* أقل سعر في كل قسم — فكرة «من X ج.م» من المشرفي */
    const catMin = {};
    all.forEach((i) => {
      const v = Number(i.price);
      if (!v || !isFinite(v)) return;
      if (!catMin[i.category] || v < catMin[i.category]) catMin[i.category] = v;
    });
    const cats = C.categories.map((c) => {
      const m = catMin[c.id];
      return '<a class="cat" href="#/search?cat=' + c.id + '"><span class="cat-ico">' + icon(c.id) + '</span>' +
        '<span class="name">' + esc(c.name) + '</span>' +
        (m ? '<span class="from">من ' + esc(money(m)) + '</span>' : '') + '</a>';
    }).join('');

    app.innerHTML =
      '<div class="section">' +
        '<form class="searchbar" id="homeSearch">' +
          '<div class="field">' + icon('search', 'ico-sm') + '<input id="homeQ" type="search" placeholder="بتدور على إيه؟ عربية، موبايل، شقة…" autocomplete="off"></div>' +
          '<button class="go" type="submit">دوّر</button>' +
        '</form>' +
      '</div>' +
      '<div class="section">' + noteLocal() + '</div>' +
      '<div class="section">' +
        '<div class="section-head"><h2>الأقسام</h2><a href="#/search">كل الأقسام</a></div>' +
        '<div class="cats">' + cats + '</div>' +
      '</div>' +
      savedSearchesSection() +
      storesSection(latest) +
      '<div class="section">' +
        '<div class="section-head"><h2>أحدث الإعلانات</h2>' + (latest.length > 8 ? '<a href="#/search">شوف الكل</a>' : '') + '</div>' +
        (latest.length
          ? '<div class="grid">' + latest.slice(0, 8).map(cardHTML).join('') + '</div>'
          : emptyState('cart', 'السوق لسه فاضي', 'انشر أول إعلان وابدأ بيع حاجتك.', '#/new', 'انشر إعلان')) +
      '</div>';

    const form = document.getElementById('homeSearch');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('homeQ').value.trim();
      location.hash = '#/search' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
  }

  /* ---------- البحث ---------- */
  async function renderSearch(params) {
    const cat = params.get('cat') || '';
    const q = params.get('q') || '';
    const city = params.get('city') || '';
    const min = params.get('min') || '';
    const max = params.get('max') || '';
    const sort = params.get('sort') || 'new';
    const photos = params.get('photos') === '1';

    app.innerHTML = '<div class="loading">بندوّر…</div>';
    const found = await db.list({ q, category: cat, city, minPrice: min, maxPrice: max, sort });
    /* فلتر «إعلانات بالصور فقط» (فكرة من سمسار مصر) */
    const items = photos ? found.filter((i) => i.images && i.images.length) : found;

    /* عدّادات الفلاتر: بنحسبها من كل الإعلانات المتاحة */
    const all = await db.list({});
    const catCount = {}, cityCount = {};
    all.forEach((i) => {
      catCount[i.category] = (catCount[i.category] || 0) + 1;
      if (i.city) cityCount[i.city] = (cityCount[i.city] || 0) + 1;
    });
    const n = (k) => (k ? ' (' + k + ')' : '');

    const catOpts = '<option value="">كل الأقسام</option>' + C.categories.map((c) =>
      '<option value="' + c.id + '"' + (cat === c.id ? ' selected' : '') + '>' + esc(c.name) + n(catCount[c.id]) + '</option>').join('');
    const cityOpts = '<option value="">كل المحافظات</option>' + C.cities.map((c) =>
      '<option value="' + esc(c) + '"' + (city === c ? ' selected' : '') + '>' + esc(c) + n(cityCount[c]) + '</option>').join('');
    const sortPill = (id, label) =>
      '<a class="pill' + (sort === id ? ' on' : '') + '" href="' + buildSearchUrl({ cat, q, city, min, max, photos, sort: id }) + '">' + label + '</a>';

    app.innerHTML =
      '<div class="section">' +
        '<form class="form" id="searchForm">' +
          '<div class="field-box"><div class="searchbar"><div class="field">' + icon('search', 'ico-sm') +
            '<input name="q" type="search" value="' + esc(q) + '" placeholder="اكتب اللي بتدور عليه" autocomplete="off"></div></div></div>' +
          '<div class="two">' +
            '<div class="field-box"><label>القسم</label><select class="select" name="cat">' + catOpts + '</select></div>' +
            '<div class="field-box"><label>المحافظة</label><select class="select" name="city">' + cityOpts + '</select></div>' +
          '</div>' +
          '<div class="two">' +
            '<div class="field-box"><label>أقل سعر</label><input class="input" name="min" type="number" inputmode="numeric" value="' + esc(min) + '" placeholder="من"></div>' +
            '<div class="field-box"><label>أعلى سعر</label><input class="input" name="max" type="number" inputmode="numeric" value="' + esc(max) + '" placeholder="لحد"></div>' +
          '</div>' +
          '<label class="check-row"><input type="checkbox" name="photos" value="1"' + (photos ? ' checked' : '') + '>' +
            '<span>إعلانات بالصور فقط</span></label>' +
          '<button class="btn primary block" type="submit">دوّر</button>' +
        '</form>' +
      '</div>' +
      '<div class="section">' +
        '<div class="pill-row">' + sortPill('new', 'الأحدث') + sortPill('cheap', 'الأرخص') + sortPill('expensive', 'الأغلى') + '</div>' +
      '</div>' +
      '<nav class="crumbs" aria-label="مسار التنقل">' +
        '<a href="#/">الرئيسية</a><span>/</span><a href="#/search">كل الإعلانات</a>' +
        (cat ? '<span>/</span><a href="#/search?cat=' + encodeURIComponent(cat) + '">' + esc(catOf(cat).name) + '</a>' : '') +
      '</nav>' +
      '<div class="section">' +
        '<div class="section-head"><h2>' + items.length + ' إعلان' + (q ? ' عن «' + esc(q) + '»' : '') + '</h2>' +
          '<button class="save-search' + (isSavedSearch() ? ' on' : '') + '" id="saveSearch" type="button">' +
          icon('bell', 'ico-sm') + (isSavedSearch() ? 'محفوظ' : 'حفظ البحث') + '</button>' +
        '</div>' +
        (items.length
          ? '<div class="rows">' + items.map((i) => rowHTML(i)).join('') + '</div>'
          : emptyState('search', 'مفيش نتايج', 'جرّب كلمة تانية أو شيل الفلاتر.', '#/new', 'انشر إعلان أنت')) +
      '</div>';

    const form = document.getElementById('searchForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(form);
      location.hash = buildSearchUrl({
        q: f.get('q') || '', cat: f.get('cat') || '', city: f.get('city') || '',
        min: f.get('min') || '', max: f.get('max') || '',
        photos: f.get('photos') ? '1' : '', sort
      });
    });

    const saveBtn = document.getElementById('saveSearch');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      const hash = location.hash || '#/search';
      const list = loadSearches();
      const at = list.findIndex((x) => x.hash === hash);
      if (at !== -1) {
        list.splice(at, 1);
        saveSearches(list);
        saveBtn.classList.remove('on');
        saveBtn.innerHTML = icon('bell', 'ico-sm') + 'حفظ البحث';
        toast('اتشال من المحفوظ');
        return;
      }
      list.unshift({ hash, label: searchLabel({ q, cat, city, min, max }) });
      saveSearches(list);
      saveBtn.classList.add('on');
      saveBtn.innerHTML = icon('bell', 'ico-sm') + 'محفوظ';
      toast('البحث اتحفظ على تليفونك');
    });
  }

  function isSavedSearch() {
    const hash = location.hash || '#/search';
    return loadSearches().some((x) => x.hash === hash);
  }

  function buildSearchUrl(o) {
    const p = new URLSearchParams();
    if (o.q) p.set('q', o.q);
    if (o.cat) p.set('cat', o.cat);
    if (o.city) p.set('city', o.city);
    if (o.min) p.set('min', o.min);
    if (o.max) p.set('max', o.max);
    if (o.photos) p.set('photos', '1');
    if (o.sort && o.sort !== 'new') p.set('sort', o.sort);
    const s = p.toString();
    return '#/search' + (s ? '?' + s : '');
  }

  /* ---------- تفاصيل إعلان ---------- */
  async function renderListing(id) {
    app.innerHTML = '<div class="loading">بنجيب الإعلان…</div>';
    const i = (lastSaved && lastSaved.id === id) ? lastSaved : await db.get(id);
    if (!i) {
      app.innerHTML = emptyState('sad', 'الإعلان مش موجود', 'يمكن اتمسح أو اللينك غلط.', '#/', 'ارجع للسوق');
      return;
    }
    if (db.bumpView) db.bumpView(i.id);
    const c = catOf(i.category);
    const shots = (i.images && i.images.length)
      ? i.images.map((src) => '<div class="shot"><img src="' + src + '" alt=""></div>').join('')
      : '<div class="empty">' + icon(i.category, 'ico-xl') + '</div>';
    const isFav = FAVS.indexOf(i.id) !== -1;
    const phone = i.phone || '';
    /* رسالة واتساب جاهزة فيها اسم الإعلان ولينكه (فكرة من Claude) */
    const listingUrl = location.href.split('#')[0] + '#/listing/' + i.id;
    const wa = phone ? waLink(phone, 'السلام عليكم، بخصوص إعلانك «' + i.title + '» على ' + C.appName + ':\n' + listingUrl) : '';

    app.innerHTML =
      '<a class="back" href="#/">→ رجوع للسوق</a>' +
      '<div class="gallery">' + shots + '</div>' +
      '<div class="detail-head">' +
        '<h1>' + esc(i.title) + '</h1>' +
        '<div class="detail-price">' + esc(money(i.price)) + '</div>' +
        '<div class="chips"><span class="chip">' + icon(i.category, 'ico-sm') + esc(c.name) + '</span>' +
          '<span class="chip">' + icon('pin', 'ico-sm') + esc(placeOf(i)) + '</span>' +
          '<span class="chip">' + icon('clock', 'ico-sm') + esc(timeAgo(i.createdAt)) + '</span>' +
          (i.views ? '<span class="chip">' + icon('eye', 'ico-sm') + i.views + '</span>' : '') +
        '</div>' +
      '</div>' +
      (i.desc ? '<div class="panel"><h3>التفاصيل</h3><div class="desc">' + esc(i.desc) + '</div></div>' : '') +
      '<div class="panel">' +
        '<a class="seller" href="#/seller/' + encodeURIComponent(sellerKeyOf(i)) + '">' +
          (i.sellerPhoto ? '<img class="avatar" src="' + esc(i.sellerPhoto) + '" alt="">' : '<div class="avatar">' + esc(sellerInitial(i)) + '</div>') +
          '<div><b>' + esc(sellerNameOf(i)) + '</b><div class="meta">' + esc(phone || 'من غير رقم') + ' · شوف إعلاناته ←</div></div>' +
        '</a>' +
        '<div class="hr"></div>' +
        '<div class="actions" style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn sm' + (isFav ? ' primary' : '') + '" id="favToggle" type="button">' + (isFav ? '♥ في المفضلة' : '♡ ضيف للمفضلة') + '</button>' +
          '<button class="btn sm' + (CART.indexOf(i.id) !== -1 ? ' primary' : '') + '" id="cartToggle" type="button">' + (CART.indexOf(i.id) !== -1 ? 'في السلة ✓' : 'ضيف للسلة') + '</button>' +
          '<button class="btn sm" id="shareListing" type="button">شارك الإعلان</button>' +
          (i.owner === 'me'
            ? '<a class="btn sm" href="#/edit/' + esc(i.id) + '">تعديل</a><button class="btn sm danger" id="delListing" type="button">امسح الإعلان</button>'
            : '') +
        '</div>' +
      '</div>' +
      ((phone || i.owner !== 'me')
        ? '<div class="sticky-actions">' +
            (i.owner !== 'me' ? '<button class="btn primary" id="msgSeller" type="button">رسالة</button>' : '') +
            (phone ? '<a class="btn' + (i.owner === 'me' ? ' primary' : '') + '" href="tel:+' + esc(intlPhone(phone)) + '">اتصل</a>' : '') +
            (phone && i.whatsapp ? '<a class="btn wa" href="' + wa + '" target="_blank" rel="noopener">واتساب</a>' : '') +
          '</div>'
        : '');

    const favBtn = document.getElementById('favToggle');
    if (favBtn) favBtn.addEventListener('click', async () => {
      const now = await toggleFav(i.id);
      favBtn.textContent = now ? '♥ في المفضلة' : '♡ ضيف للمفضلة';
      favBtn.classList.toggle('primary', now);
    });

    const cartBtn = document.getElementById('cartToggle');
    if (cartBtn) cartBtn.addEventListener('click', () => {
      toggleCart(i.id);
      cartBtn.textContent = CART.indexOf(i.id) !== -1 ? 'في السلة ✓' : 'ضيف للسلة';
      cartBtn.classList.toggle('primary', CART.indexOf(i.id) !== -1);
    });

    const msgBtn = document.getElementById('msgSeller');
    if (msgBtn) msgBtn.addEventListener('click', () => openChatFor(i));

    const sh = document.getElementById('shareListing');
    if (sh) sh.addEventListener('click', () => shareListing(i));

    const del = document.getElementById('delListing');
    if (del) del.addEventListener('click', async () => {
      if (!confirm('متأكد تمسح الإعلان؟')) return;
      await db.remove(i.id);
      toast('الإعلان اتمسح');
      location.hash = '#/mine';
    });
  }

  async function shareListing(i) {
    const url = location.href;
    const text = i.title + ' — ' + money(i.price) + ' — ' + C.appName;
    try {
      if (navigator.share) { await navigator.share({ title: C.appName, text, url }); return; }
      await navigator.clipboard.writeText(text + '\n' + url);
      toast('اللينك اتنسخ');
    } catch (e) { /* المستخدم قفل المشاركة */ }
  }

  /* ---------- نشر / تعديل ---------- */
  async function renderForm(editId) {
    if (isGuest()) {
      app.innerHTML = '<a class="back" href="#/">→ رجوع</a>' + loginPrompt('عشان تنشر إعلان لازم تسجل دخول');
      const b = document.getElementById('loginNow');
      if (b) b.addEventListener('click', doSignIn);
      return;
    }
    let item = null;
    if (editId) {
      item = await db.get(editId);
      if (!item) { app.innerHTML = emptyState('sad', 'الإعلان مش موجود', '', '#/mine', 'إعلاناتي'); return; }
    }
    const v = item || { title: '', desc: '', price: '', category: '', city: '', area: '', phone: lastPhone(), whatsapp: true, images: [], sellerName: myName() || lastName(), isMerchant: false, storeName: '', sellerPhoto: myPhoto() };
    let images = (v.images || []).slice();

    const catOpts = '<option value="">اختار القسم</option>' + C.categories.map((c) =>
      '<option value="' + c.id + '"' + (v.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
    const cityOpts = '<option value="">اختار المحافظة</option>' + C.cities.map((c) =>
      '<option value="' + esc(c) + '"' + (v.city === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('');

    app.innerHTML =
      '<a class="back" href="' + (editId ? '#/listing/' + esc(editId) : '#/') + '">→ رجوع</a>' +
      '<div class="section-head"><h2>' + (editId ? 'تعديل الإعلان' : 'إعلان جديد') + '</h2></div>' +
      '<form class="form" id="listingForm" novalidate>' +
        '<div class="field-box"><label for="f-title">عنوان الإعلان *</label>' +
          '<input class="input" id="f-title" name="title" maxlength="70" value="' + esc(v.title) + '" placeholder="مثال: تليفون سامسونج A15 حالة زي الجديد"></div>' +

        '<div class="field-box"><label>الصور <span class="hint">(لحد ' + C.maxPhotos + ' صور)</span></label>' +
          '<div class="photos" id="photos"></div>' +
          '<div class="hint">صوّر الحاجة بنور كويس، أول صورة هي اللي بتظهر في السوق.</div>' +
          '<input type="file" id="fileInput" accept="image/*" multiple>' +
        '</div>' +

        '<div class="two">' +
          '<div class="field-box"><label for="f-price">السعر (' + esc(C.currency) + ')</label>' +
            '<input class="input" id="f-price" name="price" type="number" inputmode="numeric" min="0" value="' + (v.price === null || v.price === undefined ? '' : esc(v.price)) + '" placeholder="سيبها فاضية لو على السعر"></div>' +
          '<div class="field-box"><label for="f-cat">القسم *</label>' +
            '<select class="select" id="f-cat" name="category">' + catOpts + '</select></div>' +
        '</div>' +

        '<div class="two">' +
          '<div class="field-box"><label for="f-city">المحافظة *</label>' +
            '<select class="select" id="f-city" name="city">' + cityOpts + '</select></div>' +
          '<div class="field-box"><label for="f-area">المنطقة</label>' +
            '<input class="input" id="f-area" name="area" maxlength="40" value="' + esc(v.area) + '" placeholder="مثال: مدينة نصر"></div>' +
        '</div>' +

        '<div class="field-box"><label for="f-desc">تفاصيل الإعلان</label>' +
          '<textarea class="textarea" id="f-desc" name="desc" maxlength="1200" placeholder="اكتب حالة الحاجة، سبب البيع، أي تفاصيل تهم اللي هيشتري">' + esc(v.desc) + '</textarea></div>' +

        '<div class="field-box"><label for="f-phone">رقم التواصل *</label>' +
          '<input class="input" id="f-phone" name="phone" type="tel" inputmode="tel" value="' + esc(v.phone) + '" placeholder="01xxxxxxxxx"></div>' +
        '<label class="check"><input type="checkbox" id="f-wa" name="whatsapp"' + (v.whatsapp ? ' checked' : '') + '> واتساب متاح على نفس الرقم</label>' +

        '<div class="field-box"><label for="f-seller">اسمك *</label>' +
          '<input class="input" id="f-seller" name="sellerName" maxlength="40" value="' + esc(v.sellerName || '') + '" placeholder="الاسم اللي هيظهر للناس"></div>' +
        '<label class="check"><input type="checkbox" id="f-merchant" name="isMerchant"' + (v.isMerchant ? ' checked' : '') + '> أنا تاجر أو صاحب محل/خدمة</label>' +
        '<div class="field-box" id="storeBox"' + (v.isMerchant ? '' : ' style="display:none"') + '>' +
          '<label for="f-store">اسم المحل أو النشاط</label>' +
          '<input class="input" id="f-store" name="storeName" maxlength="50" value="' + esc(v.storeName || '') + '" placeholder="مثال: ورشة النور للنجارة"></div>' +

        '<button class="btn primary block" type="submit" id="saveBtn">' + (editId ? 'احفظ التعديل' : 'انشر الإعلان') + '</button>' +
      '</form>';

    const photosEl = document.getElementById('photos');
    const fileInput = document.getElementById('fileInput');

    function drawPhotos() {
      const slots = images.map((src, idx) =>
        '<div class="photo-slot"><img src="' + src + '" alt=""><button class="del" data-del-img="' + idx + '" type="button">✕</button></div>'
      ).join('');
      const add = images.length < C.maxPhotos
        ? '<button class="photo-slot add" type="button" id="addPhoto">+<span>ضيف صورة</span></button>'
        : '';
      photosEl.innerHTML = slots + add;
      const addBtn = document.getElementById('addPhoto');
      if (addBtn) addBtn.addEventListener('click', () => fileInput.click());
    }
    drawPhotos();

    photosEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-del-img]');
      if (b) { images.splice(Number(b.dataset.delImg), 1); drawPhotos(); }
    });

    fileInput.addEventListener('change', async () => {
      const files = Array.from(fileInput.files || []);
      fileInput.value = '';
      for (const f of files) {
        if (images.length >= C.maxPhotos) { toast('الحد ' + C.maxPhotos + ' صور'); break; }
        try {
          const dataUrl = await compressImage(f);
          images.push(dataUrl);
          drawPhotos();
        } catch (err) { toast('مش عارف أقرا الصورة دي'); }
      }
    });

    const merch = document.getElementById('f-merchant');
    const storeBox = document.getElementById('storeBox');
    if (merch) merch.addEventListener('change', () => {
      storeBox.style.display = merch.checked ? '' : 'none';
    });

    const form = document.getElementById('listingForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const title = String(f.get('title') || '').trim();
      const category = String(f.get('category') || '');
      const city = String(f.get('city') || '');
      const phone = String(f.get('phone') || '').replace(/[^\d]/g, '');
      if (title.length < 4) return toast('اكتب عنوان واضح للإعلان');
      if (!category) return toast('اختار القسم');
      if (!city) return toast('اختار المحافظة');
      if (phone.length < 10) return toast('اكتب رقم موبايل صحيح');
      const sellerName = String(f.get('sellerName') || '').trim();
      if (sellerName.length < 2) return toast('اكتب اسمك اللي هيظهر للناس');
      const isMerchant = !!f.get('isMerchant');
      const storeName = String(f.get('storeName') || '').trim();
      if (isMerchant && storeName.length < 2) return toast('اكتب اسم المحل أو النشاط');

      const payload = {
        title, category, city,
        area: String(f.get('area') || '').trim(),
        desc: String(f.get('desc') || '').trim(),
        price: String(f.get('price') || '').trim() === '' ? null : Number(f.get('price')),
        phone,
        whatsapp: !!f.get('whatsapp'),
        sellerName, isMerchant, storeName, sellerPhoto: myPhoto(),
        images
      };
      const btn = document.getElementById('saveBtn');
      btn.disabled = true;
      btn.textContent = 'بنحفظ…';
      try {
        let saved;
        if (editId) saved = await db.update(editId, payload);
        else saved = await db.create(payload);
        saveLastPhone(phone);
        saveLastName(sellerName);
        lastSaved = saved;
        toast(editId ? 'التعديل اتحفظ' : 'إعلانك اتنشر');
        location.hash = '#/listing/' + saved.id;
      } catch (err) {
        btn.disabled = false;
        btn.textContent = editId ? 'احفظ التعديل' : 'انشر الإعلان';
        toast(err && err.message ? err.message : 'حصلت مشكلة في الحفظ');
      }
    });
  }

  function compressImage(file, maxSide, quality) {
    maxSide = maxSide || 900;
    quality = quality || 0.62;
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(cv.toDataURL('image/jpeg', quality));
        } catch (err) { URL.revokeObjectURL(url); reject(err); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
      img.src = url;
    });
  }

  function lastPhone() {
    try { return localStorage.getItem('souq:lastPhone') || ''; } catch (e) { return ''; }
  }
  function saveLastPhone(p) {
    try { localStorage.setItem('souq:lastPhone', p); } catch (e) {}
  }
  function lastName() {
    try { return localStorage.getItem('souq:lastName') || ''; } catch (e) { return ''; }
  }
  function saveLastName(n) {
    try { localStorage.setItem('souq:lastName', n); } catch (e) {}
  }

  /* ---------- التجار والبايعين ---------- */
  function groupBySeller(items) {
    const map = new Map();
    items.forEach((i) => {
      const k = sellerKeyOf(i);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(i);
    });
    return map;
  }

  function storeCard(st) {
    const name = st.name || 'بايع';
    return '<a class="store-card" href="#/seller/' + encodeURIComponent(st.key) + '">' +
      '<div class="avatar">' + esc(name.trim().slice(0, 1) || '؟') + '</div>' +
      '<div class="store-info"><b>' + esc(name) + '</b><span>' + st.count + ' إعلان</span></div>' +
      '</a>';
  }

  function storesSection(items) {
    const stores = [];
    groupBySeller(items).forEach((list, key) => {
      if (list.some((i) => i.isMerchant) || list.length >= 2) {
        stores.push({ key: key, name: list[0].storeName || list[0].sellerName || 'بايع', count: list.length });
      }
    });
    if (!stores.length) return '';
    return '<div class="section">' +
      '<div class="section-head"><h2>تجار وخدمات</h2><a href="#/stores">شوف الكل</a></div>' +
      '<div class="store-row">' + stores.slice(0, 6).map(storeCard).join('') + '</div></div>';
  }

  async function renderStores() {
    app.innerHTML = '<div class="loading">بنجيب التجار…</div>';
    const all = await db.list({});
    const stores = [];
    groupBySeller(all).forEach((list, key) => {
      stores.push({
        key: key,
        name: list[0].storeName || list[0].sellerName || 'بايع',
        count: list.length,
        merchant: list.some((i) => i.isMerchant)
      });
    });
    stores.sort((a, b) => (b.merchant ? 1 : 0) - (a.merchant ? 1 : 0) || b.count - a.count);
    app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
      '<div class="section-head"><h2>تجار وخدمات</h2><span class="chip">' + stores.length + '</span></div>' +
      (stores.length
        ? '<div class="store-grid">' + stores.map(storeCard).join('') + '</div>'
        : emptyState('box', 'مفيش تجار لسه', 'أول واحد ينشر إعلاناته هيظهر هنا.', '#/new', 'انشر إعلان'));
  }

  async function renderSeller(key) {
    app.innerHTML = '<div class="loading">بنجيب إعلانات البايع…</div>';
    const all = await db.list({});
    const items = all.filter((i) => sellerKeyOf(i) === key);
    if (!items.length) {
      app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
        emptyState('sad', 'مفيش إعلانات', 'يمكن الإعلانات اتمسحت أو اللينك قديم.', '#/', 'ارجع للسوق');
      return;
    }
    const name = items[0].storeName || items[0].sellerName || 'بايع';
    const merchant = items.some((i) => i.isMerchant);
    const phone = (items.find((i) => i.phone) || {}).phone || '';
    const places = Array.from(new Set(items.map((i) => i.city).filter(Boolean))).slice(0, 3).join(' · ');
    app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
      '<div class="panel seller-head">' +
        '<div class="avatar lg">' + esc(name.trim().slice(0, 1) || '؟') + '</div>' +
        '<div><b>' + esc(name) + '</b><div class="meta">' + (merchant ? 'تاجر · ' : '') +
          items.length + ' إعلان' + (places ? ' · ' + esc(places) : '') + '</div></div>' +
      '</div>' +
      (phone
        ? '<div class="seller-actions">' +
            '<a class="btn primary" href="tel:+' + esc(intlPhone(phone)) + '">اتصل</a>' +
            (items.some((i) => i.whatsapp)
              ? '<a class="btn wa" href="' + waLink(phone, 'السلام عليكم، بخصوص إعلاناتك على ' + C.appName) + '" target="_blank" rel="noopener">واتساب</a>'
              : '') +
          '</div>'
        : '') +
      '<div class="section-head" style="margin-top:16px"><h2>إعلاناته</h2></div>' +
      '<div class="grid">' + items.map(cardHTML).join('') + '</div>';
  }

  /* ---------- السلة ---------- */
  async function renderCart() {
    app.innerHTML = '<div class="loading">بنجهّز السلة…</div>';
    const all = await db.list({});
    const items = CART.map((id) => all.find((i) => i.id === id)).filter(Boolean);
    if (items.length !== CART.length) { CART = items.map((i) => i.id); saveCart(); }
    if (!items.length) {
      app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
        emptyState('cart', 'السلة فاضية', 'ضيف إعلانات للسلة وارجع كمّلها في أي وقت.', '#/', 'اتفرج على السوق');
      return;
    }
    let total = 0;
    let html = '';
    groupBySeller(items).forEach((list, key) => {
      const sellerName = list[0].storeName || list[0].sellerName || 'بايع';
      const gTotal = list.reduce((sum, i) => sum + (i.price || 0), 0);
      total += gTotal;
      const phone = (list.find((i) => i.phone) || {}).phone || '';
      const msg = 'السلام عليكم، عايز أطلب من ' + C.appName + ':\n' +
        list.map((i) => '• ' + i.title + ' — ' + money(i.price)).join('\n') +
        '\nالإجمالي: ' + money(gTotal);
      html += '<div class="panel cart-group">' +
        '<div class="cart-seller"><b>' + esc(sellerName) + '</b>' +
          '<a class="link" href="#/seller/' + encodeURIComponent(key) + '">كل إعلاناته</a></div>' +
        list.map((i) => '<div class="cart-item">' +
          '<div class="thumb">' + (i.images && i.images[0] ? '<img src="' + i.images[0] + '" alt="">' : icon(i.category)) + '</div>' +
          '<div class="ci-body"><a href="#/listing/' + esc(i.id) + '">' + esc(i.title) + '</a><span>' + esc(money(i.price)) + '</span></div>' +
          '<button class="ci-del" data-uncart="' + esc(i.id) + '" type="button" aria-label="شيل من السلة">✕</button>' +
          '</div>').join('') +
        '<div class="cart-total"><span>إجمالي ' + esc(sellerName) + '</span><b>' + esc(money(gTotal)) + '</b></div>' +
        (phone ? '<a class="btn wa block" href="' + waLink(phone, msg) + '" target="_blank" rel="noopener">ابعت الطلب للبايع على واتساب</a>' : '') +
        '</div>';
    });
    app.innerHTML = '<a class="back" href="#/">→ رجوع للسوق</a>' +
      '<div class="section-head"><h2>السلة</h2><span class="chip">' + items.length + '</span></div>' +
      html +
      '<div class="panel cart-summary">' +
        '<div class="cart-total"><span>الإجمالي كله</span><b>' + esc(money(total)) + '</b></div>' +
        '<p class="hint">الطلب بيتبعت للبايع على واتساب، والاتفاق والدفع بينكم على طول. التطبيق مش بياخد فلوس ومش بيحجز حاجة.</p>' +
      '</div>';
  }

  /* ---------- المفضلة ---------- */
  async function renderFavs() {
    app.innerHTML = '<div class="loading">بنجهّز المفضلة…</div>';
    const all = await db.list({});
    const items = all.filter((i) => FAVS.indexOf(i.id) !== -1);
    app.innerHTML = '<div class="section-head"><h2>المفضلة</h2><span class="chip">' + items.length + '</span></div>' +
      (items.length
        ? '<div class="rows">' + items.map((i) => rowHTML(i)).join('') + '</div>'
        : emptyState('heart', 'مفيش حاجة في المفضلة', 'دوس على القلب في أي إعلان يعجبك وهتلاقيه هنا.', '#/', 'اتفرج على السوق'));
  }

  /* ---------- إعلاناتي ---------- */
  async function renderMine() {
    app.innerHTML = '<div class="loading">بنجيب إعلاناتك…</div>';
    const all = await db.list({});
    const mine = all.filter((i) => i.owner === 'me');
    app.innerHTML =
      '<div class="section-head"><h2>إعلاناتي</h2><span class="chip">' + mine.length + '</span></div>' +
      (mine.length
        ? '<div class="rows">' + mine.map((i) => rowHTML(i, { owner: true })).join('') + '</div>'
        : emptyState('box', 'لسه منشرتش حاجة', 'انشر إعلانك الأول وخلي الناس تشوفه.', '#/new', 'انشر إعلان')) +
      '<div class="section" style="margin-top:16px">' + noteLocal() + '</div>';
  }

  /* ---------- المفضلة (تبديل) ---------- */
  async function toggleFav(id) {
    const on = FAVS.indexOf(id) === -1;
    FAVS = await db.setFav(id, on);
    toast(on ? 'اتضاف للمفضلة' : 'اتشال من المفضلة');
    document.querySelectorAll('[data-fav="' + id + '"]').forEach((b) => b.classList.toggle('on', on));
    return on;
  }

  /* ---------- الرسايل (شات داخلي) ---------- */
  let chatTimer = null;

  function stopChatPolling() {
    if (chatTimer) { clearInterval(chatTimer); chatTimer = null; }
  }

  function otherSide(chat) {
    const mine = (ME && ME.uid) || '';
    const isBuyer = mine === chat.buyerUid;
    return {
      isBuyer: isBuyer,
      name: isBuyer ? (chat.sellerName || 'بايع') : (chat.buyerName || 'مشتري'),
      unread: isBuyer ? (chat.unreadBuyer || 0) : (chat.unreadSeller || 0)
    };
  }

  async function refreshChatBadge() {
    const b = document.getElementById('chatBadge');
    if (!b) return;
    if (isGuest()) { b.style.display = 'none'; return; }
    try {
      const list = await db.chats();
      let n = 0;
      list.forEach((c) => { n += otherSide(c).unread || 0; });
      b.textContent = n > 9 ? '9+' : String(n);
      b.style.display = n ? 'inline-flex' : 'none';
    } catch (e) { b.style.display = 'none'; }
  }

  function guestChatState() {
    app.innerHTML = '<div class="empty-state"><div class="big">' + icon('chat') + '</div>' +
      '<h3>الرسايل للمسجلين</h3><p>سجل دخول بحساب جوجل عشان تراسل البايعين وتستقبل ردودهم.</p>' +
      '<button class="btn primary" id="chatSignIn" type="button">سجل دخول</button></div>';
    const b = document.getElementById('chatSignIn');
    if (b) b.onclick = () => doSignIn();
  }

  async function openChatFor(listing) {
    if (isGuest()) { toast('سجل دخول الأول عشان تراسل البايع'); doSignIn(); return; }
    try {
      const chat = await db.chatOpen(listing, { name: myName() || 'مشتري' });
      location.hash = '#/chat/' + encodeURIComponent(chat.id);
    } catch (e) {
      toast(e && e.message ? e.message : 'مش عارف أفتح المحادثة');
    }
  }

  async function renderChats() {
    stopChatPolling();
    if (isGuest()) { guestChatState(); return; }
    app.innerHTML = '<div class="loading">بنجيب الرسايل…</div>';
    let list = [];
    try { list = await db.chats(); } catch (e) { list = []; }
    if (!list.length) {
      app.innerHTML = emptyState('chat', 'مفيش رسايل لسه', 'لما تراسل بايع أو حد يراسلك، المحادثة هتظهر هنا.', '#/search', 'دوّر على إعلان');
      return;
    }
    app.innerHTML = '<div class="section">' +
      '<div class="section-head"><h2>رسايلي</h2></div>' +
      '<div class="saved-list">' + list.map((c) => {
        const o = otherSide(c);
        return '<a class="chat-row" href="#/chat/' + encodeURIComponent(c.id) + '">' +
          '<div class="avatar">' + esc((o.name || '؟').trim().slice(0, 1)) + '</div>' +
          '<div class="chat-mid"><b>' + esc(o.name) + '</b>' +
          '<span class="chat-sub">' + esc(c.listingTitle || '') + '</span>' +
          '<span class="chat-last">' + esc(c.lastText || 'ابدأ الكلام') + '</span></div>' +
          '<div class="chat-side">' + (o.unread ? '<span class="badge">' + (o.unread > 9 ? '9+' : o.unread) + '</span>' : '') +
          '<small>' + esc(timeAgo(c.lastAt)) + '</small></div></a>';
      }).join('') + '</div></div>';
    refreshChatBadge();
  }

  async function renderChat(id) {
    stopChatPolling();
    if (isGuest()) { guestChatState(); return; }
    app.innerHTML = '<div class="loading">بنجهّز المحادثة…</div>';
    const chat = await db.chatGet(id);
    if (!chat) { app.innerHTML = emptyState('sad', 'المحادثة مش موجودة', 'يمكن اتمسحت.', '#/chats', 'ارجع للرسايل'); return; }
    const o = otherSide(chat);
    const link = location.href.split('#')[0] + '#/listing/' + chat.listingId;

    app.innerHTML =
      '<div class="chat-head">' +
        '<a class="chat-back" href="#/chats">›</a>' +
        '<div><b>' + esc(o.name) + '</b><small>' + esc(chat.listingTitle || '') + '</small></div>' +
      '</div>' +
      '<div class="chat-listing"><a href="#/listing/' + esc(chat.listingId) + '">' + icon('box', 'ico-sm') + esc(chat.listingTitle || 'الإعلان') + '</a></div>' +
      '<div class="chat-body" id="chatBody"><div class="loading">…</div></div>' +
      '<div class="quick-row">' +
        ['آخر سعر؟', 'متاح لسه؟', 'فين المكان؟'].map((t) => '<button class="pill quick" type="button" data-quick="' + esc(t) + '">' + esc(t) + '</button>').join('') +
      '</div>' +
      '<form class="chat-form" id="chatForm">' +
        '<input id="chatInput" class="input" type="text" placeholder="اكتب رسالتك…" autocomplete="off">' +
        '<button class="btn primary" type="submit">ابعت</button>' +
      '</form>';

    let lastCount = -1;
    async function paint(first) {
      let msgs = [];
      try { msgs = await db.chatMessages(chat.id); } catch (e) { msgs = []; }
      const body = document.getElementById('chatBody');
      if (!body) return;
      if (msgs.length === lastCount && !first) return;
      lastCount = msgs.length;
      const mine = (ME && ME.uid) || '';
      body.innerHTML = msgs.length
        ? msgs.map((m) => '<div class="bubble ' + (m.fromUid === mine ? 'mine' : 'theirs') + '">' +
            '<div>' + esc(m.text) + '</div><small>' + esc(timeAgo(m.at)) + '</small></div>').join('')
        : '<div class="chat-empty">لسه مفيش رسايل — ابدأ بالكلام.</div>';
      body.scrollTop = body.scrollHeight;
      const input = document.getElementById('chatInput');
      if (input && !input.value.trim() && !msgs.length) {
        input.value = 'مرحبًا، بخصوص إعلانك «' + (chat.listingTitle || '') + '» على ' + C.appName + ':\n' + link;
      }
    }
    await paint(true);
    await db.chatRead(chat, o.isBuyer);
    refreshChatBadge();

    chatTimer = setInterval(() => { paint(false); }, 7000);

    const quick = document.querySelector('.quick-row');
    if (quick) quick.addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick]');
      if (!b) return;
      const input = document.getElementById('chatInput');
      input.value = b.dataset.quick;
      input.focus();
    });
    const form = document.getElementById('chatForm');
    if (form) form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      try {
        await db.chatSend(chat, text, myName() || '');
        lastCount = -1;
        await paint(true);
      } catch (err) { toast(err && err.message ? err.message : 'الرسالة مابعتتش'); }
    });
  }

  /* ---------- التوجيه ---------- */
  function setActiveTab(root) {
    const map = { '': 'home', search: 'search', new: 'new', favs: 'favs', mine: 'mine', listing: 'home', edit: 'mine', chats: 'chats', chat: 'chats' };
    const active = map[root] || 'home';
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === active));
  }

  async function route() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = hash.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = new URLSearchParams(qs || '');
    const root = parts[0] || '';
    stopChatPolling();
    setActiveTab(root);
    document.body.classList.toggle('no-tabbar', root === 'listing' || root === 'new' || root === 'edit');
    window.scrollTo(0, 0);
    try {
      if (!root) return await renderHome();
      if (root === 'search') return await renderSearch(params);
      if (root === 'listing' && parts[1]) return await renderListing(parts[1]);
      if (root === 'new') return await renderForm();
      if (root === 'edit' && parts[1]) return await renderForm(parts[1]);
      if (root === 'favs') return await renderFavs();
      if (root === 'mine') return await renderMine();
      if (root === 'account') return await renderAccount();
      if (root === 'cart') return await renderCart();
      if (root === 'chats') return await renderChats();
      if (root === 'chat' && parts[1]) return await renderChat(decodeURIComponent(parts[1]));
      if (root === 'stores') return await renderStores();
      if (root === 'seller' && parts[1]) return await renderSeller(decodeURIComponent(parts[1]));
      location.hash = '#/';
    } catch (e) {
      if (db.mode === 'firestore' && !dbFallback) {
        dbFallback = true;
        db = window.SouqDB.create({ dataMode: 'local', categories: C.categories });
        return await route();
      }
      app.innerHTML = '<div class="empty-state"><div class="big">' + icon('warn') + '</div><h3>حصلت مشكلة</h3><p>' +
        esc(e && e.message ? e.message : 'حاول تاني') + '</p><a class="btn primary" href="#/">ارجع للسوق</a></div>';
    }
  }

  /* ---------- أحداث عامة ---------- */
  document.addEventListener('click', async (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      e.stopPropagation();
      await toggleFav(fav.dataset.fav);
      if (fav.classList.contains('fav-btn-row')) {
        const on = FAVS.indexOf(fav.dataset.fav) !== -1;
        fav.textContent = on ? '♥ في المفضلة' : '♡ ضيف للمفضلة';
      }
      return;
    }
    const uncart = e.target.closest('[data-uncart]');
    if (uncart) {
      e.preventDefault();
      toggleCart(uncart.dataset.uncart);
      route();
      return;
    }
    const addcart = e.target.closest('[data-cart]');
    if (addcart) {
      e.preventDefault();
      e.stopPropagation();
      toggleCart(addcart.dataset.cart);
      return;
    }
    const clr = e.target.closest('[data-clear-searches]');
    if (clr) {
      e.preventDefault();
      saveSearches([]);
      toast('المحفوظ اتمسح');
      route();
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      e.preventDefault();
      if (!confirm('متأكد تمسح الإعلان؟')) return;
      await db.remove(del.dataset.del);
      toast('الإعلان اتمسح');
      route();
    }
  });

  window.addEventListener('hashchange', route);

  const newBtnTop = document.getElementById('newBtn');
  if (newBtnTop) newBtnTop.addEventListener('click', () => { location.hash = '#/new'; });

  const cartBtnTop = document.getElementById('cartBtn');
  if (cartBtnTop) cartBtnTop.addEventListener('click', () => { location.hash = '#/cart'; });

  document.getElementById('shareAppBtn').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) { await navigator.share({ title: C.appName, text: C.tagline, url }); return; }
      await navigator.clipboard.writeText(url);
      toast('لينك التطبيق اتنسخ');
    } catch (e) {}
  });

  /* ---------- PWA ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  /* ---------- بدء ---------- */
  (async function start() {
    document.getElementById('brandName').textContent = C.appName;
    document.getElementById('brandTag').textContent = C.tagline;
    document.title = C.appName + ' — ' + C.tagline;
    try { FAVS = await db.favs(); } catch (e) { FAVS = []; }
    loadCart();
    try { ME = await window.SouqAuth.init(); } catch (e) { ME = null; }
    renderAuthBar();
    window.SouqAuth.onChange((u) => { ME = u; renderAuthBar(); });
    await route();
    refreshChatBadge();
    setInterval(refreshChatBadge, 45000);
  })();
})();
