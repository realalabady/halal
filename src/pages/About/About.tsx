import React from "react";
import { Link } from "react-router-dom";
import { Shield, Truck, Headphones, CreditCard, BadgeCheck, RefreshCcw } from "lucide-react";
import { useStore } from "../../store/useStore";
import { MEDIA } from "../../constants/media";
import "./About.css";

const About: React.FC = () => {
  const { storeInfo } = useStore();
  const storeName = storeInfo.storeName || "متجرنا";
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="container">
          <h1>من نحن</h1>
          <p>{storeName} - جوالات وساعات ذكية أصلية، من الموزّع إلى يدك</p>
        </div>
      </section>

      {/* Story Section */}
      <section className="about-story">
        <div className="container">
          <div className="story-layout">
            <div className="story-content">
              <h2>قصتنا</h2>
              <p>
                بدأ {storeName} من سؤال يتكرر علينا: من أين أشتري جوالاً أصلياً
                بسعر عادل، ومن يرد عليّ بعد الشراء؟ كنا نوفّر الأجهزة لأهلنا
                ومعارفنا، ثم صار الطلب أكبر من أن يُدار بالرسائل، فبنينا هذا
                المتجر.
              </p>
              <p>
                نشتري من الموزّعين المعتمدين مباشرة، ونفحص كل جهاز قبل شحنه،
                ونسلّمه مختوماً بفاتورته وضمان الوكيل. لا سوق موازية ولا أجهزة
                مجدّدة تُباع على أنها جديدة، ولذلك تعرف بالضبط ما تدفع عليه.
              </p>
            </div>
            <div className="story-photo">
              <img
                src={MEDIA.showroom}
                alt="ساعات أبل على طاولة العرض"
                loading="lazy"
                width={900}
                height={700}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="about-features">
        <div className="container">
          <h2>لماذا تختارنا؟</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <BadgeCheck size={32} aria-hidden="true" />
              </div>
              <h3>أصلي ومختوم</h3>
              <p>أجهزة جديدة بفاتورة رسمية ورقم تسلسلي تتحقق منه</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Shield size={32} aria-hidden="true" />
              </div>
              <h3>ضمان الوكيل</h3>
              <p>صيانة وضمان في أي مركز خدمة معتمد داخل المملكة</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <CreditCard size={32} aria-hidden="true" />
              </div>
              <h3>تقسيط بدون فوائد</h3>
              <p>قسّط مشترياتك مع تابي وتمارا على دفعات شهرية</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Truck size={32} aria-hidden="true" />
              </div>
              <h3>شحن مؤمَّن</h3>
              <p>يصل خلال 1 – 3 أيام لكل مناطق المملكة، مع رقم تتبّع</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <RefreshCcw size={32} aria-hidden="true" />
              </div>
              <h3>استبدال خلال 7 أيام</h3>
              <p>إذا لم يناسبك الجهاز وهو بحالته الأصلية، نستبدله أو نرد المبلغ</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Headphones size={32} aria-hidden="true" />
              </div>
              <h3>دعم يومي</h3>
              <p>نرد على استفساراتك من 8 صباحاً حتى 11 مساءً</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="about-cta">
        <div className="container">
          <h2>جاهز لجهازك الجديد؟</h2>
          <p>تصفّح الجوالات والساعات المتوفرة واختر ما يناسبك</p>
          <div className="cta-buttons">
            <Link to="/products" className="btn btn-primary btn-lg">
              تصفح المنتجات
            </Link>
            <Link to="/contact" className="btn btn-outline btn-lg">
              اتصل بنا
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
