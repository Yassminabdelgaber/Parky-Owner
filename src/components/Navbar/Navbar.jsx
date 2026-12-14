import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLang } from "../../i18n/LangContext.jsx";
import { Globe, Download } from "../Icons/Icons.jsx";
import "./Navbar.css";

// 
const TARGETS = ["home", "how", "features", "why", "contact"];
const SPY_IDS = ["how", "features", "why", "download", "contact"];

const hashFor = (id) => ({ pathname: "/", hash: id === "home" ? "" : `#${id}` });

export default function Navbar() {
  const { t, lang, toggle } = useLang();
  const { pathname, hash, key } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

  /* ---------- ===---------- */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);

      if (pathname !== "/") return setActive(null);

      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
      let current = "home";
      for (const id of SPY_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 130) current = id;
      }
      setActive(atBottom ? "contact" : current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, lang]);

  /* ----------  */
  useEffect(() => setOpen(false), [pathname, hash, key]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth > 960 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const downloadTo = { pathname: "/", hash: "#download" };
  const partnerTo = "/partner";

  return (
    <header className={`navbar ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""} ${pathname === "/" && !scrolled && !open ? "is-clear" : ""}`}>
      <div className="container navbar__inner">
        <Link className="logo" to="/" aria-label="Parky">
          <span className="logo__text">Parky</span>
          <span className="logo__mark">P</span>
        </Link>

        {/* --- */}
        <nav className="navbar__links" aria-label="Main">
          {t.nav.links.map((label, i) => (
            <Link
              key={TARGETS[i]}
              to={hashFor(TARGETS[i])}
              className={active === TARGETS[i] ? "active" : ""}
              style={{ animationDelay: `${0.25 + i * 0.07}s` }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="navbar__actions">
          <button className="lang" onClick={toggle} aria-label={t.nav.switchLabel}>
            <Globe width={14} height={14} />
            <span key={lang} className="lang__txt">{t.nav.switchTo}</span>
          </button>

          <Link to={downloadTo} className="download">
            <Download width={14} height={14} />
            {t.nav.download}
          </Link>

          <Link to={partnerTo} className="btn btn--dark navbar__cta">{t.nav.partner}</Link>

          <button
            className={`burger ${open ? "is-open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* ------ */}
      <div className={`mbackdrop ${open ? "is-open" : ""}`} onClick={() => setOpen(false)} />
      <nav id="mobile-nav" className={`mnav ${open ? "is-open" : ""}`} aria-label="Mobile">
        {t.nav.links.map((label, i) => (
          <Link
            key={TARGETS[i]}
            to={hashFor(TARGETS[i])}
            className={`mlink ${active === TARGETS[i] ? "active" : ""}`}
            style={{ "--i": i }}
          >
            {label}
          </Link>
        ))}
        <div className="mnav__actions" style={{ "--i": 5 }}>
          <Link to={downloadTo} className="mnav__download">
            <Download width={15} height={15} />
            {t.nav.download}
          </Link>
          <Link to={partnerTo} className="btn btn--dark btn--block">{t.nav.partner}</Link>
        </div>
      </nav>
    </header>
  );
}
