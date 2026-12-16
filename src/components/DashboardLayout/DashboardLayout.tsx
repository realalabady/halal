import React, { useEffect, useState, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  Bell,
  ChevronDown,
  MessageSquare,
  ExternalLink,
  Store,
  BellOff,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { useStore } from "../../store/useStore";
import { subscribeToOrders } from "../../services/firestore";
import type { FirestoreOrder } from "../../services/firestore";
import "./DashboardLayout.css";
import { BRAND } from "../../constants/brand";

const menuItems = [
  {
    path: "/dashboard",
    icon: LayoutDashboard,
    label: "لوحة التحكم",
    exact: true,
  },
  { path: "/dashboard/products", icon: Package, label: "المنتجات" },
  { path: "/dashboard/orders", icon: ShoppingCart, label: "الطلبات" },
  { path: "/dashboard/customers", icon: Users, label: "العملاء" },
  { path: "/dashboard/messages", icon: MessageSquare, label: "الرسائل" },
  { path: "/dashboard/analytics", icon: BarChart3, label: "التقارير" },
  { path: "/dashboard/settings", icon: Settings, label: "الإعدادات" },
];

const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sidebarOpen, toggleSidebar, setSidebarOpen, user, setUser, storeInfo } =
    useStore();
  const isAdmin = user?.role === "admin";
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingOrders, setPendingOrders] = useState<FirestoreOrder[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // حساب عدد الطلبات الجديدة للجرس — فقط بعد تأكيد صلاحية الأدمن
  // (الاشتراك قبل ذلك يسبب أخطاء صلاحيات لغير الأدمن)
  useEffect(() => {
    if (!isAdmin) return;
    const unsubscribe = subscribeToOrders((orders: FirestoreOrder[]) => {
      const pending = orders.filter((o) => o.status === "pending");
      setPendingCount(pending.length);
      setPendingOrders(pending.slice(0, 5)); // آخر 5 طلبات
    });
    return () => unsubscribe();
  }, [isAdmin]);

  // على الشاشات الصغيرة الشريط الجانبي عبارة عن درج يغطي المحتوى، لذلك يبدأ
  // مغلقاً ويُغلق بعد كل تنقل. (الحالة محفوظة في التخزين المحلي، فلا يكفي
  // ضبط القيمة الابتدائية مرة واحدة.)
  useEffect(() => {
    if (window.matchMedia("(max-width: 992px)").matches) {
      setSidebarOpen(false);
    }
  }, [location.pathname, setSidebarOpen]);

  // وعند تصغير النافذة من مقاس سطح المكتب إلى مقاس الجوال
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 992px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) setSidebarOpen(false);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [setSidebarOpen]);

  // إغلاق القوائم عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // حماية الداشبورد - فقط للأدمن
  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.role !== "admin") {
      navigate("/account"); // توجيه العملاء لصفحة حسابهم
    }
  }, [user, navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      setUser(null);
      navigate("/login");
    }
  };

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "الآن";
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    if (hours < 24) return `منذ ${hours} ساعة`;
    return `منذ ${days} يوم`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ar-SA", {
      style: "currency",
      currency: "SAR",
    }).format(price);
  };

  // إغلاق القائمة عند تغيير الصفحة على الجوال
  const handleNavClick = () => {
    if (window.innerWidth <= 992 && sidebarOpen) {
      toggleSidebar();
    }
  };

  // حارس: لا نعرض أي محتوى للداشبورد حتى نتأكد أن المستخدم أدمن.
  // هذا يمنع "وميض" الداشبورد لغير الأدمن ويمنع الاشتراكات غير المصرح بها.
  if (!isAdmin) {
    return null;
  }

  return (
    <div
      className={`dashboard-layout ${sidebarOpen ? "sidebar-open" : "sidebar-collapsed"}`}
    >
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <Link to="/" className="sidebar-logo">
            <span className="sidebar-logo-text">
              {storeInfo.storeName || BRAND.nameAr}
            </span>
            <span className="logo-sub">لوحة التحكم</span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`nav-link ${isActive(item.path, item.exact) ? "active" : ""}`}
                  onClick={handleNavClick}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="dashboard-main">
        {/* Top Bar */}
        <header className="dashboard-header">
          <div className="header-right">
            <button
              className="menu-toggle"
              onClick={toggleSidebar}
              aria-label="تبديل القائمة الجانبية"
            >
              <Menu size={24} aria-hidden="true" />
            </button>
            <h1 className="page-title">
              {menuItems.find((item) =>
                isActive(
                  item.path,
                  "exact" in item
                    ? (item as { exact?: boolean }).exact
                    : undefined,
                ),
              )?.label || "لوحة التحكم"}
            </h1>
          </div>

          <div className="header-left">
            {/* Notification Dropdown */}
            <div className="notification-wrapper" ref={notificationRef}>
              <button
                className={`notification-btn ${pendingCount > 0 ? "has-notifications" : ""}`}
                onClick={() => setNotificationOpen(!notificationOpen)}
                aria-label="الإشعارات"
                aria-expanded={notificationOpen}
              >
                <Bell size={22} aria-hidden="true" />
                {pendingCount > 0 && (
                  <span className="notification-badge">{pendingCount}</span>
                )}
              </button>

              <div className={`notification-dropdown ${notificationOpen ? "open" : ""}`}>
                <div className="notification-header">
                  <h3>
                    <Bell size={18} />
                    الإشعارات
                  </h3>
                  <span className="count-badge">{pendingCount} جديد</span>
                </div>

                <div className="notification-list">
                  {pendingOrders.length > 0 ? (
                    pendingOrders.map((order) => (
                      <div
                        key={order.id}
                        className="notification-item"
                        onClick={() => {
                          navigate("/dashboard/orders");
                          setNotificationOpen(false);
                        }}
                      >
                        <div className="notification-icon order">
                          <ShoppingCart size={20} />
                        </div>
                        <div className="notification-content">
                          <div className="notification-title">
                            طلب جديد #{order.id.slice(-6)}
                          </div>
                          <div className="notification-text">
                            {order.customer} - {formatPrice(order.total)}
                          </div>
                          <div className="notification-time">
                            {formatTimeAgo(order.createdAt)}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-notifications">
                      <BellOff size={40} />
                      <p>لا توجد إشعارات جديدة</p>
                    </div>
                  )}
                </div>

                {pendingOrders.length > 0 && (
                  <div className="notification-footer">
                    <Link
                      to="/dashboard/orders"
                      onClick={() => setNotificationOpen(false)}
                    >
                      عرض جميع الطلبات
                      <ExternalLink size={14} style={{ marginRight: "6px" }} />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* User Menu Dropdown */}
            <div className="user-menu-wrapper" ref={userMenuRef}>
              <div
                className={`user-menu ${userMenuOpen ? "open" : ""}`}
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "Admin")}&background=0f5f58&color=fff&bold=true`}
                  alt="Admin"
                  className="user-avatar"
                />
                <div className="user-info">
                  <span className="user-name">{user?.name || "المدير"}</span>
                  <span className="user-role">مدير النظام</span>
                </div>
                <ChevronDown size={16} className="chevron" />
              </div>

              <div className={`user-dropdown ${userMenuOpen ? "open" : ""}`}>
                <div className="user-dropdown-header">
                  <img
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "Admin")}&background=0f5f58&color=fff&bold=true&size=120`}
                    alt="Admin"
                    className="avatar-large"
                  />
                  <div className="name">{user?.name || "المدير"}</div>
                  <div className="email">{user?.email || ""}</div>
                </div>

                <div className="user-dropdown-menu">
                  <Link
                    to="/dashboard/settings"
                    className="user-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings size={18} />
                    <span>إعدادات الحساب</span>
                  </Link>

                  <Link
                    to="/"
                    className="user-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Store size={18} />
                    <span>عرض المتجر</span>
                  </Link>

                  <div className="user-dropdown-divider" />

                  <button
                    className="user-dropdown-item danger"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut size={18} />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebar} />
      )}
    </div>
  );
};

export default DashboardLayout;
