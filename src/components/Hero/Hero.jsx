import { Link } from "react-router-dom";
import { useLang } from "../../i18n/LangContext.jsx";
import "./Hero.css";

/* ---------- small inline icons ---------- */
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

const IconGarage = () => (
  <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" {...stroke}>
    <path d="M3 13 16 5l13 8v14H3z" />
    <path d="M8 27V16h16v11" />
    <path d="M8 20h16M8 24h16" />
  </svg>
);
const IconManage = () => (
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...stroke}>
    <rect x="5" y="9" width="30" height="22" rx="4" />
    <path d="M5 16h30" />
    <circle cx="13" cy="24" r="3" />
    <circle cx="27" cy="24" r="3" />
    <path d="M17 24h6" />
  </svg>
);
const IconShield = () => (
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...stroke}>
    <path d="M20 5 8 10v9c0 8 5 13 12 16 7-3 12-8 12-16v-9z" />
    <path d="m14.5 20 4 4 7-8" />
  </svg>
);
const IconSupport = () => (
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...stroke}>
    <path d="M8 23v-4a12 12 0 0 1 24 0v4" />
    <rect x="5" y="22" width="6" height="9" rx="3" />
    <rect x="29" y="22" width="6" height="9" rx="3" />
    <path d="M32 31c0 3-3 5-8 5" />
    <circle cx="20" cy="19" r="1.2" />
    <circle cx="15.5" cy="19" r="1.2" />
    <circle cx="24.5" cy="19" r="1.2" />
  </svg>
);
const IconGrowth = () => (
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" {...stroke}>
    <path d="M7 33h26" />
    <path d="M10 33V25M17 33V20M24 33V23M31 33V13" />
    <path d="m9 17 8-6 6 4 9-9" />
    <path d="M26 6h6v6" />
  </svg>
);
const FEATURE_ICONS = [IconManage, IconShield, IconSupport, IconGrowth];


/* ---------- Cairo skyline for the bottom wave ---------- */
function CairoSkyline() {
  return (
    <svg className="hero__skyline" viewBox="0 0 520 170" aria-hidden="true" preserveAspectRatio="xMinYMax meet">
      <g fill="#e9b9c8" opacity=".75">
        <rect x="6" y="96" width="20" height="74" />
        <rect x="14" y="80" width="12" height="20" />
        <rect x="30" y="112" width="22" height="58" />
        <rect x="438" y="104" width="22" height="66" />
        <rect x="466" y="92" width="26" height="78" />
        <rect x="496" y="118" width="22" height="52" />
      </g>
      {/* Cairo Tower */}
      <g fill="#d9a3b6">
        <path d="M132 170 L138 78 L150 78 L156 170Z" />
        <ellipse cx="144" cy="68" rx="15" ry="9" />
        <rect x="141.5" y="34" width="5" height="34" />
        <rect x="143.3" y="14" width="1.6" height="22" />
      </g>
      {/* mosque */}
      <g fill="#d39fb3">
        <rect x="190" y="128" width="130" height="42" />
        <path d="M205 128c0-30 22-46 50-46s50 16 50 46z" />
        <rect x="252" y="62" width="6" height="22" />
        <circle cx="255" cy="60" r="4" />
        <rect x="186" y="82" width="9" height="88" />
        <path d="M184 82h13l-6.5-16z" />
        <rect x="316" y="82" width="9" height="88" />
        <path d="M314 82h13l-6.5-16z" />
      </g>
      <g fill="#e2b0c1" opacity=".9">
        <rect x="336" y="108" width="24" height="62" />
        <rect x="364" y="88" width="28" height="82" />
        <rect x="396" y="116" width="30" height="54" />
        <rect x="64" y="104" width="26" height="66" />
        <rect x="94" y="122" width="26" height="48" />
      </g>
    </svg>
  );
}

export default function Hero() {
  const { t, isRTL } = useLang();
  const h = t.hero;

  return (
    <section className={`hero ${isRTL ? "hero--rtl" : "hero--ltr"}`} id="home">
      <div className="hero__bg" aria-hidden="true">
        <picture className="hero__picture">
          <source
            media="(max-width: 960px)"
            srcSet={isRTL ? "/hero-design-ar.webp" : "/hero-design-en.webp"}
          />
          <img
            className="hero__photo"
            src={isRTL ? "/hero-design-ar.webp" : "/hero-design-en.webp"}
            alt=""
          />
        </picture>
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="hero__inner">
        {/* ---- copy (owner-focused) ---- */}
        <div className="hero__content">
          <div className="hero__eyebrow"><IconGarage />{h.eyebrow}</div>

          <h1>
            <span className="hero__line">{h.titleA}</span>
            <span className="hero__line">{h.titleB}<em>{h.titleEm}</em>{h.titleC}</span>
          </h1>

          <p className="hero__text">{h.textLead}<b>Parky</b>{h.text}</p>

          <span className="hero__swoosh" aria-hidden="true" />

          <ul className="hero__features">
            {h.features.map((f, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <li key={i} style={{ animationDelay: `${0.45 + i * 0.08}s` }}>
                  <Icon />
                  <span>{f.t}<br />{f.s}</span>
                </li>
              );
            })}
          </ul>

          <div className="hero__cta">
            <Link to={{ pathname: "/", hash: "#how" }} className="hero__btn hero__btn--primary">
              {h.primary}
            </Link>
            <Link to={{ pathname: "/", hash: "#features" }} className="hero__btn hero__btn--ghost">
              {h.secondary}
            </Link>
          </div>
        </div>

      </div>

      {/* ---- bottom wave + skyline ---- */}
      <div className="hero__wave" aria-hidden="true">
        <svg viewBox="0 0 1600 170" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hw-fill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fdf0f3" />
              <stop offset=".6" stopColor="#fbe6ec" />
              <stop offset="1" stopColor="#f6d3de" />
            </linearGradient>
            <linearGradient id="hw-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#c0305f" stopOpacity="0" />
              <stop offset=".55" stopColor="#c0305f" stopOpacity=".9" />
              <stop offset="1" stopColor="#7a1a3b" stopOpacity=".5" />
            </linearGradient>
          </defs>
          <path d="M0 52 C 260 112, 640 118, 1010 84 S 1500 20, 1600 44 V170 H0Z" fill="url(#hw-fill)" />
          <path d="M0 52 C 260 112, 640 118, 1010 84 S 1500 20, 1600 44" fill="none" stroke="url(#hw-line)" strokeWidth="3" />
        </svg>
        <CairoSkyline />
        <div className="hero__tagline"><i /><span><b>Parky</b><s /> {h.tagline}</span><i /></div>
      </div>
    </section>
  );
}
