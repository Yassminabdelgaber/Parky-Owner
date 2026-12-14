import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../Reveal/Reveal.jsx";
import { Users, Chart, Check } from "../Icons/Icons.jsx";
import "./Partner.css";

const QrIcon = (p) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M14 14h3v3h-3zM20 17v4M14 20h3" />
  </svg>
);
const PERK_ICONS = [Users, QrIcon, Chart];

export default function Partner() {
  const { t } = useLang();
  const p = t.partner;
  const ref = useRef(null);

  /* gentle parallax on the garage photo */
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        el.style.setProperty("--py", `${(k * -36).toFixed(1)}px`);
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); };
  }, []);

  return (
    <section className="pt" id="why">
      <div className="container">
        <Reveal variant="zoom" className="pt__photo">
          <div ref={ref} className="pt__frame">
            <img src="/parking-cars-realistic.jpg" alt="" loading="lazy" draggable="false" />
          </div>
          <div className="pt__shade" />
          <div className="pt__copy">
            <h2>{p.title}<br /><span>{p.titleB}</span></h2>
            <ul className="pt__perks">
              {p.perks.map((x, i) => {
                const Ic = PERK_ICONS[i];
                return <Reveal as="li" key={x} delay={300 + i * 120}><Ic width={18} height={18} />{x}</Reveal>;
              })}
            </ul>
            <Link to="/partner" className="btn btn--gold btn--lg">{p.cta}</Link>
          </div>
          <span className="pt__chip"><Check width={16} height={16} />{p.photoChip}</span>
        </Reveal>
      </div>
    </section>
  );
}
