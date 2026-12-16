// المتجر عالمان: "الحلال" (الذبائح) و"التقنية" (الجوالات والساعات).
// كل قسم ينتمي إلى عالم واحد. معرّف القسم (id) هو قيمة الحقل `category` في كل
// منتج، وهو نفسه معرّف المستند في stores/{storeId}/categories.

export type StoreGroupId = "heritage" | "tech";

export interface StoreGroup {
  id: StoreGroupId;
  name: string;
}

export interface StoreCategory {
  id: string;
  name: string;
  nameEn: string;
  group: StoreGroupId;
}

export const GROUPS: StoreGroup[] = [
  { id: "heritage", name: "الحلال" },
  { id: "tech", name: "الجوالات والساعات" },
];

export const CATEGORIES: StoreCategory[] = [
  { id: "sheep", name: "الذبائح", nameEn: "Sheep", group: "heritage" },
  { id: "phones", name: "الجوالات", nameEn: "Smartphones", group: "tech" },
  { id: "watches", name: "الساعات الذكية", nameEn: "Smartwatches", group: "tech" },
];

export const categoryUrl = (id: string) => `/products?category=${id}`;
export const groupUrl = (id: StoreGroupId) => `/products?group=${id}`;

/** معرّفات أقسام عالم معيّن */
export const categoriesOf = (group: StoreGroupId) =>
  CATEGORIES.filter((c) => c.group === group).map((c) => c.id);

/** هل المنتج من عالم الحلال؟ (يحدد نصوص التوصيل والضمان في صفحة المنتج) */
export const isHeritageCategory = (category?: string) =>
  CATEGORIES.find((c) => c.id === category)?.group === "heritage";
