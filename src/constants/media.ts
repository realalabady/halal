/**
 * صور الواجهة الثابتة.
 *
 * صور فوتوغرافية حقيقية من ويكيميديا كومنز (رخص حرة)، تُحمّل مباشرة من
 * upload.wikimedia.org. استبدلها بتصوير المتجر الخاص عند توفره — العناوين
 * هنا هي المكان الوحيد الذي تحتاج تعديله.
 *
 * ملاحظة: ويكيميديا لا تقدّم إلا مقاسات مصغّرة قياسية (250 / 330 / 500 /
 * 960 / 1280 ...). مقاس غير قياسي في الرابط يرجع خطأ ولا تظهر الصورة.
 */
const commons = (path: string, file: string, w = 1280) =>
  `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;

export const MEDIA = {
  /** كبش عربي بصوف ذهبي ينظر للكاميرا — باب "الحلال" في البطل (4:3) */
  heritageDoor: commons("1/11", "Baaa_-_panoramio.jpg", 960),
  /** خروف كامل واقفاً في الظل، بلا قص — بطاقة قسم الذبائح (طولية) */
  sheepTile: commons("b/bb", "Walachenschaf_Tiergarten_Worms_2011.JPG", 960),
  /** ساعة أبل Series 10 تيتانيوم ذهبي بإضاءة درامية — باب "التقنية" في البطل */
  hero: commons("e/ef", "Apple_Watch_S10._%2854037613714%29.jpg"),
  /** جالكسي S24 ألترا وآيفون وبكسل معاً على خلفية استوديو — بطاقة قسم الجوالات */
  phonesTile: commons("c/c5", "Samsung_Galaxy_S24_Ultra%2C_iPhone_13_Pro%2C_Google_Pixel.jpg", 960),
  /** ساعة أبل بسوار رياضي داكن على خلفية رمادية فاتحة — بطاقة قسم الساعات */
  watchesTile: commons("a/af", "Close_Up_of_Apple_Watch_8.jpg", 960),
  /** آيفون برو تيتانيوم فوق جالكسي S24 ألترا، تصوير استوديو أبيض — قسم القصة (4:5، بلا قص) */
  closeUp: commons("9/9b", "Samsung_Galaxy_S24_Ultra_and_iPhone_13_Pro_Backside.jpg", 960),
  /** جالكسي S24 ألترا على خلفية داكنة هادئة — الشريط العريض (النص فوق الجهة الفارغة) */
  storeWide: commons("b/b0", "Samsung_Galaxy_S24_Ultra_with_dark_Background.jpg"),
  /** طاولة عرض الساعات — صفحة من نحن */
  showroom: commons("3/39", "Apple_Watch_Series_9_1_2023-11-14.jpg", 960),
} as const;

/** صورة بديلة للمنتجات التي لا تحمل صورة */
export const PRODUCT_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Crect width='120' height='120' fill='%23e4e4e7'/%3E%3Crect x='44' y='26' width='32' height='68' rx='8' fill='none' stroke='%23c4c4c8' stroke-width='4'/%3E%3Cpath d='M54 34h12' stroke='%23c4c4c8' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E";
