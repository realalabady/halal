// أقسام المتجر. معرّف القسم (id) هو قيمة الحقل `category` في كل منتج، وهو نفسه
// معرّف المستند في stores/{storeId}/categories.

export interface StoreCategory {
  id: string;
  name: string;
  nameEn: string;
}

export const CATEGORIES: StoreCategory[] = [
  { id: "phones", name: "الجوالات", nameEn: "Smartphones" },
  { id: "watches", name: "الساعات الذكية", nameEn: "Smartwatches" },
];

export const categoryUrl = (id: string) => `/products?category=${id}`;
