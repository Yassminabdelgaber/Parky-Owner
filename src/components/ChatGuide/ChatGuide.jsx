import { useEffect, useRef, useState } from "react";
import { useLang } from "../../i18n/LangContext.jsx";
import Reveal from "../Reveal/Reveal.jsx";
import "./ChatGuide.css";

export default function ChatGuide() {
  const { t } = useLang();
  const g = t.partnerPage;
  const items = t.faq.items;
  const [sel, setSel] = useState(0);
  const [typing, setTyping] = useState(true);
  const timer = useRef(0);

  useEffect(() => {
    setTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTyping(false), 1000);
    return () => clearTimeout(timer.current);
  }, [sel]);

  return (
    <section className="cg" id="guide">
      <div className="container cg__inner">
        <div className="cg__side">
          <Reveal as="h2">{g.guideTitle}</Reveal>
          <Reveal as="p" delay={100}>{g.guideSub}</Reveal>
          <ul className="cg__qs">
            {items.map((it, i) => (
              <Reveal as="li" key={i} delay={150 + i * 90} variant="right">
                <button className={i === sel ? "is-on" : ""} onClick={() => setSel(i)}>
                  <span className="cg__n">{i + 1}</span>
                  <span>{it.q}</span>
                </button>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal variant="zoom" className="cg__win">
          <div className="cg__bar">
            <span className="cg__ava">P</span>
            <div><b>{g.bot}</b><small><i />online</small></div>
          </div>
          <div className="cg__body" aria-live="polite">
            <div className="cg__msg cg__msg--me" key={`q${sel}`}>{items[sel].q}</div>
            {typing ? (
              <div className="cg__msg cg__msg--bot cg__typing" key="t"><i /><i /><i /></div>
            ) : (
              <div className="cg__msg cg__msg--bot" key={`a${sel}`}>{items[sel].a}</div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
