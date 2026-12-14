import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../../components/Reveal/Reveal.jsx";
import "./LegalPage.css";

const ROUTES = { privacy: "/privacy", terms: "/terms", cookies: "/cookies" };

export default function LegalPage({ kind }) {
  const { t } = useLang();
  const L = t.legal;
  const page = L.pages[kind];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const on = () => {
      let cur = 0;
      page.sections.forEach((_, i) => {
        const el = document.getElementById(`sec-${i}`);
        if (el && el.getBoundingClientRect().top <= 150) cur = i;
      });
      setActive(cur);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [page]);

  const go = (i) =>
    document.getElementById(`sec-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const others = Object.keys(ROUTES).filter((k) => k !== kind);

  return (
    <>
      {/* ---------- Header ---------- */}
      <section className="lhero">
        <span className="lhero__blob" />
        <div className="container lhero__inner">
          <nav className="lhero__crumbs" aria-label="breadcrumb">
            <Link to="/">{t.common.home}</Link>
            <span>/</span>
            <span>{page.title}</span>
          </nav>
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
          <span className="lhero__date">
            {L.updated}: <b>{L.date}</b>
          </span>
        </div>
      </section>

      {/* ---------- content ---------- */}
      <section className="lbody">
        <div className="container lbody__grid">
          <aside className="toc">
            <h4>{L.toc}</h4>
            <ol>
              {page.sections.map((s, i) => (
                <li key={s.h}>
                  <button className={i === active ? "is-active" : ""} onClick={() => go(i)}>
                    <span className="toc__n">{i + 1}</span>
                    {s.h}
                  </button>
                </li>
              ))}
            </ol>
          </aside>

          <article className="lcontent">
            {page.sections.map((s, i) => (
              <Reveal key={s.h} as="section" id={`sec-${i}`} className="lsec" delay={60}>
                <h2>
                  <span className="lsec__n">{i + 1}</span>
                  {s.h}
                </h2>
                {s.p.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                {s.list && (
                  <ul>
                    {s.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            ))}

            {/* ---------- related ---------- */}
            <Reveal className="lrelated">
              <h3>{L.related}</h3>
              <div className="lrelated__grid">
                {others.map((k) => (
                  <Link key={k} to={ROUTES[k]} className="lrelated__card">
                    <span>{L.pages[k].title}</span>
                    <i aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </Reveal>

            <Reveal variant="zoom" className="lask">
              <div>
                <h3>{L.questionTitle}</h3>
                <p>{L.questionText}</p>
              </div>
              <a href="mailto:partners@parky.app" className="btn btn--pink">{L.contactBtn}</a>
            </Reveal>
          </article>
        </div>
      </section>
    </>
  );
}
