import { Link } from "react-router-dom";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../../components/Reveal/Reveal.jsx";
import JoinForm from "../../components/JoinForm/JoinForm.jsx";
import ChatGuide from "../../components/ChatGuide/ChatGuide.jsx";
import { Calendar, Users, Shield, Car } from "../../components/Icons/Icons.jsx";
import "./PartnerPage.css";

const ICONS = [Calendar, Users, Shield, Car];

export default function PartnerPage() {
  const { t } = useLang();
  const p = t.partnerPage;

  return (
    <main className="pp">
      <section className="pp__hero">
        <img src="/parking-cars-realistic.jpg" alt="" className="pp__bg" draggable="false" />
        <div className="pp__shade" />
        <div className="container pp__inner">
          <nav className="pp__crumbs" aria-label="breadcrumb">
            <Link to="/">{t.common.home}</Link><span>/</span><span>{p.crumb}</span>
          </nav>
          <span className="pill pp__badge">{p.badge}</span>
          <h1>{p.title}</h1>
          <p>{p.sub}</p>
          <svg className="pp__pin" viewBox="0 0 100 124" aria-hidden="true">
            <defs><linearGradient id="pp-g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#ffe2c2" /><stop offset="0.55" stopColor="#f4b97a" /><stop offset="1" stopColor="#e0587f" /></linearGradient></defs>
            <path d="M50 4C26 4 8 22 8 46c0 30 42 74 42 74s42-44 42-74C92 22 74 4 50 4Z" fill="url(#pp-g)" />
            <circle cx="50" cy="46" r="27" fill="#5c1a30" />
            <text x="50" y="58" textAnchor="middle" fontSize="34" fontWeight="800" fill="#ffe2c2" fontFamily="Plus Jakarta Sans, sans-serif">P</text>
          </svg>
        </div>
      </section>

      <section className="pp__steps">
        <div className="container">
          <Reveal as="h2">{p.stepsTitle}</Reveal>
          <ol className="pp__list">
            <li className="pp__line" aria-hidden="true"><i /></li>
            {p.steps.map((s, i) => {
              const Ic = ICONS[i];
              return (
                <Reveal as="li" key={i} delay={i * 160} className="pp__step">
                  <span className="pp__ic"><Ic width={26} height={26} /><em>{i + 1}</em></span>
                  <b>{s.t}</b>
                  <small>{s.s}</small>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      <JoinForm />
      <ChatGuide />
    </main>
  );
}
