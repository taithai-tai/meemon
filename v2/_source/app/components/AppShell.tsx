"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { isOrderAwaitingCustomer, PENDING_ORDERS_EVENT, readSavedOrders } from "@/lib/pending-orders";
import { useCart } from "./CartProvider";
import { BrandMark, Icon } from "./Icons";

const cosmicStars = Array.from({ length: 72 }, (_, index) => ({
  left: `${(index * 47 + 11) % 101}%`,
  top: `${(index * 73 + 7) % 103}%`,
  size: 1 + ((index * 29) % 4) * 0.55,
  duration: 3.6 + ((index * 31) % 43) / 10,
  delay: ((index * 17) % 67) / 10,
  tone: index % 5 === 0 ? "violet" : index % 3 === 0 ? "gold" : "ivory",
}));

const legacyRedirects: Array<{
  prefix: string;
  href: string;
  label: string;
}> = [
  { prefix: "/v2/fortune/colors-2026", href: "/v2/apps/Color2026/Index.html", label: "สำเนาแอปสีมงคล" },
  { prefix: "/v2/fortune/lucky-number", href: "/v2/apps/NFCV.2/number/token.html", label: "สำเนาแอปเลขมงคล" },
  { prefix: "/v2/fortune/seimsee", href: "/v2/apps/NFCV.2/Seimsee/token.html", label: "สำเนาแอปเซียมซี" },
  { prefix: "/v2/fortune/jiaobei", href: "/v2/apps/NFCV.2/Wood/token.html", label: "สำเนาแอปเซ้งปวย" },
  { prefix: "/v2/fortune/daily", href: "/v2/apps/NFCV.2/Lucky%20day/", label: "สำเนาแอปดวงประจำวัน" },
  { prefix: "/v2/fortune/tarot", href: "/v2/apps/NFCV.2/home/token.html", label: "สำเนาแอปไพ่ทาโรต์" },
  { prefix: "/v2/fortune/oracle", href: "/v2/apps/NFCV.2/home/token.html", label: "สำเนาศูนย์รวมดูดวง" },
  { prefix: "/v2/fortune", href: "/v2/apps/NFCV.2/home/token.html", label: "สำเนาศูนย์รวมดูดวง" },
  { prefix: "/v2/rituals/incense", href: "/v2/apps/app/test1.html", label: "สำเนาแอปจุดธูป" },
  { prefix: "/v2/rituals/wallet-opening", href: "/v2/apps/openday/", label: "สำเนาแอปฤกษ์เปิดกระเป๋า" },
  { prefix: "/v2/rituals/wallet-guide", href: "/v2/apps/How%20to/", label: "สำเนาคู่มือเปิดกระเป๋า" },
  { prefix: "/v2/rituals/horse-chant", href: "/v2/apps/pony/", label: "สำเนาแอปคาถาอัศวินพาหนะ" },
  { prefix: "/v2/rituals/money-chant", href: "/v2/apps/How%20to/", label: "สำเนาคาถาเรียกเงิน" },
  { prefix: "/v2/rituals", href: "/v2/apps/How%20to/", label: "สำเนาคู่มือและพิธี" },
  { prefix: "/v2/wallpapers", href: "/v2/apps/card/Wallpaper/", label: "สำเนาแอปวอลเปเปอร์" },
  { prefix: "/v2/contact", href: "/v2/apps/Contact/", label: "สำเนาหน้าติดต่อ" },
];

function isHome(pathname: string) {
  return pathname === "/" || pathname === "/v2" || pathname === "/v2/";
}

function legacyTargetFor(pathname: string) {
  if (isHome(pathname)) return null;
  return (
    legacyRedirects.find(
      (item) => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`),
    ) ?? null
  );
}

function LegacyForward({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  useEffect(() => {
    window.location.replace(href);
  }, [href]);

  return (
    <main className="legacy-forward">
      <span className="brand-mark"><BrandMark /></span>
      <div className="eyebrow">MEEMON V2 · COPIED APP</div>
      <h1>กำลังเปิด{label}</h1>
      <p>กำลังเปิดสำเนาแอปเดิมที่เก็บอยู่ภายในโฟลเดอร์ V2</p>
      <a href={href} className="button button-gold">
        เปิดสำเนาแอป
        <Icon name="arrow-right" />
      </a>
    </main>
  );
}

type ThemePreference = "system" | "light" | "dark";

const themeOptions: Array<{ id: ThemePreference; label: string; icon: "sparkle" | "sun" | "moon" }> = [
  { id: "system", label: "ระบบ", icon: "sparkle" },
  { id: "light", label: "สว่าง", icon: "sun" },
  { id: "dark", label: "มืด", icon: "moon" },
];

function ThemeControl() {
  const [theme, setTheme] = useState<ThemePreference>("system");

  useEffect(() => {
    const saved = window.localStorage.getItem("meemon:v2:theme");
    if (saved === "light" || saved === "dark" || saved === "system") setTheme(saved);
  }, []);

  function choose(next: ThemePreference) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("meemon:v2:theme", next);
  }

  return (
    <div className="theme-control" role="group" aria-label="เลือกธีมสี">
      {themeOptions.map((option) => (
        <button
          type="button"
          key={option.id}
          className={theme === option.id ? "active" : ""}
          aria-pressed={theme === option.id}
          onClick={() => choose(option.id)}
          title={`ธีม${option.label}`}
        >
          <Icon name={option.icon} />
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { items } = useCart();
  const [pendingOrders, setPendingOrders] = useState(0);
  const cartCount = items.reduce((total, item) => total + item.quantity, 0);
  useEffect(() => {
    const refresh = () => setPendingOrders(readSavedOrders().filter((order) => isOrderAwaitingCustomer(order.status)).length);
    refresh();
    window.addEventListener(PENDING_ORDERS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PENDING_ORDERS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const legacyTarget = legacyTargetFor(pathname);
  const isLegacyContent =
    !pathname.startsWith("/v2") && pathname !== "/" && pathname !== "/legacy";

  if (legacyTarget) {
    return <LegacyForward href={legacyTarget.href} label={legacyTarget.label} />;
  }

  if (isLegacyContent) return <>{children}</>;

  return (
    <div className="site-shell">
      <div className="cosmic-sky" aria-hidden="true">
        <div className="cosmic-watermark">
          <span>DISCOVER YOUR PATH</span>
          <BrandMark />
          <small>DESTINY · FAITH · LIVING</small>
        </div>
        <div className="cosmic-starfield">
          {cosmicStars.map((star, index) => (
            <i
              className={`cosmic-star cosmic-star-${star.tone}`}
              key={index}
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                animationDuration: `${star.duration}s`,
                animationDelay: `-${star.delay}s`,
              } as CSSProperties}
            />
          ))}
        </div>
      </div>
      <header className="site-header">
        <Link href="/v2/" className="brand" aria-label="Meemon Home">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            <strong>MEEMON</strong>
            <small>DESTINY · FAITH · LIVING</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="เมนูหลัก">
          <Link href="/v2/" className={isHome(pathname) ? "active" : ""} aria-current={isHome(pathname) ? "page" : undefined}>หน้าแรก</Link>
          <Link href="/v2/shop" className={pathname.startsWith("/v2/shop") || pathname === "/v2/product" ? "active" : ""} aria-current={pathname.startsWith("/v2/shop") ? "page" : undefined}>ร้านค้า</Link>
          <Link href="/v2/orders" className={pathname.startsWith("/v2/order") || pathname.startsWith("/v2/orders") ? "active" : ""} aria-current={pathname.startsWith("/v2/order") ? "page" : undefined}>ออเดอร์ของฉัน{pendingOrders ? <b>{pendingOrders}</b> : null}</Link>
          <Link href="/v2/#apps">แอปทั้งหมด</Link>
        </nav>
        <div className="header-actions">
          <ThemeControl />
          <Link href="/v2/cart" className={`cart-button${pathname.startsWith("/v2/cart") ? " active" : ""}`} aria-label={`ตะกร้าสินค้า ${cartCount} ชิ้น`}>
            <Icon name="cart" /><span>ตะกร้า</span>{cartCount ? <b>{cartCount}</b> : null}
          </Link>
        </div>
      </header>

      <main>{children}</main>

      <nav className="mobile-nav" aria-label="เมนูหลักบนมือถือ">
        <Link href="/v2/" className={isHome(pathname) ? "active" : ""} aria-current={isHome(pathname) ? "page" : undefined}><span><Icon name="home" /></span>หน้าแรก</Link>
        <Link href="/v2/shop" className={pathname.startsWith("/v2/shop") || pathname === "/v2/product" ? "active" : ""}><span><Icon name="shop" /></span>ร้านค้า</Link>
        <Link href="/v2/#apps"><span><Icon name="sparkle" /></span>แอป</Link>
        <Link href="/v2/orders" className={pathname.startsWith("/v2/order") || pathname.startsWith("/v2/orders") ? "active" : ""}><span className="nav-cart-icon"><Icon name="briefcase" />{pendingOrders ? <b>{pendingOrders}</b> : null}</span>ออเดอร์</Link>
        <Link href="/v2/cart" className={pathname.startsWith("/v2/cart") ? "active" : ""}><span className="nav-cart-icon"><Icon name="cart" />{cartCount ? <b>{cartCount}</b> : null}</span>ตะกร้า</Link>
      </nav>

      <footer className="site-footer">
        <div>
          <div className="footer-brand">MEEMON</div>
          <p>ความเชื่อ งานออกแบบ และสิ่งมงคลที่อยู่ใกล้คุณทุกวัน</p>
        </div>
        <nav className="footer-links" aria-label="เมนูท้ายหน้า">
          <Link href="/v2/shop">ร้านค้า</Link>
          <Link href="/v2/orders">ออเดอร์ของฉัน</Link>
          <Link href="/legacy">แอปเวอร์ชันเดิม</Link>
        </nav>
        <p className="belief-note">
          เนื้อหาคำทำนายและพิธีทั้งหมดเป็นความเชื่อส่วนบุคคล
        </p>
      </footer>
    </div>
  );
}
