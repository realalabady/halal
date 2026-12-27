import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  BadgeCheck,
  Truck,
  CreditCard,
  ShieldCheck,
  Inbox,
} from "lucide-react";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../store/useStore";
import { useReveal } from "../../hooks/useReveal";
import { MEDIA } from "../../constants/media";
import { categoryUrl } from "../../constants/categories";
import "./Home.css";

// بابا البطل: كل باب ينقل الزائر إلى قسمه في صفحة المنتجات
const doors = [
  {
    to: categoryUrl("phones"),
    tone: "phones",
    image: MEDIA.phonesTile,
    alt: "جالكسي S24 ألترا وآيفون وبكسل من الخلف على خلفية بيضاء",
    kicker: "آيفون · جالكسي · بكسل",
    title: "الجوالات",
    text: "أحدث الجوالات بسعات وألوان متعددة، جديدة ومختومة بضمان الوكيل.",
    cta: "تسوّق الجوالات",
  },
  {
    to: categoryUrl("watches"),
    tone: "watches",
    image: MEDIA.hero,
    alt: "ساعة أبل Series 10 بهيكل تيتانيوم ذهبي وسوار ميلانيز",
    kicker: "ساعات أبل",
    title: "الساعات الذكية",
    text: "ساعات أبل بأحجامها وأسوارها، للرياضة والعمل والسهرة.",
    cta: "تسوّق الساعات",
  },
] as const;

const assurances = [
  {
    icon: BadgeCheck,
    title: "أصلي ومختوم",
    text: "أجهزة جديدة من الموزّع المعتمد، بفاتورة رسمية ورقم تسلسلي تتحقق منه.",
  },
  {
    icon: Truck,
    title: "شحن لكل المملكة",
    text: "من عرعر إلى بابك خلال 1 – 3 أيام، مع رقم تتبّع.",
  },
  {
    icon: CreditCard,
    title: "قسّطها بدون فوائد",
    text: "ادفع ربع المبلغ اليوم والباقي على ثلاثة أشهر مع تابي وتمارا.",
  },
  {
    icon: ShieldCheck,
    title: "ضمان الوكيل",
    text: "صيانة وضمان في مراكز الخدمة المعتمدة داخل المملكة.",
  },
];

const steps = [
  {
    title: "اختر",
    text: "الجهاز بالسعة واللون الذي يناسبك، والمواصفات مكتوبة كما هي.",
  },
  {
    title: "ادفع",
    text: "دفعة واحدة، أو قسّطها مع تابي وتمارا بدون فوائد ولا رسوم خفية.",
  },
  {
    title: "استلم",
    text: "جهازك مختوماً خلال 1 – 3 أيام، مع فاتورته ورقم تتبّع الشحنة.",
  },
];

const Home: React.FC = () => {
  const { products } = useStore();
  // المنتجات تصل بعد أول رسم، فنعيد ربط المراقب عند تغيّر عددها
  const revealRef = useReveal<HTMLDivElement>([products.length]);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const latestProducts = products.slice(0, 8);

  return (
    <div className="home" ref={revealRef}>
      {/* Hero — the visitor picks a door: phones or watches */}
      <section className="hero">
        <div className="container">
          <div className="hero-head">
            <span className="hero-eyebrow">
              <span className="pulse-dot" aria-hidden="true" />
              أجهزة أصلية بضمان الوكيل
            </span>
            <h1>
              جوالك وساعتك
              <br />
              <span className="hero-accent">من مكان واحد</span>
            </h1>
            <p>
              جوالات وساعات ذكية جديدة ومختومة، نشحنها من عرعر إلى كل مناطق
              المملكة. اختر القسم وابدأ التسوّق.
            </p>
          </div>

          <div className="hero-doors">
            {doors.map((d) => (
              <Link key={d.tone} to={d.to} className={`door door--${d.tone}`}>
                <div className="door-media">
                  <img
                    src={d.image}
                    alt={d.alt}
                    fetchPriority="high"
                    width={1280}
                    height={960}
                  />
                </div>
                <div className="door-body">
                  <span className="door-kicker">{d.kicker}</span>
                  <h2>{d.title}</h2>
                  <p>{d.text}</p>
                  <span className="door-cta">
                    {d.cta}
                    <ArrowLeft size={18} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
            <span className="door-or" aria-hidden="true">
              أو
            </span>
          </div>
        </div>
      </section>

      {/* Assurances — hairline row, no cards */}
      <section className="assurances">
        <div className="container">
          <ul className="assurance-row">
            {assurances.map(({ icon: Icon, title, text }, i) => (
              <li
                key={title}
                className="assurance reveal"
                style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
              >
                <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured — bento: one editorial tile alongside the featured items */}
      {featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <div className="featured-bento">
              <div className="bento-tile reveal">
                <h2>الأكثر طلباً هذا الأسبوع</h2>
                <p>
                  أجهزة اخترناها لأنها الأكثر طلباً هذا الأسبوع ومتوفرة للشحن
                  الآن.
                </p>
                <Link to="/products?featured=true" className="tile-link">
                  كل العروض <ChevronLeft size={18} aria-hidden="true" />
                </Link>
              </div>
              {featuredProducts.map((product, i) => (
                <div
                  key={product.id}
                  className="reveal"
                  style={
                    { "--reveal-delay": `${(i + 1) * 70}ms` } as React.CSSProperties
                  }
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full-bleed band — one line, no invented metrics */}
      <section
        className="stage-band"
        style={{ backgroundImage: `url(${MEDIA.storeWide})` }}
      >
        <div className="container">
          <p className="reveal">
            نفحص كل جهاز قبل شحنه، ونسلّمه لك كما وصفناه.
          </p>
        </div>
      </section>

      {/* Process — three steps, tinted surface, no imagery */}
      <section className="process">
        <div className="container">
          <h2 className="reveal">من الطلب إلى بابك</h2>
          <ol className="process-steps">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="reveal"
                style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              >
                <span className="step-index">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Story — editorial split, the one image+text split on the page */}
      <section className="story">
        <div className="container">
          <div className="story-content">
            <div className="story-media reveal">
              <img
                src={MEDIA.closeUp}
                alt="آيفون برو بلون التيتانيوم فوق جالكسي S24 ألترا من الخلف على خلفية بيضاء"
                loading="lazy"
                width={960}
                height={1200}
              />
            </div>
            <div className="story-text reveal">
              <h2>جهاز أصلي، وبائع يرد عليك</h2>
              <p>
                نشتري من الموزّعين المعتمدين مباشرة، ونسلّم كل جهاز مختوماً
                بفاتورته وضمان الوكيل.
              </p>
              <p>
                لا سوق موازية ولا أجهزة مجدّدة تُباع على أنها جديدة. وإذا
                احتجتنا بعد الشراء، تجدنا على الرقم نفسه.
              </p>
              <Link to="/about" className="story-link">
                من نحن <ChevronLeft size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Latest — plain product grid */}
      <section className="products-section">
        <div className="container">
          <div className="section-header">
            <h2>وصل حديثاً</h2>
            <Link to="/products" className="view-all">
              عرض الكل <ChevronLeft size={18} aria-hidden="true" />
            </Link>
          </div>
          {latestProducts.length > 0 ? (
            <div className="products-grid">
              {latestProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-products">
              <Inbox size={44} aria-hidden="true" />
              <p>لا توجد منتجات بعد</p>
              <span>أضف أول منتج من لوحة التحكم ليظهر هنا</span>
              <Link
                to="/dashboard/products"
                className="btn btn-primary"
                style={{ marginTop: "16px" }}
              >
                إضافة منتج
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="closing-cta">
        <div className="container">
          <div className="cta-inner reveal">
            <h2>محتار في الاختيار؟</h2>
            <p>
              راسلنا ونساعدك تختار الجهاز المناسب لاستخدامك وميزانيتك.
            </p>
            <div className="cta-actions">
              <Link to="/products" className="btn btn-lg cta-primary">
                تصفح المنتجات
              </Link>
              <Link to="/contact" className="cta-secondary">
                اتصل بنا
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
