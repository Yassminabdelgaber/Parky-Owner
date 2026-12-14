import { Link } from "react-router-dom";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../Reveal/Reveal.jsx";
import "./Footer.css";

const Stroke = ({ children }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const Fill = ({ d }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);
const socials = [
  {
    name: "Instagram",
    href: "https://instagram.com/",
    icon: (
      <Stroke>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5v.01" />
      </Stroke>
    ),
  },
  { name: "Facebook", href: "https://facebook.com/", icon: <Fill d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1Z" /> },
  { name: "X", href: "https://x.com/", icon: <Fill d="M18 3h3l-7.5 8.6L22 21h-6.5l-5-6.2L5 21H2l8-9.2L2 3h6.6l4.5 5.7L18 3Z" /> },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/",
    icon: <Fill d="M4 9h4v11H4zM6 3.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM10 9h3.8v1.6c.6-1 1.9-1.9 3.8-1.9 3.4 0 4.4 2 4.4 5.2V20h-4v-5.4c0-1.4-.4-2.4-1.8-2.4-1.5 0-2.2 1-2.2 2.5V20h-4z" />,
  },
];
const QUICK_TO = [
  { pathname: "/" },
  { pathname: "/", hash: "#features" },
  { pathname: "/", hash: "#how" },
  "/partner",
];
const SERVICES_TO = [
  "/partner",
  { pathname: "/", hash: "#features" },
  { pathname: "/", hash: "#features" },
  { pathname: "/", hash: "#features" },
];
const LEGAL_TO = ["/privacy", "/terms", "/cookies"];

export default function Footer() {
  const { t } = useLang();
  const f = t.footer;

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <Reveal variant="zoom">
          <div className="fcta">
            <div className="fcta__text">
              <h3>{f.ctaTitle}</h3>
              <p>{f.ctaText}</p>
            </div>
            <Link to="/partner" className="btn btn--pink fcta__btn">{f.ctaBtn}</Link>
          </div>
        </Reveal>

        <div className="footer__grid">
          <Reveal className="fbrand">
            <Link to="/" className="fbrand__logo">
              <span className="fbrand__mark">P</span>
              <span className="fbrand__name">
                <b dir="ltr">Parky</b>
                <small>{f.brandSub}</small>
              </span>
            </Link>
            <p>{f.brandText}</p>
            <div className="fbrand__social">
              {socials.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}>{s.icon}</a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="fcol">
            <h4>{f.quickTitle}</h4>
            <ul>
              {f.quick.map((label, i) => (
                <li key={label}><Link to={QUICK_TO[i]}>{label}</Link></li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={240} className="fcol">
            <h4>{f.servicesTitle}</h4>
            <ul>
              {f.services.map((label, i) => (
                <li key={label}><Link to={SERVICES_TO[i]}>{label}</Link></li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={360} className="fcol fcol--contact">
            <h4>{f.contactTitle}</h4>
            <ul>
              <li>
                <Stroke><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /></Stroke>
                <a href="tel:+201001234567" dir="ltr">+20 100 123 4567</a>
              </li>
              <li>
                <Stroke><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></Stroke>
                <a href="mailto:partners@parky.app" dir="ltr">partners@parky.app</a>
              </li>
              <li>
                <Stroke><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></Stroke>
                <span>{f.address}</span>
              </li>
              <li>
                <Stroke><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></Stroke>
                <span>{f.hours}</span>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal variant="fade" className="footer__bottom">
          <span>{f.copyright}</span>
          <nav>
            {f.legal.map((label, i) => (
              <Link key={label} to={LEGAL_TO[i]}>{label}</Link>
            ))}
          </nav>
        </Reveal>
      </div>
    </footer>
  );
}
