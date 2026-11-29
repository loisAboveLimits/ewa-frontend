"use client";
import Link from "@/components/i18n/Link";
import Image from "next/image";
import { useLocalePathname } from "@/components/i18n/navigation";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import { DASHBOARD_PATH, USER_COOKIE } from "@/lib/authCookies";
import { localizeHref } from "@/lib/i18n/config";
import { pagePaths } from "@/lib/pages";

const navHrefs = [
  { key: "about", href: "/about" },
  { key: "why", href: "/why" },
  { key: "community", href: "/community" },
  { key: "users", href: "/users" },
  { key: "join", href: "/join" },
  { key: "contact", href: "/contact" },
] as const;

/** One header link. Comes from the Drupal "front" menu (see app/layout.tsx). */
export type NavItem = { key: string; label: string; href: string; external?: boolean; children?: NavItem[] };

export default function Header({ menu = [] }: { menu?: NavItem[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useLocalePathname();
  const { t, locale } = useI18n();

  // Drupal menu first; the built-in list is only a fallback if Drupal is unreachable / the menu is empty.
  const navItems: NavItem[] = menu.length
    ? menu
    : navHrefs.map((item) => ({ key: item.key, href: item.href, label: t.header.nav[item.key] }));
  const onLogin = isActiveLogin(pathname);

  // Signed-in visitor's name (cookie set by /api/auth/login) — read after mount, so the
  // server-rendered header stays the same for everyone.
  const [userName, setUserName] = useState("");
  useEffect(() => {
    const match = document.cookie.match(new RegExp(`(?:^|; )${USER_COOKIE}=([^;]*)`));
    let name = match?.[1] ?? "";
    // set with encodeURIComponent, and cookie values may be encoded once more on the way
    for (let i = 0; i < 2 && /%[0-9a-f]{2}/i.test(name); i++) {
      try {
        name = decodeURIComponent(name);
      } catch {
        break;
      }
    }
    setUserName(name);
  }, [pathname]);

  /* account icon in the bar: Sign in, or the Trainee Dashboard when signed in */
  const accountHref = userName ? DASHBOARD_PATH : "/login";
  const accountLabel = userName ? `${t.header.hello} ${userName}` : `${t.header.welcome} ${t.header.signIn}`;
  const accountLink = (
    <Link
      href={accountHref}
      className="nav-icon"
      aria-label={accountLabel}
      title={accountLabel}
      aria-current={(userName ? pathname === DASHBOARD_PATH : onLogin) ? "page" : undefined}
      onClick={() => setMenuOpen(false)}
    >
      <UserIcon />
    </Link>
  );

  /* search: a field that opens under the bar; searches the programs (/programs?q=…) */
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);
  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);
  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    const href = localizeHref(pagePaths.programs, locale) + (q ? `?q=${encodeURIComponent(q)}` : "");
    // full load so the programs page reads ?q= even when it is already open
    window.location.assign(href);
  };
  const searchForm = (
    <form role="search" className="nav-search-form" onSubmit={submitSearch}>
      <SearchIcon />
      <input
        ref={searchInput}
        type="search"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder={t.header.searchPlaceholder}
        aria-label={t.header.search}
      />
      <button type="submit">{t.header.searchGo}</button>
    </form>
  );

  const isActive = (href: string) =>
    href.startsWith("/") && (pathname === href || (href !== "/" && pathname.startsWith(href + "/")));
  const close = () => setMenuOpen(false);

  /* ---------- liquid glass (desktop bar) ----------
     1. the light on the glass follows the pointer (--mx / --my on .nav-pill)
     2. a glass "drop" glides under the link you point at and stretches as it moves,
        then settles back under the current page's link */
  const pillRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [drop, setDrop] = useState<{ x: number; w: number; on: boolean; moving: boolean }>({ x: 0, w: 0, on: false, moving: false });
  const dropTimer = useRef<number>(0);
  const moveDropTo = (el: Element | null) => {
    const nav = navRef.current;
    if (!nav || !el) return setDrop((d) => ({ ...d, on: false }));
    const target = (el.matches(".nav-item") ? el.querySelector(".nav-anchor > a") : el) ?? el;
    const n = nav.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const pad = 16;
    setDrop((d) => ({ x: r.left - n.left - pad, w: r.width + pad * 2, on: true, moving: d.on && Math.abs(d.x - (r.left - n.left - pad)) > 2 }));
    window.clearTimeout(dropTimer.current);
    dropTimer.current = window.setTimeout(() => setDrop((d) => ({ ...d, moving: false })), 260);
  };
  const dropHome = () => moveDropTo(navRef.current?.querySelector(":scope > a.active, :scope > .nav-item:has(> .nav-anchor > a.active)") ?? null);
  // start under the current page's link; follow it when the page or the layout changes
  useEffect(() => {
    const t = window.setTimeout(dropHome, 50);
    window.addEventListener("resize", dropHome);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", dropHome);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, menu.length]);
  const onPillMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const pill = pillRef.current;
    if (!pill) return;
    const r = pill.getBoundingClientRect();
    pill.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    pill.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };

  // desktop: a dropdown whose link was just clicked stays shut until the mouse leaves it
  // (otherwise hover / keyboard focus keep it open on the page it just opened)
  const [closedDropdown, setClosedDropdown] = useState<string | null>(null);
  const closeDropdown = (key: string) => {
    setClosedDropdown(key);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  // phones / tablets: which item's sub-menu is open (one at a time)
  const [openSub, setOpenSub] = useState<string | null>(null);
  useEffect(() => {
    if (!menuOpen) setOpenSub(null);
  }, [menuOpen]);

  // Once the page is scrolled the glass bar gets a stronger tint and a white edge all round,
  // so it stays readable over the page (".is-scrolled", see app/header.css). No size change.
  const [scrolled, setScrolled] = useState(false);
  // the two light streaks on the bar's edge sit at the left and right ends, and travel round
  // the edge as the page scrolls (positions in --e1x/--e1y/--e2x/--e2y, see paintEdgeLights)
  const mobileRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY >= SCROLLED_AFTER);
        paintEdgeLights(pillRef.current, window.scrollY);
        paintEdgeLights(mobileRef.current, window.scrollY);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  // the phone bar grows when its menu opens: place the lights again
  useEffect(() => {
    const t = window.setTimeout(() => paintEdgeLights(mobileRef.current, window.scrollY), 380);
    return () => window.clearTimeout(t);
  }, [menuOpen]);

  // Lock page scroll while the mobile menu is open; close on Escape or when
  // the viewport grows to the desktop layout.
  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => desktop.matches && setMenuOpen(false);

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  return (
    <header className="header">
      {/* liquid glass: bends what is behind the bar (Chrome / Edge; other browsers keep the plain blur) */}
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <filter id="liquid-glass" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="38" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div id="main-navigation" className={`w-full ${scrolled ? "is-scrolled" : ""}`}>

        {/* Desktop (≥1024px): one glass pill — logo | links | account, search, language */}
        <div className="hidden lg:block nav-desktop">
          <div className="nav-pill" ref={pillRef} onPointerMove={onPillMove}>
            {/* the glass itself sits on its own layer behind the content, so the dropdown panels
                (inside the bar) can still blur and bend the page under them */}
            <span className="nav-glass" aria-hidden="true" />

            <Link href="/" className="nav-pill-logo" onClick={close}>
              <Image
                className="h-auto w-full ewa-logo"
                src="/imgs/logos/logo.svg"
                alt="EWA"
                width={1200}
                height={800}
                priority
              />
            </Link>

            <nav
              className="desktop-nav"
              aria-label={t.header.mainNav}
              ref={navRef}
              onPointerOver={(e) => {
                const item = (e.target as HTMLElement).closest(".desktop-nav > a, .desktop-nav > .nav-item");
                if (item && navRef.current?.contains(item)) moveDropTo(item);
              }}
              onPointerLeave={dropHome}
              onFocus={(e) => moveDropTo((e.target as HTMLElement).closest(".desktop-nav > a, .desktop-nav > .nav-item"))}
              onBlur={dropHome}
            >
              {/* the liquid glass drop under the pointed / current link */}
              <span
                aria-hidden="true"
                className={`nav-drop ${drop.on ? "on" : ""} ${drop.moving ? "moving" : ""}`}
                style={{ width: drop.w, transform: `translateX(${drop.x}px)` }}
              />
              {navItems.map((item) => {
                const link = (
                  <Link
                    key={item.key}
                    href={item.href}
                    {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className={isActive(item.href) ? "active" : undefined}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
                if (!item.children?.length) return link;

                // item with sub-links (Drupal "front" menu children): dropdown on hover / keyboard focus
                return (
                  <div
                    key={item.key}
                    className={`nav-item has-dropdown ${closedDropdown === item.key ? "is-closed" : ""}`}
                    onMouseLeave={() => setClosedDropdown(null)}
                    onClick={(e) => (e.target as HTMLElement).closest("a") && closeDropdown(item.key)}
                  >
                    {/* .nav-anchor is as wide as the link text, so the panel lines up with it */}
                    <div className="nav-anchor">
                      {link}
                      {/* display:none keeps it shut until the stylesheet has loaded; header.css then takes
                          over (display !important) and shows it only on hover / keyboard focus */}
                      <div className="nav-dropdown" style={{ display: "none" }}>
                        <ul className="nav-dropdown-panel">
                          {item.children.map((child) => (
                            <li key={child.key}>
                              <Link
                                href={child.href}
                                {...(child.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>

            <div className="nav-icons">
              {accountLink}
              <button
                type="button"
                className={`nav-icon ${searchOpen ? "is-on" : ""}`}
                aria-label={t.header.search}
                title={t.header.search}
                aria-expanded={searchOpen}
                aria-controls="nav-search"
                onClick={() => setSearchOpen((o) => !o)}
              >
                <SearchIcon />
              </button>
              <LanguageSwitcher className="nav-icon" icon={<GlobeIcon />} />
            </div>
          </div>

          {/* search field under the bar */}
          <div id="nav-search" className={`nav-search ${searchOpen ? "open" : ""}`} inert={!searchOpen}>
            {searchForm}
          </div>
        </div>

        {/* Mobile & tablet (<1024px) */}
        <div ref={mobileRef} className={`lg:hidden nav-mobile mobile-view ${menuOpen ? "open" : ""}`}>

          <div className="nav-mobile-bar">
            <Link href="/" className="nav-mobile-logo" onClick={close}>
              <Image
                src="/imgs/logos/logo.svg"
                alt="EWA"
                width={1200}
                height={800}
                priority
                className="h-auto w-full"
              />
            </Link>

            <div className="flex items-center gap-1">
              {accountLink}
              <LanguageSwitcher className="nav-icon" icon={<GlobeIcon />} />

              <button
                type="button"
                className={`menu-toggle ${menuOpen ? "active" : ""}`}
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? t.header.closeMenu : t.header.openMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>

          <div id="mobile-menu" className="mobile-nav" aria-hidden={!menuOpen} inert={!menuOpen}>
            <nav aria-label={t.header.mobileNav}>
              <div className="mobile-search">{searchForm}</div>
              {navItems.map((item) => {
                const link = (
                  <Link
                    key={item.key}
                    href={item.href}
                    {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={close}
                    className={isActive(item.href) ? "active" : undefined}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
                if (!item.children?.length) return link;

                const open = openSub === item.key;
                const subId = `mobile-sub-${item.key.replace(/[^\w-]/g, "")}`;
                return (
                  <div key={item.key} className={`mobile-nav-group ${open ? "open" : ""}`}>
                    <div className="mobile-nav-row">
                      {link}
                      <button
                        type="button"
                        className="mobile-sub-toggle"
                        aria-expanded={open}
                        aria-controls={subId}
                        aria-label={item.label}
                        onClick={() => setOpenSub(open ? null : item.key)}
                      >
                        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                    </div>
                    <div id={subId} className="mobile-sub" inert={!open}>
                      <ul>
                        {item.children.map((child) => (
                          <li key={child.key}>
                            <Link
                              href={child.href}
                              {...(child.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              onClick={close}
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}

              <div className="mobile-lang">
                <LanguageSwitcher variant="long" onSwitch={close} />
              </div>
            </nav>
          </div>
        </div>

      </div>

      {/* Tap outside the menu to close it */}
      <div
        className={`nav-backdrop lg:hidden ${menuOpen ? "show" : ""}`}
        onClick={close}
        aria-hidden="true"
      />

    </header>
  );
}

/**
 * Places the two light streaks on the bar's rounded edge. At the top of the page they sit at
 * the middle of the left and right ends; scrolling moves them round the edge (clockwise,
 * always opposite each other), 0.6px along the edge per pixel scrolled.
 */
function paintEdgeLights(el: HTMLElement | null, scrollY: number) {
  if (!el) return;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return;
  const r = Math.min(h / 2, w / 2, 36); // corner radius of the shape (pill: h / 2)
  const straightX = w - 2 * r;
  const straightY = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  const length = 2 * straightX + 2 * straightY + 4 * arc;
  // a point `s` px along the edge, starting at the top-left end of the top side, clockwise
  const at = (s: number): [number, number] => {
    s = ((s % length) + length) % length;
    const seg = [straightX, arc, straightY, arc, straightX, arc, straightY, arc];
    const corner = (cx: number, cy: number, from: number, t: number): [number, number] => {
      const a = from + (t / arc) * (Math.PI / 2);
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };
    for (let i = 0; i < seg.length; i++) {
      if (s <= seg[i]) {
        switch (i) {
          case 0: return [r + s, 0];
          case 1: return corner(w - r, r, -Math.PI / 2, s);
          case 2: return [w, r + s];
          case 3: return corner(w - r, h - r, 0, s);
          case 4: return [w - r - s, h];
          case 5: return corner(r, h - r, Math.PI / 2, s);
          case 6: return [0, h - r - s];
          default: return corner(r, r, Math.PI, s);
        }
      }
      s -= seg[i];
    }
    return [r, 0];
  };
  const rightMiddle = straightX + arc + straightY / 2;
  const s1 = rightMiddle + scrollY * 0.6;
  const [x1, y1] = at(s1);
  const [x2, y2] = at(s1 + length / 2);
  el.style.setProperty("--e1x", `${x1.toFixed(1)}px`);
  el.style.setProperty("--e1y", `${y1.toFixed(1)}px`);
  el.style.setProperty("--e2x", `${x2.toFixed(1)}px`);
  el.style.setProperty("--e2y", `${y2.toFixed(1)}px`);
}

/** Scroll distance (px) after which the bar switches to its "over the page" look. */
const SCROLLED_AFTER = 40;

const isActiveLogin = (pathname: string) => pathname === "/login" || pathname.startsWith("/login/");

function UserIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c.9-3.9 3.9-6 7.5-6s6.6 2.1 7.5 6" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
    </svg>
  );
}
