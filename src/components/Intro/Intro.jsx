import { useEffect, useRef } from "react";
import { useLang } from "../../i18n/LangContext.jsx";
import "./Intro.css";

const LETTERS = "Parky".split("");


const REVEAL_AT = 2300;
const DONE_AT = 3400;

export default function Intro({ onReveal, onDone }) {
  const { t } = useLang();
  const cb = useRef({ onReveal, onDone });
  cb.current = { onReveal, onDone };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const t1 = setTimeout(() => cb.current.onReveal(), REVEAL_AT);
    const t2 = setTimeout(() => cb.current.onDone(), DONE_AT);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = "";
    };
  }, []);

  const skip = () => {
    cb.current.onReveal();
    cb.current.onDone();
  };

  return (
    <div className="intro" role="presentation">
      <div className="intro__panel intro__panel--top" />
      <div className="intro__panel intro__panel--bottom" />

      <div className="intro__logo">
        <div className="intro__markWrap">
          <span className="intro__ring" />
          <span className="intro__ring intro__ring--2" />
          <svg className="intro__mark" viewBox="0 0 64 56" width="76" height="66" aria-hidden="true">
            <rect className="intro__rect" x="2.5" y="2.5" width="59" height="51" rx="14" pathLength="1" />
            <text className="intro__p" x="32" y="39" textAnchor="middle">P</text>
          </svg>
        </div>

        <div className="intro__word" dir="ltr" aria-label="Parky">
          {LETTERS.map((ch, i) => (
            <span key={i} style={{ animationDelay: `${0.95 + i * 0.09}s` }}>{ch}</span>
          ))}
        </div>

        <p className="intro__tag">{t.intro.tag}</p>

        <div className="intro__bar"><i /></div>
      </div>

      <button className="intro__skip" onClick={skip}>{t.intro.skip}</button>
    </div>
  );
}
