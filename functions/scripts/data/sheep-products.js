/**
 * كتالوج الذبائح — المنتجات الستة كما كانت في المتجر الحي قبل إضافة الأجهزة
 * (نُسخت من stores/halal/products). عدّل sheep-products.json لا هذا الملف.
 *
 * كل منتج يحمل category: "sheep"، وهو عالم "الحلال" في الواجهة
 * (انظر src/constants/categories.ts).
 */
const products = require("./sheep-products.json");

const CATEGORY = {
  id: "sheep",
  name: "الذبائح",
  nameEn: "Sheep",
  icon: "Beef",
  order: 0,
};

module.exports = { products, CATEGORY };
