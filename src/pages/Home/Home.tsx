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
import { categoryUrl, groupUrl } from "../../constants/categories";
import "./Home.css";

// بابا البطل: كل باب ينقل الزائر إلى عالمه في صفحة المنتجات
const doors = [
  {
    to: groupUrl("heritage"),
    tone: "heritage",
    image: MEDIA.heritageDoor,
    alt: "كبش عربي بصوف ذهبي وقرنين ملتفّين ينظر إلى الكاميرا",
    kicker: "الأصالة",
    title: "الحلال",
    text: "ذبائح نجدي وحري ونعيمي، كاملة أو بالحصة، تُذبح بإشراف شرعي وتصلك مبرّدة.",
    cta: "تسوّق الذبائح",
  },
  {
    to: groupUrl("tech"),
    tone: "tech",
    image: MEDIA.hero,
    alt: "ساعة أبل Series 10 بهيكل تيتانيوم ذهبي وسوار ميلانيز",
    kicker: "المستقبل",
    title: "الجوالات والساعات",
    text: "آيفون وجالكسي وبكسل وساعات أبل، أصلية بضمان الوكيل وتقسّطها بدون فوائد.",
    cta: "تسوّق الأجهزة",
  },
] as const;

const assurances = [
  {
    icon: BadgeCheck,
    title: "مصدر نعرفه",
    text: "ذبائح من مزارع نتعامل معها مباشرة، وأجهزة من الموزّع المعتمد بفاتورة رسمية.",
  },
  {
    icon: Truck,
    title: "توصيل سريع",
    text: "الذبائح مبرّدة خلال 24 ساعة داخل المدينة، والأجهزة خلال 1 – 3 أيام.",
  },
  {
    icon: CreditCard,
    title: "قسّطها بدون فوائد",
    text: "ادفع ربع المبلغ اليوم والباقي على ثلاثة أشهر مع تابي وتمارا.",
  },
  {
    icon: ShieldCheck,
    title: "حقك محفوظ",
    text: "ذبح حلال بإشراف شرعي في مسلخ معتمد، وضمان الوكيل على كل جهاز.",
  },
];

const steps = [
  {
    title: "اختر",
    text: "ذبيحة بالحصة التي تكفي مناسبتك، أو جهازاً بالسعة واللون الذي يناسبك.",
  },
  {
    title: "ادفع",
    text: "دفعة واحدة، أو قسّطها مع تابي وتمارا بدون فوائد ولا رسوم خفية.",
  },
  {
    title: "استلم",
    text: "الذبيحة مبرّدة خلال 24 ساعة، والجهاز مختوماً خلال 1 – 3 أيام.",
  },
];

const categories = [
  {
    to: categoryUrl("sheep"),
    image: MEDIA.sheepTile,
    alt: "خروف بصوف كثيف وقرنين واقف في الظل",
    title: "الذبائح",
    text: "نجدي، حري، ونعيمي. كاملة أو نصف أو ثلث.",
    lead: true,
  },
  {
    to: categoryUrl("phones"),
    image: MEDIA.phonesTile,
    alt: "جالكسي S24 ألترا وآيفون وبكسل من الخلف على خلفية بيضاء",
    title: "الجوالات",
    text: "آيفون، جالكسي، وبكسل بسعات وألوان متعددة.",
    lead: false,
  },
  {
    to: categoryUrl("watches"),
    image: MEDIA.watchesTile,
    alt: "ساعة أبل بسوار رياضي داكن تعرض الوقت على خلفية رمادية",
    title: "الساعات الذكية",
    text: "ساعات أبل بأحجامها وأسوارها، للرياضة والعمل والسهرة.",
    lead: false,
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
      {/* Hero — one store, two worlds: the visitor picks a door */}
      <section className="hero">
        <div className="container">
          <div className="hero-head">
            <span className="hero-eyebrow">
              <span className="pulse-dot" aria-hidden="true" />
              متجر واحد، عالمان
            </span>
            <h1>
              بين الأصالة
              <br />
              <span className="hero-accent">والمستقبل</span>
            </h1>
            <p>
              من المزرعة إلى مائدتك، ومن المستودع إلى يدك. اختر طريقك وابدأ
              التسوّق.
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

      {/* Categories — one tall lead tile, two stacked beside it */}
      <section className="categories">
        <div className="container">
          <div className="category-grid">
            {categories.map((c, i) => (
              <Link
                key={c.title}
                to={c.to}
                className={`category-tile reveal${c.lead ? " category-tile--lead" : ""}`}
                style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
              >
                <div className="category-media">
                  <img src={c.image} alt={c.alt} loading="lazy" />
                </div>
                <div className="category-label">
                  <div>
                    <h2>{c.title}</h2>
                    <p>{c.text}</p>
                  </div>
                  <ChevronLeft size={22} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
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
                  من المزرعة ومن المستودع، اخترناها لأنها الأكثر طلباً هذا
                  الأسبوع ومتوفرة للتوصيل الآن.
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
            نختار كل ذبيحة وكل جهاز بأنفسنا، ونسلّمه لك كما وصفناه.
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
              <h2>ما نثق به، في متجر واحد</h2>
              <p>
                بدأنا بالحلال: ذبائح نختارها بأنفسنا من مزارع نعرفها، تُذبح
                بإشراف شرعي وتصل مبرّدة في يومها.
              </p>
              <p>
                ثم أضفنا ما يحمله كل واحد منا في جيبه ومعصمه: جوالات وساعات
                أصلية من الموزّع المعتمد، بنسخة الشرق الأوسط وضمان الوكيل.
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
              راسلنا ونساعدك تختار الذبيحة المناسبة لمناسبتك، أو الجهاز
              المناسب لاستخدامك وميزانيتك.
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
