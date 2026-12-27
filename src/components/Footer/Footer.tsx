import React from "react";
import { Link } from "react-router-dom";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Truck,
  Shield,
  Headphones,
} from "lucide-react";
import { useStore } from "../../store/useStore";
import "./Footer.css";
import { BRAND } from "../../constants/brand";
import BrandMark from "../BrandMark/BrandMark";

const Footer: React.FC = () => {
  const { storeInfo, businessInfo } = useStore();
  const storeName = storeInfo.storeName || BRAND.nameAr;
  // مصدر واحد للهوية النظامية: التذييل والفاتورة يقرآن نفس الكتلة، فلا
  // يمكن أن يعرض أحدهما رقم سجل ويعرض الآخر غيره.
  const hasLegalIdentity =
    !!businessInfo.crNumber ||
    !!businessInfo.unifiedNumber ||
    (businessInfo.vatEnabled && !!businessInfo.vatNumber);
  return (
    <footer className="footer">
      {/* Features */}
      <div className="footer-features">
        <div className="container">
          <div className="features-grid">
            <div className="feature-item">
              <Truck size={32} />
              <div>
                <h4>شحن مؤمَّن</h4>
                <p>خلال 1 – 3 أيام لكل المملكة، مع رقم تتبّع</p>
              </div>
            </div>
            <div className="feature-item">
              <Shield size={32} />
              <div>
                <h4>أصلي بضمان الوكيل</h4>
                <p>أجهزة جديدة مختومة بفاتورة رسمية</p>
              </div>
            </div>
            <div className="feature-item">
              <CreditCard size={32} />
              <div>
                <h4>قسّطها بدون فوائد</h4>
                <p>تابي، تمارا، مدى، وبطاقات الائتمان</p>
              </div>
            </div>
            <div className="feature-item">
              <Headphones size={32} />
              <div>
                <h4>دعم يومي</h4>
                <p>نرد عليك من 8 صباحاً حتى 11 مساءً</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* About */}
            <div className="footer-section footer-section--brand">
              <h3 className="footer-title footer-brand">
                <BrandMark size={30} />
                {storeName}
              </h3>
              <p className="footer-about">
                جوالات وساعات ذكية أصلية بضمان الوكيل، من عرعر إلى كل مناطق
                المملكة. نسلّم كل جهاز كما وصفناه، وندعمك بعد الشراء لا قبله
                فقط.
              </p>
              <div className="footer-social">
                <a href="#" className="social-link">
                  <Facebook size={20} />
                </a>
                <a href="#" className="social-link">
                  <Twitter size={20} />
                </a>
                <a href="#" className="social-link">
                  <Instagram size={20} />
                </a>
                <a href="#" className="social-link">
                  <Youtube size={20} />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-section">
              <h3 className="footer-title">روابط سريعة</h3>
              <ul className="footer-links">
                <li>
                  <Link to="/about">من نحن</Link>
                </li>
                <li>
                  <Link to="/contact">اتصل بنا</Link>
                </li>
                <li>
                  <Link to="/faq">الأسئلة الشائعة</Link>
                </li>
                <li>
                  <Link to="/shipping">سياسة الشحن</Link>
                </li>
                <li>
                  <Link to="/returns">سياسة الإرجاع</Link>
                </li>
                <li>
                  <Link to="/privacy">سياسة الخصوصية</Link>
                </li>
              </ul>
            </div>

            {/* Shop */}
            <div className="footer-section">
              <h3 className="footer-title">التسوق</h3>
              <ul className="footer-links">
                <li>
                  <Link to="/products">تصفح المنتجات</Link>
                </li>
                <li>
                  <Link to="/products?featured=true">عروض اليوم</Link>
                </li>
                <li>
                  <Link to="/cart">سلة المشتريات</Link>
                </li>
                <li>
                  <Link to="/wishlist">المفضلة</Link>
                </li>
                <li>
                  <Link to="/account">طلباتي</Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="footer-section footer-section--contact">
              <h3 className="footer-title footer-contact-title">تواصل معنا</h3>
              <ul className="footer-contact">
                <li>
                  <MapPin size={18} aria-hidden="true" />
                  <span>{storeInfo.storeAddress || "المملكة العربية السعودية"}</span>
                </li>
                {storeInfo.storePhone && (
                  <li>
                    <Phone size={18} aria-hidden="true" />
                    <span>{storeInfo.storePhone}</span>
                  </li>
                )}
                {storeInfo.storeEmail && (
                  <li>
                    <Mail size={18} aria-hidden="true" />
                    <span>{storeInfo.storeEmail}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="container">
          {hasLegalIdentity && (
            <p className="footer-legal">
              {businessInfo.legalNameAr && (
                <span>{businessInfo.legalNameAr}</span>
              )}
              {businessInfo.crNumber && (
                <span>سجل تجاري {businessInfo.crNumber}</span>
              )}
              {businessInfo.unifiedNumber && (
                <span>الرقم الموحّد {businessInfo.unifiedNumber}</span>
              )}
              {/* الرقم الضريبي لا يُعرض إلا مع تسجيل فعلي — نفس الشرط
                  القانوني المطبّق على الفاتورة. */}
              {businessInfo.vatEnabled && businessInfo.vatNumber && (
                <span>الرقم الضريبي {businessInfo.vatNumber}</span>
              )}
              {businessInfo.crVerifyUrl && (
                <a
                  href={businessInfo.crVerifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  التحقق من السجل
                </a>
              )}
            </p>
          )}
          <p>
            © {new Date().getFullYear()} {storeName}. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
