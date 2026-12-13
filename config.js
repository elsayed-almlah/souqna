/* سوقنا — الإعدادات. كل اللي بيتغير في مكان واحد هنا. */
window.SOUQ_CONFIG = {
  // الاسم مؤقت لحد ما سيد يقول الاسم النهائي — تغييره من السطر ده بس
  appName: 'سوقنا',
  tagline: 'بيع واشتري من الناس',
  currency: 'ج.م',
  maxPhotos: 4,

  // 'local' = الإعلانات محفوظة على التليفون نفسه (شغال دلوقتي)
  // 'firestore' = إعلانات مشتركة بين كل الناس (محتاج مشروع Firebase على حساب جوجل بتاع سيد)
  dataMode: 'firestore',
  firebase: {
    projectId: 'souqna-d1694',
    apiKey: 'AIzaSyDpmjCpbx-bNhzNsQF9KD6QY75EcmKGLKs',
    authDomain: 'souqna-d1694.firebaseapp.com',
    storageBucket: 'souqna-d1694.firebasestorage.app',
    messagingSenderId: '1066619937166',
    appId: '1:1066619937166:web:1cdce344241fde952004df',
    collection: 'listings'
  },

  categories: [
    { id: 'cars',      name: 'عربيات',        emoji: '🚗' },
    { id: 'realestate',name: 'عقارات',        emoji: '🏠' },
    { id: 'phones',    name: 'موبايلات',      emoji: '📱' },
    { id: 'computers', name: 'كمبيوتر',       emoji: '💻' },
    { id: 'furniture', name: 'أثاث وديكور',   emoji: '🛋️' },
    { id: 'appliances',name: 'أجهزة منزلية',  emoji: '🔌' },
    { id: 'clothes',   name: 'ملابس',         emoji: '👕' },
    { id: 'kids',      name: 'أطفال',         emoji: '🧸' },
    { id: 'jobs',      name: 'وظائف',         emoji: '💼' },
    { id: 'services',  name: 'خدمات',         emoji: '🛠️' },
    { id: 'animals',   name: 'حيوانات',       emoji: '🐐' },
    { id: 'sports',    name: 'رياضة',         emoji: '🏀' },
    { id: 'books',     name: 'كتب',           emoji: '📚' },
    { id: 'games',     name: 'ألعاب',         emoji: '🎮' },
    { id: 'other',     name: 'أخرى',          emoji: '✨' }
  ],

  cities: [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية',
    'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد',
    'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'بني سويف', 'الفيوم',
    'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
    'الوادي الجديد', 'مطروح'
  ]
};
