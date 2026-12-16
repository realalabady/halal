import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ShoppingCart,
  Heart,
  Share2,
  Truck,
  Shield,
  RotateCcw,
  Minus,
  Plus,
  ChevronRight,
  Star,
  Package,
  ArrowRight,
  Palette,
  Ruler,
} from "lucide-react";
import { useStore } from "../../store/useStore";
import ProductCard from "../../components/ProductCard/ProductCard";
import { isHeritageCategory } from "../../constants/categories";
import "./ProductDetail.css";

// نصوص التوصيل والضمان تختلف بين عالمَي المتجر: الذبائح والأجهزة
const PAGE_COPY = {
  heritage: {
    features: [
      { title: "توصيل مبرّد", text: "خلال 24 ساعة داخل المدينة" },
      { title: "ذبح حلال", text: "بإشراف شرعي في مسلخ معتمد" },
      { title: "وزن معتمد", text: "الوزن الصافي بعد التنظيف" },
    ],
    delivery: [
      "توصيل مبرّد خلال 24 ساعة داخل المدينة",
      "توصيل مجاني للطلبات فوق 500 ر.س",
      "إمكانية الاستلام المباشر من المسلخ",
    ],
    exchange: [
      "بلّغنا خلال ساعتين من الاستلام عند وجود ملاحظة",
      "نستبدل الطلب أو نرد المبلغ كاملاً",
      "لا يشمل الطلبات المجهّزة حسب طلب خاص بعد الاستلام",
    ],
  },
  tech: {
    features: [
      { title: "شحن مؤمَّن", text: "خلال 1 – 3 أيام لكل المملكة" },
      { title: "ضمان الوكيل", text: "جهاز أصلي مختوم بفاتورة رسمية" },
      { title: "استبدال خلال 7 أيام", text: "والجهاز بحالته الأصلية" },
    ],
    delivery: [
      "شحن خلال 1 – 3 أيام عمل لكل مناطق المملكة",
      "توصيل مجاني للطلبات فوق 500 ر.س",
      "رقم تتبّع يصلك فور شحن الطلب",
    ],
    exchange: [
      "استبدال أو استرجاع خلال 7 أيام من الاستلام",
      "الجهاز بحالته الأصلية مع العلبة وجميع الملحقات",
      "عيوب التصنيع يغطيها ضمان الوكيل بعد ذلك",
    ],
  },
} as const;

// تحويل HTML إلى نص عادي
const stripHtml = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const body = doc.body;
  body.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  body.querySelectorAll("p, div, li").forEach((el) => {
    el.prepend(document.createTextNode("\n"));
    el.append(document.createTextNode("\n"));
  });
  return (body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
};

const cleanDescription = (desc: string): string => {
  if (desc.includes("<")) return stripHtml(desc);
  return desc;
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addToCart, toggleWishlist, isInWishlist } = useStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<
    "description" | "specs" | "shipping"
  >("description");
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const product = products.find((p) => p.id === id);

  // إعادة تعيين عند تغيير المنتج
  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
    setAddedToCart(false);
    setSelectedVariants({});
    window.scrollTo(0, 0);
  }, [id]);

  // الحصول على صور المتغير المختار (اللون)
  const variantImages = useMemo((): string[] | null => {
    if (!product?.hasVariants || !product.variantTypes) return null;
    
    const colorType = product.variantTypes.find(
      (vt) => vt.name === "اللون" || vt.name.toLowerCase() === "color"
    );
    
    if (colorType && selectedVariants[colorType.name]) {
      const selectedOption = colorType.options.find(
        (opt) => opt.value === selectedVariants[colorType.name]
      );
      // جرب images أولاً، ثم image كـ fallback
      if (selectedOption?.images && selectedOption.images.length > 0) {
        return selectedOption.images;
      }
      if (selectedOption?.image) {
        return [selectedOption.image];
      }
    }
    return null;
  }, [product, selectedVariants]);

  // الصور المعروضة (صور المتغير أو الصور الأصلية)
  const displayImages: string[] = variantImages || product?.images || [];

  // التحقق من اكتمال اختيار المتغيرات
  const allVariantsSelected = useMemo(() => {
    if (!product?.hasVariants || !product.variantTypes) return true;
    return product.variantTypes.every((vt) => selectedVariants[vt.name]);
  }, [product, selectedVariants]);

  // اختيار متغير
  const handleSelectVariant = (typeName: string, value: string) => {
    setSelectedVariants((prev) => ({ ...prev, [typeName]: value }));
    
    // إذا اختار لون، غير الصورة الرئيسية
    if (typeName === "اللون" || typeName.toLowerCase() === "color") {
      setSelectedImage(0);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ar-SA", {
      style: "currency",
      currency: "SAR",
    }).format(price);
  };

  const handleAddToCart = () => {
    if (product) {
      // إذا المنتج له متغيرات ولم يتم اختيارها كلها
      if (product.hasVariants && product.variantTypes && !allVariantsSelected) {
        alert("يرجى اختيار جميع الخيارات قبل الإضافة للسلة");
        return;
      }
      
      // إضافة المنتج مع معلومات المتغيرات
      const productWithVariants = {
        ...product,
        selectedVariants: Object.keys(selectedVariants).length > 0 ? selectedVariants : undefined,
        images: displayImages, // استخدم صور المتغير المختار
      };
      
      addToCart(productWithVariants, quantity);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("تم نسخ الرابط!");
    }
  };

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div className="not-found">
            <Package size={80} />
            <h2>المنتج غير موجود</h2>
            <p>عذراً، لم نتمكن من العثور على هذا المنتج</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              تصفح المنتجات
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const copy = isHeritageCategory(product.category)
    ? PAGE_COPY.heritage
    : PAGE_COPY.tech;

  // منتجات أخرى من نفس القسم أولاً، ثم البقية — لا نقترح جوالاً بجانب ذبيحة
  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .sort(
      (a, b) =>
        Number(b.category === product.category) -
        Number(a.category === product.category),
    )
    .slice(0, 4);

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/">الرئيسية</Link>
          <ChevronRight size={14} />
          <Link to="/products">المنتجات</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{product.name}</span>
        </nav>

        {/* Product Main Section */}
        <div className="product-main">
          {/* Image Gallery */}
          <div className="product-gallery">
            <div className="main-image">
              {discount > 0 && (
                <span className="discount-badge">-{discount}%</span>
              )}
              {product.featured && <span className="featured-badge">مميز</span>}
              <img
                src={displayImages[selectedImage] || "/placeholder.jpg"}
                alt={product.name}
              />
            </div>
            {displayImages.length > 1 && (
              <div className="image-thumbnails">
                {displayImages.map((img, idx) => (
                  <button
                    key={idx}
                    className={`thumbnail ${idx === selectedImage ? "active" : ""}`}
                    onClick={() => setSelectedImage(idx)}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="product-info">
            {product.brand && (
              <span className="product-brand-tag">{product.brand}</span>
            )}
            <h1 className="product-title">{product.name}</h1>
            {product.nameEn && (
              <p className="product-name-en">{product.nameEn}</p>
            )}

            {/* Rating — rendered only when the product actually has one */}
            {typeof product.rating === "number" && product.rating > 0 && (
              <div className="product-rating">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    aria-hidden="true"
                    fill={i < Math.round(product.rating!) ? "#a5762a" : "none"}
                    color="#a5762a"
                  />
                ))}
                {product.reviewCount ? (
                  <span className="rating-text">
                    ({product.reviewCount} تقييم)
                  </span>
                ) : null}
              </div>
            )}

            {/* Price */}
            <div className="product-price-section">
              <span className="current-price">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && (
                <>
                  <span className="old-price">
                    {formatPrice(product.oldPrice)}
                  </span>
                  <span className="save-badge">
                    وفر {formatPrice(product.oldPrice - product.price)}
                  </span>
                </>
              )}
            </div>

            {/* Stock Status */}
            <div
              className={`stock-status ${product.stock > 0 ? "in-stock" : "out-of-stock"}`}
            >
              {product.stock > 0 ? (
                <>
                  <span className="status-dot"></span>
                  متوفر ({product.stock} وحدة)
                </>
              ) : (
                <>
                  <span className="status-dot"></span>
                  نفذت الكمية
                </>
              )}
            </div>

            {/* Variants Selection */}
            {product.hasVariants && product.variantTypes && product.variantTypes.length > 0 && (
              <div className="variants-selection">
                {product.variantTypes.map((variantType) => {
                  const isColorType = variantType.name === "اللون" || variantType.name.toLowerCase() === "color";
                  
                  return (
                    <div key={variantType.name} className={`variant-group ${isColorType ? "color-group" : ""}`}>
                      <div className="variant-label">
                        {isColorType ? (
                          <>
                            <Palette size={16} />
                            <span className="color-title">اختر لونك المفضل</span>
                          </>
                        ) : (
                          <>
                            <Ruler size={16} />
                            <span>{variantType.name}:</span>
                          </>
                        )}
                        {selectedVariants[variantType.name] && (
                          <span className="selected-value">{selectedVariants[variantType.name]}</span>
                        )}
                      </div>
                      <div className={`variant-options-list ${isColorType ? "color-options" : ""}`}>
                        {variantType.options.map((option) => {
                          const isSelected = selectedVariants[variantType.name] === option.value;
                          
                          return (
                            <button
                              key={option.value}
                              className={`variant-option-btn ${isSelected ? "selected" : ""} ${isColorType && option.image ? "color-circle" : ""}`}
                              onClick={() => handleSelectVariant(variantType.name, option.value)}
                              title={option.value}
                            >
                              {isColorType && option.image ? (
                                <img src={option.image} alt={option.value} className="color-swatch" />
                              ) : (
                                <span className="option-text">{option.value}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="purchase-section">
              <div className="quantity-selector">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={product.stock === 0}
                >
                  <Minus size={18} />
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() =>
                    setQuantity(Math.min(product.stock, quantity + 1))
                  }
                  disabled={product.stock === 0}
                >
                  <Plus size={18} />
                </button>
              </div>

              <button
                className={`btn btn-primary btn-lg add-to-cart-main ${addedToCart ? "added" : ""}`}
                onClick={handleAddToCart}
                disabled={product.stock === 0 || (product.hasVariants && !allVariantsSelected)}
              >
                <ShoppingCart size={20} />
                {addedToCart ? "تمت الإضافة ✓" : product.hasVariants && !allVariantsSelected ? "اختر الخيارات" : "أضف للسلة"}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button
                className={`action-btn-detail ${product && isInWishlist(product.id) ? "wishlisted" : ""}`}
                onClick={() => product && toggleWishlist(product.id)}
              >
                <Heart
                  size={18}
                  fill={
                    product && isInWishlist(product.id) ? "#c04434" : "none"
                  }
                  color={
                    product && isInWishlist(product.id)
                      ? "#c04434"
                      : "currentColor"
                  }
                />
                {product && isInWishlist(product.id)
                  ? "في المفضلة"
                  : "أضف للمفضلة"}
              </button>
              <button className="action-btn-detail" onClick={handleShare}>
                <Share2 size={18} />
                مشاركة
              </button>
            </div>

            {/* Features */}
            <div className="product-features">
              <div className="feature">
                <Truck size={20} aria-hidden="true" />
                <div>
                  <strong>{copy.features[0].title}</strong>
                  <span>{copy.features[0].text}</span>
                </div>
              </div>
              <div className="feature">
                <Shield size={20} aria-hidden="true" />
                <div>
                  <strong>{copy.features[1].title}</strong>
                  <span>{copy.features[1].text}</span>
                </div>
              </div>
              <div className="feature">
                <RotateCcw size={20} aria-hidden="true" />
                <div>
                  <strong>{copy.features[2].title}</strong>
                  <span>{copy.features[2].text}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="product-tabs">
          <div className="tabs-header">
            <button
              className={`tab-btn ${activeTab === "description" ? "active" : ""}`}
              onClick={() => setActiveTab("description")}
            >
              الوصف
            </button>
            <button
              className={`tab-btn ${activeTab === "specs" ? "active" : ""}`}
              onClick={() => setActiveTab("specs")}
            >
              المواصفات
            </button>
            <button
              className={`tab-btn ${activeTab === "shipping" ? "active" : ""}`}
              onClick={() => setActiveTab("shipping")}
            >
              الشحن والإرجاع
            </button>
          </div>

          <div className="tab-content">
            {activeTab === "description" && (
              <div className="tab-description">
                {product.description ? (
                  <p style={{ whiteSpace: "pre-line" }}>
                    {cleanDescription(product.description)}
                  </p>
                ) : (
                  <p>لا يوجد وصف لهذا المنتج بعد.</p>
                )}
              </div>
            )}

            {activeTab === "specs" && (
              <div className="tab-specs">
                {product.specs && Object.keys(product.specs).length > 0 ? (
                  <table className="specs-table">
                    <tbody>
                      {Object.entries(product.specs).map(([key, value]) => (
                        <tr key={key}>
                          <td className="spec-key">{key}</td>
                          <td className="spec-value">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>لا توجد مواصفات مضافة لهذا المنتج.</p>
                )}
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="tab-shipping">
                <div className="shipping-info-block">
                  <h4>
                    <Truck size={18} aria-hidden="true" /> التوصيل
                  </h4>
                  <ul>
                    {copy.delivery.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div className="shipping-info-block">
                  <h4>
                    <RotateCcw size={18} aria-hidden="true" /> الاستبدال
                  </h4>
                  <ul>
                    {copy.exchange.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="related-products">
            <div className="section-header">
              <h2>معروض أيضاً</h2>
              <Link to="/products" className="view-all">
                عرض الكل <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="products-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
