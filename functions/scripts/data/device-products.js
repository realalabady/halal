/**
 * كتالوج الأجهزة — بيانات المنتجات التي يزرعها seed-products.js.
 *
 * عشرة أجهزة: سبعة جوالات (آيفون، جالكسي، بكسل) وثلاث ساعات أبل. لكل جهاز
 * سعر بالريال شامل الضريبة، ومخزون، ومواصفات مكتوبة كما هي على العلبة.
 *
 * لا تقييمات ولا عدد مراجعات هنا: المتجر لا يملك نظام مراجعات،
 * وأي رقم نكتبه هنا سيكون مختلقاً. واجهة النجوم تختفي تلقائياً دون تقييم.
 *
 * الصور: صور فوتوغرافية حقيقية من ويكيميديا كومنز (رخص حرة)، تُحمّل مباشرة
 * من upload.wikimedia.org بمقاس 960 (مقاس مصغّر قياسي؛ المقاسات غير القياسية
 * ترجع خطأ). لا تتكرر صورة بين جهازين.
 */

// ==================== بنك الصور ====================
// الترتيب مقصود: الصورة الأولى هي الرئيسية في بطاقة المنتج.
const IMG = {
  "iphone-16-pro": [
    // IPhone_16_Pro_-_black.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/IPhone_16_Pro_-_black.jpg/960px-IPhone_16_Pro_-_black.jpg",
    // IPhone_16_Pro_(54251031612).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/IPhone_16_Pro_%2854251031612%29.jpg/960px-IPhone_16_Pro_%2854251031612%29.jpg",
    // IPhone_16_Pro_(54251926676).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/IPhone_16_Pro_%2854251926676%29.jpg/960px-IPhone_16_Pro_%2854251926676%29.jpg",
    // Back_view_of_iPhone_16_Pro_White_Titanium.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Back_view_of_iPhone_16_Pro_White_Titanium.jpg/960px-Back_view_of_iPhone_16_Pro_White_Titanium.jpg",
  ],
  "iphone-16": [
    // Back_view_of_iPhone_16_Ultramarine.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Back_view_of_iPhone_16_Ultramarine.jpg/960px-Back_view_of_iPhone_16_Ultramarine.jpg",
    // IPhone_16_(54251031797).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/IPhone_16_%2854251031797%29.jpg/960px-IPhone_16_%2854251031797%29.jpg",
    // IPhone_16_(54251926561).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/IPhone_16_%2854251926561%29.jpg/960px-IPhone_16_%2854251926561%29.jpg",
    // Back_of_iPhone_16.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Back_of_iPhone_16.jpg/960px-Back_of_iPhone_16.jpg",
  ],
  "iphone-15-pro": [
    // IPhone_Pro_(Max).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/IPhone_Pro_%28Max%29.jpg/960px-IPhone_Pro_%28Max%29.jpg",
    // IPhone_15_Pro.jpeg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/IPhone_15_Pro.jpeg/960px-IPhone_15_Pro.jpeg",
    // IPhone_15_Pro_&_iPhone_15_Pro_Max.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/IPhone_15_Pro_%26_iPhone_15_Pro_Max.jpg/960px-IPhone_15_Pro_%26_iPhone_15_Pro_Max.jpg",
    // Apple_iPhone_15_Pro.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Apple_iPhone_15_Pro.jpg/960px-Apple_iPhone_15_Pro.jpg",
  ],
  "iphone-15": [
    // IPhone_15_&_iPhone_15_Plus.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/IPhone_15_%26_iPhone_15_Plus.jpg/960px-IPhone_15_%26_iPhone_15_Plus.jpg",
    // Apple_iPhone_15.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Apple_iPhone_15.jpg/960px-Apple_iPhone_15.jpg",
    // Apple_iphone.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Apple_iphone.jpg/960px-Apple_iphone.jpg",
    // IPhone_Series.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/IPhone_Series.jpg/960px-IPhone_Series.jpg",
  ],
  "galaxy-s24-ultra": [
    // Samsung_Galaxy_S24_Ultra_and_Pen_with_grey_Background.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Samsung_Galaxy_S24_Ultra_and_Pen_with_grey_Background.jpg/960px-Samsung_Galaxy_S24_Ultra_and_Pen_with_grey_Background.jpg",
    // Samsung_Galaxy_S24_Ultra_Backside.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Samsung_Galaxy_S24_Ultra_Backside.jpg/960px-Samsung_Galaxy_S24_Ultra_Backside.jpg",
    // Samsung_Galaxy_S24_Ultra_with_dark_Background.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Samsung_Galaxy_S24_Ultra_with_dark_Background.jpg/960px-Samsung_Galaxy_S24_Ultra_with_dark_Background.jpg",
    // Samsung_Galaxy_S24_Ultra_with_retail_box,_rear.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Samsung_Galaxy_S24_Ultra_with_retail_box%2C_rear.jpg/960px-Samsung_Galaxy_S24_Ultra_with_retail_box%2C_rear.jpg",
  ],
  "galaxy-s23-ultra": [
    // Samsung_Galaxy_S23_Ultra,_512_GB,_Lavender_mit_S-Pen_20230416_HOF00335_RAW-Export_cens.png
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Samsung_Galaxy_S23_Ultra%2C_512_GB%2C_Lavender_mit_S-Pen_20230416_HOF00335_RAW-Export_cens.png/960px-Samsung_Galaxy_S23_Ultra%2C_512_GB%2C_Lavender_mit_S-Pen_20230416_HOF00335_RAW-Export_cens.png",
    // Samsung_Galaxy_S23_Ultra,_512_GB,_Lavender_20230416_HOF00318_RAW-Export_cens.png
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Samsung_Galaxy_S23_Ultra%2C_512_GB%2C_Lavender_20230416_HOF00318_RAW-Export_cens.png/960px-Samsung_Galaxy_S23_Ultra%2C_512_GB%2C_Lavender_20230416_HOF00318_RAW-Export_cens.png",
    // Samsung_Galaxy_S23_Ultra,_512_GB,_Lavender_20230416_HOF00352_RAW-Export_cens.png
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Samsung_Galaxy_S23_Ultra%2C_512_GB%2C_Lavender_20230416_HOF00352_RAW-Export_cens.png/960px-Samsung_Galaxy_S23_Ultra%2C_512_GB%2C_Lavender_20230416_HOF00352_RAW-Export_cens.png",
    // Back_view_of_Samsung_Galaxy_S23_Ultra_Green.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Back_view_of_Samsung_Galaxy_S23_Ultra_Green.jpg/960px-Back_view_of_Samsung_Galaxy_S23_Ultra_Green.jpg",
  ],
  "pixel-8-pro": [
    // Google_Pixel_8_Pro.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Google_Pixel_8_Pro.jpg/960px-Google_Pixel_8_Pro.jpg",
    // Google_Pixel_8_Pro_with_Google_Pixel_7_Pro.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Google_Pixel_8_Pro_with_Google_Pixel_7_Pro.jpg/960px-Google_Pixel_8_Pro_with_Google_Pixel_7_Pro.jpg",
    // Google_Pixel.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Google_Pixel.jpg/960px-Google_Pixel.jpg",
    // Google_Pixel_8_Pro_and_Google_Pixel_7_Pro.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Google_Pixel_8_Pro_and_Google_Pixel_7_Pro.jpg/960px-Google_Pixel_8_Pro_and_Google_Pixel_7_Pro.jpg",
  ],
  "watch-s10-titanium": [
    // Apple_Watch_(black_&_gold).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Apple_Watch_%28black_%26_gold%29.jpg/960px-Apple_Watch_%28black_%26_gold%29.jpg",
    // Apple_Watch_10.jpeg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Apple_Watch_10.jpeg/960px-Apple_Watch_10.jpeg",
    // Apple_Watch_(aluminum_&_titanium).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Apple_Watch_%28aluminum_%26_titanium%29.jpg/960px-Apple_Watch_%28aluminum_%26_titanium%29.jpg",
    // Apple-Watch.png
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Apple-Watch.png/960px-Apple-Watch.png",
  ],
  "watch-s10-aluminium": [
    // Apple_Watch_Series_10.png
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Apple_Watch_Series_10.png/960px-Apple_Watch_Series_10.png",
    // Apple_Watch_Series.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Apple_Watch_Series.jpg/960px-Apple_Watch_Series.jpg",
    // Apple_Watch_(42mm_&_46mm).jpeg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Apple_Watch_%2842mm_%26_46mm%29.jpeg/960px-Apple_Watch_%2842mm_%26_46mm%29.jpeg",
    // Apple_watch.JPG
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Apple_watch.JPG/960px-Apple_watch.JPG",
  ],
  "watch-s8": [
    // Apple_Watch_Series_8_Midnight_Aluminium_Case.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Apple_Watch_Series_8_Midnight_Aluminium_Case.jpg/960px-Apple_Watch_Series_8_Midnight_Aluminium_Case.jpg",
    // Apple_Watch_8_(cropped).jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Apple_Watch_8_%28cropped%29.jpg/960px-Apple_Watch_8_%28cropped%29.jpg",
    // Apple_Watch_8.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Apple_Watch_8.jpg/960px-Apple_Watch_8.jpg",
    // Apple_Watch_Series_8.jpg
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Apple_Watch_Series_8.jpg/960px-Apple_Watch_Series_8.jpg",
  ],
};

// ==================== الخدمة المشتركة ====================
const PHONE_FEATURES = [
  "جهاز جديد مختوم من الموزّع المعتمد",
  "ضمان الوكيل في مراكز الخدمة المعتمدة",
  "فاتورة رسمية تحمل الرقم التسلسلي",
  "تقسيط بدون فوائد مع تابي وتمارا",
  "شحن مؤمَّن خلال 1 – 3 أيام",
];

const WATCH_FEATURES = [
  "ساعة جديدة مختومة من الموزّع المعتمد",
  "ضمان الوكيل في مراكز الخدمة المعتمدة",
  "فاتورة رسمية تحمل الرقم التسلسلي",
  "تقسيط بدون فوائد مع تابي وتمارا",
  "شحن مؤمَّن خلال 1 – 3 أيام",
];

// كلمة "جوال" في كل وصف جوال مقصودة: رابط قسم الجوالات في الواجهة يبحث بها.
// وأوصاف الساعات تخلو منها حتى لا تظهر الساعات في قسم الجوالات.
const PHONE_SERVICE =
  "ما في العلبة:\n" +
  "الجوال، وكابل الشحن، والكتيّبات. الشاحن يُباع منفصلاً.\n\n" +
  "الضمان والاستبدال:\n" +
  "ضمان الوكيل ضد عيوب التصنيع، واستبدال أو استرجاع خلال 7 أيام والجهاز بحالته الأصلية.\n\n" +
  "الشحن:\n" +
  "شحن مؤمَّن خلال 1 – 3 أيام عمل لكل مناطق المملكة، مع رقم تتبّع.";

const WATCH_SERVICE =
  "ما في العلبة:\n" +
  "الساعة، والسوار، وكابل الشحن المغناطيسي السريع، والكتيّبات.\n\n" +
  "الضمان والاستبدال:\n" +
  "ضمان الوكيل ضد عيوب التصنيع، واستبدال أو استرجاع خلال 7 أيام والساعة بحالتها الأصلية.\n\n" +
  "الشحن:\n" +
  "شحن مؤمَّن خلال 1 – 3 أيام عمل لكل مناطق المملكة، مع رقم تتبّع.";

// ==================== الأجهزة ====================
// الأسعار بالريال السعودي شاملة الضريبة. oldPrice يظهر سعراً مشطوباً فقط
// حين يكون أعلى من price.
const DEVICES = [
  {
    slug: "iphone-16-pro-256",
    kind: "phone",
    name: "آيفون 16 برو 256 جيجا",
    nameEn: "iPhone 16 Pro 256GB",
    brand: "Apple",
    price: 4899,
    oldPrice: 5199,
    stock: 14,
    featured: true,
    short:
      "جوال آيفون 16 برو بهيكل تيتانيوم وشاشة 6.3 بوصة 120 هرتز، ومعالج A18 Pro وزر التحكم بالكاميرا.",
    profile:
      "آيفون 16 برو يجمع شاشة ProMotion أكبر من الجيل السابق مع إطار تيتانيوم أخف وزناً. " +
      "معالج A18 Pro يدير التصوير والألعاب وApple Intelligence دون أن يسخن الجهاز، " +
      "وزر التحكم بالكاميرا يفتح التصوير ويضبط التقريب بلمسة. الكاميرا الرئيسية 48 ميجابكسل " +
      "مع عدسة تقريب بصري 5x وفيديو 4K بمعدل 120 إطاراً.",
    specs: {
      "الشاشة": "6.3 بوصة Super Retina XDR OLED، ProMotion حتى 120 هرتز",
      "المعالج": "A18 Pro",
      "السعة": "256 جيجابايت",
      "الكاميرا الخلفية": "48 + 48 (واسعة جداً) + 12 ميجابكسل (تقريب 5x)",
      "الكاميرا الأمامية": "12 ميجابكسل",
      "الهيكل": "تيتانيوم",
      "المنفذ": "USB‑C (USB 3)",
      "الشريحة": "شريحة فعلية + eSIM",
      "الشبكة": "5G",
      "الوزن": "199 جرام",
    },
    tags: ["آيفون", "Apple", "برو", "5G"],
  },
  {
    slug: "iphone-16-128",
    kind: "phone",
    name: "آيفون 16 128 جيجا",
    nameEn: "iPhone 16 128GB",
    brand: "Apple",
    price: 3399,
    stock: 22,
    featured: false,
    short:
      "جوال آيفون 16 بشاشة 6.1 بوصة ومعالج A18، مع زر الإجراءات وزر التحكم بالكاميرا.",
    profile:
      "آيفون 16 يأخذ مزايا الجيل الاحترافي السابق إلى الفئة الأساسية: زر الإجراءات القابل للتخصيص، " +
      "وزر التحكم بالكاميرا، ومعالج A18 الذي يدعم Apple Intelligence. الكاميرا الرئيسية 48 " +
      "ميجابكسل تلتقط صوراً بدقة عالية وتقريباً بجودة بصرية 2x، والعدستان مرتبتان عمودياً " +
      "لتصوير فيديو مكاني.",
    specs: {
      "الشاشة": "6.1 بوصة Super Retina XDR OLED",
      "المعالج": "A18",
      "السعة": "128 جيجابايت",
      "الكاميرا الخلفية": "48 + 12 ميجابكسل (واسعة جداً)",
      "الكاميرا الأمامية": "12 ميجابكسل",
      "الهيكل": "ألمنيوم وزجاج ملوّن",
      "المنفذ": "USB‑C",
      "الشريحة": "شريحة فعلية + eSIM",
      "الشبكة": "5G",
      "الوزن": "170 جرام",
    },
    tags: ["آيفون", "Apple", "5G"],
  },
  {
    slug: "iphone-15-pro-256",
    kind: "phone",
    name: "آيفون 15 برو 256 جيجا",
    nameEn: "iPhone 15 Pro 256GB",
    brand: "Apple",
    price: 3949,
    oldPrice: 4349,
    stock: 9,
    featured: false,
    short:
      "جوال آيفون 15 برو بإطار تيتانيوم ومعالج A17 Pro وتقريب بصري 3x، بسعر أقل من الجيل الجديد.",
    profile:
      "آيفون 15 برو أول آيفون بإطار تيتانيوم وزر إجراءات ومنفذ USB‑C بسرعة USB 3. " +
      "معالج A17 Pro يدعم ألعاب الكونسول وApple Intelligence، وشاشته ProMotion بمعدل " +
      "120 هرتز. خيار ذكي لمن يريد تجربة البرو كاملة بفارق سعر واضح.",
    specs: {
      "الشاشة": "6.1 بوصة Super Retina XDR OLED، ProMotion حتى 120 هرتز",
      "المعالج": "A17 Pro",
      "السعة": "256 جيجابايت",
      "الكاميرا الخلفية": "48 + 12 (واسعة جداً) + 12 ميجابكسل (تقريب 3x)",
      "الكاميرا الأمامية": "12 ميجابكسل",
      "الهيكل": "تيتانيوم",
      "المنفذ": "USB‑C (USB 3)",
      "الشريحة": "شريحة فعلية + eSIM",
      "الشبكة": "5G",
      "الوزن": "187 جرام",
    },
    tags: ["آيفون", "Apple", "برو", "5G"],
  },
  {
    slug: "iphone-15-128",
    kind: "phone",
    name: "آيفون 15 128 جيجا",
    nameEn: "iPhone 15 128GB",
    brand: "Apple",
    price: 2749,
    oldPrice: 2999,
    stock: 18,
    featured: false,
    short:
      "جوال آيفون 15 بالجزيرة الديناميكية وكاميرا 48 ميجابكسل ومنفذ USB‑C، بألوان زجاجية هادئة.",
    profile:
      "آيفون 15 جلب الجزيرة الديناميكية والكاميرا 48 ميجابكسل إلى الفئة الأساسية، مع ظهر " +
      "زجاجي ملوّن مطفي ومنفذ USB‑C يشحن به الجوال وملحقاته. معالج A16 Bionic سريع في " +
      "الاستخدام اليومي، والبطارية تكفي يوماً كاملاً.",
    specs: {
      "الشاشة": "6.1 بوصة Super Retina XDR OLED",
      "المعالج": "A16 Bionic",
      "السعة": "128 جيجابايت",
      "الكاميرا الخلفية": "48 + 12 ميجابكسل (واسعة جداً)",
      "الكاميرا الأمامية": "12 ميجابكسل",
      "الهيكل": "ألمنيوم وزجاج ملوّن",
      "المنفذ": "USB‑C",
      "الشريحة": "شريحة فعلية + eSIM",
      "الشبكة": "5G",
      "الوزن": "171 جرام",
    },
    tags: ["آيفون", "Apple", "5G"],
  },
  {
    slug: "galaxy-s24-ultra-256",
    kind: "phone",
    name: "سامسونج جالكسي S24 ألترا 256 جيجا",
    nameEn: "Samsung Galaxy S24 Ultra 256GB",
    brand: "Samsung",
    price: 3799,
    oldPrice: 4299,
    stock: 11,
    featured: true,
    short:
      "جوال جالكسي S24 ألترا بإطار تيتانيوم وقلم S Pen مدمج وكاميرا 200 ميجابكسل وتقريب بصري 5x.",
    profile:
      "جالكسي S24 ألترا أكبر شاشة وأقوى كاميرا في عائلة جالكسي لعامه، بإطار تيتانيوم وشاشة " +
      "مسطحة مضادة للانعكاس. القلم S Pen مخزّن داخل الجوال للملاحظات والرسم، وميزات Galaxy AI " +
      "تترجم المكالمات وتلخّص النصوص. سامسونج تعد بسبع سنوات من تحديثات النظام.",
    specs: {
      "الشاشة": "6.8 بوصة QHD+ Dynamic AMOLED 2X، حتى 120 هرتز",
      "المعالج": "Snapdragon 8 Gen 3 for Galaxy",
      "الذاكرة": "12 جيجابايت",
      "السعة": "256 جيجابايت",
      "الكاميرا الخلفية": "200 + 12 (واسعة جداً) + 10 (3x) + 50 ميجابكسل (5x)",
      "البطارية": "5000 مللي أمبير",
      "الهيكل": "تيتانيوم",
      "القلم": "S Pen مدمج",
      "الشبكة": "5G",
      "الوزن": "232 جرام",
    },
    tags: ["سامسونج", "Samsung", "جالكسي", "ألترا", "5G"],
  },
  {
    slug: "galaxy-s23-ultra-256",
    kind: "phone",
    name: "سامسونج جالكسي S23 ألترا 256 جيجا",
    nameEn: "Samsung Galaxy S23 Ultra 256GB",
    brand: "Samsung",
    price: 2899,
    stock: 7,
    featured: false,
    short:
      "جوال جالكسي S23 ألترا بكاميرا 200 ميجابكسل وتقريب بصري 10x وقلم S Pen مدمج، بسعر أقرب.",
    profile:
      "جالكسي S23 ألترا ما زال من أفضل جوالات التصوير الليلي والتقريب البعيد، بعدستي تقريب " +
      "3x و10x ومعالج Snapdragon 8 Gen 2 المخصص لجالكسي. القلم S Pen داخل الجوال، والبطارية " +
      "5000 مللي أمبير تتجاوز يوماً كاملاً من الاستخدام.",
    specs: {
      "الشاشة": "6.8 بوصة QHD+ Dynamic AMOLED 2X، حتى 120 هرتز",
      "المعالج": "Snapdragon 8 Gen 2 for Galaxy",
      "الذاكرة": "12 جيجابايت",
      "السعة": "256 جيجابايت",
      "الكاميرا الخلفية": "200 + 12 (واسعة جداً) + 10 (3x) + 10 ميجابكسل (10x)",
      "البطارية": "5000 مللي أمبير",
      "القلم": "S Pen مدمج",
      "الشبكة": "5G",
      "الوزن": "234 جرام",
    },
    tags: ["سامسونج", "Samsung", "جالكسي", "ألترا", "5G"],
  },
  {
    slug: "pixel-8-pro-128",
    kind: "phone",
    name: "جوجل بكسل 8 برو 128 جيجا",
    nameEn: "Google Pixel 8 Pro 128GB",
    brand: "Google",
    price: 2649,
    stock: 6,
    featured: false,
    short:
      "جوال بكسل 8 برو بمعالج Tensor G3 وكاميرا 50 ميجابكسل وتقريب 5x، مع سبع سنوات من التحديثات.",
    profile:
      "بكسل 8 برو جوال جوجل للتصوير: معالجة الصور بالذكاء الاصطناعي تخرج لقطات متوازنة " +
      "من أول ضغطة، وأدوات مثل Magic Editor وBest Take تعدّل الصورة بعد التقاطها. شاشة Super " +
      "Actua ساطعة تحت الشمس، وأندرويد نقي بتحديثات مباشرة من جوجل لسبع سنوات.",
    specs: {
      "الشاشة": "6.7 بوصة Super Actua LTPO OLED، حتى 120 هرتز",
      "المعالج": "Google Tensor G3",
      "الذاكرة": "12 جيجابايت",
      "السعة": "128 جيجابايت",
      "الكاميرا الخلفية": "50 + 48 (واسعة جداً) + 48 ميجابكسل (5x)",
      "البطارية": "5050 مللي أمبير",
      "الشبكة": "5G",
      "الوزن": "213 جرام",
    },
    tags: ["جوجل", "Google", "بكسل", "أندرويد", "5G"],
  },
  {
    slug: "apple-watch-s10-titanium-46",
    kind: "watch",
    name: "ساعة أبل Series 10 تيتانيوم 46 ملم",
    nameEn: "Apple Watch Series 10 Titanium 46mm",
    brand: "Apple",
    price: 3149,
    stock: 8,
    featured: true,
    short:
      "ساعة أبل Series 10 بهيكل تيتانيوم مصقول وأكبر شاشة في تاريخ السلسلة، مع شريحة اتصال مدمجة.",
    profile:
      "Series 10 أنحف ساعة أبل حتى الآن، بشاشة OLED واسعة الزاوية تبقى مقروءة من الجانب " +
      "وتعرض عقرب الثواني حتى في وضع الشاشة الدائمة. هيكل التيتانيوم المصقول أخف من الفولاذ، " +
      "والنسخة تأتي مع اتصال خلوي لتتلقى المكالمات بدون الآيفون. تشحن إلى 80% في نحو 30 دقيقة، " +
      "وتنبّهك لعلامات انقطاع النفس أثناء النوم.",
    specs: {
      "المقاس": "46 ملم",
      "الهيكل": "تيتانيوم مصقول",
      "الشاشة": "OLED واسعة الزاوية، دائمة التشغيل",
      "المعالج": "S10 SiP",
      "الاتصال": "GPS + خلوي",
      "البطارية": "حتى 18 ساعة، وحتى 36 ساعة بوضع الطاقة المنخفضة",
      "الشحن": "سريع: 80% في نحو 30 دقيقة",
      "مقاومة الماء": "50 متراً، ومقياس عمق حتى 6 أمتار",
      "الصحة": "تخطيط القلب، الأكسجين في الدم، تنبيهات انقطاع النفس أثناء النوم",
      "التوافق": "يتطلب آيفون XS أو أحدث",
    },
    tags: ["ساعة أبل", "Apple Watch", "تيتانيوم", "ساعة ذكية"],
  },
  {
    slug: "apple-watch-s10-aluminium-46",
    kind: "watch",
    name: "ساعة أبل Series 10 ألمنيوم 46 ملم",
    nameEn: "Apple Watch Series 10 Aluminium 46mm",
    brand: "Apple",
    price: 1749,
    stock: 19,
    featured: false,
    short:
      "ساعة أبل Series 10 بهيكل ألمنيوم خفيف وشاشة واسعة الزاوية، للرياضة والنوم والعمل.",
    profile:
      "نفس شاشة Series 10 الكبيرة ومعالج S10 بهيكل ألمنيوم أخف وزناً وسعر أقرب. تتابع " +
      "التمارين والنوم ونبض القلب، وتقيس عمق الماء وحرارته أثناء السباحة، وتنبّهك عند السقوط " +
      "أو الحوادث. السوار الرياضي قابل للتبديل بأي سوار 46 ملم.",
    specs: {
      "المقاس": "46 ملم",
      "الهيكل": "ألمنيوم",
      "الشاشة": "OLED واسعة الزاوية، دائمة التشغيل",
      "المعالج": "S10 SiP",
      "الاتصال": "GPS",
      "البطارية": "حتى 18 ساعة، وحتى 36 ساعة بوضع الطاقة المنخفضة",
      "الشحن": "سريع: 80% في نحو 30 دقيقة",
      "مقاومة الماء": "50 متراً، ومقياس عمق حتى 6 أمتار",
      "الصحة": "تخطيط القلب، الأكسجين في الدم، تتبّع النوم",
      "التوافق": "يتطلب آيفون XS أو أحدث",
    },
    tags: ["ساعة أبل", "Apple Watch", "ساعة ذكية", "رياضة"],
  },
  {
    slug: "apple-watch-s8-45-midnight",
    kind: "watch",
    name: "ساعة أبل Series 8 ألمنيوم 45 ملم – ميدنايت",
    nameEn: "Apple Watch Series 8 Aluminium 45mm Midnight",
    brand: "Apple",
    price: 1199,
    oldPrice: 1449,
    stock: 5,
    featured: false,
    short:
      "ساعة أبل Series 8 بلون ميدنايت، بمستشعر الحرارة واكتشاف الحوادث، بأقل سعر لساعة أبل كاملة المزايا.",
    profile:
      "Series 8 أضافت مستشعر حرارة الجسم واكتشاف حوادث السيارات، مع تخطيط القلب وقياس " +
      "الأكسجين في الدم. الشاشة دائمة التشغيل مقاومة للتشقق، والسوار الرياضي بلون ميدنايت " +
      "يناسب الدوام والنادي. الكمية المتبقية محدودة.",
    specs: {
      "المقاس": "45 ملم",
      "الهيكل": "ألمنيوم – ميدنايت",
      "الشاشة": "Retina دائمة التشغيل",
      "المعالج": "S8 SiP",
      "الاتصال": "GPS",
      "البطارية": "حتى 18 ساعة، وحتى 36 ساعة بوضع الطاقة المنخفضة",
      "مقاومة الماء": "50 متراً",
      "الصحة": "تخطيط القلب، الأكسجين في الدم، مستشعر الحرارة، اكتشاف الحوادث",
    },
    tags: ["ساعة أبل", "Apple Watch", "ساعة ذكية", "عرض"],
  },
];

// slug الجهاز ↔ مجموعة صوره في IMG
const IMG_KEY = {
  "iphone-16-pro-256": "iphone-16-pro",
  "iphone-16-128": "iphone-16",
  "iphone-15-pro-256": "iphone-15-pro",
  "iphone-15-128": "iphone-15",
  "galaxy-s24-ultra-256": "galaxy-s24-ultra",
  "galaxy-s23-ultra-256": "galaxy-s23-ultra",
  "pixel-8-pro-128": "pixel-8-pro",
  "apple-watch-s10-titanium-46": "watch-s10-titanium",
  "apple-watch-s10-aluminium-46": "watch-s10-aluminium",
  "apple-watch-s8-45-midnight": "watch-s8",
};

function build() {
  return DEVICES.map((d) => {
    const isPhone = d.kind === "phone";
    const product = {
      name: d.name,
      nameEn: d.nameEn,
      slug: d.slug,
      shortDescription: d.short,
      description: [d.short, d.profile, isPhone ? PHONE_SERVICE : WATCH_SERVICE].join("\n\n"),
      price: d.price,
      stock: d.stock,
      featured: d.featured,
      brand: d.brand,
      category: isPhone ? "phones" : "watches",
      features: isPhone ? PHONE_FEATURES : WATCH_FEATURES,
      tags: [isPhone ? "جوالات" : "ساعات ذكية", ...d.tags],
      specs: d.specs,
      images: IMG[IMG_KEY[d.slug]],
    };
    if (d.oldPrice && d.oldPrice > d.price) product.oldPrice = d.oldPrice;
    return product;
  });
}

// أقسام المتجر — نفس المعرّفات في src/constants/categories.ts
const CATEGORIES = [
  { id: "phones", name: "الجوالات", nameEn: "Smartphones", icon: "Smartphone", order: 1 },
  { id: "watches", name: "الساعات الذكية", nameEn: "Smartwatches", icon: "Watch", order: 2 },
];

module.exports = { products: build(), DEVICES, CATEGORIES };
